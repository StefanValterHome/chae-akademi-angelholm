-- ============================================================================
-- Chae Akademi – Ängelholms Taekwondoklubb
-- Personmappar från Google Drive -> Mina Sidor (skyddat med RLS + privat Storage)
--
-- Nyckel:
--   - drive_folder_id (oföränderligt Google Drive-ID, tål namnbyte på mapp)
--   - drive_file_id   (oföränderligt Google Drive-ID per fil)
--
-- Behörigheter:
--   - Elev (inloggad): ser ENDAST sin egen kopplade mapp & dess filer.
--   - Instruktör: ser ALLA mappar & filer, kan EJ ändra koppling till användare.
--   - Admin (Stefan): ser ALLA mappar & filer + enda rollen som kan koppla/avkoppla
--     en Drive-mapp mot ett inloggat användarkonto.
--   - Oinloggad (anon): ingen åtkomst alls (varken tabeller eller Storage).
-- ============================================================================

create schema if not exists private;

-- 1. Personmappar (nyckel = Google Drive folder ID)
create table if not exists public.person_folders (
  drive_folder_id text primary key,
  folder_name text not null check (char_length(trim(folder_name)) > 0),
  user_id uuid references public.profiles(id) on delete set null,
  linked_by uuid references auth.users(id) on delete set null,
  linked_at timestamptz,
  last_synced_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_person_folders_user_id on public.person_folders(user_id);
create index if not exists idx_person_folders_linked_by on public.person_folders(linked_by);
create index if not exists idx_person_folders_name on public.person_folders(folder_name);

-- 2. Filer inuti personmappar (grupperade i images / documents / evaluations)
create table if not exists public.person_files (
  drive_file_id text primary key,
  drive_folder_id text not null references public.person_folders(drive_folder_id) on delete cascade,
  file_name text not null check (char_length(trim(file_name)) > 0),
  mime_type text not null,
  file_group text not null check (file_group in ('images', 'documents', 'evaluations', 'evaluation_media')),
  relative_path text not null,
  storage_path text not null unique,
  size_bytes bigint not null default 0 check (size_bytes >= 0),
  drive_modified_at timestamptz,
  synced_at timestamptz not null default now()
);

create index if not exists idx_person_files_folder_group
  on public.person_files(drive_folder_id, file_group, file_name);

-- 3. Privat hjälpfunktion för läsbehörighet (används av både tabell- och Storage-RLS)
create or replace function private.can_read_person_folder(p_drive_folder_id text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    (select auth.uid()) is not null
    and (
      exists (
        select 1
        from public.profiles p
        where p.id = (select auth.uid())
          and p.role in ('instructor', 'admin')
      )
      or exists (
        select 1
        from public.person_folders pf
        where pf.drive_folder_id = p_drive_folder_id
          and pf.user_id = (select auth.uid())
      )
    );
$$;

revoke all on function private.can_read_person_folder(text) from public;
grant usage on schema private to authenticated;
grant execute on function private.can_read_person_folder(text) to authenticated;

-- 4. Tabellrättigheter (ingen åtkomst för anon)
revoke all on public.person_folders, public.person_files from anon;
grant select, insert, update, delete on public.person_folders, public.person_files to authenticated;
grant all on public.person_folders, public.person_files to service_role;

-- 5. Row Level Security på person_folders
alter table public.person_folders enable row level security;

drop policy if exists "person_folders_select_owner_or_staff" on public.person_folders;
create policy "person_folders_select_owner_or_staff"
  on public.person_folders for select
  to authenticated
  using (
    public.current_user_role() in ('instructor', 'admin')
    or user_id = (select auth.uid())
  );

drop policy if exists "person_folders_insert_admin" on public.person_folders;
create policy "person_folders_insert_admin"
  on public.person_folders for insert
  to authenticated
  with check (public.current_user_role() = 'admin');

drop policy if exists "person_folders_update_admin" on public.person_folders;
create policy "person_folders_update_admin"
  on public.person_folders for update
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

drop policy if exists "person_folders_delete_admin" on public.person_folders;
create policy "person_folders_delete_admin"
  on public.person_folders for delete
  to authenticated
  using (public.current_user_role() = 'admin');

-- 6. Row Level Security på person_files
alter table public.person_files enable row level security;

drop policy if exists "person_files_select_owner_or_staff" on public.person_files;
create policy "person_files_select_owner_or_staff"
  on public.person_files for select
  to authenticated
  using (private.can_read_person_folder(drive_folder_id));

drop policy if exists "person_files_insert_admin" on public.person_files;
create policy "person_files_insert_admin"
  on public.person_files for insert
  to authenticated
  with check (public.current_user_role() = 'admin');

drop policy if exists "person_files_update_admin" on public.person_files;
create policy "person_files_update_admin"
  on public.person_files for update
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

drop policy if exists "person_files_delete_admin" on public.person_files;
create policy "person_files_delete_admin"
  on public.person_files for delete
  to authenticated
  using (public.current_user_role() = 'admin');

-- 7. Privat Storage-bucket för personfiler (public = false)
insert into storage.buckets (id, name, public, file_size_limit)
values ('person-files', 'person-files', false, 52428800)
on conflict (id) do update
  set public = false,
      file_size_limit = 52428800;

-- Storage RLS: objektspaths har formatet '<drive_folder_id>/<drive_file_id>.<ext>'
drop policy if exists "person_files_storage_select" on storage.objects;
create policy "person_files_storage_select"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'person-files'
    and private.can_read_person_folder((storage.foldername(name))[1])
  );

drop policy if exists "person_files_storage_insert_admin" on storage.objects;
create policy "person_files_storage_insert_admin"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'person-files'
    and public.current_user_role() = 'admin'
  );

drop policy if exists "person_files_storage_update_admin" on storage.objects;
create policy "person_files_storage_update_admin"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'person-files'
    and public.current_user_role() = 'admin'
  )
  with check (
    bucket_id = 'person-files'
    and public.current_user_role() = 'admin'
  );

drop policy if exists "person_files_storage_delete_admin" on storage.objects;
create policy "person_files_storage_delete_admin"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'person-files'
    and public.current_user_role() = 'admin'
  );
