-- ============================================================================
-- Chae Akademi – Ängelholms Taekwondoklubb
-- Databasschema & säkerhetsregler (Row Level Security) för Supabase
--
-- Roller (5 nivåer):
--   'user'       = Registrerad användare (öppen för alla, quiz & framtida topplistor)
--   'member'     = Klubbmedlem (godkänd av instruktör/admin -> låser upp Graderingsprov)
--   'senior'     = Avancerad medlem / Hjälpinstruktör
--   'instructor' = Instruktör (ser alla provresultat + kan godkänna klubbmedlemmar)
--   'admin'      = Huvudinstruktör / Stefan (full behörighet inkl. hantera instruktörer)
--
-- Kör hela detta skript en gång i Supabase:
--   SQL Editor -> New query -> Klistra in -> Run
-- ============================================================================

-- 1. Profiler (kopplad 1-till-1 med auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  current_grade text not null default '9-5-gup',
  role text not null default 'user'
    check (role in ('user', 'member', 'senior', 'instructor', 'admin')),
  org_group text not null default 'Chae Akademi',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Sparade graderingsprov & övningsquiz (förberett för topplistor)
create table if not exists public.exam_results (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  result_type text not null default 'exam' check (result_type in ('exam', 'quiz')),
  grade_id text not null,
  grade_code text not null,
  grade_name text not null,
  score integer not null check (score >= 0),
  total integer not null check (total > 0),
  percent integer not null check (percent >= 0 and percent <= 100),
  passed boolean not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_exam_results_user on public.exam_results(user_id, created_at desc);
create index if not exists idx_exam_results_grade on public.exam_results(result_type, grade_id, created_at desc);

-- 3. Hjälpfunktion för rollkontroll (SECURITY DEFINER undviker RLS-rekursion)
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- 4. Trigger: skapa profil automatiskt när ny användare registrerar sig
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_grade text;
begin
  v_name := coalesce(
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'name',
    split_part(new.email, '@', 1)
  );
  v_grade := coalesce(new.raw_user_meta_data->>'current_grade', '9-5-gup');

  insert into public.profiles (id, email, full_name, current_grade, role)
  values (new.id, new.email, v_name, v_grade, 'user')
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5. Rollhantering:
--    - Admin (Stefan) kan sätta alla 5 roller (inkl. utse/ta bort instruktörer).
--    - Instruktör kan godkänna nya medlemmar mellan 'user', 'member' och 'senior'.
create or replace function public.set_user_role(target_user_id uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_caller_role text;
  v_target_role text;
begin
  v_caller_role := public.current_user_role();

  if v_caller_role not in ('instructor', 'admin') then
    raise exception 'Endast instruktör eller huvudinstruktör kan ändra roller.';
  end if;

  if new_role not in ('user', 'member', 'senior', 'instructor', 'admin') then
    raise exception 'Ogiltig roll: %', new_role;
  end if;

  select role into v_target_role from public.profiles where id = target_user_id;

  if v_caller_role = 'instructor' then
    if new_role not in ('user', 'member', 'senior') or v_target_role in ('instructor', 'admin') then
      raise exception 'Endast huvudinstruktör (admin) kan ändra instruktörs- eller adminroller.';
    end if;
  end if;

  if target_user_id = auth.uid() and new_role <> 'admin' then
    raise exception 'Du kan inte ta bort din egen admin-behörighet.';
  end if;

  update public.profiles
  set role = new_role, updated_at = now()
  where id = target_user_id;
end;
$$;

-- 6. Aktivera Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.exam_results enable row level security;

-- Profiler: Användaren ser sin egen profil; instruktörer & admin ser alla profiler
drop policy if exists "Users read own profile or staff read all" on public.profiles;
create policy "Users read own profile or staff read all"
  on public.profiles for select
  using (
    auth.uid() = id
    or public.current_user_role() in ('instructor', 'admin')
  );

-- Profiler: Användaren kan uppdatera sitt eget namn & bälte (men aldrig sin egen roll!)
drop policy if exists "Users update own non-role fields" on public.profiles;
create policy "Users update own non-role fields"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = public.current_user_role()
  );

-- Resultat: Användaren ser sina egna; instruktörer & admin ser allas
drop policy if exists "Users read own exams or staff read all" on public.exam_results;
create policy "Users read own exams or staff read all"
  on public.exam_results for select
  using (
    auth.uid() = user_id
    or public.current_user_role() in ('instructor', 'admin')
  );

-- Resultat: Alla inloggade kan spara övningsquiz; endast Klubbmedlem och uppåt kan spara officiella Graderingsprov
drop policy if exists "Users insert own exam results" on public.exam_results;
create policy "Users insert own exam results"
  on public.exam_results for insert
  with check (
    auth.uid() = user_id
    and (
      result_type = 'quiz'
      or public.current_user_role() in ('member', 'senior', 'instructor', 'admin')
    )
  );

-- 7. Bevilja API-behörighet (RLS styr fortfarande exakt vilka rader varje roll får se/ändra)
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert on public.exam_results to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.current_user_role() to authenticated;
grant execute on function public.set_user_role(uuid, text) to authenticated;

-- ============================================================================
-- 8. SÄTT STEFAN SOM HUVUDINSTRUKTÖR (ADMIN)
-- Kör denna rad efter att du loggat in första gången, med din e-post:
-- ============================================================================
-- update public.profiles set role = 'admin' where lower(email) = lower('din.epost@exempel.se');
