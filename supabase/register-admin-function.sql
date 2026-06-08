-- Supabase PostgreSQL Function untuk register admin
-- Jalankan ini di Supabase SQL Editor

create or replace function public.register_admin(
  p_wallet_address text,
  p_university_name text,
  p_label text,
  p_active boolean,
  p_is_admin boolean
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_result json;
begin
  -- Insert atau update issuer sebagai admin
  insert into public.authorized_issuers (
    wallet_address,
    university_name,
    label,
    active,
    is_admin,
    created_at
  ) values (
    p_wallet_address,
    p_university_name,
    p_label,
    p_active,
    p_is_admin,
    now()
  )
  on conflict (wallet_address) do update
  set
    university_name = p_university_name,
    label = p_label,
    active = p_active,
    is_admin = p_is_admin
  returning row_to_json(authorized_issuers.*) into v_result;

  return v_result;
exception when others then
  return json_build_object(
    'error', true,
    'message', SQLERRM
  );
end;
$$;

-- Grant execute permission ke public
grant execute on function public.register_admin(text, text, text, boolean, boolean) to public;
