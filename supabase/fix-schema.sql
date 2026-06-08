-- Jalankan di Supabase SQL Editor jika error:
-- "Could not find the 'file_path' column of 'diplomas'"

-- Tambah kolom yang dipakai aplikasi (aman di-run berulang)
alter table public.diplomas
  add column if not exists file_path text not null default '';

-- Kolom lain (jika tabel lama belum lengkap)
alter table public.diplomas
  add column if not exists university text not null default '';
alter table public.diplomas
  add column if not exists faculty text not null default '';
alter table public.diplomas
  add column if not exists major text not null default '';
alter table public.diplomas
  add column if not exists degree text not null default '';
alter table public.diplomas
  add column if not exists gpa numeric not null default 0;
alter table public.diplomas
  add column if not exists graduation_date text not null default '';
alter table public.diplomas
  add column if not exists issued_at timestamptz not null default now();
alter table public.diplomas
  add column if not exists hash text not null default '';
alter table public.diplomas
  add column if not exists tx_hash text not null default '';
alter table public.diplomas
  add column if not exists block_number bigint not null default 0;
alter table public.diplomas
  add column if not exists issuer text not null default '';
alter table public.diplomas
  add column if not exists status text not null default 'valid';

-- Refresh schema cache PostgREST (Supabase biasanya otomatis dalam beberapa detik)
