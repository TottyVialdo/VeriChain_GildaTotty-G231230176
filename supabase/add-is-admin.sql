-- Kolom admin + RLS kelola issuer dari aplikasi (/admin)
-- Jalankan setelah authorized-issuers.sql

alter table public.authorized_issuers
  add column if not exists is_admin boolean not null default false;

-- Jadikan wallet seed pertama sebagai admin (sesuaikan alamat jika perlu)
update public.authorized_issuers
set is_admin = true
where wallet_address = 'GANTI_DENGAN_WALLET_PHANTOM_KAMU';

drop policy if exists "public_insert_authorized_issuers" on public.authorized_issuers;
drop policy if exists "public_update_authorized_issuers" on public.authorized_issuers;
drop policy if exists "public_delete_authorized_issuers" on public.authorized_issuers;

create policy "public_insert_authorized_issuers"
  on public.authorized_issuers
  for insert
  to public
  with check (true);

create policy "public_update_authorized_issuers"
  on public.authorized_issuers
  for update
  to public
  using (true)
  with check (true);

create policy "public_delete_authorized_issuers"
  on public.authorized_issuers
  for delete
  to public
  using (true);
