import { supabase } from "@/lib/supabase";

const TABLE = "authorized_issuers";

export type AuthorizedIssuer = {
  walletAddress: string;
  universityName: string;
  label: string;
  active: boolean;
  isAdmin: boolean;
  createdAt?: string;
};

type IssuerRow = {
  wallet_address: string;
  university_name: string;
  label: string | null;
  active: boolean;
  is_admin: boolean;
  created_at?: string;
};

function rowToIssuer(row: IssuerRow): AuthorizedIssuer {
  return {
    walletAddress: row.wallet_address,
    universityName: row.university_name,
    label: row.label ?? "",
    active: row.active,
    isAdmin: row.is_admin ?? false,
    createdAt: row.created_at,
  };
}

function envAdminWallets(): string[] {
  const raw = import.meta.env.VITE_ADMIN_WALLETS?.trim();
  if (!raw) return [];
  return raw.split(",").map((s) => s.trim()).filter(Boolean);
}

export async function isAdminWallet(
  walletAddress: string,
): Promise<boolean> {
  const wallet = walletAddress.trim();
  if (!wallet) return false;

  if (envAdminWallets().includes(wallet)) return true;

  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select("is_admin, active")
      .eq("wallet_address", wallet)
      .maybeSingle();

    if (error) {
      console.warn("Admin check error (table might not exist):", error.message);
      // Return false jika tabel belum ada, jangan throw error
      return false;
    }

    return Boolean(data?.active && data?.is_admin);
  } catch (err) {
    console.warn("Admin check exception:", err);
    return false;
  }
}

export async function isAuthorizedIssuer(
  walletAddress: string,
): Promise<{ authorized: boolean; issuer: AuthorizedIssuer | null; error: Error | null }> {
  const wallet = walletAddress.trim();
  if (!wallet) {
    return { authorized: false, issuer: null, error: null };
  }

  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select("wallet_address, university_name, label, active, is_admin, created_at")
      .eq("wallet_address", wallet)
      .eq("active", true)
      .maybeSingle();

    if (error) {
      console.warn("Issuer check error (table might not exist):", error.message);
      return {
        authorized: false,
        issuer: null,
        error: null, // Don't throw error if table doesn't exist
      };
    }

    if (!data) {
      return { authorized: false, issuer: null, error: null };
    }

    return {
      authorized: true,
      issuer: rowToIssuer(data as IssuerRow),
      error: null,
    };
  } catch (err) {
    console.warn("Issuer check exception:", err);
    return {
      authorized: false,
      issuer: null,
      error: null,
    };
  }
}

export async function listIssuers(): Promise<{
  data: AuthorizedIssuer[];
  error: Error | null;
}> {
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select("wallet_address, university_name, label, active, is_admin, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      console.warn("List issuers error (table might not exist):", error.message);
      return { data: [], error: null }; // Return empty array, don't throw
    }

    return {
      data: (data as IssuerRow[]).map(rowToIssuer),
      error: null,
    };
  } catch (err) {
    console.warn("List issuers exception:", err);
    return { data: [], error: null };
  }
}

export type UpsertIssuerInput = {
  walletAddress: string;
  universityName: string;
  label: string;
  active: boolean;
  isAdmin: boolean;
};

export async function upsertIssuer(
  input: UpsertIssuerInput,
): Promise<{ data: AuthorizedIssuer | null; error: Error | null }> {
  const row = {
    wallet_address: input.walletAddress.trim(),
    university_name: input.universityName.trim(),
    label: input.label.trim(),
    active: input.active,
    is_admin: input.isAdmin,
  };

  const { data, error } = await supabase
    .from(TABLE)
    .upsert(row, { onConflict: "wallet_address" })
    .select()
    .single();

  if (error) {
    let hint = "";
    if (error.message.toLowerCase().includes("row-level security")) {
      hint = " Jalankan supabase/add-is-admin.sql di SQL Editor.";
    }
    return { data: null, error: new Error(error.message + hint) };
  }

  return { data: rowToIssuer(data as IssuerRow), error: null };
}

export async function setIssuerActive(
  walletAddress: string,
  active: boolean,
): Promise<{ error: Error | null }> {
  const { error } = await supabase
    .from(TABLE)
    .update({ active })
    .eq("wallet_address", walletAddress.trim());

  if (error) {
    return { error: new Error(error.message) };
  }
  return { error: null };
}

export async function deleteIssuer(
  walletAddress: string,
): Promise<{ error: Error | null }> {
  const { error } = await supabase
    .from(TABLE)
    .delete()
    .eq("wallet_address", walletAddress.trim());

  if (error) {
    return { error: new Error(error.message) };
  }
  return { error: null };
}

export async function registerIssuer(
  walletAddress: string,
  universityName: string,
): Promise<{ data: AuthorizedIssuer | null; error: Error | null }> {
  try {
    const row = {
      wallet_address: walletAddress.trim(),
      university_name: universityName.trim() || "Universitas (Tidak Ditentukan)",
      label: "Self-Registered Issuer",
      active: true,
      is_admin: false,
    };

    const { data, error } = await supabase
      .from(TABLE)
      .insert(row)
      .select()
      .single();

    if (error) {
      console.warn("Register issuer error:", error.message);
      return { data: null, error: new Error(error.message) };
    }

    return { data: rowToIssuer(data as IssuerRow), error: null };
  } catch (err) {
    console.warn("Register issuer exception:", err);
    return { data: null, error: new Error(String(err)) };
  }
}

export async function registerAdmin(
  walletAddress: string,
  universityName: string,
  label: string,
  active: boolean,
): Promise<{ data: AuthorizedIssuer | null; error: Error | null }> {
  try {
    const { data, error } = await supabase.rpc("register_admin", {
      p_wallet_address: walletAddress.trim(),
      p_university_name: universityName.trim(),
      p_label: label.trim() || "Admin Penerbitan Ijazah",
      p_active: active,
      p_is_admin: true,
    });

    if (error) {
      console.warn("Register admin error:", error.message);
      return { data: null, error: new Error(error.message) };
    }

    if (data?.error) {
      console.warn("Register admin function error:", data.message);
      return { data: null, error: new Error(data.message) };
    }

    return { data: rowToIssuer(data as IssuerRow), error: null };
  } catch (err) {
    console.warn("Register admin exception:", err);
    return { data: null, error: new Error(String(err)) };
  }
}
