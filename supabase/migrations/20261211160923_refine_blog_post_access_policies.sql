drop policy if exists "Published blog posts are publicly readable" on public.blog_posts;
drop policy if exists "Biz3X admins can manage blog posts" on public.blog_posts;

create policy "Published blog posts are publicly readable"
  on public.blog_posts for select to anon
  using (status = 'published' and published_at is not null and published_at <= now());

create policy "Published and admin blog posts are readable"
  on public.blog_posts for select to authenticated
  using (
    (status = 'published' and published_at is not null and published_at <= now())
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid())
        and p.role in ('owner','admin')
        and p.account_status = 'active'
    )
  );

create policy "Biz3X admins can create blog posts"
  on public.blog_posts for insert to authenticated
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid())
        and p.role in ('owner','admin')
        and p.account_status = 'active'
    )
  );

create policy "Biz3X admins can update blog posts"
  on public.blog_posts for update to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid())
        and p.role in ('owner','admin')
        and p.account_status = 'active'
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid())
        and p.role in ('owner','admin')
        and p.account_status = 'active'
    )
  );

create policy "Biz3X admins can delete blog posts"
  on public.blog_posts for delete to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid())
        and p.role in ('owner','admin')
        and p.account_status = 'active'
    )
  );
