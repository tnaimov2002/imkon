/**
 * Supabase client for IMKON mobile app.
 * Uses the same project as the web app.
 */
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://lmqrbbfsavcteigdsqku.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxtcXJiYmZzYXZjdGVpZ2RzcWt1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDQ3MTQ3MjEsImV4cCI6MjA2MDI5MDcyMX0.Kj7L07Vi3K7k01_OkoBF8nvPDNZV1z2Pq4mVKUAAGe0';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
