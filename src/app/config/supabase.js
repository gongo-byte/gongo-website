import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://mtfljykvxyslhdvpfcil.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im10ZmxqeWt2eHlzbGhkdnBmY2lsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkwNDk1OTgsImV4cCI6MjEwNDYyNTU5OH0.8Y1NCYd0F1es5v_5de3lRySsLM1S4dH2jcN3qpIFTYs';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export default supabase;
