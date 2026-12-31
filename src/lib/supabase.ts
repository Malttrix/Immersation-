import { createClient } from "@supabase/supabase-js";

const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || "";
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

/** True only inside the Nexora desktop app, which signs in through Chrome instead of a popup. */
export const isNexoraAuth = typeof window !== "undefined" && window.location.origin === "https://immersation.com" && (window as any).__NEXORA_IMMERSATION_AUTH__ === 1;
export const NEXORA_REDIRECT = "com.malttrix.nexora://immersation-auth/callback";

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, isNexoraAuth ? { auth: { flowType: "pkce", detectSessionInUrl: false } } : undefined)
  : null;
