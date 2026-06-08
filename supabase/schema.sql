-- Buat tabel dari nol ATAU jalankan fix-schema.sql jika tabel sudah ada tanpa file_path.
-- Reference schema for table "diplomas" (adjust if your Dashboard schema differs).

create table if not exists public.diplomas (
  id text primary key,
  name text not null,
  university text not null default '',
  faculty text not null default '',
  major text not null default '',
  degree text not null default '',
  gpa numeric not null default 0,
  graduation_date text not null default '',
  issued_at timestamptz not null default now(),
  hash text not null,
  tx_hash text not null,
  block_number bigint not null default 0,
  issuer text not null default '',
  status text not null default 'valid' check (status in ('valid', 'revoked')),
  file_path text not null default ''
);

alter table public.diplomas enable row level security;

-- Storage: create bucket "ijazah-files" in Dashboard (public or with RLS below).
