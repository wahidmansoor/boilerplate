export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
  apiUrl: process.env.NEXT_PUBLIC_API_URL || "",
  features: {
    palliative: process.env.NEXT_PUBLIC_FEATURE_PALLIATIVE === "1",
    inpatient: process.env.NEXT_PUBLIC_FEATURE_INPATIENT === "1",
    cdu: process.env.NEXT_PUBLIC_FEATURE_CDU === "1",
    screening: process.env.NEXT_PUBLIC_FEATURE_SCREENING === "1",
    treatment: process.env.NEXT_PUBLIC_FEATURE_TREATMENT === "1",
  },
};
