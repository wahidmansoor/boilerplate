import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "./env";

/** Null until keys are provided; initialize only when both are present. */
export let supabase: SupabaseClient | null = null;

if (env.supabaseUrl && env.supabaseKey) {
  supabase = createClient(env.supabaseUrl, env.supabaseKey);
}
