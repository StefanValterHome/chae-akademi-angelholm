/**
 * Publik Supabase-konfiguration för Chae Akademi – Ängelholms Taekwondoklubb
 *
 * OBS: Både SUPABASE_URL och SUPABASE_ANON_KEY är publika frontend-nycklar
 * (säkerheten sköts av Row Level Security i databasen).
 * Lägg ALDRIG in service_role-nyckeln här!
 */

export const SUPABASE_URL = 'https://herpjzolhsbeuirhyhqx.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_joBK4EOxHkbQ6hAZMe-p6w_f2Nddras';
export const GOOGLE_CLIENT_ID = '1037913555059-p1l6hl73bu6ambc9hkrecmcus6qi72lm.apps.googleusercontent.com';

export function isSupabaseConfigured() {
  return Boolean(
    SUPABASE_URL &&
      SUPABASE_ANON_KEY &&
      SUPABASE_URL.startsWith('https://')
  );
}
