-- ============================================================================
-- Tillägg för konfigurerbara Dan-prov (Huvudinstruktör Stefan ställer in)
-- Kör detta en gång i Supabase SQL Editor (>_):
-- ============================================================================

create table if not exists public.exam_settings (
  grade_id text primary key,
  question_count integer not null default 25 check (question_count between 10 and 100),
  include_kyorugi boolean not null default true,
  include_poomsae boolean not null default true,
  include_kukkiwon boolean not null default true,
  club_ratio integer not null default 50 check (club_ratio between 20 and 100),
  updated_at timestamptz not null default now()
);

-- Standardinställningar för 1–3 Dan (25 frågor, 50% från klubben + 50% externa källor)
insert into public.exam_settings (grade_id, question_count, include_kyorugi, include_poomsae, include_kukkiwon, club_ratio)
values
  ('1-dan', 25, true, true, true, 50),
  ('2-dan', 25, true, true, true, 50),
  ('3-dan', 25, true, true, true, 50)
on conflict (grade_id) do nothing;

alter table public.exam_settings enable row level security;

drop policy if exists "Anyone can read exam settings" on public.exam_settings;
create policy "Anyone can read exam settings"
  on public.exam_settings for select
  using (true);

drop policy if exists "Only admin can update exam settings" on public.exam_settings;
create policy "Only admin can update exam settings"
  on public.exam_settings for all
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

grant select on public.exam_settings to anon, authenticated;
grant insert, update on public.exam_settings to authenticated;
