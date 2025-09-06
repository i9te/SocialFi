import { createClient } from '@supabase/supabase-js'

// Get the environment variables from Vite's import.meta.env
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Check if the variables are set
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Supabase URL and/or Anon Key are missing in .env file.")
}

// Create and export the Supabase client directly.
// This uses the '@supabase/supabase-js' module that is already installed.
export const supabase = createClient(supabaseUrl, supabaseAnonKey)
