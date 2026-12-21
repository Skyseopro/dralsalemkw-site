-- Content for dralsalemkw.com. One row (id = 1) holds every edited field as JSON;
-- fields not in it show the defaults written in index.html.
create table if not exists public.site_content (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Who may edit: add the doctor's (or your) auth user id here after creating the user.
create table if not exists public.site_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.site_content enable row level security;
alter table public.site_admins enable row level security;

create or replace function public.is_site_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.site_admins where user_id = auth.uid());
$$;

create policy "public read content" on public.site_content for select using (true);
create policy "admins insert content" on public.site_content for insert to authenticated with check (public.is_site_admin());
create policy "admins update content" on public.site_content for update to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
create policy "admins see themselves" on public.site_admins for select to authenticated using (user_id = auth.uid());

-- Photo storage: public read, admin write.
insert into storage.buckets (id, name, public) values ('site', 'site', true) on conflict (id) do nothing;
create policy "admins upload site files" on storage.objects for insert to authenticated with check (bucket_id = 'site' and public.is_site_admin());
create policy "admins update site files" on storage.objects for update to authenticated using (bucket_id = 'site' and public.is_site_admin());
create policy "admins delete site files" on storage.objects for delete to authenticated using (bucket_id = 'site' and public.is_site_admin());
