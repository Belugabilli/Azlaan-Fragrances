const SUPABASE_URL     = "https://rfvrkrsuirhdhwwscdyy.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJmdnJrcnN1aXJoZGh3d3NjZHl5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU5NzY2MjcsImV4cCI6MjA5MTU1MjYyN30.1HswcqCoRKxiAnTg8nshhz4_Pl59olilEaU3NcgmoHE";

const { createClient } = window.supabase;
window.supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);