import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isConfigured = Boolean(url && anonKey);

// The anon key is safe in the browser: row-level security in schema.sql
// ensures each user can only read and write their own rows.
export const supabase = isConfigured ? createClient(url, anonKey) : null;
