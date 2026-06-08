-- ============================================================
-- Kampus / issuer terotorisasi (wallet Phantom)
-- Jalankan di Supabase SQL Editor SETELAH schema.sql
-- ============================================================

create table if not exists public.authorized_issuers (
  wallet_address text primary key,
  university_name text not null,
  label text default '',
  active boolean not null default true,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.authorized_issuers enable row level security;

drop policy if exists "public_select_authorized_issuers" on public.authorized_issuers;
create policy "public_select_authorized_issuers"
  on public.authorized_issuers
  for select
  to public
  using (true);

-- Ganti alamat di bawah dengan wallet Phantom kamu (Devnet)
insert into public.authorized_issuers (wallet_address, university_name, label, active, is_admin)
values (
  'AY7AEsbiskTDEvjRSZNDN1mVtnWYydGAY9BJMKYqgdZf',
  'UNIVERSITAS SEMARANG',
  'Admin Penerbitan Ijazah',
  true,
  true
)
on conflict (wallet_address) do update set
  university_name = excluded.university_name,
  label = excluded.label,
  active = excluded.active,
  is_admin = excluded.is_admin;
