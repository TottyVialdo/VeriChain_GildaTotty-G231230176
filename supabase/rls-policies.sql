-- ============================================================
-- Jalankan SEMUA script ini di Supabase Dashboard → SQL Editor
-- Project: nnvxbxkzbcjpukyijfaw
-- Bucket: ijazah-files (sesuaikan jika beda di .env)
-- ============================================================

-- ---------- Tabel diplomas ----------
alter table public.diplomas enable row level security;

drop policy if exists "anon insert diplomas" on public.diplomas;
drop policy if exists "anon select diplomas" on public.diplomas;
drop policy if exists "public_insert_diplomas" on public.diplomas;
drop policy if exists "public_select_diplomas" on public.diplomas;

create policy "public_insert_diplomas"
  on public.diplomas
  for insert
  to public
  with check (true);

create policy "public_select_diplomas"
  on public.diplomas
  for select
  to public
  using (true);

-- ---------- Storage bucket ijazah-files ----------
-- Pastikan bucket sudah dibuat: Dashboard → Storage → New bucket

drop policy if exists "anon upload ijazah" on storage.objects;
drop policy if exists "anon read ijazah" on storage.objects;
drop policy if exists "public_insert_ijazah_files" on storage.objects;
drop policy if exists "public_select_ijazah_files" on storage.objects;
drop policy if exists "public_update_ijazah_files" on storage.objects;

-- Upload file (INSERT)
create policy "public_insert_ijazah_files"
  on storage.objects
  for insert
  to public
  with check (bucket_id = 'ijazah-files');

-- Baca / download file (SELECT)
create policy "public_select_ijazah_files"
  on storage.objects
  for select
  to public
  using (bucket_id = 'ijazah-files');

-- Opsional: jika pakai upsert: true nanti
create policy "public_update_ijazah_files"
  on storage.objects
  for update
  to public
  using (bucket_id = 'ijazah-files')
  with check (bucket_id = 'ijazah-files');
