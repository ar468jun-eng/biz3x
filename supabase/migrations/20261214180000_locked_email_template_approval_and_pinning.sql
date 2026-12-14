-- Owner-controlled approval and pinning for immutable email template snapshots.
-- Hash format: SHA-256(subject || LF || html_content || LF || coalesce(text_content, '')).

alter table public.email_templates
  add column if not exists pinned_version_id uuid,
  add column if not exists locked_at timestamptz,
  add column if not exists source_reference text;

alter table public.email_template_versions
  add column if not exists allowed_merge_fields text[] not null default '{}'::text[],
  add column if not exists required_merge_fields text[] not null default '{}'::text[];

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'email_templates_pinned_version_fk'
      and conrelid = 'public.email_templates'::regclass
  ) then
    alter table public.email_templates
      add constraint email_templates_pinned_version_fk
      foreign key (pinned_version_id) references public.email_template_versions(id)
      on delete restrict;
  end if;
end $$;


create or replace function public.guard_email_template_identity_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user = 'postgres' then
    if tg_op = 'DELETE' then raise exception 'Template identities cannot be deleted'; end if;
    return new;
  end if;
  raise exception 'Template lock and pin state can only be changed through the owner approval workflow';
end;
$$;

drop trigger if exists guard_email_template_identity_mutation on public.email_templates;
create trigger guard_email_template_identity_mutation
  before update or delete on public.email_templates
  for each row execute function public.guard_email_template_identity_mutation();

-- New versions may only enter as drafts. Approval is exclusively through the owner RPC.

drop policy if exists "Biz3X owners and admins can manage templates" on public.email_templates;
drop policy if exists "Biz3X owners and admins can create templates" on public.email_templates;
create policy "Biz3X owners and admins can create templates"
  on public.email_templates for insert to authenticated
  with check (
    pinned_version_id is null and is_locked = false and is_active = false
    and exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid())
        and p.role in ('owner','admin')
        and p.account_status = 'active'
    )
  );
drop policy if exists "Biz3X owners and admins can create template versions" on public.email_template_versions;
create policy "Biz3X owners and admins can create draft template versions"
  on public.email_template_versions for insert to authenticated
  with check (
    approval_status = 'draft'
    and approved_by is null
    and approved_at is null
    and exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid())
        and p.role in ('owner','admin')
        and p.account_status = 'active'
    )
  );

create or replace function public.guard_email_template_version_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user = 'postgres' then
    if tg_op = 'DELETE' then
      raise exception 'Template versions cannot be deleted';
    end if;
    return new;
  end if;
  raise exception 'Template versions are immutable; create a new draft version';
end;
$$;

drop trigger if exists guard_email_template_version_mutation on public.email_template_versions;
create trigger guard_email_template_version_mutation
  before update or delete on public.email_template_versions
  for each row execute function public.guard_email_template_version_mutation();

create or replace function public.approve_and_pin_email_template_version(
  p_template_id uuid,
  p_version_id uuid,
  p_expected_sha256 text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_template public.email_templates%rowtype;
  v_version public.email_template_versions%rowtype;
  v_actual_sha256 text;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.role = 'owner'
      and p.account_status = 'active'
  ) then
    raise exception 'Only an active Biz3X owner can approve and pin a template';
  end if;

  select * into v_template
  from public.email_templates
  where id = p_template_id
  for update;

  if not found then raise exception 'Template not found'; end if;

  select * into v_version
  from public.email_template_versions
  where id = p_version_id
    and template_id = p_template_id
  for update;

  if not found then raise exception 'Version does not belong to this template'; end if;
  if v_version.approval_status <> 'draft' then
    raise exception 'Only a draft version can be approved';
  end if;

  v_actual_sha256 := encode(
    extensions.digest(
      convert_to(v_version.subject || chr(10) || v_version.html_content || chr(10) || coalesce(v_version.text_content, ''), 'UTF8'),
      'sha256'
    ),
    'hex'
  );

  if not (v_version.required_merge_fields <@ v_version.allowed_merge_fields) then
    raise exception 'Required merge fields must be included in the allowed merge-field list';
  end if;

  if v_actual_sha256 <> lower(coalesce(p_expected_sha256, ''))
     or v_actual_sha256 <> v_version.content_sha256 then
    raise exception 'Template SHA-256 verification failed';
  end if;

  update public.email_template_versions
  set approval_status = 'approved',
      approved_by = auth.uid(),
      approved_at = now()
  where id = p_version_id;

  update public.email_templates
  set pinned_version_id = p_version_id,
      current_version = v_version.version,
      is_locked = true,
      is_active = true,
      locked_at = now(),
      updated_at = now()
  where id = p_template_id;

  return jsonb_build_object(
    'ok', true,
    'template_id', p_template_id,
    'version_id', p_version_id,
    'version', v_version.version,
    'sha256', v_actual_sha256,
    'approved_at', now()
  );
end;
$$;

revoke all on function public.approve_and_pin_email_template_version(uuid, uuid, text) from public, anon;
grant execute on function public.approve_and_pin_email_template_version(uuid, uuid, text) to authenticated;

comment on column public.email_templates.pinned_version_id is
  'The exact approved immutable version permitted for marketing dispatch.';
comment on function public.approve_and_pin_email_template_version(uuid, uuid, text) is
  'Owner-only approval and atomic pinning after SHA-256 verification of subject, HTML and text content.';


-- Every new snapshot must declare its merge-field contract at insert time.
alter table public.email_template_versions
  add constraint email_template_versions_required_fields_subset
  check (required_merge_fields <@ allowed_merge_fields);
