import { createClient } from '@supabase/supabase-js';

const url = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

let client = null;
try {
  if (/^https?:\/\//i.test(url) && anonKey) {
    client = createClient(url, anonKey);
  }
} catch (err) {
  console.error('Error iniciando Supabase:', err);
}

export const supabase = client;

const BACKUP_PREFIX = 'pokegotchi_cloud_backup_';

export function isCloudConfigured() {
  return Boolean(supabase);
}

export async function getSession() {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) return null;
    return data.session;
  } catch {
    return null;
  }
}

export function onAuthStateChange(callback) {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => data.subscription.unsubscribe();
}

export async function signInWithEmail(email) {
  if (!supabase) throw new Error('Falta configurar Supabase en .env');
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: window.location.origin },
  });
  if (error) throw error;
}

export async function signInWithPassword(email, password) {
  if (!supabase) throw new Error('Falta configurar Supabase en .env');
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data.session;
}

export async function signUpWithPassword(email, password) {
  if (!supabase) throw new Error('Falta configurar Supabase en .env');
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  if (error) throw error;
  return data.session;
}

export async function updateUserPassword(newPassword) {
  if (!supabase) throw new Error('Falta configurar Supabase en .env');
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });
  if (error) throw error;
}

export async function signOut() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

function saveLocalBackup(userId, payload) {
  try {
    if (!userId || !payload) return;
    localStorage.setItem(
      `${BACKUP_PREFIX}${userId}`,
      JSON.stringify({ savedAt: Date.now(), saveData: payload })
    );
  } catch {
    // Ignorar si el almacenamiento está lleno o bloqueado
  }
}

export function getLocalCloudBackup(userId) {
  try {
    if (!userId) return null;
    const raw = localStorage.getItem(`${BACKUP_PREFIX}${userId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function parseTimestamp(row) {
  const candidates = [
    row?.updated_at,
    row?.actualizado_a,
    row?.save_data?.updatedAt,
    row?.save_data?.savedAt,
  ];
  for (const val of candidates) {
    if (typeof val === 'number' && Number.isFinite(val)) return val;
    if (typeof val === 'string') {
      const ts = Date.parse(val);
      if (Number.isFinite(ts)) return ts;
    }
  }
  return 0;
}

export async function loadCloudSave(userId) {
  if (!supabase || !userId) return null;

  // Intentamos primero con updated_at; si tu tabla usa actualizado_a, hacemos fallback limpio
  let res = await supabase
    .from('player_saves')
    .select('save_data, updated_at')
    .eq('user_id', userId)
    .maybeSingle();

  if (res.error && /column.*updated_at/i.test(res.error.message || '')) {
    res = await supabase
      .from('player_saves')
      .select('save_data, actualizado_a')
      .eq('user_id', userId)
      .maybeSingle();
  }

  if (res.error) throw res.error;
  if (!res.data) return null;

  const updatedAt = parseTimestamp(res.data);
  saveLocalBackup(userId, res.data.save_data);

  return {
    saveData: res.data.save_data,
    updatedAt,
  };
}

export async function upsertCloudSave(userId, saveData) {
  if (!supabase || !userId) return;

  const nowIso = new Date().toISOString();
  const enrichedSave =
    saveData && typeof saveData === 'object'
      ? { ...saveData, updatedAt: Date.now() }
      : saveData;

  // Guarda copia local antes de sobrescribir la nube
  saveLocalBackup(userId, enrichedSave);

  let { error } = await supabase.from('player_saves').upsert(
    {
      user_id: userId,
      save_data: enrichedSave,
      updated_at: nowIso,
    },
    { onConflict: 'user_id' }
  );

  if (error && /column.*updated_at/i.test(error.message || '')) {
    const retry = await supabase.from('player_saves').upsert(
      {
        user_id: userId,
        save_data: enrichedSave,
        actualizado_a: nowIso,
      },
      { onConflict: 'user_id' }
    );
    error = retry.error;
  }

  if (error) throw error;
}
