/*
 * Supabase connection for the website.
 * Both values are safe to publish: the "anon" key only allows what the access
 * rules in supabase/schema.sql allow. NEVER put the "service_role" key here.
 *
 * Find them in Supabase: Project Settings -> API (or "Connect").
 */
window.NO_CONFIG = {
  supabaseUrl: "https://fcdebtyopthaikonnfsd.supabase.co",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZjZGVidHlvcHRoYWlrb25uZnNkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ1NDQyMDYsImV4cCI6MjExMDEyMDIwNn0.FASYXyzNWljlkuMo5T-DBZcx-jiR6Bv-fSi00x62SJQ",
  /* Visitor sign-in. Leave false until the setup in README ("Visitor accounts") is done;
     until then only admins see Sign in, so you can test it first. */
  accounts: false,
  /* Email codes and reminder emails. Keep false until an email service is connected (README,
     "Visitor accounts"): with false, people sign in with Google only. */
  emailCodes: false
};
