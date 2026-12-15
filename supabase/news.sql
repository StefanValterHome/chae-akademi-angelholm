-- ============================================================================
-- Tillägg för Klubbnyheter utan deploy (publiceras i Instruktörsvy -> Nyheter)
-- Kör detta en gång i Supabase SQL Editor (>_):
-- ============================================================================

create table if not exists public.club_news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text not null,
  category text not null default 'Klubb',
  link text,
  link_label text,
  published_at date not null default current_date,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.club_news enable row level security;

drop policy if exists "Anyone can read club news" on public.club_news;
create policy "Anyone can read club news"
  on public.club_news for select
  using (true);

drop policy if exists "Staff can insert club news" on public.club_news;
create policy "Staff can insert club news"
  on public.club_news for insert
  with check (public.current_user_role() in ('instructor', 'admin'));

drop policy if exists "Staff can update club news" on public.club_news;
create policy "Staff can update club news"
  on public.club_news for update
  using (public.current_user_role() in ('instructor', 'admin'))
  with check (public.current_user_role() in ('instructor', 'admin'));

drop policy if exists "Staff can delete club news" on public.club_news;
create policy "Staff can delete club news"
  on public.club_news for delete
  using (public.current_user_role() in ('instructor', 'admin'));

grant select on public.club_news to anon, authenticated;
grant insert, update, delete on public.club_news to authenticated;

-- Lägg in ett första välkomstinlägg om tabellen är tom
insert into public.club_news (title, summary, category, link, link_label, published_at)
select
  'Chae Akademi är nu live med mönstervideos, tävlingsregler & graderingsprov!',
  'Nu kan alla medlemmar träna koreanska glosor, titta på samtliga Poomsae-filmer (9,5 Gup–9:e Dan), läsa WT:s tävlingsregler och göra riktiga graderingsprov online.',
  'Akademi',
  '#/prov',
  'Gå till Graderingsprov →',
  '2026-12-15'
where not exists (select 1 from public.club_news);
