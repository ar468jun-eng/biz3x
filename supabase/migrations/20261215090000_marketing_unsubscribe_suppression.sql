-- Marketing suppression and single-use opt-out tokens.
create table if not exists public.email_suppressions (
  email text primary key,
  reason text not null default 'unsubscribe',
  source text not null default 'biz3x',
  created_at timestamptz not null default now()
);
create table if not exists public.email_unsubscribe_tokens (
  token_hash text primary key,
  email text not null,
  created_at timestamptz not null default now(),
  used_at timestamptz
);
create index if not exists email_unsubscribe_tokens_email_idx on public.email_unsubscribe_tokens(email);
alter table public.email_suppressions enable row level security;
alter table public.email_unsubscribe_tokens enable row level security;
revoke all on public.email_suppressions from anon, authenticated;
revoke all on public.email_unsubscribe_tokens from anon, authenticated;
grant select, insert, update on public.email_suppressions to service_role;
grant select, insert, update on public.email_unsubscribe_tokens to service_role;
