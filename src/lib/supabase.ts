import { createClient } from "@supabase/supabase-js";

/** Supabase client expects project root URL only, e.g. https://xxx.supabase.co */
function normalizeSupabaseUrl(raw: string): string {
  return raw
    .trim()
    .replace(/\/rest\/v1\/?$/i, "")
    .replace(/\/+$/, "");
}

/** Strip quotes/newlines accidentally pasted from Dashboard */
function normalizeApiKey(raw: string): string {
  return raw.trim().replace(/^['"]|['"]$/g, "");
}

const PLACEHOLDER_PATTERNS = [
  /^paste_/i,
  /^your-/i,
  /placeholder/i,
  /^sb_secret_/i,
];

function isPlaceholderKey(key: string): boolean {
  return PLACEHOLDER_PATTERNS.some((p) => p.test(key));
}

const supabaseUrl = normalizeSupabaseUrl(
  import.meta.env.VITE_SUPABASE_URL ?? "",
);
const supabaseAnonKey = normalizeApiKey(
  import.meta.env.VITE_SUPABASE_ANON_KEY ?? "",
);

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing VITE_SUPABASE_URL atau VITE_SUPABASE_ANON_KEY di file .env — restart npm run dev setelah mengisi.",
  );
}

if (supabaseUrl.includes("your-project")) {
  throw new Error(
    "VITE_SUPABASE_URL masih placeholder. Isi dari Supabase Dashboard → Settings → API.",
  );
}

if (isPlaceholderKey(supabaseAnonKey)) {
  throw new Error(
    "VITE_SUPABASE_ANON_KEY masih placeholder. Buka .env, paste anon key (eyJ...) atau publishable (sb_publishable_...) dari Dashboard → Settings → API, lalu restart npm run dev.",
  );
}

if (supabaseAnonKey.toLowerCase().includes("service_role")) {
  throw new Error(
    "Jangan pakai service_role key di browser. Gunakan anon / publishable key saja.",
  );
}

// App tidak pakai Supabase Auth — hindari session lama yang bikin "Invalid Compact JWS"
let storageKey = "sb-auth-token";
try {
  storageKey = `sb-${new URL(supabaseUrl).hostname.split(".")[0]}-auth-token`;
  localStorage.removeItem(storageKey);
} catch {
  /* ignore */
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});
