// The publishable key is meant to be public. Data is protected by the
// Row Level Security policies in supabase/migrations.
const SUPABASE_URL = "https://gadpgwdbdqnydgeubteo.supabase.co";
const SUPABASE_KEY = "sb_publishable_YNkfH0duWFdFH6RXkXKZFA_Bn3Bw60z";

const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
