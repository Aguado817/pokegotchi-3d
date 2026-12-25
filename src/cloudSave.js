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

export async function loadCloudSave(userId) {
  if (!supabase || !userId) return null;
  const { data, error } = await supabase
    .from('player_saves')
    .select('save_data, updated_at')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data
    ? { saveData: data.save_data, updatedAt: Date.parse(data.updated_at) }
    : null;
}

export async function upsertCloudSave(userId, saveData) {
  if (!supabase || !userId) return;
  const { error } = await supabase.from('player_saves').upsert(
    {
      user_id: userId,
      save_data: saveData,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );
  if (error) throw error;
}
