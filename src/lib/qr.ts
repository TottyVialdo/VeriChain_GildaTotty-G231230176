const VERIFY_PREFIX = "VERICHAIN:VERIFY:";

/** URL verifikasi untuk QR (buka langsung halaman utama). */
export function buildVerifyUrl(diplomaId: string): string {
  const base =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://verichain.local";
  return `${base}/?v=${encodeURIComponent(diplomaId.trim())}`;
}

/** Payload ringkas untuk QR (fallback tanpa URL penuh). */
export function buildQrPayload(diplomaId: string): string {
  return `${VERIFY_PREFIX}${diplomaId.trim()}`;
}

/** Ambil nomor ijazah dari hasil scan QR atau URL. */
export function parseQrPayload(raw: string): string | null {
  const text = raw.trim();
  if (!text) return null;

  if (text.startsWith(VERIFY_PREFIX)) {
    const id = text.slice(VERIFY_PREFIX.length).trim();
    return id || null;
  }

  try {
    const url = new URL(text);
    const fromParam =
      url.searchParams.get("v") ??
      url.searchParams.get("verify") ??
      url.searchParams.get("id");
    if (fromParam?.trim()) return fromParam.trim();
  } catch {
    /* bukan URL */
  }

  if (/^[a-zA-Z0-9._-]{3,64}$/.test(text)) {
    return text;
  }

  return null;
}
