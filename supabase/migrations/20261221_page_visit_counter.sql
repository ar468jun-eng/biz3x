-- Visit counter for the /business-launch offer page. Read and increment only through record_page_visit().
create table if not exists public.page_visits (
  slug text primary key,
  visits bigint not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.page_visits enable row level security;
comment on table public.page_visits is 'Public visit counter for marketing landing pages. No direct access; read and increment only through record_page_visit().';

create or replace function public.record_page_visit(p_slug text, p_count boolean default true)
returns bigint language plpgsql security definer set search_path = public as $$
declare total bigint;
begin
  if p_slug is distinct from 'business-launch' then raise exception 'unknown page'; end if;
  insert into public.page_visits(slug, visits) values (p_slug, 0) on conflict (slug) do nothing;
  if p_count then
    update public.page_visits set visits = visits + 1, updated_at = now() where slug = p_slug returning visits into total;
  else
    select visits into total from public.page_visits where slug = p_slug;
  end if;
  return total;
end; $$;
revoke all on function public.record_page_visit(text, boolean) from public;
grant execute on function public.record_page_visit(text, boolean) to anon, authenticated;
