/**
 * Vyer för Inloggning, Konto/Mina resultat och Instruktörsvy (inkl. rollhantering)
 */

import { GRADES, PROFILE_GRADES } from '../data/grades.js';
import { formatShortDate } from './quizEngine.js';
import { GOOGLE_CLIENT_ID } from './supabaseConfig.js';
import { renderAccountSubNav, renderInstructorSubNav } from './pageShell.js';
import {
  getAuthState,
  signInWithEmail,
  signUpWithEmail,
  signInWithMagicLink,
  signInWithGoogle,
  createGoogleNoncePair,
  signInWithGoogleIdToken,
  signOut,
  updateOwnProfile,
  fetchMyExamResults,
  fetchAllExamResults,
  fetchAllProfiles,
  setUserRole,
  fetchExamSettings,
  saveExamSettings,
  fetchClubNews,
  createClubNews,
  deleteClubNews,
  fetchStudentTags,
  fetchAllUserTags,
  createStudentTag,
  deleteStudentTag,
  setTagUsers,
  fetchCustomExams,
  saveCustomExam,
  toggleCustomExamActive,
  deleteCustomExam,
  fetchMyPersonFolders,
  fetchAllPersonFolders,
  linkPersonFolderToUser,
  downloadPersonFileBlob,
  createSignedPersonFileUrl
} from './auth.js';

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function roleLabel(role) {
  if (role === 'admin') return 'Huvudinstruktör';
  if (role === 'instructor') return 'Instruktör';
  if (role === 'senior') return 'Avancerad / Hjälpinstruktör';
  if (role === 'member') return 'Klubbmedlem';
  return 'Registrerad användare';
}

function gradeLabel(gradeId) {
  const g = PROFILE_GRADES.find((x) => x.id === gradeId);
  return g ? `${g.code} – ${g.name}` : gradeId || '–';
}

const GOOGLE_ICON_SVG = `
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
    <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"/>
    <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"/>
    <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
  </svg>
`;

/**
 * Renderar inloggnings-/registreringsrutan (används på både #/prov-spärr och #/konto).
 */
export function renderAuthCard(container, { heading, subtext, onSuccess } = {}) {
  const auth = getAuthState();
  let mode = 'login'; // 'login' | 'register' | 'magic'

  function draw(message = null) {
    if (!auth.configured) {
      container.innerHTML = `
        <div class="auth-shell">
          <div class="auth-card">
            <h2 style="font-family:var(--font-display); margin:0 0 10px;">Inloggning aktiveras snart</h2>
            <div class="alert-box info">
              Supabase-kopplingen är förberedd men saknar ännu projektets URL och publika nyckel i
              <code>js/supabaseConfig.js</code>. Så fort dessa lagts in aktiveras inloggning,
              sparade graderingsprov och instruktörsvyn automatiskt.
            </div>
            <p style="margin:0; font-size:0.9rem; color:var(--text-secondary);">
              Under tiden kan alla öva fritt på <a href="#/quiz" style="color:var(--accent-blue); font-weight:600;">Quizcenter</a>
              och <a href="#/monster" style="color:var(--accent-blue); font-weight:600;">Mönster</a>.
            </p>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="auth-shell">
        <div class="auth-card">
          <h2 style="font-family:var(--font-display); margin:0 0 6px;">${esc(heading || 'Logga in på Chae Akademi')}</h2>
          <p style="margin:0 0 20px; font-size:0.92rem; color:var(--text-secondary);">
            ${esc(
              subtext ||
                'Dina graderingsprov sparas på ditt konto så både du och klubbens instruktörer ser dina resultat.'
            )}
          </p>

          ${message ? `<div class="alert-box ${esc(message.type)}">${esc(message.text)}</div>` : ''}

          <div id="google-gsi-mount" style="display:flex; justify-content:center; min-height:44px;">
            <button type="button" class="btn btn-google" id="auth-google-btn">
              ${GOOGLE_ICON_SVG}
              <span>Fortsätt med Google</span>
            </button>
          </div>

          <div class="auth-divider">eller med e-post</div>

          <div class="tab-strip" style="margin-bottom:16px; padding-bottom:10px;">
            <button type="button" class="tab-btn ${mode === 'login' ? 'active' : ''}" data-auth-mode="login">Logga in</button>
            <button type="button" class="tab-btn ${mode === 'register' ? 'active' : ''}" data-auth-mode="register">Skapa konto</button>
            <button type="button" class="tab-btn ${mode === 'magic' ? 'active' : ''}" data-auth-mode="magic">Magisk länk</button>
          </div>

          <form id="auth-form" style="display:grid; gap:14px;">
            ${
              mode === 'register'
                ? `
              <div class="form-group">
                <label for="auth-name">För- och efternamn</label>
                <input type="text" id="auth-name" class="form-input" required placeholder="T.ex. Alva Svensson" autocomplete="name" />
              </div>
              <div class="form-group">
                <label for="auth-grade">Nuvarande eller nästa grad</label>
                <select id="auth-grade" class="form-select">
                  ${PROFILE_GRADES.map((g) => `<option value="${esc(g.id)}">${esc(g.code)} – ${esc(g.name)}</option>`).join('')}
                </select>
              </div>
            `
                : ''
            }

            <div class="form-group">
              <label for="auth-email">E-postadress</label>
              <input type="email" id="auth-email" class="form-input" required placeholder="namn@exempel.se" autocomplete="email" />
            </div>

            ${
              mode !== 'magic'
                ? `
              <div class="form-group">
                <label for="auth-password">Lösenord</label>
                <input type="password" id="auth-password" class="form-input" required minlength="6" placeholder="Minst 6 tecken" autocomplete="${mode === 'register' ? 'new-password' : 'current-password'}" />
              </div>
            `
                : `
              <p style="margin:0; font-size:0.86rem; color:var(--text-muted);">
                Vi skickar en engångslänk till din e-post – klicka på den för att logga in direkt utan lösenord.
              </p>
            `
            }

            <button type="submit" class="btn btn-primary" id="auth-submit-btn">
              ${
                mode === 'login'
                  ? 'Logga in'
                  : mode === 'register'
                    ? 'Skapa elevkonto'
                    : 'Skicka inloggningslänk'
              }
            </button>
          </form>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-auth-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.authMode;
        draw();
      });
    });

    // Fallback om Google Identity Services-skriptet blockeras
    document.getElementById('auth-google-btn')?.addEventListener('click', async () => {
      try {
        await signInWithGoogle();
      } catch (err) {
        draw({ type: 'error', text: err.message || 'Kunde inte starta Google-inloggning.' });
      }
    });

    // Rendera officiell Google Identity Services-knapp (visar akademi.engelholmstkd.se / Chae Akademi)
    if (GOOGLE_CLIENT_ID) {
      const mountGis = async (attempt = 0) => {
        const gsiMount = document.getElementById('google-gsi-mount');
        if (!gsiMount) return;
        if (!window.google?.accounts?.id) {
          if (attempt < 20) setTimeout(() => mountGis(attempt + 1), 150);
          return;
        }
        try {
          const { rawNonce, hashedNonce } = await createGoogleNoncePair();
          window.google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            nonce: hashedNonce,
            ux_mode: 'popup',
            callback: async (response) => {
              if (!response?.credential) return;
              try {
                await signInWithGoogleIdToken(response.credential, rawNonce);
                onSuccess?.();
              } catch (err) {
                draw({
                  type: 'error',
                  text: err.message || 'Kunde inte slutföra Google-inloggningen.'
                });
              }
            }
          });
          gsiMount.innerHTML = '';
          const width = Math.min(400, Math.max(260, gsiMount.clientWidth || 360));
          window.google.accounts.id.renderButton(gsiMount, {
            type: 'standard',
            theme: 'outline',
            size: 'large',
            text: 'continue_with',
            shape: 'rectangular',
            locale: 'sv',
            width
          });
        } catch (err) {
          console.warn('GIS init fallback:', err);
        }
      };
      mountGis();
    }

    document.getElementById('auth-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('auth-submit-btn');
      btn.disabled = true;

      const email = document.getElementById('auth-email').value.trim();
      const password = document.getElementById('auth-password')?.value || '';

      try {
        if (mode === 'login') {
          await signInWithEmail(email, password);
          onSuccess?.();
        } else if (mode === 'register') {
          const fullName = document.getElementById('auth-name').value.trim();
          const currentGrade = document.getElementById('auth-grade').value;
          const res = await signUpWithEmail({ email, password, fullName, currentGrade });
          if (res?.session) {
            onSuccess?.();
          } else {
            draw({
              type: 'success',
              text: 'Konto skapat! Kolla din e-post och klicka på bekräftelselänken för att logga in.'
            });
          }
        } else {
          await signInWithMagicLink(email);
          draw({
            type: 'success',
            text: `Inloggningslänk skickad till ${email}. Öppna mejlet och klicka på länken!`
          });
        }
      } catch (err) {
        draw({ type: 'error', text: err.message || 'Något gick fel vid inloggning.' });
      }
    });
  }

  draw();
}

export function setNoIndexMeta(enabled) {
  let meta = document.querySelector('meta[name="robots"]');
  if (enabled) {
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', 'noindex, nofollow, noarchive');
  } else if (meta) {
    meta.remove();
  }
}

function formatFileSize(bytes = 0) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function openBlobLightbox(blobUrl, fileName) {
  const existing = document.getElementById('person-file-lightbox');
  if (existing) existing.remove();
  const overlay = document.createElement('div');
  overlay.id = 'person-file-lightbox';
  overlay.style.cssText =
    'position:fixed; inset:0; z-index:9999; background:rgba(15,23,42,0.88); display:flex; flex-direction:column; align-items:center; justify-content:center; padding:20px; gap:14px;';
  overlay.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:space-between; width:100%; max-width:960px; color:#f8fafc; gap:12px;">
      <strong style="font-size:0.95rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${esc(fileName)}</strong>
      <div style="display:flex; gap:8px; flex-shrink:0;">
        <a href="${blobUrl}" download="${esc(fileName)}" class="btn btn-primary btn-sm">Ladda ner</a>
        <button type="button" class="btn btn-outline btn-sm" id="pf-lb-close" style="color:#f8fafc; border-color:rgba(255,255,255,0.4);">Stäng ✕</button>
      </div>
    </div>
    <img src="${blobUrl}" alt="${esc(fileName)}" style="max-width:100%; max-height:80vh; border-radius:10px; box-shadow:0 20px 50px rgba(0,0,0,0.45); object-fit:contain;" />
  `;
  const close = () => overlay.remove();
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });
  document.body.appendChild(overlay);
  document.getElementById('pf-lb-close')?.addEventListener('click', close);
}

/**
 * Öppnar en HTML-matchpresentation i en skyddad helskärmsmodal (iframe srcdoc)
 * och löser ut kortlivade, RLS-skyddade signerade URL:er för eventuella
 * inbäddade videor/bilder (data-drive-file-id="...").
 */
async function openPrivateHtmlPresentation(file, folder) {
  const blob = await downloadPersonFileBlob(file.storage_path);
  let html = await blob.text();

  const fileMap = new Map((folder?.files || []).map((f) => [f.drive_file_id, f]));
  const ids = [...new Set([...html.matchAll(/data-drive-file-id=["']([^"']+)["']/g)].map((m) => m[1]))];
  const signedMap = new Map();

  await Promise.all(
    ids.map(async (id) => {
      const target = fileMap.get(id);
      if (!target) return;
      try {
        const url = await createSignedPersonFileUrl(target.storage_path, 3600);
        signedMap.set(id, url);
      } catch (err) {
        console.warn('Kunde inte skapa signerad URL för', id, err);
      }
    })
  );

  if (signedMap.size) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    doc.querySelectorAll('[data-drive-file-id]').forEach((el) => {
      const url = signedMap.get(el.getAttribute('data-drive-file-id'));
      if (!url) return;
      if (el.tagName === 'VIDEO' || el.tagName === 'IMG' || el.tagName === 'SOURCE') {
        el.setAttribute('src', url);
      } else if (el.tagName === 'A') {
        el.setAttribute('href', url);
      }
    });
    doc.querySelectorAll('video').forEach((v) => {
      const ph = v.getAttribute('data-video-placeholder-id');
      if (ph && !v.getAttribute('src')) {
        const note = v.closest('.video-card')?.querySelector('.video-fallback-note');
        if (note) note.style.display = 'block';
      }
    });
    html = '<!DOCTYPE html>\n' + doc.documentElement.outerHTML;
  }

  document.getElementById('pf-html-modal')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'pf-html-modal';
  overlay.style.cssText =
    'position:fixed; inset:0; z-index:9999; background:rgba(15,23,42,0.88); display:flex; flex-direction:column; padding:12px; gap:10px;';

  overlay.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; color:#fff; padding:4px 6px;">
      <div style="font-weight:700; font-size:0.95rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
        ${esc(file.file_name.replace(/\.html?$/i, '').replace(/_/g, ' '))}
      </div>
      <div style="display:flex; gap:8px; flex-shrink:0;">
        <button type="button" class="btn btn-outline btn-sm" id="pf-html-newtab" style="color:#fff; border-color:rgba(255,255,255,0.4);">Öppna i ny flik</button>
        <button type="button" class="btn btn-primary btn-sm" id="pf-html-close">Stäng</button>
      </div>
    </div>
    <iframe
      id="pf-html-frame"
      sandbox="allow-same-origin allow-scripts"
      style="flex:1; width:100%; border:none; border-radius:12px; background:#fff;"
      title="${esc(file.file_name)}"
    ></iframe>
  `;
  document.body.appendChild(overlay);
  const frame = overlay.querySelector('#pf-html-frame');
  frame.srcdoc = html;

  const close = () => overlay.remove();
  overlay.querySelector('#pf-html-close')?.addEventListener('click', close);
  overlay.querySelector('#pf-html-newtab')?.addEventListener('click', () => {
    const outBlob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(outBlob);
    window.open(url, '_blank', 'noopener,noreferrer');
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  });
}

/**
 * Renderar filer från en personmapp grupperade i flikar:
 * Bilder | Dokument | Utvärderingar (HTML per match) | Matchmedia (separata filer, räknas ej som utvärdering).
 * Alla filer hämtas autentiserat via privat Supabase Storage (aldrig publika URL:er).
 */
function mountPersonFolderFiles(mountEl, folder, { initialGroup = null } = {}) {
  const files = folder?.files || [];
  const groups = {
    images: files.filter((f) => f.file_group === 'images'),
    documents: files.filter((f) => f.file_group === 'documents'),
    evaluations: files.filter((f) => f.file_group === 'evaluations'),
    evaluation_media: files.filter((f) => f.file_group === 'evaluation_media')
  };

  let activeGroup =
    initialGroup ||
    (groups.evaluations.length
      ? 'evaluations'
      : groups.images.length
        ? 'images'
        : groups.documents.length
          ? 'documents'
          : groups.evaluation_media.length
            ? 'evaluation_media'
            : 'images');

  const activeBlobUrls = [];
  const cleanupBlobs = () => {
    while (activeBlobUrls.length) {
      URL.revokeObjectURL(activeBlobUrls.pop());
    }
  };

  async function openPrivateFile(file, downloadOnly = false) {
    if (!downloadOnly && (file.mime_type === 'text/html' || /\.html?$/i.test(file.file_name))) {
      await openPrivateHtmlPresentation(file, folder);
      return;
    }
    const blob = await downloadPersonFileBlob(file.storage_path);
    const typedBlob = file.mime_type ? new Blob([blob], { type: file.mime_type }) : blob;
    const url = URL.createObjectURL(typedBlob);
    activeBlobUrls.push(url);
    if (downloadOnly) {
      const a = document.createElement('a');
      a.href = url;
      a.download = file.file_name;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } else if (file.mime_type?.startsWith('image/')) {
      openBlobLightbox(url, file.file_name);
    } else if (file.mime_type?.startsWith('video/')) {
      const signed = await createSignedPersonFileUrl(file.storage_path, 3600);
      window.open(signed, '_blank', 'noopener,noreferrer');
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  function draw() {
    cleanupBlobs();
    const list = groups[activeGroup] || [];

    mountEl.innerHTML = `
      <div class="tab-strip" style="margin-bottom:14px;">
        <button type="button" class="tab-btn ${activeGroup === 'images' ? 'active' : ''}" data-pf-group="images">
          Bilder (${groups.images.length})
        </button>
        <button type="button" class="tab-btn ${activeGroup === 'documents' ? 'active' : ''}" data-pf-group="documents">
          Dokument (${groups.documents.length})
        </button>
        <button type="button" class="tab-btn ${activeGroup === 'evaluations' ? 'active' : ''}" data-pf-group="evaluations">
          Utvärderingar (${groups.evaluations.length})
        </button>
        ${
          groups.evaluation_media.length
            ? `<button type="button" class="tab-btn ${activeGroup === 'evaluation_media' ? 'active' : ''}" data-pf-group="evaluation_media">
                Matchmedia (${groups.evaluation_media.length})
              </button>`
            : ''
        }
      </div>
      <div id="pf-group-body"></div>
    `;

    mountEl.querySelectorAll('[data-pf-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeGroup = btn.dataset.pfGroup;
        draw();
      });
    });

    const body = mountEl.querySelector('#pf-group-body');
    if (!list.length) {
      const emptyText =
        activeGroup === 'images'
          ? 'Inga bilder i denna mapp ännu.'
          : activeGroup === 'documents'
            ? 'Inga dokument i denna mapp ännu.'
            : activeGroup === 'evaluation_media'
              ? 'Inga separata matchmedia-filer ännu.'
              : 'Inga utvärderingar i denna mapp ännu.';
      body.innerHTML = `<p style="color:var(--text-muted); margin:0; font-size:0.9rem;">${emptyText}</p>`;
      return;
    }

    if (activeGroup === 'images') {
      body.innerHTML = `
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(170px, 1fr)); gap:12px;">
          ${list
            .map(
              (f) => `
            <div class="panel" style="padding:10px; display:flex; flex-direction:column; gap:8px;">
              <div
                data-pf-thumb="${esc(f.drive_file_id)}"
                style="aspect-ratio:4/3; border-radius:var(--radius-sm); background:var(--bg-subtle); border:1px solid var(--border); display:flex; align-items:center; justify-content:center; overflow:hidden; cursor:pointer;"
                title="Klicka för att förstora"
              >
                <span style="font-size:0.78rem; color:var(--text-muted);">Laddar bild…</span>
              </div>
              <div style="font-size:0.82rem; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${esc(f.file_name)}">
                ${esc(f.file_name)}
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; font-size:0.76rem; color:var(--text-muted);">
                <span>${esc(formatFileSize(f.size_bytes))}</span>
                <button type="button" class="btn btn-outline btn-sm" style="padding:3px 8px; font-size:0.75rem;" data-pf-dl="${esc(f.drive_file_id)}">Ladda ner</button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      `;

      // Ladda tumnaglar autentiserat i minnet (aldrig publika URL:er)
      list.forEach(async (f) => {
        const slot = body.querySelector(`[data-pf-thumb="${CSS.escape(f.drive_file_id)}"]`);
        if (!slot) return;
        try {
          const blob = await downloadPersonFileBlob(f.storage_path);
          const typedBlob = f.mime_type ? new Blob([blob], { type: f.mime_type }) : blob;
          const url = URL.createObjectURL(typedBlob);
          activeBlobUrls.push(url);
          slot.innerHTML = `<img src="${url}" alt="${esc(f.file_name)}" style="width:100%; height:100%; object-fit:cover; display:block;" />`;
          slot.addEventListener('click', () => openBlobLightbox(url, f.file_name));
        } catch {
          slot.innerHTML = `<span style="font-size:0.78rem; color:var(--accent-red);">Kunde inte laddas</span>`;
        }
      });

      body.querySelectorAll('[data-pf-dl]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const f = list.find((x) => x.drive_file_id === btn.dataset.pfDl);
          if (!f) return;
          btn.disabled = true;
          try {
            await openPrivateFile(f, true);
          } finally {
            btn.disabled = false;
          }
        });
      });
      return;
    }

    // Dokument eller Utvärderingar
    body.innerHTML = `
      <div style="display:grid; gap:10px;">
        ${list
          .map((f) => {
            const subFolder = f.relative_path.includes('/')
              ? f.relative_path.split('/').slice(0, -1).join(' / ')
              : '';
            return `
              <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; padding:12px 14px; border:1px solid var(--border); border-radius:var(--radius-md); background:var(--bg-canvas);">
                <div style="min-width:200px; flex:1;">
                  <div style="font-weight:700; font-size:0.93rem;">${esc(f.file_name)}</div>
                  <div style="font-size:0.8rem; color:var(--text-muted); margin-top:2px;">
                    ${subFolder ? `${esc(subFolder)} · ` : ''}${esc(formatFileSize(f.size_bytes))}${
                      f.drive_modified_at ? ` · Uppdaterad ${esc(formatShortDate(f.drive_modified_at))}` : ''
                    }
                  </div>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-primary btn-sm" data-pf-open="${esc(f.drive_file_id)}">Öppna</button>
                  <button type="button" class="btn btn-outline btn-sm" data-pf-dl="${esc(f.drive_file_id)}">Ladda ner</button>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;

    body.querySelectorAll('[data-pf-open]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const f = list.find((x) => x.drive_file_id === btn.dataset.pfOpen);
        if (!f) return;
        btn.disabled = true;
        try {
          await openPrivateFile(f, false);
        } finally {
          btn.disabled = false;
        }
      });
    });

    body.querySelectorAll('[data-pf-dl]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const f = list.find((x) => x.drive_file_id === btn.dataset.pfDl);
        if (!f) return;
        btn.disabled = true;
        try {
          await openPrivateFile(f, true);
        } finally {
          btn.disabled = false;
        }
      });
    });
  }

  draw();
}

/**
 * Vy: Mina sidor – uppdelad i riktiga separata HTML-sidor:
 *   - 'profile' -> mina-sidor.html (Mina uppgifter + snabblänkar)
 *   - 'files'   -> mina-filer.html (Mina filer & utvärderingar)
 *   - 'exams'   -> mina-prov.html  (Mina sparade graderingsprov)
 */
export async function renderAccountPage(appEl, section = 'profile') {
  setNoIndexMeta(true);
  const auth = getAuthState();
  const pageTitleMap = {
    profile: 'Mina sidor – Chae Akademi Ängelholm',
    files: 'Mina filer & utvärderingar – Chae Akademi Ängelholm',
    exams: 'Mina provresultat – Chae Akademi Ängelholm'
  };
  document.title = pageTitleMap[section] || pageTitleMap.profile;

  if (auth.loading) {
    appEl.innerHTML = `<div class="container loading-state"><p>Kontrollerar inloggning…</p></div>`;
    return;
  }

  if (!auth.isLoggedIn) {
    appEl.innerHTML = `
      <div class="container">
        <div class="page-header" style="text-align:center;">
          <h1>Mina sidor</h1>
          <p style="margin:0 auto;">Logga in eller skapa konto för att se dina sidor, filer, utvärderingar och sparade graderingsprov.</p>
        </div>
        <div id="account-auth-mount"></div>
      </div>
    `;
    renderAuthCard(document.getElementById('account-auth-mount'), {
      onSuccess: () => renderAccountPage(appEl, section)
    });
    return;
  }

  const profile = auth.profile || {};
  appEl.innerHTML = `
    <div class="container">
      <div class="page-header" style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:16px;">
        <div>
          <h1>${esc(profile.full_name || auth.user.email)}</h1>
          <p style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span>${esc(auth.user.email)}</span>
            <span class="role-badge role-${esc(auth.role)}">${esc(roleLabel(auth.role))}</span>
          </p>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          ${auth.isStaff ? `<a href="instruktor.html" class="btn btn-primary btn-sm">Öppna Instruktörsvy</a>` : ''}
          <a href="index.html#/prov" class="btn btn-secondary btn-sm">Gör Graderingsprov</a>
          <button type="button" class="btn btn-outline btn-sm" id="logout-btn">Logga ut</button>
        </div>
      </div>

      ${renderAccountSubNav(section)}

      <div id="account-section-mount"></div>
    </div>
  `;

  document.getElementById('logout-btn').addEventListener('click', async () => {
    await signOut();
    window.location.href = 'index.html#/';
  });

  const sectionMount = document.getElementById('account-section-mount');
  if (!sectionMount) return;

  if (section === 'files') {
    sectionMount.innerHTML = `
      <section class="panel" id="my-files-section">
        <div class="panel-header">
          <div>
            <h2>Mina filer &amp; utvärderingar</h2>
            <p style="margin:4px 0 0; font-size:0.84rem; color:var(--text-secondary);">
              Dina personliga bilder, dokument, utvärderingar och matchmedia från klubben – skyddade och endast synliga för dig och dina instruktörer.
            </p>
          </div>
          <span class="source-badge source-club">Privat · Skyddad</span>
        </div>
        <div id="my-files-mount"><p style="color:var(--text-muted); margin:0;">Hämtar dina filer…</p></div>
      </section>
    `;

    const myFolders = await fetchMyPersonFolders();
    const filesMount = document.getElementById('my-files-mount');
    if (!filesMount) return;

    if (!myFolders.length) {
      filesMount.innerHTML = `
        <p style="color:var(--text-secondary); margin:0; font-size:0.9rem;">
          Ingen personmapp är kopplad till ditt konto ännu. Kontakta huvudinstruktören (admin) om dina bilder, dokument eller utvärderingar ska kopplas hit.
        </p>
      `;
    } else if (myFolders.length === 1) {
      mountPersonFolderFiles(filesMount, myFolders[0]);
    } else {
      filesMount.innerHTML = myFolders
        .map(
          (folder, idx) => `
          <div style="margin-bottom:${idx < myFolders.length - 1 ? '22px' : '0'};">
            <h3 style="margin:0 0 10px; font-family:var(--font-display); font-size:1.02rem;">${esc(folder.folder_name)}</h3>
            <div id="my-folder-slot-${idx}"></div>
          </div>
        `
        )
        .join('');
      myFolders.forEach((folder, idx) => {
        mountPersonFolderFiles(document.getElementById(`my-folder-slot-${idx}`), folder);
      });
    }
    return;
  }

  if (section === 'exams') {
    sectionMount.innerHTML = `
      <section class="panel">
        <div class="panel-header">
          <h2>Mina sparade graderingsprov</h2>
          <a href="index.html#/prov" class="btn btn-primary btn-sm">+ Nytt graderingsprov</a>
        </div>
        <div id="my-exams-mount"><p style="color:var(--text-muted);">Hämtar dina resultat…</p></div>
      </section>
    `;

    const results = await fetchMyExamResults();
    const mount = document.getElementById('my-exams-mount');
    if (!mount) return;

    if (!results.length) {
      mount.innerHTML = `
        <p style="color:var(--text-secondary); margin:0;">
          Du har inte lämnat in något graderingsprov än.
          <a href="index.html#/prov" style="color:var(--accent-blue); font-weight:600;">Starta ditt första prov →</a>
        </p>
      `;
      return;
    }

    mount.innerHTML = `
      <div style="overflow-x:auto;">
        <table class="term-table">
          <thead>
            <tr>
              <th>Grad</th>
              <th>Resultat</th>
              <th>Status</th>
              <th>Datum</th>
            </tr>
          </thead>
          <tbody>
            ${results
              .map(
                (r) => `
              <tr>
                <td class="term-ko">
                  ${r.exam_name ? `<strong>${esc(r.exam_name)}</strong><br /><span style="font-size:0.8rem; color:var(--text-muted); font-weight:500;">${esc(r.grade_code)} – ${esc(r.grade_name)}</span>` : `${esc(r.grade_code)} – ${esc(r.grade_name)}`}
                </td>
                <td>${r.score} / ${r.total} (${r.percent} %)</td>
                <td><span class="score-pill ${r.passed ? 'pass' : 'fail'}">${r.passed ? 'GODKÄND' : 'EJ GODKÄND'}</span></td>
                <td style="color:var(--text-muted);">${esc(formatShortDate(r.created_at))}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
    return;
  }

  // Standard: 'profile' (mina-sidor.html)
  sectionMount.innerHTML = `
    <div class="detail-grid" style="margin-top:0;">
      <section class="panel">
        <div class="panel-header">
          <h2>Mina uppgifter</h2>
        </div>
        <div id="profile-msg"></div>
        <form id="profile-form" class="form-grid" style="margin-bottom:0; align-items:end;">
          <div class="form-group">
            <label for="prof-name">För- och efternamn</label>
            <input type="text" id="prof-name" class="form-input" value="${esc(profile.full_name || '')}" required />
          </div>
          <div class="form-group">
            <label for="prof-grade">Nuvarande / nästa grad</label>
            <select id="prof-grade" class="form-select">
              ${PROFILE_GRADES.map(
                (g) =>
                  `<option value="${esc(g.id)}" ${g.id === profile.current_grade ? 'selected' : ''}>${esc(g.code)} – ${esc(g.name)}</option>`
              ).join('')}
            </select>
          </div>
          <div class="form-group">
            <button type="submit" class="btn btn-primary" style="width:100%;">Spara ändringar</button>
          </div>
        </form>
      </section>

      <div class="quick-grid">
        <a href="mina-filer.html" class="panel" style="display:flex; flex-direction:column; gap:6px;">
          <strong style="font-family:var(--font-display); font-size:1.06rem;">Mina filer &amp; utvärderingar →</strong>
          <span style="font-size:0.88rem; color:var(--text-secondary);">Se dina privata bilder, dokument, matchutvärderingar och matchmedia.</span>
        </a>
        <a href="mina-prov.html" class="panel" style="display:flex; flex-direction:column; gap:6px;">
          <strong style="font-family:var(--font-display); font-size:1.06rem;">Mina provresultat →</strong>
          <span style="font-size:0.88rem; color:var(--text-secondary);">Visa historik över alla dina sparade och godkända graderingsprov.</span>
        </a>
      </div>
    </div>
  `;

  document.getElementById('profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msgEl = document.getElementById('profile-msg');
    try {
      await updateOwnProfile({
        fullName: document.getElementById('prof-name').value,
        currentGrade: document.getElementById('prof-grade').value
      });
      msgEl.innerHTML = `<div class="alert-box success">Dina uppgifter sparades!</div>`;
    } catch (err) {
      msgEl.innerHTML = `<div class="alert-box error">${esc(err.message)}</div>`;
    }
  });
}

/**
 * Vy: Instruktörsvy – uppdelad i riktiga separata HTML-sidor:
 *   - 'results'     -> instruktor.html
 *   - 'users'       -> instruktor-anvandare.html
 *   - 'folders'     -> instruktor-mappar.html
 *   - 'create-exam' -> instruktor-prov.html
 *   - 'news'        -> instruktor-nyheter.html
 */
export async function renderInstructorPage(appEl, section = null) {
  const auth = getAuthState();
  const titleBySection = {
    results: 'Alla provresultat – Instruktör – Chae Akademi',
    users: 'Användare & roller – Instruktör – Chae Akademi',
    folders: 'Personmappar – Instruktör – Chae Akademi',
    'create-exam': 'Skapa graderingsprov – Instruktör – Chae Akademi',
    news: 'Klubbnyheter – Instruktör – Chae Akademi'
  };
  document.title = titleBySection[section] || 'Instruktörsvy – Chae Akademi Ängelholm';

  if (auth.loading) {
    appEl.innerHTML = `<div class="container loading-state"><p>Kontrollerar behörighet…</p></div>`;
    return;
  }

  if (!auth.isLoggedIn) {
    appEl.innerHTML = `
      <div class="container">
        <div class="page-header" style="text-align:center;">
          <h1>Instruktörsvy</h1>
          <p style="margin:0 auto;">Logga in med ditt instruktörskonto för att se elevernas provresultat.</p>
        </div>
        <div id="inst-auth-mount"></div>
      </div>
    `;
    renderAuthCard(document.getElementById('inst-auth-mount'), {
      heading: 'Logga in som instruktör',
      onSuccess: () => renderInstructorPage(appEl, section)
    });
    return;
  }

  if (!auth.isStaff) {
    appEl.innerHTML = `
      <div class="container loading-state">
        <h2>Endast för instruktörer</h2>
        <p style="color:var(--text-secondary);">Ditt konto har rollen <strong>Elev</strong>. Kontakta Huvudinstruktör Stefan om du ska ha instruktörsbehörighet.</p>
        <p><a href="index.html#/prov" class="btn btn-primary" style="margin-top:12px;">Gå till Graderingsprov</a></p>
      </div>
    `;
    return;
  }

  setNoIndexMeta(true);

  const hashQuery = window.location.hash.includes('?')
    ? new URLSearchParams(window.location.hash.split('?')[1])
    : new URLSearchParams();
  const requestedTab = section || hashQuery.get('tab');
  let activeTab = ['results', 'users', 'folders', 'news', 'create-exam'].includes(requestedTab)
    ? requestedTab
    : 'results';
  let allResults = [];
  let allProfiles = [];
  let danSettings = {};
  let clubNewsState = { items: [], fromDb: false };
  let allTags = [];
  let allUserTags = [];
  let customExams = [];
  let allPersonFolders = [];
  let selectedFolderId = null;
  let folderSearchQuery = '';
  let selectedTagId = null;
  let editingExamId = null;
  let createExamSubTab = 'exams'; // 'exams' | 'tags' | 'dan'

  const headerTextBySection = {
    results: {
      title: 'Alla provresultat',
      desc: 'Översikt över alla elevers genomförda graderingsprov och statistik.'
    },
    users: {
      title: auth.isAdmin ? 'Användare & roller' : 'Registrerade elever',
      desc: auth.isAdmin
        ? 'Hantera medlemskonton, godkänn elever och utse instruktörer.'
        : 'Översikt över klubbens registrerade elever.'
    },
    folders: {
      title: 'Personmappar',
      desc: auth.isAdmin
        ? 'Visa alla mappar från Google Drive och koppla dem mot inloggade användarkonton.'
        : 'Visa bilder, dokument, utvärderingar och matchmedia för klubbens elever.'
    },
    'create-exam': {
      title: 'Skapa graderingsprov',
      desc: 'Skapa anpassade graderingsprov, hantera elevtaggar och ställ in fasta Dan-prov (1–3 Dan).'
    },
    news: {
      title: 'Klubbnyheter',
      desc: 'Publicera och hantera nyheter som visas på nyhetssidan.'
    }
  };
  const headerInfo = headerTextBySection[activeTab] || headerTextBySection.results;

  appEl.innerHTML = `
    <div class="container">
      <div class="page-header">
        <h1>${esc(headerInfo.title)}</h1>
        <p>${esc(headerInfo.desc)}</p>
      </div>
      <div id="instructor-body"><p style="color:var(--text-muted);">Laddar data…</p></div>
    </div>
  `;

  try {
    [
      allResults,
      allProfiles,
      danSettings,
      clubNewsState,
      allTags,
      allUserTags,
      customExams,
      allPersonFolders
    ] = await Promise.all([
      fetchAllExamResults(),
      fetchAllProfiles(),
      fetchExamSettings(),
      fetchClubNews(),
      fetchStudentTags(),
      fetchAllUserTags(),
      fetchCustomExams(),
      fetchAllPersonFolders()
    ]);
    if (allTags.length && !selectedTagId) {
      selectedTagId = allTags[0].id;
    }
    if (allPersonFolders.length && !selectedFolderId) {
      selectedFolderId = allPersonFolders[0].drive_folder_id;
    }
  } catch (err) {
    document.getElementById('instructor-body').innerHTML = `
      <div class="alert-box error">Kunde inte hämta data: ${esc(err.message)}</div>
    `;
    return;
  }

  function getTagMemberIds(tagId) {
    return allUserTags.filter((ut) => ut.tag_id === tagId).map((ut) => ut.user_id);
  }

  function getUserTagNames(userId) {
    const tagIds = new Set(allUserTags.filter((ut) => ut.user_id === userId).map((ut) => ut.tag_id));
    return allTags.filter((t) => tagIds.has(t.id)).map((t) => t.name);
  }

  function renderBody(notice = null) {
    const body = document.getElementById('instructor-body');
    if (!body) return;

    const passedCount = allResults.filter((r) => r.passed).length;
    const passRate = allResults.length ? Math.round((passedCount / allResults.length) * 100) : 0;
    const staffCount = allProfiles.filter((p) => p.role === 'instructor' || p.role === 'admin').length;

    body.innerHTML = `
      ${
        activeTab === 'results'
          ? `
        <div class="staff-stats">
          <div class="staff-stat-card">
            <strong>${allResults.length}</strong>
            <span>Genomförda prov</span>
          </div>
          <div class="staff-stat-card">
            <strong>${passedCount}</strong>
            <span>Godkända prov (≥ 70 %)</span>
          </div>
          <div class="staff-stat-card">
            <strong>${passRate} %</strong>
            <span>Godkänd-andel</span>
          </div>
          <div class="staff-stat-card">
            <strong>${allProfiles.length}</strong>
            <span>Registrerade konton (${staffCount} instruktörer)</span>
          </div>
        </div>
      `
          : ''
      }

      ${notice ? `<div class="alert-box ${esc(notice.type)}">${esc(notice.text)}</div>` : ''}

      ${renderInstructorSubNav(activeTab, {
        isAdmin: auth.isAdmin,
        counts: {
          results: allResults.length,
          users: allProfiles.length,
          folders: allPersonFolders.length,
          exams: customExams.length,
          news: clubNewsState.items.length
        }
      })}

      <div id="inst-tab-content"></div>
    `;

    if (activeTab === 'results') {
      renderResultsTab();
    } else if (activeTab === 'users') {
      renderUsersTab();
    } else if (activeTab === 'folders') {
      renderPersonFoldersTab();
    } else if (activeTab === 'news') {
      renderNewsAdminTab();
    } else if (activeTab === 'create-exam') {
      renderCreateExamTab();
    }
  }

  function renderPersonFoldersTab() {
    const mount = document.getElementById('inst-tab-content');
    if (!mount) return;

    const profileMap = new Map(allProfiles.map((p) => [p.id, p]));
    const sortedProfiles = [...allProfiles].sort((a, b) =>
      (a.full_name || a.email || '').localeCompare(b.full_name || b.email || '', 'sv')
    );

    const q = folderSearchQuery.trim().toLowerCase();
    const filtered = allPersonFolders.filter((f) => {
      if (!q) return true;
      const linked = f.user_id ? profileMap.get(f.user_id) : null;
      const hay = `${f.folder_name} ${f.drive_folder_id} ${linked?.full_name || ''} ${linked?.email || ''}`.toLowerCase();
      return hay.includes(q);
    });

    const selected =
      allPersonFolders.find((f) => f.drive_folder_id === selectedFolderId) ||
      filtered[0] ||
      null;
    if (selected) selectedFolderId = selected.drive_folder_id;

    const linkedCount = allPersonFolders.filter((f) => Boolean(f.user_id)).length;

    mount.innerHTML = `
      <div class="detail-grid" style="margin-top:0;">
        <section class="panel">
          <div class="panel-header">
            <div>
              <h2>Personmappar från Google Drive (${allPersonFolders.length})</h2>
              <p style="margin:4px 0 0; font-size:0.86rem; color:var(--text-secondary);">
                ${linkedCount} av ${allPersonFolders.length} mappar är kopplade till inloggade konton.
                Kopplingen använder Drive-mappens oföränderliga <strong>Drive-ID</strong> som nyckel (tål namnbyte i Drive).
                Passfoton och arkiverade filer är exkluderade.
              </p>
            </div>
            <span class="source-badge ${auth.isAdmin ? 'source-dan' : 'source-club'}">
              ${auth.isAdmin ? 'Admin: kan koppla konton' : 'Instruktör: läsbehörighet'}
            </span>
          </div>

          ${
            !auth.isAdmin
              ? `<div class="alert-box info" style="margin-bottom:14px;">Du är inloggad som instruktör och kan öppna alla personmappar nedan. Endast huvudinstruktör (admin) kan koppla mappar mot inloggade användarkonton.</div>`
              : ''
          }

          <div style="margin-bottom:14px;">
            <input
              type="search"
              id="pf-search-input"
              class="form-input"
              value="${esc(folderSearchQuery)}"
              placeholder="Sök personmapp eller kopplad användare…"
            />
          </div>

          <div style="overflow-x:auto;">
            <table class="term-table">
              <thead>
                <tr>
                  <th>Mapp i Drive</th>
                  <th>Innehåll</th>
                  <th>Kopplad till inloggning</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                ${
                  filtered.length
                    ? filtered
                        .map((f) => {
                          const linked = f.user_id ? profileMap.get(f.user_id) : null;
                          const imgN = f.files.filter((x) => x.file_group === 'images').length;
                          const docN = f.files.filter((x) => x.file_group === 'documents').length;
                          const evalN = f.files.filter((x) => x.file_group === 'evaluations').length;
                          const isSelected = selected && selected.drive_folder_id === f.drive_folder_id;
                          return `
                            <tr style="${isSelected ? 'background:var(--bg-subtle);' : ''}">
                              <td>
                                <strong>${esc(f.folder_name)}</strong>
                                <div style="font-size:0.74rem; color:var(--text-muted); font-family:monospace;">ID: ${esc(f.drive_folder_id.slice(0, 14))}…</div>
                              </td>
                              <td style="font-size:0.84rem; color:var(--text-secondary); white-space:nowrap;">
                                ${imgN} bilder · ${docN} dok · ${evalN} utvärd.
                              </td>
                              <td>
                                ${
                                  auth.isAdmin
                                    ? `
                                  <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                                    <select class="form-select" data-pf-link-select="${esc(f.drive_folder_id)}" style="min-width:210px; padding:6px 10px; font-size:0.84rem;">
                                      <option value="">— Ej kopplad —</option>
                                      ${sortedProfiles
                                        .map(
                                          (p) =>
                                            `<option value="${esc(p.id)}" ${f.user_id === p.id ? 'selected' : ''}>${esc(
                                              p.full_name || p.email
                                            )} (${esc(p.email)})</option>`
                                        )
                                        .join('')}
                                    </select>
                                    <button type="button" class="btn btn-primary btn-sm" data-pf-link-save="${esc(f.drive_folder_id)}">Spara</button>
                                  </div>
                                `
                                    : linked
                                      ? `<span class="score-pill pass">${esc(linked.full_name || linked.email)}</span>`
                                      : `<span style="color:var(--text-muted); font-size:0.84rem;">Ej kopplad</span>`
                                }
                              </td>
                              <td style="text-align:right;">
                                <button type="button" class="btn ${isSelected ? 'btn-secondary' : 'btn-outline'} btn-sm" data-pf-open-folder="${esc(f.drive_folder_id)}">
                                  ${isSelected ? 'Visas nedan' : 'Visa filer'}
                                </button>
                              </td>
                            </tr>
                          `;
                        })
                        .join('')
                    : `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Inga personmappar matchar sökningen.</td></tr>`
                }
              </tbody>
            </table>
          </div>
        </section>

        ${
          selected
            ? `
          <section class="panel" id="inst-selected-folder-panel">
            <div class="panel-header">
              <div>
                <h2>Mapp: ${esc(selected.folder_name)}</h2>
                <p style="margin:4px 0 0; font-size:0.84rem; color:var(--text-secondary);">
                  Nyckel (Drive-ID): <code>${esc(selected.drive_folder_id)}</code> ·
                  ${
                    selected.user_id && profileMap.get(selected.user_id)
                      ? `Kopplad till <strong>${esc(profileMap.get(selected.user_id).full_name || profileMap.get(selected.user_id).email)}</strong>`
                      : 'Ej kopplad till något konto ännu'
                  }
                </p>
              </div>
              <span class="source-badge source-club">${selected.files.length} filer</span>
            </div>
            <div id="inst-folder-files-mount"></div>
          </section>
        `
            : ''
        }
      </div>
    `;

    const searchInput = document.getElementById('pf-search-input');
    searchInput?.addEventListener('input', () => {
      folderSearchQuery = searchInput.value;
      renderPersonFoldersTab();
      const restored = document.getElementById('pf-search-input');
      if (restored) {
        restored.focus();
        restored.setSelectionRange(restored.value.length, restored.value.length);
      }
    });

    mount.querySelectorAll('[data-pf-open-folder]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedFolderId = btn.dataset.pfOpenFolder;
        renderPersonFoldersTab();
        document.getElementById('inst-selected-folder-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    if (auth.isAdmin) {
      mount.querySelectorAll('[data-pf-link-save]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const fid = btn.dataset.pfLinkSave;
          const sel = mount.querySelector(`[data-pf-link-select="${CSS.escape(fid)}"]`);
          const targetUserId = sel ? sel.value || null : null;
          btn.disabled = true;
          btn.textContent = 'Sparar…';
          try {
            await linkPersonFolderToUser(fid, targetUserId);
            const targetFolder = allPersonFolders.find((x) => x.drive_folder_id === fid);
            if (targetFolder) {
              targetFolder.user_id = targetUserId;
              targetFolder.linked_at = targetUserId ? new Date().toISOString() : null;
            }
            const linkedProfile = targetUserId ? profileMap.get(targetUserId) : null;
            renderBody({
              type: 'success',
              text: targetUserId
                ? `Mappen "${targetFolder?.folder_name}" kopplades till ${linkedProfile?.full_name || linkedProfile?.email}.`
                : `Kopplingen togs bort från mappen "${targetFolder?.folder_name}".`
            });
          } catch (err) {
            renderBody({ type: 'error', text: err.message || 'Kunde inte spara kopplingen.' });
          }
        });
      });
    }

    if (selected) {
      const filesMount = document.getElementById('inst-folder-files-mount');
      if (filesMount) {
        mountPersonFolderFiles(filesMount, selected);
      }
    }
  }

  function renderNewsAdminTab() {
    const mount = document.getElementById('inst-tab-content');
    const today = new Date().toISOString().slice(0, 10);

    mount.innerHTML = `
      <div class="detail-grid" style="margin-top:0;">
        <section class="panel">
          <div class="panel-header">
            <h2>Publicera ny klubbnyhet</h2>
          </div>
          ${
            !clubNewsState.fromDb
              ? `<div class="alert-box info">Tabellen <code>club_news</code> behöver skapas i Supabase SQL Editor en gång innan nyheter kan sparas här.</div>`
              : ''
          }
          <form id="news-publish-form" style="display:grid; gap:14px;">
            <div class="form-grid" style="margin-bottom:0;">
              <div class="form-group">
                <label for="news-title">Rubrik</label>
                <input type="text" id="news-title" class="form-input" placeholder="T.ex. Gradering 20 december – anmälan öppen" required />
              </div>
              <div class="form-group">
                <label for="news-category">Kategori</label>
                <select id="news-category" class="form-select">
                  <option value="Klubb">Klubb</option>
                  <option value="Gradering">Gradering</option>
                  <option value="Träning">Träning</option>
                  <option value="Tävling">Tävling</option>
                  <option value="Akademi">Akademi</option>
                </select>
              </div>
              <div class="form-group">
                <label for="news-date">Datum</label>
                <input type="date" id="news-date" class="form-input" value="${today}" required />
              </div>
            </div>

            <div class="form-group">
              <label for="news-summary">Text</label>
              <textarea id="news-summary" class="form-input" rows="3" placeholder="Skriv nyheten eller klistra in från Facebook…" required style="resize:vertical; font-family:inherit;"></textarea>
            </div>

            <div class="form-grid" style="margin-bottom:0;">
              <div class="form-group">
                <label for="news-link">Valfri länk (t.ex. Facebook-inlägg eller #/prov)</label>
                <input type="text" id="news-link" class="form-input" placeholder="https://www.facebook.com/EngelholmsTaeKwonDo/..." />
              </div>
              <div class="form-group">
                <label for="news-link-label">Länktext (valfritt)</label>
                <input type="text" id="news-link-label" class="form-input" placeholder="Läs mer på Facebook ↗" />
              </div>
            </div>

            <div>
              <button type="submit" class="btn btn-primary">Publicera direkt på hemsidan</button>
            </div>
          </form>
        </section>

        <section class="panel">
          <div class="panel-header">
            <h2>Publicerade nyheter i Supabase (${clubNewsState.items.length})</h2>
          </div>
          ${
            !clubNewsState.items.length
              ? `<p style="color:var(--text-muted); margin:0;">Inga nyheter sparade i databasen ännu.</p>`
              : `<div style="display:grid; gap:12px;">
                  ${clubNewsState.items
                    .map(
                      (n) => `
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:14px; padding:12px 14px; border:1px solid var(--border); border-radius:var(--radius-md); background:var(--bg-subtle);">
                      <div>
                        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:4px;">
                          <span class="grade-badge">${esc(n.category)}</span>
                          <span style="font-size:0.82rem; color:var(--text-muted);">${esc(n.published_at || '')}</span>
                        </div>
                        <strong style="display:block; margin-bottom:4px;">${esc(n.title)}</strong>
                        <p style="margin:0; font-size:0.88rem; color:var(--text-secondary);">${esc(n.summary)}</p>
                      </div>
                      <button type="button" class="btn btn-outline btn-sm delete-news-btn" data-news-id="${esc(n.id)}" style="flex-shrink:0; color:var(--accent-red); border-color:var(--accent-red);">
                        Ta bort
                      </button>
                    </div>
                  `
                    )
                    .join('')}
                </div>`
          }
        </section>
      </div>
    `;

    document.getElementById('news-publish-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await createClubNews({
          title: document.getElementById('news-title').value,
          summary: document.getElementById('news-summary').value,
          category: document.getElementById('news-category').value,
          publishedAt: document.getElementById('news-date').value,
          link: document.getElementById('news-link').value,
          linkLabel: document.getElementById('news-link-label').value
        });
        clubNewsState = await fetchClubNews();
        renderBody({ type: 'success', text: 'Nyheten är nu publicerad direkt på #/nyheter!' });
      } catch (err) {
        renderBody({ type: 'error', text: `Kunde inte publicera nyhet: ${err.message}` });
      }
    });

    mount.querySelectorAll('.delete-news-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.newsId;
        if (!window.confirm('Vill du ta bort denna nyhet?')) return;
        try {
          await deleteClubNews(id);
          clubNewsState = await fetchClubNews();
          renderBody({ type: 'success', text: 'Nyheten togs bort.' });
        } catch (err) {
          renderBody({ type: 'error', text: `Kunde inte ta bort nyhet: ${err.message}` });
        }
      });
    });
  }

  function renderCreateExamTab() {
    const mount = document.getElementById('inst-tab-content');
    const examGrades = GRADES.filter((g) => g.order >= 2); // Från 9 Gup och uppåt (till 3:e Dan)
    const editingExam = editingExamId
      ? customExams.find((ex) => ex.id === editingExamId) || null
      : null;

    if (selectedTagId && !allTags.some((t) => t.id === selectedTagId)) {
      selectedTagId = allTags[0]?.id || null;
    }

    const danIds = [
      { id: '1-dan', title: '1:a Dan – Svart bälte (Koryo)' },
      { id: '2-dan', title: '2:a Dan – Svart bälte (Keumgang)' },
      { id: '3-dan', title: '3:e Dan – Svart bälte (Taebaek)' }
    ];

    function computeAccessSummary(exam) {
      if (!exam.restrict_access) {
        return { label: 'Öppet för alla klubbmedlemmar', uniqueCount: null, tagNames: [] };
      }
      const uniqueUsers = new Set(exam.userIds || []);
      const tagNames = [];
      for (const tid of exam.tagIds || []) {
        const t = allTags.find((x) => x.id === tid);
        if (t) tagNames.push(t.name);
        for (const uid of getTagMemberIds(tid)) {
          uniqueUsers.add(uid);
        }
      }
      return {
        label: `Begränsat (${uniqueUsers.size} ${uniqueUsers.size === 1 ? 'person' : 'personer'})`,
        uniqueCount: uniqueUsers.size,
        tagNames
      };
    }

    const initName = editingExam ? editingExam.name : '';
    const initAdapt = editingExam ? Boolean(editingExam.adapt_to_student_grade) : false;
    const initGradeId = editingExam?.grade_id || '9-gup';
    const initQCount = editingExam ? editingExam.questionCount : 25;
    const initPassPct = editingExam ? editingExam.passPercent : 70;
    const initClubRatio = editingExam ? editingExam.clubRatio : 50;
    const initKyorugi = editingExam ? Boolean(editingExam.include_kyorugi) : false;
    const initPoomsae = editingExam ? Boolean(editingExam.include_poomsae) : false;
    const initKukkiwon = editingExam ? Boolean(editingExam.include_kukkiwon) : false;
    const initRestrict = editingExam ? Boolean(editingExam.restrict_access) : true;
    const initTagSet = new Set(editingExam ? editingExam.tagIds || [] : []);
    const initUserSet = new Set(editingExam ? editingExam.userIds || [] : []);

    mount.innerHTML = `
      <div class="detail-grid" style="margin-top:0;">
        <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
          <button type="button" class="tag-chip ${createExamSubTab === 'exams' ? 'active' : ''}" data-ce-subtab="exams">
            Skapa &amp; hantera prov (${customExams.length})
          </button>
          <button type="button" class="tag-chip ${createExamSubTab === 'tags' ? 'active' : ''}" data-ce-subtab="tags">
            Taggar för elever (${allTags.length})
          </button>
          ${
            auth.isAdmin
              ? `<button type="button" class="tag-chip ${createExamSubTab === 'dan' ? 'active' : ''}" data-ce-subtab="dan">
                  Fasta Dan-prov (1–3 Dan)
                </button>`
              : ''
          }
        </div>

        ${
          createExamSubTab === 'tags'
            ? `
          <!-- Taggar för elever -->
          <section class="panel">
            <div class="panel-header">
              <h2>Taggar för elever</h2>
            </div>
            <p style="font-size:0.88rem; color:var(--text-secondary); margin:0 0 14px;">
              Skapa en tagg (t.ex. <strong>Gradering VT 2027</strong>), välj den i listan nedan, bocka i personerna och spara.
            </p>

            <form id="create-tag-form" style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:18px;">
              <input
                type="text"
                id="new-tag-name"
                class="form-input"
                placeholder="Ny tagg, t.ex. Gradering VT 2027"
                required
                style="flex:1; min-width:220px;"
              />
              <button type="submit" class="btn btn-secondary btn-sm">+ Lägg till tagg</button>
            </form>

            <div id="tag-manager-area"></div>
          </section>
        `
            : ''
        }

        ${
          createExamSubTab === 'exams'
            ? `
          <!-- Skapa / Redigera graderingsprov -->
          <form class="panel" id="custom-exam-form">
            <div class="panel-header">
              <h2>${editingExam ? `Redigera prov: ${esc(editingExam.name)}` : 'Skapa nytt graderingsprov'}</h2>
              ${
                editingExam
                  ? `<button type="button" class="btn btn-outline btn-sm" id="cancel-edit-exam-btn">Avbryt redigering</button>`
                  : ''
              }
            </div>

            <div class="form-grid" style="margin-bottom:16px;">
              <div class="form-group">
                <label for="ce-name">Namn på provet</label>
                <input
                  type="text"
                  id="ce-name"
                  name="name"
                  class="form-input"
                  placeholder="T.ex. Graderingsprov VT 2027"
                  value="${esc(initName)}"
                  required
                />
              </div>

              <div class="form-group" id="ce-grade-wrap" style="${initAdapt ? 'display:none;' : ''}">
                <label for="ce-grade-id">Grad (från 9 Gup och uppåt)</label>
                <select id="ce-grade-id" name="grade_id" class="form-select">
                  ${examGrades
                    .map(
                      (g) =>
                        `<option value="${esc(g.id)}" ${g.id === initGradeId ? 'selected' : ''}>${esc(g.code)} – ${esc(g.name)}</option>`
                    )
                    .join('')}
                </select>
              </div>
            </div>

            <div class="checkbox-panel" style="margin-bottom:16px;">
              <label class="toggle-row" style="margin-bottom:4px;">
                <input type="checkbox" id="ce-adapt-grade" name="adapt_to_student_grade" ${initAdapt ? 'checked' : ''} />
                <span><strong>Anpassa provet efter elevens GUP / grad</strong></span>
              </label>
              <p style="margin:6px 0 0 26px; font-size:0.83rem; color:var(--text-secondary);">
                Varje elev får automatiskt frågor för sin egen registrerade grad (från 9 Gup och uppåt).
                Provet <strong>inkluderar alltid tidigare nivåer</strong> när frågorna skapas.
              </p>
            </div>

            <div class="form-grid" style="margin-bottom:16px;">
              <div class="form-group">
                <label for="ce-q-count">Totalt antal frågor i provet</label>
                <input type="number" id="ce-q-count" name="question_count" class="form-input" min="10" max="100" value="${Number(initQCount)}" />
              </div>
              <div class="form-group">
                <label for="ce-pass-pct">Gräns för godkänt (%)</label>
                <input type="number" id="ce-pass-pct" name="pass_percent" class="form-input" min="50" max="100" value="${Number(initPassPct)}" />
              </div>
              <div class="form-group">
                <label for="ce-club-ratio">Andel från klubbens egna källor (%)</label>
                <select id="ce-club-ratio" name="club_ratio" class="form-select">
                  <option value="50" ${Number(initClubRatio) === 50 ? 'selected' : ''}>50 % klubbens källor / 50 % externa källor</option>
                  <option value="60" ${Number(initClubRatio) === 60 ? 'selected' : ''}>60 % klubbens källor / 40 % externa källor</option>
                  <option value="70" ${Number(initClubRatio) === 70 ? 'selected' : ''}>70 % klubbens källor / 30 % externa källor</option>
                  <option value="100" ${Number(initClubRatio) === 100 ? 'selected' : ''}>100 % enbart klubbens källor</option>
                </select>
              </div>
            </div>

            <div class="checkbox-panel" style="margin-bottom:16px;">
              <p class="checkbox-panel-title">Valfria externa källor (lämna okryssat för 100 % klubbens källor):</p>
              <div class="checkbox-row-list">
                <label class="toggle-row">
                  <input type="checkbox" name="include_kyorugi" ${initKyorugi ? 'checked' : ''} />
                  <span><strong>Tävlingsregler – Kyorugi (Fight / WT)</strong> (35 frågor i potten)</span>
                </label>
                <label class="toggle-row">
                  <input type="checkbox" name="include_poomsae" ${initPoomsae ? 'checked' : ''} />
                  <span><strong>Tävlingsregler – Poomsae (WT)</strong> (21 frågor i potten)</span>
                </label>
                <label class="toggle-row">
                  <input type="checkbox" name="include_kukkiwon" ${initKukkiwon ? 'checked' : ''} />
                  <span><strong>Kukkiwon-tekniker &amp; terminologi</strong> (20 frågor i potten)</span>
                </label>
              </div>
            </div>

            <div class="checkbox-panel" style="margin-bottom:16px;">
              <p class="checkbox-panel-title">Vilka ska ha tillgång till provet?</p>
              <label class="toggle-row" style="margin-bottom:12px;">
                <input type="checkbox" id="ce-restrict-access" name="restrict_access" ${initRestrict ? 'checked' : ''} />
                <span><strong>Begränsa tillgången till enbart utvalda taggar / personer</strong></span>
              </label>

              <div id="ce-access-section" style="${initRestrict ? '' : 'display:none;'}">
                <div style="margin-bottom:14px;">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
                    <p style="font-size:0.84rem; font-weight:600; margin:0;">Välj taggar som får tillgång:</p>
                    <button type="button" class="btn btn-outline btn-sm" id="goto-tags-subtab-btn">Hantera taggar →</button>
                  </div>
                  ${
                    allTags.length
                      ? `<div class="checkbox-row-list">
                          ${allTags
                            .map((t) => {
                              const count = getTagMemberIds(t.id).length;
                              return `
                                <label class="toggle-row">
                                  <input type="checkbox" class="ce-tag-check" value="${esc(t.id)}" ${initTagSet.has(t.id) ? 'checked' : ''} />
                                  <span><strong>${esc(t.name)}</strong> <span style="color:var(--text-muted);">(${count} ${count === 1 ? 'person' : 'personer'})</span></span>
                                </label>
                              `;
                            })
                            .join('')}
                        </div>`
                      : `<p style="font-size:0.83rem; color:var(--text-muted); margin:0;">Inga taggar skapade ännu. Klicka på <strong>Hantera taggar →</strong> eller välj enskilda personer nedan.</p>`
                  }
                </div>

                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:8px;">
                    <p style="font-size:0.84rem; font-weight:600; margin:0;">Och/eller välj enskilda personer direkt:</p>
                    <input type="search" id="ce-direct-user-search" class="form-input" placeholder="Sök person…" style="max-width:240px; padding:6px 10px; font-size:0.85rem;" />
                  </div>
                  <div class="person-check-list" id="ce-direct-user-list">
                    ${allProfiles
                      .map((p) => {
                        const tagsForUser = getUserTagNames(p.id);
                        return `
                          <label class="person-check-item ce-direct-user-row" data-search="${esc((p.full_name || '') + ' ' + (p.email || '')).toLowerCase()}">
                            <span class="person-check-left">
                              <input type="checkbox" class="ce-user-check" value="${esc(p.id)}" ${initUserSet.has(p.id) ? 'checked' : ''} />
                              <span>
                                <strong>${esc(p.full_name || 'Namnlös')}</strong>
                                <span style="font-size:0.8rem; color:var(--text-muted); display:block;">${esc(p.email)}</span>
                              </span>
                            </span>
                            <span style="display:flex; gap:6px; align-items:center; flex-wrap:wrap; justify-content:flex-end;">
                              ${tagsForUser.map((tn) => `<span class="tag-badge">${esc(tn)}</span>`).join('')}
                              <span class="grade-badge">${esc(gradeLabel(p.current_grade))}</span>
                            </span>
                          </label>
                        `;
                      })
                      .join('')}
                  </div>
                </div>

                <p id="ce-access-summary" style="font-size:0.85rem; color:var(--accent-blue); font-weight:600; margin:12px 0 0;"></p>
              </div>
            </div>

            <div style="display:flex; justify-content:flex-end; gap:10px; flex-wrap:wrap;">
              ${
                editingExam
                  ? `<button type="button" class="btn btn-outline" id="cancel-edit-exam-btn-bottom">Avbryt</button>`
                  : ''
              }
              <button type="submit" class="btn btn-primary">
                ${editingExam ? 'Spara ändringar i provet' : 'Spara graderingsprov'}
              </button>
            </div>
          </form>

          <!-- Lista över skapade graderingsprov -->
          <section class="panel">
            <div class="panel-header">
              <h2>Skapade graderingsprov (${customExams.length})</h2>
            </div>
            ${
              !customExams.length
                ? `<p style="color:var(--text-muted); margin:0;">Inga skapade graderingsprov ännu. Fyll i formuläret ovan och klicka på <strong>Spara graderingsprov</strong>.</p>`
                : `<div style="display:grid; gap:12px;">
                    ${customExams
                      .map((ex) => {
                        const acc = computeAccessSummary(ex);
                        const gradeText = ex.adapt_to_student_grade
                          ? 'Anpassat efter elevens GUP (inkl. tidigare nivåer)'
                          : `${gradeLabel(ex.grade_id)} (inkl. tidigare nivåer)`;
                        const extLabels = [];
                        if (ex.include_kyorugi) extLabels.push('WT Fight');
                        if (ex.include_poomsae) extLabels.push('WT Poomsae');
                        if (ex.include_kukkiwon) extLabels.push('Kukkiwon');
                        return `
                          <div class="custom-exam-card">
                            <div class="custom-exam-card-head">
                              <div>
                                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:4px;">
                                  <strong style="font-size:1.02rem;">${esc(ex.name)}</strong>
                                  <span class="score-pill ${ex.is_active ? 'pass' : 'fail'}">${ex.is_active ? 'AKTIVT' : 'AVSTÄNGT'}</span>
                                </div>
                                <div class="custom-exam-meta">
                                  <span>${esc(gradeText)}</span>
                                  <span>·</span>
                                  <span>${ex.questionCount} frågor (godkänt ≥ ${ex.passPercent} %)</span>
                                  ${
                                    extLabels.length
                                      ? `<span>·</span><span>${ex.clubRatio} % klubb / ${100 - ex.clubRatio} % ${esc(extLabels.join(' + '))}</span>`
                                      : `<span>·</span><span>100 % klubbens källor</span>`
                                  }
                                </div>
                              </div>
                              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                                <button type="button" class="btn btn-outline btn-sm edit-custom-exam-btn" data-exam-id="${esc(ex.id)}">Redigera</button>
                                <button type="button" class="btn btn-outline btn-sm toggle-custom-exam-btn" data-exam-id="${esc(ex.id)}" data-active="${ex.is_active ? '1' : '0'}">
                                  ${ex.is_active ? 'Stäng av' : 'Aktivera'}
                                </button>
                                <button type="button" class="btn btn-outline btn-sm delete-custom-exam-btn" data-exam-id="${esc(ex.id)}" style="color:var(--accent-red); border-color:var(--accent-red);">
                                  Ta bort
                                </button>
                              </div>
                            </div>
                            <div class="custom-exam-meta">
                              <span><strong>Tillgång:</strong> ${esc(acc.label)}</span>
                              ${acc.tagNames.map((tn) => `<span class="tag-badge">${esc(tn)}</span>`).join('')}
                            </div>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>`
            }
          </section>
        `
            : ''
        }

        ${
          createExamSubTab === 'dan' && auth.isAdmin
            ? `
          <div class="detail-grid" style="margin-top:0;">
            ${danIds
              .map((d) => {
                const cfg = danSettings[d.id] || {
                  question_count: 25,
                  include_kyorugi: true,
                  include_poomsae: true,
                  include_kukkiwon: true,
                  club_ratio: 50
                };
                return `
                  <form class="panel dan-settings-form" data-grade-id="${esc(d.id)}" style="margin-bottom:0;">
                    <div class="panel-header">
                      <h2>${esc(d.title)}</h2>
                      <button type="submit" class="btn btn-primary btn-sm">Spara ${esc(d.id.replace('-', ' ').toUpperCase())}</button>
                    </div>

                    <div class="form-grid" style="margin-bottom:16px;">
                      <div class="form-group">
                        <label>Totalt antal frågor i provet</label>
                        <input type="number" name="question_count" class="form-input" min="10" max="80" value="${Number(cfg.question_count)}" />
                      </div>
                      <div class="form-group">
                        <label>Andel från klubbens egna källor (%)</label>
                        <select name="club_ratio" class="form-select">
                          <option value="50" ${Number(cfg.club_ratio) === 50 ? 'selected' : ''}>50 % klubbens källor / 50 % externa källor</option>
                          <option value="60" ${Number(cfg.club_ratio) === 60 ? 'selected' : ''}>60 % klubbens källor / 40 % externa källor</option>
                          <option value="70" ${Number(cfg.club_ratio) === 70 ? 'selected' : ''}>70 % klubbens källor / 30 % externa källor</option>
                          <option value="100" ${Number(cfg.club_ratio) === 100 ? 'selected' : ''}>100 % enbart klubbens källor</option>
                        </select>
                      </div>
                    </div>

                    <div class="checkbox-panel" style="margin-bottom:0;">
                      <p class="checkbox-panel-title">Obligatoriska externa källor i detta Dan-prov:</p>
                      <div class="checkbox-row-list">
                        <label class="toggle-row">
                          <input type="checkbox" name="include_kyorugi" ${cfg.include_kyorugi ? 'checked' : ''} />
                          <span><strong>Tävlingsregler – Kyorugi (Fight / WT)</strong> (35 frågor i potten)</span>
                        </label>
                        <label class="toggle-row">
                          <input type="checkbox" name="include_poomsae" ${cfg.include_poomsae ? 'checked' : ''} />
                          <span><strong>Tävlingsregler – Poomsae (WT)</strong> (21 frågor i potten)</span>
                        </label>
                        <label class="toggle-row">
                          <input type="checkbox" name="include_kukkiwon" ${cfg.include_kukkiwon ? 'checked' : ''} />
                          <span><strong>Kukkiwon-tekniker &amp; terminologi</strong> (20 frågor i potten)</span>
                        </label>
                      </div>
                    </div>
                  </form>
                `;
              })
              .join('')}
          </div>
        `
            : ''
        }
      </div>
    `;

    mount.querySelectorAll('[data-ce-subtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        createExamSubTab = btn.dataset.ceSubtab;
        renderCreateExamTab();
      });
    });

    document.getElementById('goto-tags-subtab-btn')?.addEventListener('click', () => {
      createExamSubTab = 'tags';
      renderCreateExamTab();
    });

    document.getElementById('cancel-edit-exam-btn-bottom')?.addEventListener('click', () => {
      editingExamId = null;
      renderBody();
    });

    // ---- Tag manager sub-renderer ----
    function renderTagManager() {
      const area = document.getElementById('tag-manager-area');
      if (!area) return;

      if (!allTags.length) {
        area.innerHTML = `<p style="color:var(--text-muted); margin:0; font-size:0.88rem;">Inga taggar skapade ännu. Skriv t.ex. <em>Gradering VT 2027</em> ovan och klicka på <strong>Skapa tagg</strong>.</p>`;
        return;
      }

      const activeTag = allTags.find((t) => t.id === selectedTagId) || allTags[0];
      selectedTagId = activeTag.id;
      const memberSet = new Set(getTagMemberIds(activeTag.id));

      area.innerHTML = `
        <div class="tag-chip-list" style="margin-bottom:14px;">
          ${allTags
            .map((t) => {
              const cnt = getTagMemberIds(t.id).length;
              return `
                <button type="button" class="tag-chip ${t.id === activeTag.id ? 'active' : ''}" data-select-tag="${esc(t.id)}">
                  <span>${esc(t.name)}</span>
                  <span style="opacity:0.8;">(${cnt})</span>
                </button>
              `;
            })
            .join('')}
        </div>

        <div class="checkbox-panel" style="margin-bottom:0;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
            <div>
              <strong style="font-size:0.95rem;">Tilldela taggen "${esc(activeTag.name)}"</strong>
              <span style="font-size:0.82rem; color:var(--text-muted); margin-left:8px;">(${memberSet.size} valda)</span>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
              <input type="search" id="tag-person-search" class="form-input" placeholder="Sök person…" style="max-width:210px; padding:6px 10px; font-size:0.85rem;" />
              <button type="button" class="btn btn-outline btn-sm" id="tag-select-all-btn">Markera alla</button>
              <button type="button" class="btn btn-outline btn-sm" id="tag-clear-all-btn">Avmarkera</button>
              <button type="button" class="btn btn-outline btn-sm" id="delete-active-tag-btn" style="color:var(--accent-red); border-color:var(--accent-red);">Ta bort tagg</button>
            </div>
          </div>

          <div class="person-check-list" id="tag-person-list">
            ${allProfiles
              .map(
                (p) => `
              <label class="person-check-item tag-person-row" data-search="${esc((p.full_name || '') + ' ' + (p.email || '')).toLowerCase()}">
                <span class="person-check-left">
                  <input type="checkbox" class="tag-member-check" value="${esc(p.id)}" ${memberSet.has(p.id) ? 'checked' : ''} />
                  <span>
                    <strong>${esc(p.full_name || 'Namnlös')}</strong>
                    <span style="font-size:0.8rem; color:var(--text-muted); display:block;">${esc(p.email)}</span>
                  </span>
                </span>
                <span style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                  <span class="grade-badge">${esc(gradeLabel(p.current_grade))}</span>
                  <span class="role-badge role-${esc(p.role)}">${esc(roleLabel(p.role))}</span>
                </span>
              </label>
            `
              )
              .join('')}
          </div>

          <div style="display:flex; justify-content:flex-end; margin-top:12px;">
            <button type="button" class="btn btn-primary btn-sm" id="save-tag-members-btn">
              Spara tilldelning för "${esc(activeTag.name)}"
            </button>
          </div>
        </div>
      `;

      area.querySelectorAll('[data-select-tag]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedTagId = btn.dataset.selectTag;
          renderTagManager();
        });
      });

      document.getElementById('tag-person-search')?.addEventListener('input', (e) => {
        const q = e.target.value.trim().toLowerCase();
        area.querySelectorAll('.tag-person-row').forEach((row) => {
          row.style.display = !q || row.dataset.search.includes(q) ? '' : 'none';
        });
      });

      document.getElementById('tag-select-all-btn')?.addEventListener('click', () => {
        area.querySelectorAll('.tag-person-row').forEach((row) => {
          if (row.style.display !== 'none') {
            const cb = row.querySelector('.tag-member-check');
            if (cb) cb.checked = true;
          }
        });
      });

      document.getElementById('tag-clear-all-btn')?.addEventListener('click', () => {
        area.querySelectorAll('.tag-member-check').forEach((cb) => {
          cb.checked = false;
        });
      });

      document.getElementById('save-tag-members-btn')?.addEventListener('click', async () => {
        const checkedIds = Array.from(area.querySelectorAll('.tag-member-check:checked')).map(
          (cb) => cb.value
        );
        try {
          await setTagUsers(activeTag.id, checkedIds);
          allUserTags = await fetchAllUserTags();
          renderBody({
            type: 'success',
            text: `Taggen "${activeTag.name}" är nu tilldelad till ${checkedIds.length} ${checkedIds.length === 1 ? 'person' : 'personer'}!`
          });
        } catch (err) {
          renderBody({ type: 'error', text: `Kunde inte spara taggtilldelning: ${err.message}` });
        }
      });

      document.getElementById('delete-active-tag-btn')?.addEventListener('click', async () => {
        if (!window.confirm(`Vill du ta bort taggen "${activeTag.name}"?`)) return;
        try {
          await deleteStudentTag(activeTag.id);
          [allTags, allUserTags, customExams] = await Promise.all([
            fetchStudentTags(),
            fetchAllUserTags(),
            fetchCustomExams()
          ]);
          selectedTagId = allTags[0]?.id || null;
          renderBody({ type: 'success', text: `Taggen "${activeTag.name}" togs bort.` });
        } catch (err) {
          renderBody({ type: 'error', text: `Kunde inte ta bort tagg: ${err.message}` });
        }
      });
    }

    renderTagManager();

    // Skapa ny tagg
    document.getElementById('create-tag-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('new-tag-name');
      const tagName = input.value.trim();
      if (!tagName) return;
      try {
        const created = await createStudentTag(tagName);
        allTags = await fetchStudentTags();
        selectedTagId = created.id;
        renderBody({
          type: 'success',
          text: `Taggen "${created.name}" skapades! Bocka nu i vilka personer som ska ha taggen nedan.`
        });
      } catch (err) {
        renderBody({ type: 'error', text: err.message || 'Kunde inte skapa tagg.' });
      }
    });

    // Live UI för Skapa graderingsprov
    const adaptCb = document.getElementById('ce-adapt-grade');
    const gradeWrap = document.getElementById('ce-grade-wrap');
    adaptCb?.addEventListener('change', () => {
      if (gradeWrap) gradeWrap.style.display = adaptCb.checked ? 'none' : '';
    });

    const restrictCb = document.getElementById('ce-restrict-access');
    const accessSection = document.getElementById('ce-access-section');
    restrictCb?.addEventListener('change', () => {
      if (accessSection) accessSection.style.display = restrictCb.checked ? '' : 'none';
    });

    function updateAccessCountSummary() {
      const el = document.getElementById('ce-access-summary');
      if (!el) return;
      const selectedTags = Array.from(mount.querySelectorAll('.ce-tag-check:checked')).map(
        (c) => c.value
      );
      const selectedUsers = Array.from(mount.querySelectorAll('.ce-user-check:checked')).map(
        (c) => c.value
      );
      const unique = new Set(selectedUsers);
      for (const tid of selectedTags) {
        for (const uid of getTagMemberIds(tid)) unique.add(uid);
      }
      el.textContent =
        unique.size > 0
          ? `Totalt ${unique.size} unika ${unique.size === 1 ? 'person' : 'personer'} får tillgång direkt när provet sparas.`
          : 'Välj minst en tagg eller en person ovan för att ge tillgång till provet.';
    }

    mount.querySelectorAll('.ce-tag-check, .ce-user-check').forEach((cb) => {
      cb.addEventListener('change', updateAccessCountSummary);
    });
    updateAccessCountSummary();

    document.getElementById('ce-direct-user-search')?.addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      mount.querySelectorAll('.ce-direct-user-row').forEach((row) => {
        row.style.display = !q || row.dataset.search.includes(q) ? '' : 'none';
      });
    });

    document.getElementById('cancel-edit-exam-btn')?.addEventListener('click', () => {
      editingExamId = null;
      renderBody();
    });

    document.getElementById('custom-exam-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      const adaptToStudentGrade = fd.get('adapt_to_student_grade') === 'on';
      const gradeId = adaptToStudentGrade ? null : String(fd.get('grade_id') || '9-gup');
      const restrictAccess = fd.get('restrict_access') === 'on';
      const tagIds = Array.from(mount.querySelectorAll('.ce-tag-check:checked')).map((c) => c.value);
      const userIds = Array.from(mount.querySelectorAll('.ce-user-check:checked')).map((c) => c.value);

      if (restrictAccess && !tagIds.length && !userIds.length) {
        renderBody({
          type: 'error',
          text: 'Välj minst en tagg eller en person som ska ha tillgång till provet (eller avmarkera begränsad tillgång).'
        });
        return;
      }

      try {
        await saveCustomExam({
          id: editingExamId,
          name,
          gradeId,
          adaptToStudentGrade,
          questionCount: Number(fd.get('question_count')) || 25,
          passPercent: Number(fd.get('pass_percent')) || 70,
          clubRatio: Number(fd.get('club_ratio')) || 50,
          includeKyorugi: fd.get('include_kyorugi') === 'on',
          includePoomsae: fd.get('include_poomsae') === 'on',
          includeKukkiwon: fd.get('include_kukkiwon') === 'on',
          restrictAccess,
          isActive: editingExam ? editingExam.is_active : true,
          tagIds: restrictAccess ? tagIds : [],
          userIds: restrictAccess ? userIds : []
        });
        const wasEdit = Boolean(editingExamId);
        editingExamId = null;
        customExams = await fetchCustomExams();
        renderBody({
          type: 'success',
          text: wasEdit
            ? `Graderingsprovet "${name}" uppdaterades!`
            : `Graderingsprovet "${name}" sparades! Valda elever har nu direkt tillgång till provet under Prov.`
        });
      } catch (err) {
        renderBody({ type: 'error', text: `Kunde inte spara provet: ${err.message}` });
      }
    });

    // Redigera / Pausa / Ta bort skapade prov
    mount.querySelectorAll('.edit-custom-exam-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingExamId = btn.dataset.examId;
        renderBody();
        document.getElementById('custom-exam-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    mount.querySelectorAll('.toggle-custom-exam-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.examId;
        const nextActive = btn.dataset.active !== '1';
        try {
          await toggleCustomExamActive(id, nextActive);
          customExams = await fetchCustomExams();
          renderBody({
            type: 'success',
            text: nextActive ? 'Provet är nu aktivt för tilldelade elever.' : 'Provet pausades.'
          });
        } catch (err) {
          renderBody({ type: 'error', text: `Kunde inte ändra status: ${err.message}` });
        }
      });
    });

    mount.querySelectorAll('.delete-custom-exam-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.examId;
        if (!window.confirm('Vill du ta bort detta graderingsprov? Sparade elevresultat finns kvar.')) return;
        try {
          await deleteCustomExam(id);
          if (editingExamId === id) editingExamId = null;
          customExams = await fetchCustomExams();
          renderBody({ type: 'success', text: 'Graderingsprovet togs bort.' });
        } catch (err) {
          renderBody({ type: 'error', text: `Kunde inte ta bort provet: ${err.message}` });
        }
      });
    });

    // Fasta Dan-prov standardinställningar (Admin)
    mount.querySelectorAll('.dan-settings-form').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const gid = form.dataset.gradeId;
        const fd = new FormData(form);
        const updated = {
          question_count: Number(fd.get('question_count')) || 25,
          club_ratio: Number(fd.get('club_ratio')) || 50,
          include_kyorugi: fd.get('include_kyorugi') === 'on',
          include_poomsae: fd.get('include_poomsae') === 'on',
          include_kukkiwon: fd.get('include_kukkiwon') === 'on'
        };
        try {
          await saveExamSettings(gid, updated);
          danSettings[gid] = { grade_id: gid, ...updated };
          renderBody({
            type: 'success',
            text: `Inställningarna för ${gid.replace('-', ':a ').toUpperCase()} sparades!`
          });
        } catch (err) {
          renderBody({
            type: 'error',
            text: err.message
          });
        }
      });
    });
  }

  function renderResultsTab() {
    const mount = document.getElementById('inst-tab-content');
    mount.innerHTML = `
      <div class="panel">
        <div class="filter-bar">
          <input type="search" id="inst-search" class="form-input" placeholder="Sök elev (namn eller e-post)…" />
          <select id="inst-grade-filter" class="form-select">
            <option value="all">Alla grader</option>
            ${GRADES.map((g) => `<option value="${esc(g.id)}">${esc(g.code)} – ${esc(g.name)}</option>`).join('')}
          </select>
          <select id="inst-status-filter" class="form-select">
            <option value="all">Alla resultat</option>
            <option value="pass">Endast godkända</option>
            <option value="fail">Ej godkända</option>
          </select>
          <button type="button" class="btn btn-outline btn-sm" id="export-csv-btn">Exportera CSV</button>
        </div>

        <p id="inst-res-count" style="font-size:0.86rem; color:var(--text-muted); margin:0 0 12px;"></p>

        <div style="overflow-x:auto;">
          <table class="term-table">
            <thead>
              <tr>
                <th>Elev</th>
                <th>Grad</th>
                <th>Poäng</th>
                <th>Status</th>
                <th>Datum</th>
              </tr>
            </thead>
            <tbody id="inst-res-tbody"></tbody>
          </table>
        </div>
      </div>
    `;

    const searchEl = document.getElementById('inst-search');
    const gradeEl = document.getElementById('inst-grade-filter');
    const statusEl = document.getElementById('inst-status-filter');
    const tbody = document.getElementById('inst-res-tbody');
    const countEl = document.getElementById('inst-res-count');

    let currentFiltered = [];

    function drawTable() {
      const q = searchEl.value.trim().toLowerCase();
      const gF = gradeEl.value;
      const sF = statusEl.value;

      currentFiltered = allResults.filter((r) => {
        if (gF !== 'all' && r.grade_id !== gF) return false;
        if (sF === 'pass' && !r.passed) return false;
        if (sF === 'fail' && r.passed) return false;
        const name = (r.guest_name || r.profiles?.full_name || '').toLowerCase();
        const email = (r.profiles?.email || '').toLowerCase();
        const examTitle = (r.exam_name || '').toLowerCase();
        if (q && !name.includes(q) && !email.includes(q) && !examTitle.includes(q)) return false;
        return true;
      });

      countEl.textContent = `Visar ${currentFiltered.length} av ${allResults.length} provresultat`;
      tbody.innerHTML = currentFiltered.length
        ? currentFiltered
            .map(
              (r) => `
            <tr>
              <td>
                ${
                  r.guest_name
                    ? `<strong>${esc(r.guest_name)}</strong> <span class="tag-badge">På plats</span><br />
                       <span style="font-size:0.78rem; color:var(--text-muted);">Via instruktör: ${esc(r.profiles?.full_name || r.profiles?.email || 'Instruktör')}</span>`
                    : `<strong>${esc(r.profiles?.full_name || 'Okänd elev')}</strong>${r.administered_by ? ` <span class="tag-badge">Med instruktör</span>` : ''}<br />
                       <span style="font-size:0.8rem; color:var(--text-muted);">${esc(r.profiles?.email || '')}</span>`
                }
              </td>
              <td>
                ${
                  r.exam_name
                    ? `<strong>${esc(r.exam_name)}</strong><br /><span style="font-size:0.8rem; color:var(--text-muted);">${esc(r.grade_code)} – ${esc(r.grade_name)}</span>`
                    : `${esc(r.grade_code)} – ${esc(r.grade_name)}`
                }
              </td>
              <td><strong>${r.score}/${r.total}</strong> (${r.percent} %)</td>
              <td><span class="score-pill ${r.passed ? 'pass' : 'fail'}">${r.passed ? 'GODKÄND' : 'EJ GODKÄND'}</span></td>
              <td style="color:var(--text-muted);">${esc(formatShortDate(r.created_at))}</td>
            </tr>
          `
            )
            .join('')
        : `<tr><td colspan="5" style="text-align:center; color:var(--text-muted); padding:24px;">Inga provresultat matchade filtret.</td></tr>`;
    }

    searchEl.addEventListener('input', drawTable);
    gradeEl.addEventListener('change', drawTable);
    statusEl.addEventListener('change', drawTable);

    document.getElementById('export-csv-btn').addEventListener('click', () => {
      const header = ['Elev', 'E-post', 'Provnamn', 'Grad', 'Poäng', 'Totalt', 'Procent', 'Status', 'Datum'];
      const rows = currentFiltered.map((r) => [
        r.guest_name ? `${r.guest_name} (på plats)` : r.profiles?.full_name || '',
        r.guest_name ? '' : r.profiles?.email || '',
        r.exam_name || '',
        `${r.grade_code} ${r.grade_name}`,
        r.score,
        r.total,
        `${r.percent}%`,
        r.passed ? 'Godkänd' : 'Ej godkänd',
        new Date(r.created_at).toLocaleString('sv-SE')
      ]);
      const csv =
        '\uFEFF' +
        [header, ...rows]
          .map((cols) => cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';'))
          .join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chae-akademi-provresultat-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    });

    drawTable();
  }

  function renderUsersTab() {
    const mount = document.getElementById('inst-tab-content');
    mount.innerHTML = `
      <div class="panel">
        <div class="filter-bar">
          <input type="search" id="user-search" class="form-input" placeholder="Sök användare (namn eller e-post)…" />
          <select id="user-role-filter" class="form-select">
            <option value="all">Alla roller</option>
            <option value="user">Registrerade användare (ej godkända)</option>
            <option value="member">Klubbmedlemmar</option>
            <option value="senior">Avancerad / Hjälpinstruktör</option>
            <option value="staff">Instruktörer &amp; Admin</option>
          </select>
        </div>
        <p style="font-size:0.88rem; color:var(--text-secondary); margin:0 0 14px;">
          ${
            auth.isAdmin
              ? 'Som <strong>Huvudinstruktör (Admin)</strong> kan du välja nivå för alla registrerade konton – från gäst/användare och klubbmedlem upp till instruktör.'
              : 'Som <strong>Instruktör</strong> kan du godkänna registrerade användare som <strong>Klubbmedlem</strong> så de låser upp graderingsproven.'
          }
        </p>
        <div style="overflow-x:auto;">
          <table class="term-table">
            <thead>
              <tr>
                <th>Namn</th>
                <th>Grad</th>
                <th>Nuvarande nivå</th>
                <th>Ändra nivå</th>
              </tr>
            </thead>
            <tbody id="user-tbody"></tbody>
          </table>
        </div>
      </div>
    `;

    const searchEl = document.getElementById('user-search');
    const roleFilterEl = document.getElementById('user-role-filter');
    const tbody = document.getElementById('user-tbody');

    const roleOptions = auth.isAdmin
      ? [
          { value: 'user', label: 'Registrerad användare' },
          { value: 'member', label: 'Klubbmedlem' },
          { value: 'senior', label: 'Avancerad / Hjälpinstruktör' },
          { value: 'instructor', label: 'Instruktör' },
          { value: 'admin', label: 'Huvudinstruktör (Admin)' }
        ]
      : [
          { value: 'user', label: 'Registrerad användare' },
          { value: 'member', label: 'Klubbmedlem' },
          { value: 'senior', label: 'Avancerad / Hjälpinstruktör' }
        ];

    function drawUsers() {
      const q = searchEl.value.trim().toLowerCase();
      const rf = roleFilterEl.value;

      const filtered = allProfiles.filter((p) => {
        if (rf === 'staff' && !['instructor', 'admin'].includes(p.role)) return false;
        if (rf !== 'all' && rf !== 'staff' && p.role !== rf) return false;
        if (!q) return true;
        return (
          (p.full_name || '').toLowerCase().includes(q) ||
          (p.email || '').toLowerCase().includes(q)
        );
      });

      tbody.innerHTML = filtered.length
        ? filtered
            .map((p) => {
              const isSelf = p.id === auth.user.id;
              const lockedForInstructor = !auth.isAdmin && ['instructor', 'admin'].includes(p.role);

              let actionHtml = '';
              if (isSelf) {
                actionHtml = `<span style="font-size:0.82rem; color:var(--text-muted);">Ditt konto</span>`;
              } else if (lockedForInstructor) {
                actionHtml = `<span style="font-size:0.82rem; color:var(--text-muted);">Hanteras av Admin</span>`;
              } else {
                actionHtml = `
                  <select class="form-select role-select" data-uid="${esc(p.id)}" style="padding:7px 10px; font-size:0.85rem; min-width:190px;">
                    ${roleOptions
                      .map(
                        (opt) =>
                          `<option value="${opt.value}" ${p.role === opt.value ? 'selected' : ''}>${opt.label}</option>`
                      )
                      .join('')}
                  </select>
                `;
              }

              const userTags = getUserTagNames(p.id);
              return `
                <tr>
                  <td>
                    <strong>${esc(p.full_name || 'Namnlös')}</strong><br />
                    <span style="font-size:0.8rem; color:var(--text-muted);">${esc(p.email)}</span>
                    ${
                      userTags.length
                        ? `<div style="display:flex; flex-wrap:wrap; gap:4px; margin-top:5px;">
                            ${userTags.map((tn) => `<span class="tag-badge">${esc(tn)}</span>`).join('')}
                          </div>`
                        : ''
                    }
                  </td>
                  <td>${esc(gradeLabel(p.current_grade))}</td>
                  <td><span class="role-badge role-${esc(p.role)}">${esc(roleLabel(p.role))}</span></td>
                  <td>${actionHtml}</td>
                </tr>
              `;
            })
            .join('')
        : `<tr><td colspan="4" style="text-align:center; color:var(--text-muted); padding:24px;">Inga användare matchade filtret.</td></tr>`;

      tbody.querySelectorAll('.role-select').forEach((sel) => {
        sel.addEventListener('change', async () => {
          const uid = sel.dataset.uid;
          const newRole = sel.value;
          sel.disabled = true;
          try {
            await setUserRole(uid, newRole);
            allProfiles = await fetchAllProfiles();
            renderBody({
              type: 'success',
              text: `Användarens nivå uppdaterades till ${roleLabel(newRole)}!`
            });
          } catch (err) {
            renderBody({ type: 'error', text: err.message || 'Kunde inte ändra roll.' });
          }
        });
      });
    }

    searchEl.addEventListener('input', drawUsers);
    roleFilterEl.addEventListener('change', drawUsers);
    drawUsers();
  }

  renderBody();
}
