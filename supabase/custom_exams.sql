-- ============================================================================
-- Chae Akademi – Ängelholms Taekwondoklubb
-- Taggar för elever & Skapa graderingsprov (från 9 Gup och uppåt)
-- ============================================================================

create schema if not exists private;

-- 1. Student tags (t.ex. "Gradering VT 2027")
create table if not exists public.student_tags (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(trim(name)) > 0),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_student_tags_created_by on public.student_tags(created_by);

-- 2. Koppling mellan elever och taggar
create table if not exists public.user_tags (
  tag_id uuid not null references public.student_tags(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  assigned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (tag_id, user_id)
);

create index if not exists idx_user_tags_user_id on public.user_tags(user_id);
create index if not exists idx_user_tags_assigned_by on public.user_tags(assigned_by);

-- 3. Skapade graderingsprov (från 9 Gup eller anpassat efter elevens GUP)
create table if not exists public.custom_exams (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  grade_id text,
  adapt_to_student_grade boolean not null default false,
  question_count integer not null default 25 check (question_count between 10 and 100),
  pass_percent integer not null default 70 check (pass_percent between 50 and 100),
  include_kyorugi boolean not null default false,
  include_poomsae boolean not null default false,
  include_kukkiwon boolean not null default false,
  club_ratio integer not null default 50 check (club_ratio between 20 and 100),
  restrict_access boolean not null default true,
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (adapt_to_student_grade = true or grade_id is not null)
);

create index if not exists idx_custom_exams_created_by on public.custom_exams(created_by);
create index if not exists idx_custom_exams_active_created on public.custom_exams(is_active, created_at desc);

-- 4. Provtillgång via taggar
create table if not exists public.custom_exam_tags (
  exam_id uuid not null references public.custom_exams(id) on delete cascade,
  tag_id uuid not null references public.student_tags(id) on delete cascade,
  primary key (exam_id, tag_id)
);

create index if not exists idx_custom_exam_tags_tag_id on public.custom_exam_tags(tag_id);

-- 5. Provtillgång via enskilda personer
create table if not exists public.custom_exam_users (
  exam_id uuid not null references public.custom_exams(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  primary key (exam_id, user_id)
);

create index if not exists idx_custom_exam_users_user_id on public.custom_exam_users(user_id);

-- 6. Koppla exam_results till skapade graderingsprov
alter table public.exam_results
  add column if not exists custom_exam_id uuid references public.custom_exams(id) on delete set null,
  add column if not exists exam_name text;

create index if not exists idx_exam_results_custom_exam_id on public.exam_results(custom_exam_id);

-- 7. Hjälpfunktion i ej exponerad schema för behörighetskontroll
create or replace function private.user_has_custom_exam_access(p_exam_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.custom_exams ce
    where ce.id = p_exam_id
      and ce.is_active = true
      and (
        (
          ce.restrict_access = false
          and exists (
            select 1 from public.profiles p
            where p.id = (select auth.uid())
              and p.role in ('member', 'senior', 'instructor', 'admin')
          )
        )
        or exists (
          select 1 from public.custom_exam_users ceu
          where ceu.exam_id = ce.id
            and ceu.user_id = (select auth.uid())
        )
        or exists (
          select 1
          from public.custom_exam_tags cet
          join public.user_tags ut on ut.tag_id = cet.tag_id
          where cet.exam_id = ce.id
            and ut.user_id = (select auth.uid())
        )
      )
  );
$$;

revoke all on function private.user_has_custom_exam_access(uuid) from public;
grant usage on schema private to authenticated;
grant execute on function private.user_has_custom_exam_access(uuid) to authenticated;

-- 8. Row Level Security
alter table public.student_tags enable row level security;
alter table public.user_tags enable row level security;
alter table public.custom_exams enable row level security;
alter table public.custom_exam_tags enable row level security;
alter table public.custom_exam_users enable row level security;

drop policy if exists "Staff read all tags or users read own tags" on public.student_tags;
create policy "Staff read all tags or users read own tags"
  on public.student_tags for select
  to authenticated
  using (
    public.current_user_role() in ('instructor', 'admin')
    or exists (
      select 1 from public.user_tags ut
      where ut.tag_id = id and ut.user_id = (select auth.uid())
    )
  );

drop policy if exists "Staff manage student tags" on public.student_tags;
create policy "Staff manage student tags"
  on public.student_tags for insert
  to authenticated
  with check (public.current_user_role() in ('instructor', 'admin'));

drop policy if exists "Staff update student tags" on public.student_tags;
create policy "Staff update student tags"
  on public.student_tags for update
  to authenticated
  using (public.current_user_role() in ('instructor', 'admin'))
  with check (public.current_user_role() in ('instructor', 'admin'));

drop policy if exists "Staff delete student tags" on public.student_tags;
create policy "Staff delete student tags"
  on public.student_tags for delete
  to authenticated
  using (public.current_user_role() in ('instructor', 'admin'));

drop policy if exists "Users read own tags or staff read all" on public.user_tags;
create policy "Users read own tags or staff read all"
  on public.user_tags for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or public.current_user_role() in ('instructor', 'admin')
  );

drop policy if exists "Staff insert user tags" on public.user_tags;
create policy "Staff insert user tags"
  on public.user_tags for insert
  to authenticated
  with check (public.current_user_role() in ('instructor', 'admin'));

drop policy if exists "Staff delete user tags" on public.user_tags;
create policy "Staff delete user tags"
  on public.user_tags for delete
  to authenticated
  using (public.current_user_role() in ('instructor', 'admin'));

drop policy if exists "Staff or authorized students read custom exams" on public.custom_exams;
create policy "Staff or authorized students read custom exams"
  on public.custom_exams for select
  to authenticated
  using (
    public.current_user_role() in ('instructor', 'admin')
    or private.user_has_custom_exam_access(id)
  );

drop policy if exists "Staff insert custom exams" on public.custom_exams;
create policy "Staff insert custom exams"
  on public.custom_exams for insert
  to authenticated
  with check (public.current_user_role() in ('instructor', 'admin'));

drop policy if exists "Staff update custom exams" on public.custom_exams;
create policy "Staff update custom exams"
  on public.custom_exams for update
  to authenticated
  using (public.current_user_role() in ('instructor', 'admin'))
  with check (public.current_user_role() in ('instructor', 'admin'));

drop policy if exists "Staff delete custom exams" on public.custom_exams;
create policy "Staff delete custom exams"
  on public.custom_exams for delete
  to authenticated
  using (public.current_user_role() in ('instructor', 'admin'));

drop policy if exists "Staff manage custom exam tags select" on public.custom_exam_tags;
create policy "Staff manage custom exam tags select"
  on public.custom_exam_tags for select
  to authenticated
  using (public.current_user_role() in ('instructor', 'admin'));

drop policy if exists "Staff manage custom exam tags insert" on public.custom_exam_tags;
create policy "Staff manage custom exam tags insert"
  on public.custom_exam_tags for insert
  to authenticated
  with check (public.current_user_role() in ('instructor', 'admin'));

drop policy if exists "Staff manage custom exam tags delete" on public.custom_exam_tags;
create policy "Staff manage custom exam tags delete"
  on public.custom_exam_tags for delete
  to authenticated
  using (public.current_user_role() in ('instructor', 'admin'));

drop policy if exists "Staff manage custom exam users select" on public.custom_exam_users;
create policy "Staff manage custom exam users select"
  on public.custom_exam_users for select
  to authenticated
  using (
    public.current_user_role() in ('instructor', 'admin')
    or (select auth.uid()) = user_id
  );

drop policy if exists "Staff manage custom exam users insert" on public.custom_exam_users;
create policy "Staff manage custom exam users insert"
  on public.custom_exam_users for insert
  to authenticated
  with check (public.current_user_role() in ('instructor', 'admin'));

drop policy if exists "Staff manage custom exam users delete" on public.custom_exam_users;
create policy "Staff manage custom exam users delete"
  on public.custom_exam_users for delete
  to authenticated
  using (public.current_user_role() in ('instructor', 'admin'));

drop policy if exists "Users insert own exam results" on public.exam_results;
create policy "Users insert own exam results"
  on public.exam_results for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and (
      result_type = 'quiz'
      or public.current_user_role() in ('member', 'senior', 'instructor', 'admin')
      or (custom_exam_id is not null and private.user_has_custom_exam_access(custom_exam_id))
    )
  );

grant select, insert, update, delete on public.student_tags to authenticated;
grant select, insert, delete on public.user_tags to authenticated;
grant select, insert, update, delete on public.custom_exams to authenticated;
grant select, insert, delete on public.custom_exam_tags to authenticated;
grant select, insert, delete on public.custom_exam_users to authenticated;

-- 9. Instruktörsadministrerade prov (för registrerad elev eller fritextnamn på plats)
alter table public.exam_results
  add column if not exists guest_name text,
  add column if not exists administered_by uuid references auth.users(id) on delete set null;

create index if not exists idx_exam_results_administered_by on public.exam_results(administered_by);

create or replace function private.user_has_completed_custom_exam(p_exam_id uuid, p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.exam_results er
    where er.custom_exam_id = p_exam_id
      and er.user_id = p_user_id
      and er.guest_name is null
  );
$$;

revoke all on function private.user_has_completed_custom_exam(uuid, uuid) from public;
grant execute on function private.user_has_completed_custom_exam(uuid, uuid) to authenticated;

drop policy if exists "Users insert own exam results" on public.exam_results;
create policy "Users insert own exam results"
  on public.exam_results for insert
  to authenticated
  with check (
    public.current_user_role() in ('instructor', 'admin')
    or (
      (select auth.uid()) = user_id
      and (
        result_type = 'quiz'
        or (
          custom_exam_id is null
          and public.current_user_role() in ('member', 'senior', 'instructor', 'admin')
        )
        or (
          custom_exam_id is not null
          and private.user_has_custom_exam_access(custom_exam_id)
          and not private.user_has_completed_custom_exam(custom_exam_id, (select auth.uid()))
        )
      )
    )
  );

