/**
 * Autentisering, användarprofiler, molnsparade graderingsprov och instruktörshantering
 * Drivs av Supabase Auth + PostgreSQL (Row Level Security).
 */

import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from './supabaseConfig.js';

let supabase = null;
let listeners = [];

const state = {
  configured: isSupabaseConfigured(),
  loading: isSupabaseConfigured(),
  user: null,
  profile: null
};

function notify() {
  const snapshot = getAuthState();
  listeners.forEach((fn) => {
    try {
      fn(snapshot);
    } catch (err) {
      console.error('Auth listener error:', err);
    }
  });
}

export function getAuthState() {
  const role = state.profile?.role || 'user';
  return {
    configured: state.configured,
    loading: state.loading,
    user: state.user,
    profile: state.profile,
    role,
    isLoggedIn: Boolean(state.user),
    isMember: Boolean(
      state.user && ['member', 'senior', 'instructor', 'admin'].includes(role)
    ),
    isStaff: Boolean(state.user && (role === 'instructor' || role === 'admin')),
    isAdmin: Boolean(state.user && role === 'admin')
  };
}

export function onAuthChange(fn) {
  listeners.push(fn);
  return () => {
    listeners = listeners.filter((l) => l !== fn);
  };
}

async function loadProfile(user) {
  if (!supabase || !user) {
    state.profile = null;
    return null;
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, full_name, current_grade, role, created_at')
    .eq('id', user.id)
    .maybeSingle();

  if (error) {
    console.warn('Kunde inte hämta profil:', error.message);
    state.profile = {
      id: user.id,
      email: user.email,
      full_name: user.user_metadata?.full_name || user.user_metadata?.name || user.email,
      current_grade: user.user_metadata?.current_grade || '9-5-gup',
      role: 'user'
    };
    return state.profile;
  }

  state.profile = data;
  return data;
}

export async function initAuth() {
  if (!state.configured) {
    state.loading = false;
    notify();
    return;
  }

  try {
    const { createClient } = await import(
      'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'
    );
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });

    const { data } = await supabase.auth.getSession();
    state.user = data?.session?.user || null;
    if (state.user) {
      await loadProfile(state.user);
    }
    state.loading = false;
    notify();

    supabase.auth.onAuthStateChange(async (_event, session) => {
      state.user = session?.user || null;
      if (state.user) {
        await loadProfile(state.user);
      } else {
        state.profile = null;
      }
      state.loading = false;
      notify();
    });
  } catch (err) {
    console.error('Kunde inte initiera Supabase:', err);
    state.loading = false;
    notify();
  }
}

export async function signInWithEmail(email, password) {
  if (!supabase) throw new Error('Inloggning är inte konfigurerad ännu.');
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function signUpWithEmail({ email, password, fullName, currentGrade }) {
  if (!supabase) throw new Error('Inloggning är inte konfigurerad ännu.');
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/`,
      data: {
        full_name: fullName.trim(),
        current_grade: currentGrade || '9-5-gup'
      }
    }
  });
  if (error) throw error;
  return data;
}

export async function signInWithMagicLink(email) {
  if (!supabase) throw new Error('Inloggning är inte konfigurerad ännu.');
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${window.location.origin}/`
    }
  });
  if (error) throw error;
}

export async function createGoogleNoncePair() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const rawNonce = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  const hashBuffer = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(rawNonce)
  );
  const hashedNonce = Array.from(new Uint8Array(hashBuffer), (b) =>
    b.toString(16).padStart(2, '0')
  ).join('');
  return { rawNonce, hashedNonce };
}

export async function signInWithGoogleIdToken(token, nonce) {
  if (!supabase) throw new Error('Inloggning är inte konfigurerad ännu.');
  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: 'google',
    token,
    nonce
  });
  if (error) throw error;
  return data;
}

export async function signInWithGoogle() {
  if (!supabase) throw new Error('Inloggning är inte konfigurerad ännu.');
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/`
    }
  });
  if (error) throw error;
}

export async function signOut() {
  if (!supabase) return;
  await supabase.auth.signOut();
  state.user = null;
  state.profile = null;
  notify();
}

export async function updateOwnProfile({ fullName, currentGrade }) {
  if (!supabase || !state.user) throw new Error('Du måste vara inloggad.');
  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: fullName.trim(),
      current_grade: currentGrade,
      updated_at: new Date().toISOString()
    })
    .eq('id', state.user.id);
  if (error) throw error;
  await loadProfile(state.user);
  notify();
}

export async function saveCloudExamResult({
  resultType = 'exam',
  gradeId,
  gradeCode,
  gradeName,
  score,
  total,
  percent,
  passed,
  customExamId = null,
  examName = null,
  targetUserId = null,
  guestName = null
}) {
  if (!supabase || !state.user) return null;
  const auth = getAuthState();
  const cleanGuest = (guestName || '').trim();
  const effectiveUserId = auth.isStaff && targetUserId ? targetUserId : state.user.id;
  const isAdministered =
    auth.isStaff && (Boolean(cleanGuest) || (targetUserId && targetUserId !== state.user.id));

  const payload = {
    user_id: effectiveUserId,
    result_type: resultType,
    grade_id: gradeId,
    grade_code: gradeCode,
    grade_name: gradeName,
    score,
    total,
    percent,
    passed
  };
  if (customExamId) payload.custom_exam_id = customExamId;
  if (examName) payload.exam_name = examName;
  if (cleanGuest) payload.guest_name = cleanGuest;
  if (isAdministered) payload.administered_by = state.user.id;

  const { data, error } = await supabase
    .from('exam_results')
    .insert(payload)
    .select()
    .single();
  if (error) {
    console.error('Kunde inte spara resultat i molnet:', error.message);
    return null;
  }
  return data;
}

export async function fetchMyExamResults(limit = 30) {
  if (!supabase || !state.user) return [];
  const { data, error } = await supabase
    .from('exam_results')
    .select('*')
    .eq('user_id', state.user.id)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) {
    console.error('Kunde inte hämta egna resultat:', error.message);
    return [];
  }
  return data || [];
}

export async function fetchAllExamResults(limit = 500) {
  if (!supabase || !getAuthState().isStaff) return [];
  const { data, error } = await supabase
    .from('exam_results')
    .select('*, profiles(full_name, email, current_grade, role)')
    .eq('result_type', 'exam')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) {
    console.error('Kunde inte hämta alla provresultat:', error.message);
    throw error;
  }
  return data || [];
}

export async function fetchAllProfiles() {
  if (!supabase || !getAuthState().isStaff) return [];
  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, full_name, current_grade, role, org_group, created_at')
    .in('org_group', ['Chae Akademi', 'Båda'])
    .order('created_at', { ascending: false });
  if (error) {
    console.error('Kunde inte hämta användare:', error.message);
    throw error;
  }
  return data || [];
}

export async function setUserRole(targetUserId, newRole) {
  if (!supabase || !getAuthState().isStaff) {
    throw new Error('Endast instruktör eller huvudinstruktör kan ändra roller.');
  }
  const { error } = await supabase.rpc('set_user_role', {
    target_user_id: targetUserId,
    new_role: newRole
  });
  if (error) throw error;
}

export const DEFAULT_DAN_EXAM_SETTINGS = {
  '1-dan': {
    grade_id: '1-dan',
    question_count: 25,
    include_kyorugi: true,
    include_poomsae: true,
    include_kukkiwon: true,
    club_ratio: 50
  },
  '2-dan': {
    grade_id: '2-dan',
    question_count: 25,
    include_kyorugi: true,
    include_poomsae: true,
    include_kukkiwon: true,
    club_ratio: 50
  },
  '3-dan': {
    grade_id: '3-dan',
    question_count: 25,
    include_kyorugi: true,
    include_poomsae: true,
    include_kukkiwon: true,
    club_ratio: 50
  }
};

function normalizeExamRow(row) {
  const externalTopics = [];
  if (row.include_kyorugi) externalTopics.push('kyorugi');
  if (row.include_poomsae) externalTopics.push('poomsae');
  if (row.include_kukkiwon) externalTopics.push('kukkiwon');
  return {
    ...row,
    questionCount: Number(row.question_count) || 25,
    clubRatio: Number(row.club_ratio) ?? 50,
    externalTopics
  };
}

export async function fetchExamSettings() {
  const merged = {};
  for (const [k, v] of Object.entries(DEFAULT_DAN_EXAM_SETTINGS)) {
    merged[k] = normalizeExamRow(v);
  }
  if (!supabase) return merged;
  try {
    const { data, error } = await supabase.from('exam_settings').select('*');
    if (!error && Array.isArray(data)) {
      for (const row of data) {
        if (merged[row.grade_id]) {
          merged[row.grade_id] = normalizeExamRow({ ...merged[row.grade_id], ...row });
        }
      }
    }
  } catch (err) {
    console.warn('Använder standardinställningar för Dan-prov:', err);
  }
  return merged;
}

export async function saveExamSettings(gradeId, settings) {
  if (!supabase || !getAuthState().isAdmin) {
    throw new Error('Endast huvudinstruktör (admin) kan ändra provinställningar.');
  }
  const payload = {
    grade_id: gradeId,
    question_count: Number(settings.question_count) || 25,
    include_kyorugi: Boolean(settings.include_kyorugi),
    include_poomsae: Boolean(settings.include_poomsae),
    include_kukkiwon: Boolean(settings.include_kukkiwon),
    club_ratio: Number(settings.club_ratio) || 50,
    updated_at: new Date().toISOString()
  };
  const { error } = await supabase
    .from('exam_settings')
    .upsert(payload, { onConflict: 'grade_id' });
  if (error) throw error;
}

// ---------- Klubbnyheter (Supabase, utan deploy) ----------

export async function fetchClubNews() {
  if (!supabase) return { items: [], fromDb: false };
  try {
    const { data, error } = await supabase
      .from('club_news')
      .select('*')
      .order('published_at', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(30);
    if (error) return { items: [], fromDb: false, error };
    return { items: data || [], fromDb: true };
  } catch (err) {
    return { items: [], fromDb: false, error: err };
  }
}

export async function createClubNews({ title, summary, category = 'Klubb', link = '', linkLabel = '', publishedAt = '' }) {
  const auth = getAuthState();
  if (!supabase || !auth.isStaff) {
    throw new Error('Endast instruktörer kan publicera nyheter.');
  }
  const cleanLink = (link || '').trim();
  const payload = {
    title: (title || '').trim(),
    summary: (summary || '').trim(),
    category: (category || 'Klubb').trim(),
    link: cleanLink || null,
    link_label: (linkLabel || '').trim() || (cleanLink ? 'Läs mer ↗' : null),
    published_at: publishedAt || new Date().toISOString().slice(0, 10),
    created_by: auth.user?.id || null
  };
  const { data, error } = await supabase.from('club_news').insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function deleteClubNews(id) {
  if (!supabase || !getAuthState().isStaff) {
    throw new Error('Endast instruktörer kan ta bort nyheter.');
  }
  const { error } = await supabase.from('club_news').delete().eq('id', id);
  if (error) throw error;
}

// ---------- Elevtaggar (t.ex. "Gradering VT 2027") ----------

export async function fetchStudentTags() {
  if (!supabase || !state.user) return [];
  const { data, error } = await supabase
    .from('student_tags')
    .select('id, name, created_at')
    .order('created_at', { ascending: false });
  if (error) {
    console.warn('Kunde inte hämta elevtaggar:', error.message);
    return [];
  }
  return data || [];
}

export async function fetchAllUserTags() {
  if (!supabase || !state.user) return [];
  const { data, error } = await supabase
    .from('user_tags')
    .select('tag_id, user_id');
  if (error) {
    console.warn('Kunde inte hämta taggtilldelningar:', error.message);
    return [];
  }
  return data || [];
}

export async function createStudentTag(name) {
  const auth = getAuthState();
  if (!supabase || !auth.isStaff) {
    throw new Error('Endast instruktörer kan skapa taggar.');
  }
  const cleanName = (name || '').trim();
  if (!cleanName) throw new Error('Ange ett namn för taggen.');
  const { data, error } = await supabase
    .from('student_tags')
    .insert({ name: cleanName, created_by: auth.user?.id || null })
    .select('id, name, created_at')
    .single();
  if (error) {
    if (error.code === '23505') {
      throw new Error(`En tagg med namnet "${cleanName}" finns redan.`);
    }
    throw error;
  }
  return data;
}

export async function deleteStudentTag(tagId) {
  if (!supabase || !getAuthState().isStaff) {
    throw new Error('Endast instruktörer kan ta bort taggar.');
  }
  const { error } = await supabase.from('student_tags').delete().eq('id', tagId);
  if (error) throw error;
}

export async function setTagUsers(tagId, userIds = []) {
  const auth = getAuthState();
  if (!supabase || !auth.isStaff) {
    throw new Error('Endast instruktörer kan tilldela taggar.');
  }
  const { error: delErr } = await supabase
    .from('user_tags')
    .delete()
    .eq('tag_id', tagId);
  if (delErr) throw delErr;

  const uniqueIds = [...new Set(userIds.filter(Boolean))];
  if (!uniqueIds.length) return;

  const rows = uniqueIds.map((uid) => ({
    tag_id: tagId,
    user_id: uid,
    assigned_by: auth.user?.id || null
  }));
  const { error: insErr } = await supabase.from('user_tags').insert(rows);
  if (insErr) throw insErr;
}

// ---------- Skapade graderingsprov (från 9 Gup och uppåt) ----------

function normalizeCustomExam(row, tagIds = [], userIds = []) {
  const externalTopics = [];
  if (row.include_kyorugi) externalTopics.push('kyorugi');
  if (row.include_poomsae) externalTopics.push('poomsae');
  if (row.include_kukkiwon) externalTopics.push('kukkiwon');
  return {
    ...row,
    questionCount: Number(row.question_count) || 25,
    passPercent: Number(row.pass_percent) || 70,
    clubRatio: Number(row.club_ratio) ?? 50,
    externalTopics,
    tagIds,
    userIds
  };
}

export async function fetchCustomExams() {
  if (!supabase || !getAuthState().isStaff) return [];
  const [examsRes, tagsRes, usersRes] = await Promise.all([
    supabase.from('custom_exams').select('*').order('created_at', { ascending: false }),
    supabase.from('custom_exam_tags').select('exam_id, tag_id'),
    supabase.from('custom_exam_users').select('exam_id, user_id')
  ]);
  if (examsRes.error) {
    console.warn('Kunde inte hämta skapade prov:', examsRes.error.message);
    return [];
  }
  const tagMap = new Map();
  for (const r of tagsRes.data || []) {
    if (!tagMap.has(r.exam_id)) tagMap.set(r.exam_id, []);
    tagMap.get(r.exam_id).push(r.tag_id);
  }
  const userMap = new Map();
  for (const r of usersRes.data || []) {
    if (!userMap.has(r.exam_id)) userMap.set(r.exam_id, []);
    userMap.get(r.exam_id).push(r.user_id);
  }
  return (examsRes.data || []).map((row) =>
    normalizeCustomExam(row, tagMap.get(row.id) || [], userMap.get(row.id) || [])
  );
}

export async function fetchAccessibleCustomExams() {
  if (!supabase || !state.user) return [];
  const { data, error } = await supabase
    .from('custom_exams')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false });
  if (error) {
    console.warn('Kunde inte hämta tilldelade graderingsprov:', error.message);
    return [];
  }
  return (data || []).map((row) => normalizeCustomExam(row));
}

export async function saveCustomExam({
  id = null,
  name,
  gradeId = null,
  adaptToStudentGrade = false,
  questionCount = 25,
  passPercent = 70,
  includeKyorugi = false,
  includePoomsae = false,
  includeKukkiwon = false,
  clubRatio = 50,
  restrictAccess = true,
  isActive = true,
  tagIds = [],
  userIds = []
}) {
  const auth = getAuthState();
  if (!supabase || !auth.isStaff) {
    throw new Error('Endast instruktörer kan skapa eller ändra graderingsprov.');
  }
  const cleanName = (name || '').trim();
  if (!cleanName) throw new Error('Ange ett namn för provet.');
  if (!adaptToStudentGrade && !gradeId) {
    throw new Error('Välj en grad (från 9 Gup) eller kryssa i att provet ska anpassas efter elevens GUP.');
  }

  const payload = {
    name: cleanName,
    grade_id: adaptToStudentGrade ? null : gradeId,
    adapt_to_student_grade: Boolean(adaptToStudentGrade),
    question_count: Math.min(100, Math.max(10, Number(questionCount) || 25)),
    pass_percent: Math.min(100, Math.max(50, Number(passPercent) || 70)),
    include_kyorugi: Boolean(includeKyorugi),
    include_poomsae: Boolean(includePoomsae),
    include_kukkiwon: Boolean(includeKukkiwon),
    club_ratio: Math.min(100, Math.max(20, Number(clubRatio) || 50)),
    restrict_access: Boolean(restrictAccess),
    is_active: Boolean(isActive),
    updated_at: new Date().toISOString()
  };

  let examRow = null;
  if (id) {
    const { data, error } = await supabase
      .from('custom_exams')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    examRow = data;
  } else {
    payload.created_by = auth.user?.id || null;
    const { data, error } = await supabase
      .from('custom_exams')
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    examRow = data;
  }

  const examId = examRow.id;

  const { error: delTagErr } = await supabase
    .from('custom_exam_tags')
    .delete()
    .eq('exam_id', examId);
  if (delTagErr) throw delTagErr;

  const uniqueTagIds = [...new Set((tagIds || []).filter(Boolean))];
  if (uniqueTagIds.length) {
    const { error: insTagErr } = await supabase
      .from('custom_exam_tags')
      .insert(uniqueTagIds.map((tag_id) => ({ exam_id: examId, tag_id })));
    if (insTagErr) throw insTagErr;
  }

  const { error: delUserErr } = await supabase
    .from('custom_exam_users')
    .delete()
    .eq('exam_id', examId);
  if (delUserErr) throw delUserErr;

  const uniqueUserIds = [...new Set((userIds || []).filter(Boolean))];
  if (uniqueUserIds.length) {
    const { error: insUserErr } = await supabase
      .from('custom_exam_users')
      .insert(uniqueUserIds.map((user_id) => ({ exam_id: examId, user_id })));
    if (insUserErr) throw insUserErr;
  }

  return normalizeCustomExam(examRow, uniqueTagIds, uniqueUserIds);
}

export async function toggleCustomExamActive(examId, isActive) {
  if (!supabase || !getAuthState().isStaff) {
    throw new Error('Endast instruktörer kan ändra provstatus.');
  }
  const { error } = await supabase
    .from('custom_exams')
    .update({ is_active: Boolean(isActive), updated_at: new Date().toISOString() })
    .eq('id', examId);
  if (error) throw error;
}

export async function deleteCustomExam(examId) {
  if (!supabase || !getAuthState().isStaff) {
    throw new Error('Endast instruktörer kan ta bort prov.');
  }
  const { error } = await supabase.from('custom_exams').delete().eq('id', examId);
  if (error) throw error;
}

export async function fetchMyCompletedCustomExams() {
  if (!supabase || !state.user) return [];
  const { data, error } = await supabase
    .from('exam_results')
    .select('custom_exam_id, score, total, percent, passed, created_at')
    .eq('user_id', state.user.id)
    .not('custom_exam_id', 'is', null)
    .is('guest_name', null)
    .order('created_at', { ascending: false });
  if (error) {
    console.warn('Kunde inte hämta genomförda prov:', error.message);
    return [];
  }
  return data || [];
}

export async function fetchCompletedUsersForExam(examId) {
  if (!supabase || !getAuthState().isStaff || !examId) return [];
  const { data, error } = await supabase
    .from('exam_results')
    .select('user_id, score, total, percent, passed, created_at')
    .eq('custom_exam_id', examId)
    .is('guest_name', null)
    .order('created_at', { ascending: false });
  if (error) {
    console.warn('Kunde inte hämta genomförda elever för prov:', error.message);
    return [];
  }
  return data || [];
}

// ============================================================================
// Personmappar (Google Drive -> Privat Supabase Storage -> Mina Sidor)
// ============================================================================

export async function fetchMyPersonFolders() {
  if (!supabase || !state.user) return [];
  const { data: folders, error } = await supabase
    .from('person_folders')
    .select('drive_folder_id, folder_name, user_id, linked_at, last_synced_at')
    .eq('user_id', state.user.id)
    .order('folder_name', { ascending: true });
  if (error) {
    console.warn('Kunde inte hämta dina personmappar:', error.message);
    return [];
  }
  if (!folders || !folders.length) return [];

  const folderIds = folders.map((f) => f.drive_folder_id);
  const { data: files, error: fileErr } = await supabase
    .from('person_files')
    .select('drive_file_id, drive_folder_id, file_name, mime_type, file_group, relative_path, storage_path, size_bytes, drive_modified_at')
    .in('drive_folder_id', folderIds)
    .order('file_name', { ascending: true });

  if (fileErr) {
    console.warn('Kunde inte hämta filer i din mapp:', fileErr.message);
  }

  const byFolder = new Map();
  for (const f of files || []) {
    if (!byFolder.has(f.drive_folder_id)) byFolder.set(f.drive_folder_id, []);
    byFolder.get(f.drive_folder_id).push(f);
  }

  return folders.map((folder) => ({
    ...folder,
    files: byFolder.get(folder.drive_folder_id) || []
  }));
}

export async function fetchAllPersonFolders() {
  if (!supabase || !getAuthState().isStaff) return [];
  const [{ data: folders, error: fErr }, { data: files, error: fileErr }] = await Promise.all([
    supabase
      .from('person_folders')
      .select('drive_folder_id, folder_name, user_id, linked_by, linked_at, last_synced_at')
      .order('folder_name', { ascending: true }),
    supabase
      .from('person_files')
      .select('drive_file_id, drive_folder_id, file_name, mime_type, file_group, relative_path, storage_path, size_bytes, drive_modified_at')
      .order('file_name', { ascending: true })
  ]);

  if (fErr) {
    console.warn('Kunde inte hämta personmappar:', fErr.message);
    return [];
  }
  if (fileErr) {
    console.warn('Kunde inte hämta personfiler:', fileErr.message);
  }

  const byFolder = new Map();
  for (const f of files || []) {
    if (!byFolder.has(f.drive_folder_id)) byFolder.set(f.drive_folder_id, []);
    byFolder.get(f.drive_folder_id).push(f);
  }

  return (folders || []).map((folder) => ({
    ...folder,
    files: byFolder.get(folder.drive_folder_id) || []
  }));
}

export async function linkPersonFolderToUser(driveFolderId, userId) {
  const auth = getAuthState();
  if (!supabase || !auth.isAdmin) {
    throw new Error('Endast huvudinstruktör (admin) kan koppla en Drive-mapp mot ett användarkonto.');
  }
  const cleanUserId = userId ? String(userId).trim() : null;
  const nowIso = new Date().toISOString();
  const { error } = await supabase
    .from('person_folders')
    .update({
      user_id: cleanUserId,
      linked_by: cleanUserId ? state.user.id : null,
      linked_at: cleanUserId ? nowIso : null,
      updated_at: nowIso
    })
    .eq('drive_folder_id', driveFolderId);
  if (error) throw error;
}

export async function downloadPersonFileBlob(storagePath) {
  if (!supabase || !state.user) {
    throw new Error('Du måste vara inloggad för att öppna denna fil.');
  }
  const { data, error } = await supabase.storage.from('person-files').download(storagePath);
  if (error) throw error;
  return data;
}

/**
 * Skapar en kortlivad, RLS-skyddad signerad URL för t.ex. videostreaming
 * inuti en HTML-matchpresentation (aldrig en publik URL).
 */
export async function createSignedPersonFileUrl(storagePath, expiresInSeconds = 3600) {
  if (!supabase || !state.user) {
    throw new Error('Du måste vara inloggad för att öppna denna fil.');
  }
  const { data, error } = await supabase.storage
    .from('person-files')
    .createSignedUrl(storagePath, expiresInSeconds);
  if (error) throw error;
  return data.signedUrl;
}



