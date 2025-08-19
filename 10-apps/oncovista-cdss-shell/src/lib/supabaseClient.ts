import { createClient } from "@supabase/supabase-js";
import { env } from "./env";

// Safe no-op client until keys provided
export const supabase = env.supabaseUrl && env.supabaseKey
  ? createClient(env.supabaseUrl, env.supabaseKey)
  : (null as any);
