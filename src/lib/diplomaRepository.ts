import { supabase } from "@/lib/supabase";
import type { Diploma } from "@/data/diplomas";

const TABLE = "diplomas";
const BUCKET =
  import.meta.env.VITE_SUPABASE_STORAGE_BUCKET?.trim() || "ijazah-files";

export type DiplomaRow = {
  id: string;
  name: string;
  university: string;
  faculty: string;
  major: string;
  degree: string;
  gpa: number;
  graduation_date: string;
  issued_at: string;
  hash: string;
  tx_hash: string;
  block_number: number;
  issuer: string;
  status: "valid" | "revoked";
  file_path?: string;
};

export function rowToDiploma(row: DiplomaRow): Diploma {
  return {
    id: row.id,
    name: row.name,
    university: row.university,
    faculty: row.faculty,
    major: row.major,
    degree: row.degree,
    gpa: row.gpa,
    graduationDate: row.graduation_date,
    issuedAt: row.issued_at,
    hash: row.hash,
    txHash: row.tx_hash,
    blockNumber: row.block_number,
    issuer: row.issuer,
    status: row.status,
  };
}

export function diplomaToRow(
  diploma: Diploma,
  filePath: string,
): Omit<DiplomaRow, "file_path"> & { file_path: string } {
  return {
    id: diploma.id,
    name: diploma.name,
    university: diploma.university,
    faculty: diploma.faculty,
    major: diploma.major,
    degree: diploma.degree,
    gpa: diploma.gpa,
    graduation_date: diploma.graduationDate,
    issued_at: diploma.issuedAt,
    hash: diploma.hash,
    tx_hash: diploma.txHash,
    block_number: diploma.blockNumber,
    issuer: diploma.issuer,
    status: diploma.status,
    file_path: filePath,
  };
}

export async function uploadDiplomaFile(
  file: File,
  diplomaId: string,
): Promise<{ path: string | null; error: Error | null }> {
  const safeId = diplomaId.trim().replace(/[^a-zA-Z0-9_-]/g, "_");
  const path = `${safeId}/${Date.now()}-${file.name}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    upsert: false,
    contentType: file.type || undefined,
  });

  if (error) {
    console.error("Storage upload error:", error);
    const msg = error.message ?? "Upload gagal";
    const hint = msg.toLowerCase().includes("row-level security")
      ? ` Jalankan supabase/rls-policies.sql di Supabase SQL Editor (bucket: ${BUCKET}).`
      : "";
    return { path: null, error: new Error(msg + hint) };
  }

  return { path, error: null };
}

export async function insertDiploma(
  diploma: Diploma,
  filePath: string,
): Promise<{ data: Diploma | null; error: Error | null }> {
  const row = diplomaToRow(diploma, filePath);

  const { data, error } = await supabase
    .from(TABLE)
    .insert(row)
    .select()
    .single();

  if (error) {
    console.error("Database insert error:", error);
    const msg = error.message ?? "Insert gagal";
    let hint = "";
    if (msg.toLowerCase().includes("row-level security")) {
      hint = " Jalankan supabase/rls-policies.sql di SQL Editor.";
    } else if (
      msg.includes("file_path") ||
      (error as { code?: string }).code === "PGRST204"
    ) {
      hint =
        " Jalankan supabase/fix-schema.sql di SQL Editor (tambah kolom file_path).";
    }
    return { data: null, error: new Error(msg + hint) };
  }

  return { data: rowToDiploma(data as DiplomaRow), error: null };
}

export async function findDiplomaByQuery(
  query: string,
): Promise<{ data: Diploma | null; error: Error | null }> {
  const q = query.trim();
  if (!q) {
    return { data: null, error: null };
  }

  const columns = ["id", "hash", "tx_hash"] as const;

  for (const column of columns) {
    const { data, error } = await supabase
      .from(TABLE)
      .select("*")
      .eq(column, q)
      .maybeSingle();

    if (error) {
      console.error(`Query error (${column}):`, error);
      return { data: null, error: new Error(error.message) };
    }

    if (data) {
      return { data: rowToDiploma(data as DiplomaRow), error: null };
    }
  }

  return { data: null, error: null };
}

export async function revokeDiploma(
  diplomaId: string,
  issuerWallet: string,
): Promise<{ data: Diploma | null; error: Error | null }> {
  const id = diplomaId.trim();
  const issuer = issuerWallet.trim();

  const { data, error } = await supabase
    .from(TABLE)
    .update({ status: "revoked" })
    .eq("id", id)
    .eq("issuer", issuer)
    .select()
    .single();

  if (error) {
    console.error("Revoke error:", error);
    const msg = error.message ?? "Gagal mencabut ijazah";
    let hint = "";
    if (msg.toLowerCase().includes("row-level security")) {
      hint =
        " Jalankan supabase/authorized-issuers.sql dan rls-authorized.sql. Pastikan wallet kamu terdaftar.";
    }
    return { data: null, error: new Error(msg + hint) };
  }

  return { data: rowToDiploma(data as DiplomaRow), error: null };
}
