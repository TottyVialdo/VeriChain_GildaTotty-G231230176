-- ============================================================
-- RLS ketat: hanya issuer terdaftar yang boleh terbit / cabut
-- Jalankan SETELAH authorized-issuers.sql
-- ============================================================

alter table public.diplomas enable row level security;

drop policy if exists "public_insert_diplomas" on public.diplomas;
drop policy if exists "anon insert diplomas" on public.diplomas;

create policy "authorized_insert_diplomas"
  on public.diplomas
  for insert
  to public
  with check (
    exists (
      select 1
      from public.authorized_issuers ai
      where ai.wallet_address = issuer
        and ai.active = true
    )
  );

drop policy if exists "authorized_revoke_diplomas" on public.diplomas;

create policy "authorized_revoke_diplomas"
  on public.diplomas
  for update
  to public
  using (
    exists (
      select 1
      from public.authorized_issuers ai
      where ai.wallet_address = issuer
        and ai.active = true
    )
  )
  with check (status = 'revoked');

-- Select tetap publik untuk verifikasi
drop policy if exists "public_select_diplomas" on public.diplomas;
drop policy if exists "anon select diplomas" on public.diplomas;

create policy "public_select_diplomas"
  on public.diplomas
  for select
  to public
  using (true);
