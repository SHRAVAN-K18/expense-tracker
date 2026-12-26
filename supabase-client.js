// The publishable key is meant to be public. Data is protected by the
// Row Level Security policies in supabase/migrations.
const SUPABASE_URL = "https://gadpgwdbdqnydgeubteo.supabase.co";
const SUPABASE_KEY = "sb_publishable_YNkfH0duWFdFH6RXkXKZFA_Bn3Bw60z";

// Password reset links put their result after the # in the address. If Supabase sends
// the user to another page (its default "Site URL"), pass them on to the reset page.
const linkParams = new URLSearchParams(window.location.hash.slice(1));
if ((linkParams.get("type") === "recovery" || linkParams.has("error_code")) &&
    !window.location.pathname.endsWith("/reset.html")) {
    window.location.replace("reset.html" + window.location.hash);
}

const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
