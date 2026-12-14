-- Biz3X email provider registry and versioned HTML template foundation.
-- Credentials are never stored in these tables; only a Vault secret reference is allowed.

create table if not exists public.email_provider_accounts (
  id uuid primary key default gen_random_uuid(),
  provider_key text not null check (provider_key in (
    'sender','emailoctopus','brevo','zoho_campaigns','mailjet','mailerlite','mailchimp','hubspot','google_smtp','custom_smtp'
  )),
  account_key text not null,
  display_name text not null,
  sender_email text not null,
  reply_to text,
  is_enabled boolean not null default false,
  priority integer not null default 100 check (priority between 1 and 10000),
  allowed_categories text[] not null default array['transactional']::text[],
  daily_quota integer check (daily_quota is null or daily_quota >= 0),
  monthly_quota integer check (monthly_quota is null or monthly_quota >= 0),
  safety_buffer_percent integer not null default 10 check (safety_buffer_percent between 0 and 50),
  provider_secret_id uuid,
  provider_config jsonb not null default '{}'::jsonb,
  last_health_check_at timestamptz,
  last_health_status text not null default 'unknown' check (last_health_status in ('unknown','healthy','degraded','failed')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(provider_key, account_key)
);

create index if not exists email_provider_accounts_routing_idx
  on public.email_provider_accounts(is_enabled, priority, provider_key);

alter table public.email_provider_accounts enable row level security;
drop policy if exists "Biz3X staff can view email providers" on public.email_provider_accounts;
create policy "Biz3X staff can view email providers"
  on public.email_provider_accounts for select to authenticated
  using ((select private.is_biz3x_staff()));
drop policy if exists "Biz3X owners can manage email providers" on public.email_provider_accounts;
create policy "Biz3X owners can manage email providers"
  on public.email_provider_accounts for all to authenticated
  using ((select private.is_biz3x_owner()))
  with check ((select private.is_biz3x_owner()));

create table if not exists public.email_templates (
  id uuid primary key default gen_random_uuid(),
  template_key text not null unique,
  display_name text not null,
  category text not null check (category in ('transactional','marketing','internal')),
  current_version integer not null default 1 check (current_version > 0),
  is_active boolean not null default false,
  is_locked boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.email_template_versions (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.email_templates(id) on delete restrict,
  version integer not null check (version > 0),
  subject text not null check (length(subject) between 1 and 180),
  html_content text not null check (length(html_content) between 1 and 200000),
  text_content text,
  content_sha256 text not null check (content_sha256 ~ '^[a-f0-9]{64}$'),
  approval_status text not null default 'draft' check (approval_status in ('draft','approved','rejected','archived')),
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique(template_id, version),
  unique(template_id, content_sha256)
);

alter table public.email_templates enable row level security;
alter table public.email_template_versions enable row level security;

drop policy if exists "Biz3X staff can view email templates" on public.email_templates;
create policy "Biz3X staff can view email templates"
  on public.email_templates for select to authenticated
  using ((select private.is_biz3x_staff()));
drop policy if exists "Biz3X staff can view template versions" on public.email_template_versions;
create policy "Biz3X staff can view template versions"
  on public.email_template_versions for select to authenticated
  using ((select private.is_biz3x_staff()));

drop policy if exists "Biz3X owners and admins can manage templates" on public.email_templates;
create policy "Biz3X owners and admins can manage templates"
  on public.email_templates for all to authenticated
  using (exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.role in ('owner','admin')
      and p.account_status = 'active'
  ))
  with check (exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.role in ('owner','admin')
      and p.account_status = 'active'
  ));

drop policy if exists "Biz3X owners and admins can create template versions" on public.email_template_versions;
create policy "Biz3X owners and admins can create template versions"
  on public.email_template_versions for insert to authenticated
  with check (exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.role in ('owner','admin')
      and p.account_status = 'active'
  ));

-- Version rows are immutable after creation; a new edit always creates a new version.
revoke update, delete on public.email_template_versions from authenticated;
grant select, insert on public.email_template_versions to authenticated;

comment on table public.email_provider_accounts is
  'Provider metadata and routing controls only. Never store SMTP/API credentials here; provider_secret_id must reference a server-side secret.';
comment on table public.email_templates is
  'Template identity and activation state. Locked template content is represented by immutable approved versions.';
comment on table public.email_template_versions is
  'Immutable, versioned HTML/text email content with approval and SHA-256 integrity metadata.';


-- Server-only provider credential lookup. Secrets are stored in Supabase Vault;
-- this function returns plaintext only to the service-role edge function.
create or replace function public.get_biz3x_provider_secret(p_secret_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare v_secret text;
begin
  if auth.role() <> 'service_role' then
    raise exception 'service role required';
  end if;
  select decrypted_secret into v_secret
  from vault.decrypted_secrets
  where id = p_secret_id;
  return v_secret;
end;
$$;
revoke all on function public.get_biz3x_provider_secret(uuid) from public, anon, authenticated;
grant execute on function public.get_biz3x_provider_secret(uuid) to service_role;
