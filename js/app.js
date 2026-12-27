/**
 * Huvudapplikation för Chae Akademi – Ängelholms Taekwondoklubb
 * Hash-baserad SPA-router (#/, #/grad/:id, #/quiz, #/prov, #/ordlista, #/gradering)
 */

import { GRADES, HIGHER_DAN_POOMSAE, getItemsForGrade } from '../data/grades.js';
import {
  TAEKWONDO_OATH,
  RAINBOW_STRIPES,
  GRADING_INFO,
  BELT_MEANINGS
} from '../data/reference.js';
import {
  buildQuestions,
  buildExam,
  buildMixedQuiz,
  shuffle,
  getHistory,
  saveResult,
  clearHistory,
  formatShortDate
} from './quizEngine.js';
import {
  initAuth,
  onAuthChange,
  getAuthState,
  saveCloudExamResult,
  fetchExamSettings,
  fetchAccessibleCustomExams,
  fetchCustomExams,
  fetchAllProfiles,
  fetchStudentTags,
  toggleCustomExamActive,
  fetchMyCompletedCustomExams,
  fetchCompletedUsersForExam
} from './auth.js';
import {
  renderAuthCard,
  renderAccountPage,
  renderInstructorPage,
  setNoIndexMeta
} from './accountViews.js';
import {
  renderRulesPage,
  renderNewsPage,
  renderSearchPage
} from './rulesViews.js';
import { describeTechnique } from '../data/rules.js';

const appEl = document.getElementById('app');
const navEl = document.getElementById('main-nav');
const navAuthSlot = document.getElementById('nav-auth-slot');
const menuToggle = document.getElementById('menu-toggle');

function renderAuthNav() {
  if (!navAuthSlot) return;
  const auth = getAuthState();
  if (!auth.isLoggedIn) {
    navAuthSlot.innerHTML = `<a href="mina-sidor.html" class="nav-link" data-route="konto">Logga in</a>`;
  } else {
    navAuthSlot.innerHTML = `
      ${auth.isStaff ? `<a href="instruktor.html" class="nav-link" data-route="instruktor">Instruktör</a>` : ''}
      <a href="mina-sidor.html" class="nav-link" data-route="konto">Mina sidor</a>
    `;
  }
}

// ---------- Hjälpfunktioner ----------

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderBeltVisual(belt, large = false) {
  const stripesHtml = (belt.stripes || [])
    .map((color) => `<span class="belt-stripe" style="--stripe-color:${esc(color)}"></span>`)
    .join('');

  return `
    <div class="belt-visual ${large ? 'belt-lg' : ''}"
         style="--belt-base:${esc(belt.base)}; --belt-border:${esc(belt.border)}"
         aria-hidden="true">
      ${stripesHtml}
    </div>
  `;
}

function parseRoute() {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  const params = new URLSearchParams(queryPart || '');
  const segments = pathPart.split('/').filter(Boolean);
  return { path: pathPart, segments, params };
}

function setActiveNav(routeKey) {
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.classList.toggle('active', link.dataset.route === routeKey);
  });
}

function closeMobileMenu() {
  navEl.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}

// ---------- Vy 1: Startsida / Översikt ----------

function renderHome() {
  setActiveNav('home');
  document.title = 'Chae Akademi – Ängelholms Taekwondoklubb';

  const allTermsCount = getItemsForGrade(GRADES[GRADES.length - 1].id, {
    cumulative: true,
    category: 'all'
  }).length;

  const gupGrades = GRADES.filter((g) => !g.id.includes('dan'));
  const danGrades = GRADES.filter((g) => g.id.includes('dan'));
  const recentHistory = getHistory().slice(0, 4);

  const demo = isDemoMode();

  appEl.innerHTML = `
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <p class="hero-kicker">Chae Taekwondo Ängelholm</p>
          <h1>${demo ? 'Utforska graderingshäftet, filmer & öppna quiz.' : 'Träna inför graderingen – hemma i din egen takt.'}</h1>
          <p class="hero-lead">
            ${
              demo
                ? 'Här hittar du klubbens officiella graderingskrav från vitt bälte (9,5 Gup) till svart bälte (1–3 Dan), tillsammans med inbäddade mönsterfilmer, koreanska glosor och öppna övningsquiz.'
                : 'Här samlar vi klubbens officiella graderingskrav från vitt bälte (9,5 Gup) till svart bälte (1–3 Dan på klubben med Huvudinstruktör Stefan; 4 Dan+ hos Master Ali), tillsammans med mönstervideos, koreanska glosor, quiz och graderingsprov.'
            }
          </p>
          <div class="hero-actions">
            <a href="#/quiz" class="btn btn-primary">Starta Quizcenter</a>
            <a href="#/prov" class="btn btn-secondary">Gör Graderingsprov</a>
            <a href="#/monster" class="btn btn-outline">Se Mönster (Poomsae)</a>
          </div>
        </div>

        <aside class="hero-card" aria-label="Snabbfakta om akademin">
          <div class="hero-stats">
            <div class="stat-item">
              <span class="stat-num">${gupGrades.length}</span>
              <span class="stat-label">GUP-steg</span>
            </div>
            <div class="stat-item">
              <span class="stat-num">${danGrades.length}</span>
              <span class="stat-label">DAN-nivåer</span>
            </div>
            <div class="stat-item">
              <span class="stat-num">${allTermsCount}+</span>
              <span class="stat-label">Ord &amp; tekniker</span>
            </div>
          </div>
          <p class="hero-note">
            ${
              demo
                ? '<strong>Pekskärmsläge aktivt.</strong> Bläddra fritt i graderingshäftet, titta på inbäddade mönsterfilmer och testa dina kunskaper i Quizcenter.'
                : '<strong>Öppet att öva – konto för graderingsprov.</strong> Alla krav, mönstervideos och quiz är fria att använda direkt. Logga in för att göra graderingsprov och spara dina resultat.'
            }
          </p>
        </aside>
      </div>
    </section>

    ${
      recentHistory.length
        ? `
      <section class="section">
        <div class="container">
          <div class="section-head">
            <div>
              <h2>Dina senaste resultat</h2>
              <p class="section-sub">Sparade lokalt i denna webbläsare.</p>
            </div>
            <button type="button" class="btn btn-outline btn-sm" id="clear-history-btn">Rensa historik</button>
          </div>
          <div class="history-list">
            ${recentHistory
              .map(
                (h) => `
              <div class="history-card">
                <div class="history-info">
                  <strong>${esc(h.title)}</strong>
                  <span>${esc(h.subtitle)} · ${esc(formatShortDate(h.timestamp))}</span>
                </div>
                <span class="score-pill ${h.passed ? 'pass' : 'fail'}">
                  ${h.score}/${h.total} (${h.percent}%)
                </span>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </section>
    `
        : ''
    }

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>Vad vill du träna på?</h2>
            <p class="section-sub">Välj träningsform och kom igång direkt.</p>
          </div>
        </div>
        <div class="feature-grid">
          <a href="#/monster" class="feature-card">
            <span class="feature-tag">Poomsae &amp; Videos</span>
            <h3>Alla Mönster (Poomsae)</h3>
            <p>Gå igenom alla mönster från Sah bang hyang och Taegeuk 1–8 Jang till Koryo, Keumgang och Taebaek.</p>
          </a>
          <a href="#/quiz" class="feature-card">
            <span class="feature-tag">Glosor &amp; Quiz</span>
            <h3>Quizcenter &amp; Gloskort</h3>
            <p>Öva koreanska ↔ svenska med flerval eller vändbara flashcards, per grad eller som Megaquiz.</p>
          </a>
          <a href="#/prov" class="feature-card">
            <span class="feature-tag">Testa dig själv</span>
            <h3>Graderingsprov (70%)</h3>
            <p>Slumpade teoriprov per bältesgrad inklusive tidigare grader – precis som på en riktig gradering.</p>
          </a>
          <a href="#/ordlista" class="feature-card">
            <span class="feature-tag">Slå upp snabbt</span>
            <h3>Ordlista &amp; Teknikmatris</h3>
            <p>Sök bland samtliga sparkar, ställningar, blockeringar, slag och koreanska uttryck.</p>
          </a>
        </div>
      </div>
    </section>

    <section class="section" id="grader-section">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>GUP-grader (Graderingshäfte v4.02)</h2>
            <p class="section-sub">Välj det bälte du ska gradera till för att se alla krav, tekniker och glosor.</p>
          </div>
        </div>
        <div class="grade-grid">
          ${gupGrades.map((g) => renderGradeCard(g)).join('')}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>Svart bälte – DAN</h2>
            <p class="section-sub">1–3 Dan graderas på klubben av Huvudinstruktör Stefan. 4 Dan och uppåt graderas av Master Ali.</p>
          </div>
        </div>
        <div class="grade-grid">
          ${danGrades.map((g) => renderGradeCard(g)).join('')}
        </div>
      </div>
    </section>
  `;

  const jumpBtn = document.getElementById('jump-to-grades');
  if (jumpBtn) {
    jumpBtn.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('grader-section')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  const clearBtn = document.getElementById('clear-history-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      clearHistory();
      renderHome();
    });
  }
}

function renderGradeCard(g) {
  const isDan = g.id.includes('dan');
  const isAdv = g.level === 'Avancerad nivå';
  const badgeClass = isDan ? 'badge-dan' : isAdv ? 'badge-adv' : '';
  const termCount = getItemsForGrade(g.id, { cumulative: false, category: 'all' }).length;

  return `
    <a href="#/grad/${esc(g.id)}" class="grade-card">
      <div class="grade-card-top">
        <span class="grade-code">${esc(g.shortCode)}</span>
        <span class="grade-badge ${badgeClass}">${esc(g.level)}</span>
      </div>
      ${renderBeltVisual(g.belt)}
      <h3>${esc(g.name)}</h3>
      <p>${esc(g.subtitle)}</p>
      <div class="grade-card-footer">
        <span>${termCount} nya termer</span>
        <span class="link-arrow">Öppna →</span>
      </div>
    </a>
  `;
}

// ---------- Vy 2: Gradsida ----------

function renderGradeDetail(gradeId) {
  const idx = GRADES.findIndex((g) => g.id === gradeId);
  if (idx === -1) {
    renderNotFound();
    return;
  }

  const grade = GRADES[idx];
  const prev = idx > 0 ? GRADES[idx - 1] : null;
  const next = idx < GRADES.length - 1 ? GRADES[idx + 1] : null;

  setActiveNav('home');
  document.title = `${grade.code} – ${grade.name} | Chae Akademi Ängelholm`;

  const reqSections = [];
  if (grade.requirements.physical) {
    reqSections.push({ title: 'Fysiska krav', items: grade.requirements.physical });
  }
  if (grade.requirements.breaking) {
    reqSections.push({ title: 'Breaking / Kross (Kyokpah)', items: grade.requirements.breaking });
  }
  if (grade.requirements.kyorugi) {
    reqSections.push({ title: 'Kamp / Sparring (Kyorugi)', items: grade.requirements.kyorugi });
  }
  if (grade.requirements.competition) {
    reqSections.push({ title: 'Tävling & ledarskap', items: grade.requirements.competition });
  }
  if (grade.requirements.selfDefense) {
    reqSections.push({ title: 'Självförsvar (Hosinsul)', items: grade.requirements.selfDefense });
  }
  if (grade.requirements.writing) {
    reqSections.push({ title: 'Skrivuppgifter', items: grade.requirements.writing });
  }
  if (grade.requirements.theoryNote) {
    reqSections.push({ title: 'Teoretiskt prov', items: grade.requirements.theoryNote });
  }

  appEl.innerHTML = `
    <div class="container">
      <div class="grade-hero">
        <nav class="breadcrumb" aria-label="Brödsmulor">
          <a href="#/">Översikt</a>
          <span>/</span>
          <span>${esc(grade.code)}</span>
        </nav>

        <div class="grade-hero-top">
          <div>
            ${renderBeltVisual(grade.belt, true)}
            <h1>${esc(grade.name)} (${esc(grade.code)})</h1>
            <p class="section-sub">${esc(grade.subtitle)} · Källa: ${esc(grade.source)}</p>
          </div>
          <span class="grade-badge ${grade.id.includes('dan') ? 'badge-dan' : grade.level === 'Avancerad nivå' ? 'badge-adv' : ''}">
            ${esc(grade.level)}
          </span>
        </div>

        <div class="grade-hero-actions">
          <a href="#/quiz?grade=${esc(grade.id)}&mode=ko-sv" class="btn btn-primary">Starta Quiz (${esc(grade.code)})</a>
          <a href="#/quiz?grade=${esc(grade.id)}&mode=flashcard" class="btn btn-secondary">Öva Gloskort</a>
          <a href="#/prov?grade=${esc(grade.id)}" class="btn btn-outline">Gör Graderingsprov (${grade.examQuestions} frågor)</a>
        </div>
      </div>

      <div class="detail-grid">
        <!-- Poomsae -->
        <section class="panel">
          <div class="panel-header">
            <h2>Mönster (Poomsae)</h2>
          </div>
          ${grade.poomsae
            .map(
              (p) => `
            <div>
              <p style="margin:0; font-size:1.05rem;"><strong>${esc(p.ko)}</strong> – ${esc(p.sv)}</p>
              ${p.note ? `<p style="margin:6px 0 0; color:var(--text-muted); font-size:0.9rem;">${esc(p.note)}</p>` : ''}
            </div>
          `
            )
            .join('')}
        </section>

        <!-- Tekniker -->
        <section class="panel">
          <div class="panel-header">
            <h2>Tekniker för ${esc(grade.code)}</h2>
            <button type="button" class="btn btn-outline btn-sm" id="toggle-tech-mask">
              Dölj svenska svar (förhör dig)
            </button>
          </div>
          ${Object.entries(grade.techniques)
            .map(
              ([cat, list]) => `
            <div class="tech-group">
              <h3>${esc(cat)}</h3>
              <table class="term-table">
                <thead>
                  <tr>
                    <th style="width:45%">Koreanska</th>
                    <th>Svenska</th>
                  </tr>
                </thead>
                <tbody>
                  ${list
                    .map((t) => {
                      const info = describeTechnique(t.ko);
                      return `
                    <tr>
                      <td class="term-ko">
                        ${esc(t.ko)}
                        ${info.breakdown ? `<span class="tech-desc-sub">Ord: ${esc(info.breakdown)}</span>` : ''}
                      </td>
                      <td class="term-sv tech-sv-cell">
                        ${esc(t.sv)}
                        ${
                          info.kukkiwonCat
                            ? `<span class="tech-desc-sub"><a href="${esc(info.kukkiwonCat.sourceUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--accent-blue);">Kukkiwon: ${esc(info.kukkiwonCat.ko)} ↗</a></span>`
                            : ''
                        }
                      </td>
                    </tr>
                  `;
                    })
                    .join('')}
                </tbody>
              </table>
            </div>
          `
            )
            .join('')}
        </section>

        <!-- Koreanska glosor -->
        ${
          grade.glossary && grade.glossary.length
            ? `
          <section class="panel">
            <div class="panel-header">
              <h2>Koreanska glosor &amp; teori (${grade.glossary.length} ord)</h2>
              <button type="button" class="btn btn-outline btn-sm" id="toggle-gloss-mask">
                Dölj svenska svar (förhör dig)
              </button>
            </div>
            <table class="term-table">
              <thead>
                <tr>
                  <th style="width:45%">Koreanska</th>
                  <th>Svenska</th>
                </tr>
              </thead>
              <tbody>
                ${grade.glossary
                  .map(
                    (w) => `
                  <tr>
                    <td class="term-ko">${esc(w.ko)}</td>
                    <td class="term-sv gloss-sv-cell">${esc(w.sv)}</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </section>
        `
            : ''
        }

        <!-- Övriga krav -->
        <section class="panel">
          <div class="panel-header">
            <h2>Övriga graderingskrav</h2>
          </div>
          <div class="req-columns">
            ${reqSections
              .map(
                (sec) => `
              <div class="req-box">
                <h3>${esc(sec.title)}</h3>
                <ul>
                  ${sec.items.map((i) => `<li>${esc(i)}</li>`).join('')}
                </ul>
              </div>
            `
              )
              .join('')}
          </div>
          ${
            grade.rainbowBelt
              ? `
            <div style="margin-top:20px; padding-top:16px; border-top:1px solid var(--border);">
              <strong style="font-size:0.9rem;">Regnbågsbälte (Gup 10–4):</strong>
              <div class="rainbow-row">
                ${RAINBOW_STRIPES.map(
                  (s) => `
                  <span class="rainbow-chip">
                    <span class="rainbow-dot" style="background:${esc(s.color)}"></span>
                    ${esc(s.name)} – ${esc(s.label)}
                  </span>
                `
                ).join('')}
              </div>
            </div>
          `
              : ''
          }
        </section>

        <!-- Videos (förberedd sektion) -->
        <section class="panel">
          <div class="panel-header">
            <h2>Instruktionsvideos</h2>
          </div>
          ${
            grade.videos && grade.videos.length
              ? `
            <div class="video-grid">
              ${grade.videos
                .map((v) =>
                  v.src
                    ? `
                <div class="video-card">
                  <video controls playsinline preload="metadata" src="${esc(v.src)}" title="${esc(v.title)}"></video>
                  <p style="margin:8px 0 4px; font-weight:600; font-size:0.94rem;">${esc(v.title)}</p>
                </div>
              `
                    : `
                <div class="video-card">
                  <iframe
                    src="https://www.youtube-nocookie.com/embed/${esc(v.youtubeId)}"
                    title="${esc(v.title)}"
                    loading="lazy"
                    allowfullscreen
                  ></iframe>
                  <p style="margin:8px 0 4px; font-weight:600; font-size:0.94rem;">${esc(v.title)}</p>
                  <a href="https://www.youtube.com/watch?v=${esc(v.youtubeId)}" target="_blank" rel="noopener noreferrer" style="font-size:0.84rem; color:var(--accent-blue); font-weight:500;">
                    Öppna på YouTube ↗
                  </a>
                </div>
              `
                )
                .join('')}
            </div>
          `
              : `
            <div class="video-placeholder">
              <strong>Video kommer snart för ${esc(grade.code)}</strong>
              <span>Här lägger klubben upp genomgångar för mönster och tekniker efter hand.</span>
            </div>
          `
          }
        </section>
      </div>

      <div class="grade-pager">
        ${
          prev
            ? `<a href="#/grad/${esc(prev.id)}" class="btn btn-outline">← Föregående: ${esc(prev.code)}</a>`
            : '<span></span>'
        }
        ${
          next
            ? `<a href="#/grad/${esc(next.id)}" class="btn btn-outline">Nästa: ${esc(next.code)} →</a>`
            : '<span></span>'
        }
      </div>
    </div>
  `;

  setupMaskToggle('toggle-tech-mask', '.tech-sv-cell');
  setupMaskToggle('toggle-gloss-mask', '.gloss-sv-cell');
}

function setupMaskToggle(btnId, cellSelector) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  let masked = false;

  btn.addEventListener('click', () => {
    masked = !masked;
    btn.textContent = masked ? 'Visa alla svenska svar' : 'Dölj svenska svar (förhör dig)';
    document.querySelectorAll(cellSelector).forEach((cell) => {
      cell.classList.toggle('masked', masked);
      cell.classList.remove('revealed');
    });
  });

  document.querySelectorAll(cellSelector).forEach((cell) => {
    cell.addEventListener('click', () => {
      if (cell.classList.contains('masked')) {
        cell.classList.toggle('revealed');
      }
    });
  });
}

// ---------- Vy 3: Quizcenter ----------

function renderQuizPage(params) {
  setActiveNav('quiz');
  document.title = 'Quizcenter – Chae Akademi Ängelholm';

  const initialExt = (params.get('ext') || '').split(',').filter(Boolean);
  const initialOnlyExt = params.get('onlyExt') === '1';
  const initialGrade = params.get('grade') || (initialExt.length ? '4-gup' : '9-gup');
  const initialMode = params.get('mode') || (initialExt.length ? 'mixed' : 'ko-sv');

  appEl.innerHTML = `
    <div class="container">
      <div class="page-header">
        <h1>Quizcenter</h1>
        <p>Träna koreanska glosor, tekniker och tävlingsregler med flervalsfrågor eller vändbara gloskort. Ingen inloggning krävs.</p>
      </div>

      <div id="quiz-container">
        <div class="setup-card">
          <div class="form-grid" id="quiz-club-fields">
            <div class="form-group">
              <label for="quiz-grade">Välj grad</label>
              <select id="quiz-grade" class="form-select">
                ${GRADES.map(
                  (g) =>
                    `<option value="${esc(g.id)}" ${g.id === initialGrade ? 'selected' : ''}>${esc(g.code)} – ${esc(g.name)}</option>`
                ).join('')}
              </select>
            </div>

            <div class="form-group">
              <label for="quiz-mode">Träningsläge</label>
              <select id="quiz-mode" class="form-select">
                <option value="ko-sv" ${initialMode === 'ko-sv' ? 'selected' : ''}>Koreanska → Svenska (flerval)</option>
                <option value="sv-ko" ${initialMode === 'sv-ko' ? 'selected' : ''}>Svenska → Koreanska (flerval)</option>
                <option value="mixed" ${initialMode === 'mixed' ? 'selected' : ''}>Blandat (båda riktningarna)</option>
                <option value="flashcard" ${initialMode === 'flashcard' ? 'selected' : ''}>Gloskort (Flashcards)</option>
              </select>
            </div>

            <div class="form-group">
              <label for="quiz-category">Innehåll (klubbkällor)</label>
              <select id="quiz-category" class="form-select">
                <option value="all">Alla (glosor, tekniker &amp; poomsae)</option>
                <option value="glossary">Endast glosor &amp; teori</option>
                <option value="techniques">Endast tekniker (ställningar, sparkar m.m.)</option>
              </select>
            </div>
          </div>

          <label class="toggle-row" id="quiz-cumulative-row">
            <input type="checkbox" id="quiz-cumulative" ${initialExt.length ? 'checked' : ''} />
            <span><strong>Megaquiz:</strong> inkludera även alla tidigare grader upp till vald nivå</span>
          </label>

          <div class="checkbox-panel demo-hide">
            <div style="font-weight:700; font-size:0.93rem; margin-bottom:4px;">
              Avancerat tillval – Externa källor (WT Tävlingsregler &amp; Kukkiwon)
            </div>
            <p style="font-size:0.84rem; color:var(--text-secondary); margin:0 0 10px;">
              Kryssa i de regelverk du vill inkludera i flervalsquizet (rekommenderas från 4 Gup och uppåt).
              Normalt balanseras frågorna <strong>50 % från klubbens källor</strong> och <strong>50 % från valda externa källor</strong> (25 frågor).
            </p>
            <div style="display:flex; flex-wrap:wrap; gap:14px;">
              <label style="display:inline-flex; align-items:center; gap:7px; cursor:pointer; font-size:0.9rem;">
                <input type="checkbox" id="quiz-ext-kyorugi" value="kyorugi" ${initialExt.includes('kyorugi') ? 'checked' : ''} />
                <span>WT Fight-regler (Kyorugi)</span>
              </label>
              <label style="display:inline-flex; align-items:center; gap:7px; cursor:pointer; font-size:0.9rem;">
                <input type="checkbox" id="quiz-ext-poomsae" value="poomsae" ${initialExt.includes('poomsae') ? 'checked' : ''} />
                <span>WT Poomsae-regler</span>
              </label>
              <label style="display:inline-flex; align-items:center; gap:7px; cursor:pointer; font-size:0.9rem;">
                <input type="checkbox" id="quiz-ext-kukkiwon" value="kukkiwon" ${initialExt.includes('kukkiwon') ? 'checked' : ''} />
                <span>Kukkiwon teknikreferens</span>
              </label>
            </div>

            <label class="toggle-row" style="margin-top:12px; margin-bottom:0; padding-top:10px; border-top:1px solid var(--border);">
              <input type="checkbox" id="quiz-external-only" ${initialOnlyExt ? 'checked' : ''} />
              <span><strong>Ta bort våra glosor:</strong> träna enbart på valda externa källor ovan (t.ex. enbart WT Fight-regler eller Poomsae)</span>
            </label>
          </div>

          <div id="quiz-setup-error" class="alert-box warn" style="display:none; margin-bottom:14px;"></div>

          <button type="button" class="btn btn-primary" id="start-quiz-btn">Starta träning</button>
        </div>
      </div>
    </div>
  `;

  const gradeEl = document.getElementById('quiz-grade');
  const modeEl = document.getElementById('quiz-mode');
  const categoryEl = document.getElementById('quiz-category');
  const cumulativeEl = document.getElementById('quiz-cumulative');
  const cumulativeRow = document.getElementById('quiz-cumulative-row');
  const extOnlyEl = document.getElementById('quiz-external-only');
  const errorEl = document.getElementById('quiz-setup-error');

  function syncExternalOnlyUi() {
    const onlyExt = !isDemoMode() && Boolean(extOnlyEl?.checked);
    gradeEl.disabled = onlyExt;
    categoryEl.disabled = onlyExt;
    cumulativeEl.disabled = onlyExt;
    gradeEl.closest('.form-group').style.opacity = onlyExt ? '0.5' : '1';
    categoryEl.closest('.form-group').style.opacity = onlyExt ? '0.5' : '1';
    if (cumulativeRow) cumulativeRow.style.opacity = onlyExt ? '0.5' : '1';
    if (onlyExt && modeEl.value === 'flashcard') {
      modeEl.value = 'mixed';
    }
    if (errorEl) errorEl.style.display = 'none';
  }

  extOnlyEl?.addEventListener('change', syncExternalOnlyUi);
  ['kyorugi', 'poomsae', 'kukkiwon'].forEach((t) => {
    document.getElementById(`quiz-ext-${t}`)?.addEventListener('change', () => {
      if (errorEl) errorEl.style.display = 'none';
    });
  });
  syncExternalOnlyUi();

  document.getElementById('start-quiz-btn').addEventListener('click', () => {
    const gradeId = gradeEl.value;
    const mode = modeEl.value;
    const category = categoryEl.value;
    const cumulative = cumulativeEl.checked;
    const externalTopics = isDemoMode()
      ? []
      : ['kyorugi', 'poomsae', 'kukkiwon'].filter(
          (t) => document.getElementById(`quiz-ext-${t}`)?.checked
        );
    const externalOnly = !isDemoMode() && Boolean(extOnlyEl?.checked);
    const grade = GRADES.find((g) => g.id === gradeId);

    if (externalOnly && externalTopics.length === 0) {
      errorEl.textContent =
        'Välj minst en extern källa ovan (t.ex. WT Fight-regler eller WT Poomsae-regler) när du valt att ta bort våra glosor.';
      errorEl.style.display = 'block';
      return;
    }

    if (externalOnly && mode === 'flashcard') {
      errorEl.textContent =
        'Externa regelverk körs som flervalsfrågor. Byt träningsläge från Gloskort eller avmarkera "Ta bort våra glosor".';
      errorEl.style.display = 'block';
      return;
    }

    let items = externalOnly ? [] : getItemsForGrade(gradeId, { cumulative, category });
    if (!externalOnly && items.length === 0) {
      items = getItemsForGrade(gradeId, { cumulative: true, category });
    }

    if (mode === 'flashcard') {
      runFlashcards(items, grade, cumulative);
    } else {
      const startQuizRun = () => {
        const totalLimit = externalTopics.length ? 25 : cumulative ? 25 : items.length;
        const questions = externalTopics.length
          ? buildMixedQuiz({
              items,
              direction: mode,
              externalTopics,
              totalLimit,
              clubRatio: externalOnly ? 0 : 50
            })
          : buildQuestions(items, mode, totalLimit);

        const extLabels = externalTopics.map((t) =>
          t === 'kyorugi' ? 'WT Fight' : t === 'poomsae' ? 'WT Poomsae' : 'Kukkiwon'
        );
        const modeLabel =
          mode === 'ko-sv'
            ? 'Koreanska → Svenska'
            : mode === 'sv-ko'
              ? 'Svenska → Koreanska'
              : 'Blandat';

        runQuizSession({
          questions,
          title: externalOnly
            ? `${extLabels.join(' + ')} – Quiz`
            : `${grade.code} ${externalTopics.length ? 'Avancerat Quiz' : cumulative ? 'Megaquiz' : 'Quiz'}`,
          subtitle: externalOnly
            ? `Endast externa källor · ${questions.length} frågor`
            : externalTopics.length
              ? `${modeLabel} + ${extLabels.join(', ')}`
              : modeLabel,
          isExam: false,
          passPercent: 70,
          onRetake: startQuizRun,
          onExit: () =>
            renderQuizPage(
              new URLSearchParams(
                `grade=${gradeId}&mode=${mode}${externalTopics.length ? `&ext=${externalTopics.join(',')}` : ''}${externalOnly ? '&onlyExt=1' : ''}`
              )
            )
        });
      };
      startQuizRun();
    }
  });
}

function runFlashcards(items, grade, cumulative) {
  const container = document.getElementById('quiz-container');
  let deck = shuffle(items);
  let idx = 0;
  let flipped = false;
  let known = 0;
  let retryPile = [];

  function draw() {
    if (idx >= deck.length) {
      container.innerHTML = `
        <div class="result-banner">
          <span class="result-badge pass">Gloskort klara!</span>
          <p class="result-score">${known} / ${deck.length}</p>
          <p style="color:var(--text-secondary); margin:10px 0 22px;">
            Du markerade ${known} av ${deck.length} kort som "Jag kan denna".
          </p>
          <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
            ${
              retryPile.length
                ? `<button type="button" class="btn btn-primary" id="fc-retry-missed">Öva igen på ${retryPile.length} osäkra kort</button>`
                : ''
            }
            <button type="button" class="btn btn-secondary" id="fc-restart">Kör alla igen</button>
            <button type="button" class="btn btn-outline" id="fc-back">Tillbaka till Quizcenter</button>
          </div>
        </div>
      `;

      document.getElementById('fc-retry-missed')?.addEventListener('click', () => {
        deck = shuffle(retryPile);
        retryPile = [];
        idx = 0;
        known = 0;
        flipped = false;
        draw();
      });
      document.getElementById('fc-restart').addEventListener('click', () => {
        deck = shuffle(items);
        retryPile = [];
        idx = 0;
        known = 0;
        flipped = false;
        draw();
      });
      document.getElementById('fc-back').addEventListener('click', () => {
        renderQuizPage(new URLSearchParams(`grade=${grade.id}&mode=flashcard`));
      });
      return;
    }

    const card = deck[idx];
    const pct = Math.round((idx / deck.length) * 100);

    container.innerHTML = `
      <div class="flashcard-wrap">
        <div class="progress-wrap">
          <div class="progress-meta">
            <span>${esc(grade.code)}${cumulative ? ' (Mega)' : ''} · Kort ${idx + 1} av ${deck.length}</span>
            <span>${esc(card.category)}</span>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>

        <div class="flashcard" id="flashcard-surface" role="button" tabindex="0" aria-label="Vänd gloskort">
          <span class="flashcard-side-label">${flipped ? 'Svenska' : 'Koreanska'}</span>
          <p class="flashcard-text">${esc(flipped ? card.sv : card.ko)}</p>
          <span class="flashcard-hint">${flipped ? 'Klicka för att visa koreanska' : 'Klicka på kortet för att se svaret'}</span>
        </div>

        <div class="flashcard-actions">
          <button type="button" class="btn btn-outline" id="fc-again">Öva igen</button>
          <button type="button" class="btn btn-primary" id="fc-known">Jag kan denna ✓</button>
        </div>

        <div style="text-align:center; margin-top:16px;">
          <button type="button" class="btn btn-outline btn-sm" id="fc-exit">Avsluta</button>
        </div>
      </div>
    `;

    const surface = document.getElementById('flashcard-surface');
    const flipAction = () => {
      flipped = !flipped;
      draw();
    };
    surface.addEventListener('click', flipAction);
    surface.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        flipAction();
      }
    });

    document.getElementById('fc-again').addEventListener('click', () => {
      retryPile.push(card);
      idx++;
      flipped = false;
      draw();
    });
    document.getElementById('fc-known').addEventListener('click', () => {
      known++;
      idx++;
      flipped = false;
      draw();
    });
    document.getElementById('fc-exit').addEventListener('click', () => {
      renderQuizPage(new URLSearchParams(`grade=${grade.id}&mode=flashcard`));
    });
  }

  draw();
}

// ---------- Vy 4: Graderingsprov (kräver inloggning) ----------

const ADVANCED_GUP_IDS = new Set(['4-gup', '3-gup', '2-gup', '1-gup']);
const DAN_IDS = new Set(['1-dan', '2-dan', '3-dan']);

function formatTopicLabels(topics) {
  const map = { kyorugi: 'WT Fight', poomsae: 'WT Poomsae', kukkiwon: 'Kukkiwon' };
  return (topics || []).map((t) => map[t] || t);
}

function resolveStudentExamGrade(profileGradeId) {
  const exact = GRADES.find((g) => g.id === profileGradeId);
  if (exact) {
    // Skapade graderingsprov startar från 9 Gup och inkluderar alltid tidigare nivåer (inkl. 9,5 Gup)
    if (exact.order < 2) {
      return GRADES.find((g) => g.id === '9-gup') || exact;
    }
    return exact;
  }
  if (profileGradeId && profileGradeId.endsWith('-dan')) {
    return GRADES.find((g) => g.id === '3-dan') || GRADES[GRADES.length - 1];
  }
  return GRADES.find((g) => g.id === '9-gup') || GRADES[1] || GRADES[0];
}

function renderCustomExamCard(ex, { isStaff, studentGrade, tagMap, completedResult = null }) {
  const targetGrade = ex.adapt_to_student_grade
    ? studentGrade
    : GRADES.find((g) => g.id === ex.grade_id) || studentGrade;
  const extLabels = formatTopicLabels(ex.externalTopics);
  const tagNames = (ex.tagIds || []).map((tid) => tagMap.get(tid)).filter(Boolean);
  const isCompletedByStudent = !isStaff && Boolean(completedResult);

  return `
    <div class="custom-exam-card ${ex.is_active && !isCompletedByStudent ? 'assigned-highlight' : 'is-inactive-exam'}">
      <div class="custom-exam-card-head">
        <div>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:4px;">
            <strong style="font-size:1.05rem;">${esc(ex.name)}</strong>
            ${
              ex.adapt_to_student_grade
                ? `<span class="tag-badge">Anpassat efter elevens GUP${!isStaff ? `: ${esc(targetGrade.code)}` : ''}</span>`
                : `<span class="grade-badge">${esc(targetGrade.code)} – ${esc(targetGrade.name)}</span>`
            }
            ${
              isStaff
                ? `<span class="score-pill ${ex.is_active ? 'pass' : 'fail'}">${ex.is_active ? 'AKTIVT' : 'AVSTÄNGT'}</span>`
                : isCompletedByStudent
                  ? `<span class="score-pill ${completedResult.passed ? 'pass' : 'fail'}">GENOMFÖRT: ${completedResult.score}/${completedResult.total} (${completedResult.percent} %)</span>`
                  : ''
            }
          </div>
          <div class="custom-exam-meta">
            <span>${ex.questionCount} frågor</span>
            <span>·</span>
            <span>Inkl. tidigare nivåer</span>
            <span>·</span>
            <span>Godkänt ≥ ${ex.passPercent} %</span>
            ${
              extLabels.length
                ? `<span>·</span><span>${ex.clubRatio} % klubben / ${100 - ex.clubRatio} % ${esc(extLabels.join(' + '))}</span>`
                : ''
            }
          </div>
          ${
            isStaff
              ? `<div class="custom-exam-meta" style="margin-top:6px;">
                  <span>${ex.restrict_access ? 'Begränsad tillgång:' : 'Öppet för alla klubbmedlemmar'}</span>
                  ${tagNames.map((tn) => `<span class="tag-badge">${esc(tn)}</span>`).join('')}
                  ${ex.restrict_access && ex.userIds?.length ? `<span>+ ${ex.userIds.length} direktvalda</span>` : ''}
                </div>`
              : ''
          }
        </div>
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          ${
            isStaff
              ? `<label class="active-toggle-pill" title="Slå på eller stäng av provet för alla elever">
                  <input type="checkbox" class="quick-toggle-exam-active" data-exam-id="${esc(ex.id)}" ${ex.is_active ? 'checked' : ''} />
                  <span>${ex.is_active ? 'Aktivt' : 'Avstängt'}</span>
                </label>`
              : ''
          }
          ${
            isCompletedByStudent
              ? `<button type="button" class="btn btn-outline btn-sm" disabled style="opacity:0.65; cursor:not-allowed;">
                  Genomfört ✓
                </button>`
              : `<button type="button" class="btn btn-primary btn-sm start-custom-exam-btn" data-custom-exam-id="${esc(ex.id)}">
                  ${isStaff ? 'Välj prov →' : 'Starta prov'}
                </button>`
          }
        </div>
      </div>
    </div>
  `;
}

function renderAssignedExamsSection(customExams, auth, allTags = [], completedMap = new Map()) {
  const studentGrade = resolveStudentExamGrade(auth.profile?.current_grade);
  const tagMap = new Map((allTags || []).map((t) => [t.id, t.name]));

  if (auth.isStaff) {
    const activeExams = (customExams || []).filter((ex) => ex.is_active);
    const inactiveExams = (customExams || []).filter((ex) => !ex.is_active);

    return `
      <section class="panel" style="margin-bottom:24px; border-color:rgba(59, 130, 246, 0.35);">
        <div class="panel-header">
          <h2>Skapade graderingsprov</h2>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <span class="grade-badge">${activeExams.length} aktiva · ${inactiveExams.length} avstängda</span>
            <a href="instruktor-prov.html" class="btn btn-outline btn-sm">+ Skapa nytt prov</a>
          </div>
        </div>
        <p style="font-size:0.86rem; color:var(--text-secondary); margin:0 0 14px;">
          Välj ett prov i listan nedan för att ange elev (registrerad eller fritext) och GUP innan provet startar.
          Du kan även snabbt aktivera eller stänga av ett prov för alla elever direkt här.
        </p>

        ${
          !customExams || !customExams.length
            ? `<div class="alert-box info" style="margin-bottom:0;">
                Inga skapade graderingsprov ännu. Klicka på <strong>+ Skapa nytt prov</strong> ovan för att skapa ett namngivet prov, eller välj ett standardprov nedan.
              </div>`
            : `<div style="display:grid; gap:18px;">
                <div>
                  <h3 style="font-size:0.95rem; margin:0 0 10px; color:var(--accent-green);">
                    Aktiva graderingsprov (${activeExams.length})
                  </h3>
                  ${
                    activeExams.length
                      ? `<div style="display:grid; gap:10px;">
                          ${activeExams
                            .map((ex) => renderCustomExamCard(ex, { isStaff: true, studentGrade, tagMap }))
                            .join('')}
                        </div>`
                      : `<p style="font-size:0.85rem; color:var(--text-muted); margin:0;">Inga aktiva skapade graderingsprov just nu.</p>`
                  }
                </div>

                ${
                  inactiveExams.length
                    ? `<div>
                        <h3 style="font-size:0.95rem; margin:0 0 10px; color:var(--text-muted);">
                          Avstängda / pausade graderingsprov (${inactiveExams.length})
                        </h3>
                        <div style="display:grid; gap:10px;">
                          ${inactiveExams
                            .map((ex) => renderCustomExamCard(ex, { isStaff: true, studentGrade, tagMap }))
                            .join('')}
                        </div>
                      </div>`
                    : ''
                }
              </div>`
        }
      </section>
    `;
  }

  if (!customExams || !customExams.length) return '';

  return `
    <section class="panel" style="margin-bottom:24px; border-color:rgba(59, 130, 246, 0.35);">
      <div class="panel-header">
        <h2>Dina tilldelade graderingsprov</h2>
        <span class="grade-badge">${customExams.length} prov</span>
      </div>
      <p style="font-size:0.88rem; color:var(--text-secondary); margin:0 0 14px;">
        Dessa graderingsprov har du fått tillgång till av din instruktör. Frågorna inkluderar alltid tidigare nivåer. Varje prov kan genomföras en gång.
      </p>
      <div style="display:grid; gap:12px;">
        ${customExams
          .map((ex) =>
            renderCustomExamCard(ex, {
              isStaff: false,
              studentGrade,
              tagMap,
              completedResult: completedMap.get(ex.id) || null
            })
          )
          .join('')}
      </div>
    </section>
  `;
}

function renderInstructorExamSetup({
  examTitle,
  examSubtitle,
  defaultGradeId,
  fromNineGup = false,
  profiles,
  completedUserMap = new Map(),
  onStart,
  onBack
}) {
  const container = document.getElementById('quiz-container');
  if (!container) return;

  const selectableGrades = fromNineGup ? GRADES.filter((g) => g.order >= 2) : GRADES;
  const initialGradeId = selectableGrades.some((g) => g.id === defaultGradeId)
    ? defaultGradeId
    : selectableGrades[0]?.id || '9-gup';
  const gradeNameMap = new Map(GRADES.map((g) => [g.id, `${g.code} – ${g.name}`]));
  const auth = getAuthState();
  const staffDisplayName = auth.profile?.full_name || auth.user?.email || 'Instruktör';

  container.innerHTML = `
    <section class="panel" style="max-width:760px; margin:0 auto; border-color:rgba(59, 130, 246, 0.4);">
      <div class="panel-header" style="margin-bottom:10px;">
        <div>
          <span class="role-badge role-instructor" style="margin-bottom:6px;">Starta prov som instruktör</span>
          <h2 style="margin:0;">${esc(examTitle)}</h2>
          <p style="margin:4px 0 0; font-size:0.86rem; color:var(--text-secondary);">${esc(examSubtitle)}</p>
        </div>
        <button type="button" class="btn btn-outline btn-sm" id="inst-setup-back">← Tillbaka</button>
      </div>

      <form id="inst-exam-setup-form" style="display:grid; gap:16px; margin-top:16px;">
        <div class="form-grid" style="margin-bottom:0;">
          <div class="form-group">
            <label for="inst-setup-user">1. Välj registrerad elev</label>
            <select id="inst-setup-user" class="form-select">
              <option value="">– Mitt eget konto (${esc(staffDisplayName)}) –</option>
              ${profiles
                .map((p) => {
                  const gLabel = gradeNameMap.get(p.current_grade) || p.current_grade || '';
                  const alreadyDone = completedUserMap.has(p.id);
                  return `<option value="${esc(p.id)}" data-grade="${esc(p.current_grade || '')}" data-name="${esc(p.full_name || p.email)}">${esc(p.full_name || 'Namnlös')} (${esc(p.email)})${gLabel ? ` · ${esc(gLabel)}` : ''}${alreadyDone ? ' [Redan genomfört]' : ''}</option>`;
                })
                .join('')}
            </select>
          </div>

          <div class="form-group">
            <label for="inst-setup-guest">Eller skriv elevens namn i fritext (på plats)</label>
            <input
              type="text"
              id="inst-setup-guest"
              class="form-input"
              placeholder="T.ex. Kalle Karlsson"
            />
          </div>
        </div>

        <div class="form-group">
          <label for="inst-setup-grade">2. Välj elevens GUP / grad för provet</label>
          <select id="inst-setup-grade" class="form-select" required>
            ${selectableGrades
              .map(
                (g) =>
                  `<option value="${esc(g.id)}" ${g.id === initialGradeId ? 'selected' : ''}>${esc(g.code)} – ${esc(g.name)}</option>`
              )
              .join('')}
          </select>
          <span style="font-size:0.8rem; color:var(--text-muted); margin-top:4px; display:block;">
            Frågorna genereras för vald grad och inkluderar alltid tidigare nivåer.
          </span>
        </div>

        <div id="inst-setup-summary" class="alert-box info" style="margin-bottom:0;"></div>

        <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
          <button type="button" class="btn btn-outline" id="inst-setup-cancel">Avbryt</button>
          <button type="submit" class="btn btn-primary" id="inst-setup-submit">Starta provet nu →</button>
        </div>
      </form>
    </section>
  `;

  const userSel = document.getElementById('inst-setup-user');
  const guestInput = document.getElementById('inst-setup-guest');
  const gradeSel = document.getElementById('inst-setup-grade');
  const summaryEl = document.getElementById('inst-setup-summary');
  const submitBtn = document.getElementById('inst-setup-submit');

  function getParticipant() {
    const guestName = (guestInput.value || '').trim();
    const chosenGradeId = gradeSel.value;
    if (guestName) {
      return {
        targetUserId: null,
        guestName,
        label: `${guestName} (på plats)`,
        gradeId: chosenGradeId
      };
    }
    const uid = userSel.value;
    if (uid) {
      const opt = userSel.selectedOptions[0];
      return {
        targetUserId: uid,
        guestName: null,
        label: opt?.dataset?.name || 'Vald elev',
        gradeId: chosenGradeId
      };
    }
    return {
      targetUserId: null,
      guestName: null,
      label: null,
      gradeId: chosenGradeId
    };
  }

  function updateSummary() {
    const p = getParticipant();
    const g = GRADES.find((x) => x.id === p.gradeId);
    const gText = g ? `${g.code} – ${g.name}` : p.gradeId;

    const existingResult = p.targetUserId ? completedUserMap.get(p.targetUserId) : null;
    if (existingResult) {
      summaryEl.className = 'alert-box error';
      summaryEl.innerHTML = `<strong>${esc(p.label)}</strong> har redan genomfört detta prov (${existingResult.score}/${existingResult.total}, ${existingResult.percent} %). Provet kan inte göras igen av samma elev.`;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.5';
        submitBtn.style.cursor = 'not-allowed';
      }
      return;
    }

    summaryEl.className = 'alert-box info';
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.style.opacity = '';
      submitBtn.style.cursor = '';
    }
    const who = p.guestName
      ? `<strong>${esc(p.guestName)}</strong> (på plats utan konto)`
      : p.targetUserId
        ? `registrerad elev <strong>${esc(p.label)}</strong>`
        : `ditt eget konto (<strong>${esc(staffDisplayName)}</strong>)`;
    summaryEl.innerHTML = `Provet startas för ${who} på nivå <strong>${esc(gText)}</strong> (inkl. tidigare nivåer).`;
  }

  userSel.addEventListener('change', () => {
    if (userSel.value) {
      guestInput.value = '';
      const opt = userSel.selectedOptions[0];
      const userGrade = opt?.dataset?.grade;
      if (userGrade) {
        const resolved = fromNineGup
          ? resolveStudentExamGrade(userGrade).id
          : GRADES.some((g) => g.id === userGrade)
            ? userGrade
            : resolveStudentExamGrade(userGrade).id;
        if (selectableGrades.some((g) => g.id === resolved)) {
          gradeSel.value = resolved;
        }
      }
    }
    updateSummary();
  });

  guestInput.addEventListener('input', () => {
    if (guestInput.value.trim()) {
      userSel.value = '';
    }
    updateSummary();
  });

  gradeSel.addEventListener('change', updateSummary);
  updateSummary();

  document.getElementById('inst-setup-back')?.addEventListener('click', onBack);
  document.getElementById('inst-setup-cancel')?.addEventListener('click', onBack);
  document.getElementById('inst-exam-setup-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const participant = getParticipant();
    if (participant.targetUserId && completedUserMap.has(participant.targetUserId)) {
      return;
    }
    onStart(participant);
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function renderExamPage(params) {
  setActiveNav('prov');
  document.title = 'Graderingsprov – Chae Akademi Ängelholm';

  const auth = getAuthState();
  if (auth.loading) {
    appEl.innerHTML = `<div class="container loading-state"><p>Kontrollerar inloggning…</p></div>`;
    return;
  }

  if (!auth.isLoggedIn) {
    appEl.innerHTML = `
      <div class="container">
        <div class="page-header" style="text-align:center;">
          <h1>Graderingsprov</h1>
          <p style="margin:0 auto;">
            Logga in eller skapa ett elevkonto för att göra graderingsprov. Dina resultat sparas
            automatiskt på ditt konto så både du och klubbens instruktörer ser att du är redo inför graderingen.
          </p>
        </div>
        <div id="prov-auth-mount"></div>
      </div>
    `;
    renderAuthCard(document.getElementById('prov-auth-mount'), {
      heading: 'Logga in för Graderingsprov',
      subtext: 'Graderingskrav, mönster och övningsquiz är alltid öppna för alla – men graderingsproven sparas på ditt konto.',
      onSuccess: () => renderExamPage(params)
    });
    return;
  }

  let danSettings = {};
  let accessibleCustomExams = [];
  let staffProfiles = [];
  let staffTags = [];
  const completedMap = new Map();

  if (auth.isStaff) {
    [danSettings, accessibleCustomExams, staffProfiles, staffTags] = await Promise.all([
      fetchExamSettings(),
      fetchCustomExams(),
      fetchAllProfiles(),
      fetchStudentTags()
    ]);
  } else {
    let myCompleted = [];
    [danSettings, accessibleCustomExams, myCompleted] = await Promise.all([
      fetchExamSettings(),
      fetchAccessibleCustomExams(),
      fetchMyCompletedCustomExams()
    ]);
    for (const row of myCompleted) {
      if (row.custom_exam_id && !completedMap.has(row.custom_exam_id)) {
        completedMap.set(row.custom_exam_id, row);
      }
    }
  }

  if (!auth.isMember) {
    const displayName = auth.profile?.full_name || auth.user.email;
    if (accessibleCustomExams.length > 0) {
      appEl.innerHTML = `
        <div class="container">
          <div class="page-header" style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:14px;">
            <div>
              <h1>Graderingsprov</h1>
              <p>Inloggad som <strong>${esc(displayName)}</strong>. Här ser du de graderingsprov din instruktör gett dig tillgång till.</p>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <a href="mina-prov.html" class="btn btn-outline btn-sm">Mina sparade prov</a>
            </div>
          </div>
          <div id="quiz-container">
            ${renderAssignedExamsSection(accessibleCustomExams, auth, [], completedMap)}
          </div>
        </div>
      `;
      document.querySelectorAll('.start-custom-exam-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ex = accessibleCustomExams.find((x) => x.id === btn.dataset.customExamId);
          if (ex && !completedMap.has(ex.id)) startCustomExam(ex);
        });
      });
      return;
    }

    appEl.innerHTML = `
      <div class="container">
        <div class="page-header" style="text-align:center;">
          <h1>Graderingsprov</h1>
        </div>
        <div class="auth-shell">
          <div class="auth-card" style="text-align:center;">
            <span class="role-badge role-user" style="margin-bottom:12px;">Registrerad användare</span>
            <h2 style="font-family:var(--font-display); margin:0 0 10px;">Väntar på klubbmedlemskap</h2>
            <p style="color:var(--text-secondary); margin:0 0 18px;">
              Hej <strong>${esc(displayName)}</strong>! Ditt konto är registrerat, men officiella
              <strong>Graderingsprov</strong> är låsta till godkända medlemmar i Chae Taekwondo Ängelholm.
            </p>
            <div class="alert-box info" style="text-align:left;">
              Säg till din instruktör i lokalen (eller skicka ett meddelande) så godkänner vi ditt konto som
              <strong>Klubbmedlem</strong> med ett klick. Under tiden kan du träna helt fritt i
              <strong>Quizcenter</strong>, <strong>Mönster</strong> och <strong>Ordlistan</strong>!
            </div>
            <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap; margin-top:16px;">
              <a href="#/quiz" class="btn btn-primary btn-sm">Öva i Quizcenter</a>
              <a href="mina-sidor.html" class="btn btn-outline btn-sm">Mina sidor</a>
            </div>
          </div>
        </div>
      </div>
    `;
    return;
  }

  const preselected = params.get('grade');
  if (preselected && GRADES.some((g) => g.id === preselected) && !auth.isStaff) {
    startExam(preselected, { danSettings });
    return;
  }

  const displayName = auth.profile?.full_name || auth.user.email;
  const gupGrades = GRADES.filter((g) => !DAN_IDS.has(g.id));
  const danGrades = GRADES.filter((g) => DAN_IDS.has(g.id));

  function renderStandardGradeCard(g) {
    const isDan = DAN_IDS.has(g.id);
    const isAdv = ADVANCED_GUP_IDS.has(g.id);
    const cfg = isDan ? danSettings[g.id] : null;
    const qCount = cfg ? cfg.questionCount : g.examQuestions;
    const danTopics = cfg ? formatTopicLabels(cfg.externalTopics) : [];

    return `
      <div class="grade-card">
        <div class="grade-card-top">
          <span class="grade-code">${esc(g.shortCode)}</span>
          <span class="grade-badge ${isDan ? 'badge-dan' : ''}">${qCount} frågor</span>
        </div>
        ${renderBeltVisual(g.belt)}
        <h3>${esc(g.name)}</h3>
        <p>${esc(g.subtitle)}</p>
        ${
          isDan && danTopics.length
            ? `<p style="font-size:0.78rem; color:var(--accent-blue); margin:6px 0 10px; font-weight:600;">
                Obligatoriskt: ${cfg.clubRatio} % klubben / ${100 - cfg.clubRatio} % ${esc(danTopics.join(' + '))}
               </p>`
            : isAdv
              ? `<p style="font-size:0.78rem; color:var(--text-muted); margin:6px 0 10px;">
                  Avancerat prov – kan utökas med tillvalen ovan
                 </p>`
              : ''
        }
        <button type="button" class="btn btn-primary btn-sm start-exam-btn" data-grade="${esc(g.id)}">
          ${auth.isStaff ? 'Välj prov →' : 'Starta prov'}
        </button>
      </div>
    `;
  }

  appEl.innerHTML = `
    <div class="container">
      <div class="page-header" style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:14px;">
        <div>
          <h1>Graderingsprov</h1>
          <p>
            Inloggad som <strong>${esc(displayName)}</strong>. ${
              auth.isStaff
                ? 'Välj ett prov i listan nedan – därefter anger du elev (registrerad eller fritext) och GUP innan provet startar.'
                : 'Välj ett tilldelat graderingsprov eller den grad du ska gradera till – minst <strong>70 % rätt</strong> krävs för godkänt och resultatet sparas direkt på ditt konto.'
            }
          </p>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          ${auth.isStaff ? `<a href="#/instruktor" class="btn btn-secondary btn-sm">Instruktörsvy</a>` : ''}
          <a href="#/konto" class="btn btn-outline btn-sm">Mina sparade prov</a>
        </div>
      </div>

      <div id="quiz-container">
        ${renderAssignedExamsSection(accessibleCustomExams, auth, staffTags, completedMap)}

        <div class="checkbox-panel" style="margin-bottom:20px;">
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:4px;">
            <strong style="font-size:0.94rem;">Standardprov – Avancerad nivå (4 Gup – 1 Gup): Valbara externa källor</strong>
            ${
              auth.isStaff
                ? `<a href="instruktor-prov.html" style="font-size:0.83rem; font-weight:600; color:var(--accent-blue);">Skapa graderingsprov →</a>`
                : ''
            }
          </div>
          <p style="font-size:0.84rem; color:var(--text-secondary); margin:0 0 10px;">
            För <strong>4 Gup – 1 Gup</strong> kan du valfritt kryssa i tävlingsregler och Kukkiwon-tekniker nedan
            (ger 25 frågor med 50 % från klubbens häfte och 50 % från valda källor). För <strong>1–3 Dan</strong> gäller
            huvudinstruktörens obligatoriska inställningar automatiskt.
          </p>
          <div style="display:flex; flex-wrap:wrap; gap:14px;">
            <label style="display:inline-flex; align-items:center; gap:7px; cursor:pointer; font-size:0.9rem;">
              <input type="checkbox" id="exam-ext-kyorugi" value="kyorugi" />
              <span>WT Fight-regler (Kyorugi)</span>
            </label>
            <label style="display:inline-flex; align-items:center; gap:7px; cursor:pointer; font-size:0.9rem;">
              <input type="checkbox" id="exam-ext-poomsae" value="poomsae" />
              <span>WT Poomsae-regler</span>
            </label>
            <label style="display:inline-flex; align-items:center; gap:7px; cursor:pointer; font-size:0.9rem;">
              <input type="checkbox" id="exam-ext-kukkiwon" value="kukkiwon" />
              <span>Kukkiwon teknikreferens</span>
            </label>
          </div>
        </div>

        <h2 style="font-family:var(--font-display); font-size:1.2rem; margin:0 0 12px;">GUP-prov (9,5 Gup – 1 Gup)</h2>
        <div class="grade-grid" style="margin-bottom:28px;">
          ${gupGrades.map((g) => renderStandardGradeCard(g)).join('')}
        </div>

        <h2 style="font-family:var(--font-display); font-size:1.2rem; margin:0 0 12px;">DAN-prov (1:a – 3:e Dan)</h2>
        <div class="grade-grid">
          ${danGrades.map((g) => renderStandardGradeCard(g)).join('')}
        </div>
      </div>
    </div>
  `;

  if (auth.isStaff) {
    // Snabb aktivera/stäng av-flagga på varje skapat prov (endast instruktör/admin)
    document.querySelectorAll('.quick-toggle-exam-active').forEach((cb) => {
      cb.addEventListener('change', async () => {
        if (!getAuthState().isStaff) return;
        const examId = cb.dataset.examId;
        const nextActive = cb.checked;
        cb.disabled = true;
        try {
          await toggleCustomExamActive(examId, nextActive);
          renderExamPage(new URLSearchParams());
        } catch (err) {
          cb.checked = !nextActive;
          cb.disabled = false;
          window.alert(`Kunde inte ändra status: ${err.message}`);
        }
      });
    });
  }

  document.querySelectorAll('.start-custom-exam-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const ex = accessibleCustomExams.find((x) => x.id === btn.dataset.customExamId);
      if (!ex) return;
      if (auth.isStaff) {
        const completedRows = await fetchCompletedUsersForExam(ex.id);
        const completedUserMap = new Map();
        for (const r of completedRows) {
          if (r.user_id && !completedUserMap.has(r.user_id)) {
            completedUserMap.set(r.user_id, r);
          }
        }
        const defaultGradeId = ex.adapt_to_student_grade
          ? resolveStudentExamGrade(auth.profile?.current_grade).id
          : ex.grade_id || '9-gup';
        renderInstructorExamSetup({
          examTitle: ex.name,
          examSubtitle: `${ex.questionCount} frågor · Godkänt ≥ ${ex.passPercent} % · Inkl. tidigare nivåer`,
          defaultGradeId,
          fromNineGup: true,
          profiles: staffProfiles,
          completedUserMap,
          onStart: (participant) => startCustomExam(ex, { participant }),
          onBack: () => renderExamPage(new URLSearchParams())
        });
      } else {
        if (completedMap.has(ex.id)) return;
        startCustomExam(ex);
      }
    });
  });

  document.querySelectorAll('.start-exam-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const gradeId = btn.dataset.grade;
      const chosenAdvTopics = ADVANCED_GUP_IDS.has(gradeId)
        ? ['kyorugi', 'poomsae', 'kukkiwon'].filter(
            (t) => document.getElementById(`exam-ext-${t}`)?.checked
          )
        : [];
      if (auth.isStaff) {
        const g = GRADES.find((x) => x.id === gradeId);
        renderInstructorExamSetup({
          examTitle: g ? `${g.code} Graderingsprov` : 'Graderingsprov',
          examSubtitle: g ? `${g.name} · Inkl. tidigare nivåer` : 'Standardprov',
          defaultGradeId: gradeId,
          fromNineGup: false,
          profiles: staffProfiles,
          onStart: (participant) =>
            startExam(participant.gradeId || gradeId, {
              danSettings,
              advTopics: chosenAdvTopics,
              participant
            }),
          onBack: () => renderExamPage(new URLSearchParams())
        });
      } else {
        startExam(gradeId, { danSettings, advTopics: chosenAdvTopics });
      }
    });
  });
}

async function startCustomExam(customExam, { participant = null } = {}) {
  const auth = getAuthState();
  if (!auth.isLoggedIn) {
    renderExamPage(new URLSearchParams());
    return;
  }

  // Spärra om eleven redan genomfört detta skapade prov
  if (!auth.isStaff) {
    const completed = await fetchMyCompletedCustomExams();
    if (completed.some((r) => r.custom_exam_id === customExam.id)) {
      renderExamPage(new URLSearchParams());
      return;
    }
  }

  const chosenGradeId = participant?.gradeId || null;
  const targetGrade = chosenGradeId
    ? GRADES.find((g) => g.id === chosenGradeId) || resolveStudentExamGrade(chosenGradeId)
    : customExam.adapt_to_student_grade
      ? resolveStudentExamGrade(auth.profile?.current_grade)
      : GRADES.find((g) => g.id === customExam.grade_id) ||
        resolveStudentExamGrade(auth.profile?.current_grade);

  const examOptions = {
    externalTopics: customExam.externalTopics || [],
    questionCount: customExam.questionCount || 25,
    clubRatio: customExam.clubRatio ?? 50
  };

  // buildExam använder alltid cumulative: true (inkluderar alltid tidigare nivåer)
  const { grade, questions, breakdown } = buildExam(targetGrade.id, examOptions);
  if (!grade) return;

  const extLabels = formatTopicLabels(examOptions.externalTopics);
  const subtitleParts = [`${grade.code} – ${grade.name}`, 'Inkl. tidigare nivåer'];
  if (participant?.label) {
    subtitleParts.unshift(`Elev: ${participant.label}`);
  }
  if (breakdown && breakdown.externalCount > 0) {
    subtitleParts.push(
      `${breakdown.clubCount} klubbfrågor + ${breakdown.externalCount} externa (${extLabels.join(', ')})`
    );
  }
  const examSubtitle = subtitleParts.join(' · ');

  if (!document.getElementById('quiz-container')) {
    appEl.innerHTML = `
      <div class="container">
        <div class="page-header">
          <h1>${esc(customExam.name)}</h1>
          <p>${esc(examSubtitle)} · ${questions.length} slumpade frågor · Minst ${customExam.passPercent} % för godkänt.</p>
        </div>
        <div id="quiz-container"></div>
      </div>
    `;
  }

  runQuizSession({
    questions,
    title: customExam.name,
    subtitle: examSubtitle,
    isExam: true,
    examGrade: grade,
    customExam,
    participant,
    passPercent: customExam.passPercent || grade.passPercent,
    onRetake: () => startCustomExam(customExam, { participant }),
    onExit: () => {
      window.location.hash = '#/prov';
      renderExamPage(new URLSearchParams());
    }
  });
}

async function startExam(gradeId, { danSettings = null, advTopics = [], participant = null } = {}) {
  if (!getAuthState().isMember) {
    renderExamPage(new URLSearchParams(`grade=${gradeId}`));
    return;
  }

  let effectiveSettings = danSettings;
  if (DAN_IDS.has(gradeId) && !effectiveSettings) {
    effectiveSettings = await fetchExamSettings();
  }

  const isDan = DAN_IDS.has(gradeId);
  const danCfg = isDan && effectiveSettings ? effectiveSettings[gradeId] : null;

  const examOptions = danCfg
    ? {
        externalTopics: danCfg.externalTopics || [],
        questionCount: danCfg.questionCount || 25,
        clubRatio: danCfg.clubRatio ?? 50
      }
    : advTopics.length
      ? {
          externalTopics: advTopics,
          questionCount: 25,
          clubRatio: 50
        }
      : {};

  const { grade, questions, breakdown } = buildExam(gradeId, examOptions);
  if (!grade) return;

  const extLabels = formatTopicLabels(examOptions.externalTopics);
  const subtitleParts = [grade.name];
  if (participant?.label) {
    subtitleParts.unshift(`Elev: ${participant.label}`);
  }
  if (breakdown && breakdown.externalCount > 0) {
    subtitleParts.push(
      `${breakdown.clubCount} klubbfrågor + ${breakdown.externalCount} externa (${extLabels.join(', ')})`
    );
  }
  const examSubtitle = subtitleParts.join(' · ');

  if (!document.getElementById('quiz-container')) {
    appEl.innerHTML = `
      <div class="container">
        <div class="page-header">
          <h1>Graderingsprov – ${esc(grade.code)}</h1>
          <p>${esc(examSubtitle)} · ${questions.length} slumpade frågor · Minst ${grade.passPercent} % för godkänt.</p>
        </div>
        <div id="quiz-container"></div>
      </div>
    `;
  }

  runQuizSession({
    questions,
    title: `${grade.code} Graderingsprov`,
    subtitle: examSubtitle,
    isExam: true,
    examGrade: grade,
    participant,
    passPercent: grade.passPercent,
    onRetake: () => startExam(gradeId, { danSettings: effectiveSettings, advTopics, participant }),
    onExit: () => {
      window.location.hash = '#/prov';
      renderExamPage(new URLSearchParams());
    }
  });
}

// ---------- Gemensam Quiz- & Provmotor i UI ----------

function runQuizSession({
  questions,
  title,
  subtitle,
  isExam,
  examGrade = null,
  customExam = null,
  participant = null,
  passPercent,
  onRetake = null,
  onExit
}) {
  const container = document.getElementById('quiz-container');
  let currentIdx = 0;
  const answers = new Array(questions.length).fill(null);

  function renderStep() {
    if (currentIdx >= questions.length) {
      renderResult();
      return;
    }

    const q = questions[currentIdx];
    const chosen = answers[currentIdx];
    const answered = chosen !== null;
    const pct = Math.round(((currentIdx + (answered ? 1 : 0)) / questions.length) * 100);
    const letters = ['A', 'B', 'C', 'D'];

    container.innerHTML = `
      <div class="quiz-stage">
        <div class="progress-wrap">
          <div class="progress-meta">
            <span>${esc(title)} · Fråga ${currentIdx + 1} av ${questions.length}</span>
            <span>${pct} %</span>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>

        <div class="question-card">
          <div class="question-meta">
            <span class="question-cat">${esc(q.category)}</span>
            <span class="source-badge ${q.isExternal ? 'ext' : 'club'}">${esc(q.sourceLabel || q.gradeCode)}</span>
          </div>
          <p class="question-prompt-label">${esc(q.promptLabel)}</p>
          <h2 class="question-word">${esc(q.prompt)}</h2>

          <div class="options-list">
            ${q.options
              .map((opt, i) => {
                let cls = 'option-btn';
                if (answered) {
                  if (!isExam) {
                    if (opt === q.answer) cls += ' correct';
                    else if (opt === chosen) cls += ' wrong';
                  } else if (opt === chosen) {
                    cls += ' selected';
                  }
                }
                return `
                  <button
                    type="button"
                    class="${cls}"
                    data-option="${esc(opt)}"
                    ${!isExam && answered ? 'disabled' : ''}
                  >
                    <span class="option-letter">${letters[i]}</span>
                    <span>${esc(opt)}</span>
                  </button>
                `;
              })
              .join('')}
          </div>

          ${
            !isExam && answered
              ? `
            <div class="quiz-feedback ${chosen === q.answer ? 'is-correct' : 'is-wrong'}">
              ${
                chosen === q.answer
                  ? 'Rätt svar!'
                  : `Inte riktigt – rätt svar är: <strong>${esc(q.answer)}</strong>`
              }
            </div>
          `
              : ''
          }

          <div class="quiz-footer">
            <button type="button" class="btn btn-outline btn-sm" id="quiz-abort">Avbryt</button>
            <div style="display:flex; gap:10px;">
              ${
                isExam && currentIdx > 0
                  ? `<button type="button" class="btn btn-outline btn-sm" id="quiz-prev">← Föregående</button>`
                  : ''
              }
              <button
                type="button"
                class="btn btn-primary"
                id="quiz-next"
                ${!answered ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''}
              >
                ${currentIdx === questions.length - 1 ? (isExam ? 'Lämna in prov' : 'Visa resultat') : 'Nästa fråga →'}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('.option-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        answers[currentIdx] = btn.dataset.option;
        renderStep();
      });
    });

    document.getElementById('quiz-abort').addEventListener('click', onExit);
    document.getElementById('quiz-prev')?.addEventListener('click', () => {
      currentIdx--;
      renderStep();
    });
    document.getElementById('quiz-next').addEventListener('click', () => {
      if (answers[currentIdx] === null) return;
      currentIdx++;
      renderStep();
    });
  }

  function renderResult() {
    let score = 0;
    const missedQuestions = [];

    questions.forEach((q, i) => {
      if (answers[i] === q.answer) {
        score++;
      } else {
        missedQuestions.push(q);
      }
    });

    const percent = Math.round((score / questions.length) * 100);
    const passed = percent >= passPercent;

    saveResult({
      title,
      subtitle,
      score,
      total: questions.length,
      percent,
      passed
    });

    if (isExam && examGrade && getAuthState().isLoggedIn) {
      saveCloudExamResult({
        gradeId: examGrade.id,
        gradeCode: examGrade.code,
        gradeName: examGrade.name,
        score,
        total: questions.length,
        percent,
        passed,
        customExamId: customExam?.id || null,
        examName: customExam?.name || null,
        targetUserId: participant?.targetUserId || null,
        guestName: participant?.guestName || null
      }).then((saved) => {
        const el = document.getElementById('cloud-save-status');
        if (el) {
          const savedLabel = participant?.label
            ? `Resultatet sparades för ${esc(participant.label)} ✓`
            : 'Resultatet sparades på ditt konto ✓';
          el.innerHTML = saved
            ? `<span style="color:var(--accent-green); font-weight:600;">${savedLabel}</span>`
            : `<span style="color:var(--accent-amber);">Kunde inte synka till molnet just nu – sparat lokalt.</span>`;
        }
      });
    }

    container.innerHTML = `
      <div class="quiz-stage">
        <div class="result-banner">
          <span class="result-badge ${passed ? 'pass' : 'fail'}">
            ${passed ? `GODKÄND (≥ ${passPercent} %)` : `ÖVA LITE MER (krav ${passPercent} %)`}
          </span>
          <p class="result-score">${score} / ${questions.length} (${percent} %)</p>
          <p style="color:var(--text-secondary); margin:10px 0 8px;">
            ${esc(title)} · ${esc(subtitle)}
          </p>
          ${
            isExam && getAuthState().isLoggedIn
              ? `<p id="cloud-save-status" style="font-size:0.88rem; color:var(--text-muted); margin:0 0 20px;">Sparar resultat på ditt konto…</p>`
              : `<div style="height:14px;"></div>`
          }
          <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
            ${
              missedQuestions.length
                ? `<button type="button" class="btn btn-primary" id="drill-missed-btn">Öva på dina ${missedQuestions.length} fel</button>`
                : ''
            }
            ${
              !customExam
                ? `<button type="button" class="btn btn-secondary" id="retake-btn">Gör om</button>`
                : ''
            }
            <button type="button" class="btn btn-outline" id="exit-result-btn">Tillbaka</button>
          </div>
        </div>

        <h2 style="font-family:var(--font-display); margin:0 0 14px;">Genomgång av svar</h2>
        <div class="review-list">
          ${questions
            .map((q, i) => {
              const ok = answers[i] === q.answer;
              return `
                <div class="review-item ${ok ? '' : 'is-wrong'}">
                  <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap;">
                    <p class="review-q" style="margin:0;">${i + 1}. ${esc(q.prompt)}</p>
                    <span class="source-badge ${q.isExternal ? 'ext' : 'club'}">${esc(q.sourceLabel || q.gradeCode)}</span>
                  </div>
                  <p class="review-a" style="margin-top:6px;">
                    Ditt svar: <strong>${esc(answers[i] || '–')}</strong>
                    ${ok ? ' ✓' : ` · Rätt svar: <strong>${esc(q.answer)}</strong>`}
                  </p>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;

    document.getElementById('drill-missed-btn')?.addEventListener('click', () => {
      const drillQs = shuffle(
        missedQuestions.map((q) => ({
          ...q,
          options: shuffle(q.options)
        }))
      );
      runQuizSession({
        questions: drillQs,
        title: `${title} – Repetition`,
        subtitle: 'Övning på missade frågor',
        isExam: false,
        passPercent: 70,
        onExit
      });
    });

    document.getElementById('retake-btn')?.addEventListener('click', () => {
      if (onRetake) {
        onRetake();
        return;
      }
      const reshuffled = shuffle(
        questions.map((q) => ({
          ...q,
          options: shuffle(q.options)
        }))
      );
      runQuizSession({ questions: reshuffled, title, subtitle, isExam, examGrade, passPercent, onExit });
    });

    document.getElementById('exit-result-btn').addEventListener('click', onExit);
  }

  renderStep();
}

// ---------- Vy 5: Ordlista & Teknikmatris ----------

function renderGlossaryPage() {
  setActiveNav('ordlista');
  document.title = 'Ordlista & Teknikmatris – Chae Akademi Ängelholm';

  const allItems = getItemsForGrade(GRADES[GRADES.length - 1].id, {
    cumulative: true,
    category: 'all'
  });

  const categories = [...new Set(allItems.map((i) => i.category))];

  appEl.innerHTML = `
    <div class="container">
      <div class="page-header">
        <h1>Ordlista &amp; Teknikmatris</h1>
        <p>Sök och filtrera bland alla ${allItems.length} koreanska glosor, ställningar, blockeringar, slag, sparkar och poomsae från 9,5 Gup till 3:e Dan.</p>
      </div>

      <div class="panel">
        <div class="filter-bar">
          <input
            type="search"
            id="glossary-search"
            class="form-input"
            placeholder="Sök på koreanska eller svenska (t.ex. chagi, blockering, hana)…"
            aria-label="Sök i ordlistan"
          />
          <select id="glossary-grade" class="form-select" aria-label="Filtrera på grad">
            <option value="all">Alla grader</option>
            ${GRADES.map((g) => `<option value="${esc(g.id)}">${esc(g.code)} – ${esc(g.name)}</option>`).join('')}
          </select>
          <select id="glossary-cat" class="form-select" aria-label="Filtrera på kategori">
            <option value="all">Alla kategorier</option>
            ${categories.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}
          </select>
        </div>

        <p id="glossary-count" style="font-size:0.86rem; color:var(--text-muted); margin:0 0 12px;"></p>

        <div style="overflow-x:auto;">
          <table class="term-table">
            <thead>
              <tr>
                <th>Koreanska</th>
                <th>Svenska</th>
                <th>Kategori</th>
                <th>Grad</th>
              </tr>
            </thead>
            <tbody id="glossary-tbody"></tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  const searchInput = document.getElementById('glossary-search');
  const gradeSelect = document.getElementById('glossary-grade');
  const catSelect = document.getElementById('glossary-cat');
  const tbody = document.getElementById('glossary-tbody');
  const countEl = document.getElementById('glossary-count');

  function updateTable() {
    const q = searchInput.value.trim().toLowerCase();
    const gFilter = gradeSelect.value;
    const cFilter = catSelect.value;

    const filtered = allItems.filter((item) => {
      if (gFilter !== 'all' && item.gradeId !== gFilter) return false;
      if (cFilter !== 'all' && item.category !== cFilter) return false;
      if (q && !item.ko.toLowerCase().includes(q) && !item.sv.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    countEl.textContent = `Visar ${filtered.length} av ${allItems.length} termer`;
    tbody.innerHTML = filtered.length
      ? filtered
          .map(
            (item) => `
          <tr>
            <td class="term-ko">${esc(item.ko)}</td>
            <td class="term-sv">${esc(item.sv)}</td>
            <td><span class="grade-badge">${esc(item.category)}</span></td>
            <td><a href="#/grad/${esc(item.gradeId)}" style="color:var(--accent-blue); font-weight:600;">${esc(item.gradeCode)}</a></td>
          </tr>
        `
          )
          .join('')
      : `<tr><td colspan="4" style="text-align:center; color:var(--text-muted); padding:24px;">Inga träffar matchade din sökning.</td></tr>`;
  }

  searchInput.addEventListener('input', updateTable);
  gradeSelect.addEventListener('change', updateTable);
  catSelect.addEventListener('change', updateTable);
  updateTable();
}

// ---------- Vy 6: Om gradering & Taekwondo ----------

function renderGradingInfoPage() {
  setActiveNav('gradering');
  document.title = 'Om gradering – Chae Akademi Ängelholm';

  appEl.innerHTML = `
    <div class="container">
      <div class="page-header">
        <h1>Inför graderingen</h1>
        <p>${esc(GRADING_INFO.intro)}</p>
      </div>

      <section class="oath-box">
        <h2>Taekwondo-eden</h2>
        <ul class="oath-list">
          ${TAEKWONDO_OATH.map((line) => `<li>${esc(line)}</li>`).join('')}
        </ul>
      </section>

      <div class="detail-grid">
        <section class="panel">
          <div class="panel-header">
            <h2>Nivåer, anmälan &amp; avgift</h2>
          </div>
          <div class="req-columns">
            <div class="req-box">
              <h3>Nybörjarnivå (Gup 10–4)</h3>
              <p style="margin:0; font-size:0.9rem; color:var(--text-secondary);">${esc(GRADING_INFO.beginnerLevel)}</p>
              <div class="rainbow-row">
                ${RAINBOW_STRIPES.map(
                  (s) => `
                  <span class="rainbow-chip">
                    <span class="rainbow-dot" style="background:${esc(s.color)}"></span>
                    ${esc(s.name)} – ${esc(s.label)}
                  </span>
                `
                ).join('')}
              </div>
            </div>
            <div class="req-box">
              <h3>Avancerad nivå (Gup 3–1)</h3>
              <p style="margin:0; font-size:0.9rem; color:var(--text-secondary);">${esc(GRADING_INFO.advancedLevel)}</p>
            </div>
            <div class="req-box">
              <h3>Första graderingen</h3>
              <p style="margin:0; font-size:0.9rem; color:var(--text-secondary);">${esc(GRADING_INFO.firstGrading)}</p>
            </div>
            <div class="req-box">
              <h3>Anmälan &amp; avgift</h3>
              <p style="margin:0; font-size:0.9rem; color:var(--text-secondary);">${esc(GRADING_INFO.registration)}</p>
            </div>
          </div>
        </section>

        <section class="panel">
          <div class="panel-header">
            <h2>Så går en gradering till</h2>
          </div>
          <ol style="margin:0; padding-left:20px; color:var(--text-secondary); display:grid; gap:8px;">
            ${GRADING_INFO.scheduleSteps.map((step) => `<li>${esc(step)}</li>`).join('')}
          </ol>
          <p style="margin:16px 0 0; padding-top:14px; border-top:1px solid var(--border); font-size:0.9rem; color:var(--text-secondary);">
            <strong>Svart bälte:</strong> ${esc(GRADING_INFO.blackBeltNote)}
          </p>
        </section>

        <section class="panel">
          <div class="panel-header">
            <h2>Bältesfärgernas betydelse</h2>
          </div>
          <div class="belt-meaning-grid">
            ${BELT_MEANINGS.map(
              (b) => `
              <div class="req-box">
                <div style="margin-bottom:10px;">
                  ${renderBeltVisual({ base: b.hex, border: b.border, stripes: [] })}
                </div>
                <h3>${esc(b.colorName)} – ${esc(b.keyword)}</h3>
                <p style="margin:0; font-size:0.88rem; color:var(--text-secondary);">${esc(b.description)}</p>
              </div>
            `
            ).join('')}
          </div>
        </section>

        <section class="panel">
          <div class="panel-header">
            <h2>Regler i Dojang</h2>
          </div>
          <img src="assets/dojang-regler.png" alt="Regler i Dojang – buga, lyssna, respektera din träningspartner" class="dojang-img" />
        </section>
      </div>
    </div>
  `;
}

function renderPoomsaePage() {
  setActiveNav('monster');
  document.title = 'Mönster (Poomsae) – Chae Akademi Ängelholm';

  appEl.innerHTML = `
    <div class="container">
      <div class="page-header">
        <h1>Mönster (Poomsae)</h1>
        <p>
          Här finns alla mönster samlade på ett ställe – från <strong>Sah bang hyang</strong>
          och <strong>Taegeuk 1–8 Jang</strong> (både svensk genomgång och Kukkiwons officiella filmer)
          till svartbältesmönstren <strong>Koryo – Ilyeo</strong>.
        </p>
      </div>

      <div class="poomsae-list">
        ${GRADES.map((g) => {
          const p = g.poomsae[0];
          const vids = g.videos || [];
          const firstVid = vids[0];
          return `
            <article class="poomsae-card" data-grade-id="${esc(g.id)}">
              <div class="poomsae-card-info">
                <div class="poomsae-card-meta">
                  <span class="grade-code">${esc(g.code)}</span>
                  <span class="grade-badge ${g.id.includes('dan') ? 'badge-dan' : g.level === 'Avancerad nivå' ? 'badge-adv' : ''}">
                    ${esc(g.name)}
                  </span>
                </div>
                ${renderBeltVisual(g.belt)}
                <h2>${esc(p.ko)}</h2>
                <p class="poomsae-card-desc">
                  <strong>${esc(p.sv)}</strong>${p.note ? ` · ${esc(p.note)}` : ''}
                </p>
                <div class="poomsae-card-actions">
                  <a href="#/grad/${esc(g.id)}" class="btn btn-outline btn-sm">Alla krav för ${esc(g.code)}</a>
                  <a href="#/quiz?grade=${esc(g.id)}&mode=ko-sv" class="btn btn-primary btn-sm">Quiz för ${esc(g.code)}</a>
                </div>
              </div>

              <div class="poomsae-video-wrap">
                ${
                  firstVid
                    ? firstVid.src
                      ? `
                  <video controls playsinline preload="metadata" src="${esc(firstVid.src)}" title="${esc(firstVid.title)}"></video>
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:8px;">
                    <span class="poomsae-vid-title" style="font-size:0.86rem; font-weight:600; color:var(--text-secondary);">${esc(firstVid.title)}</span>
                    <span style="font-size:0.8rem; color:var(--text-muted); font-weight:500;">Klubbens video</span>
                  </div>
                `
                      : `
                  ${
                    vids.length > 1
                      ? `
                    <div class="video-tabs" role="tablist" aria-label="Välj videoversion för ${esc(p.ko)}">
                      ${vids
                        .map(
                          (v, i) => `
                        <button
                          type="button"
                          class="video-tab ${i === 0 ? 'active' : ''}"
                          data-yt-id="${esc(v.youtubeId)}"
                          data-yt-title="${esc(v.title)}"
                        >
                          ${esc(v.label || `Video ${i + 1}`)}
                        </button>
                      `
                        )
                        .join('')}
                    </div>
                  `
                      : ''
                  }
                  <iframe
                    class="poomsae-iframe"
                    src="https://www.youtube-nocookie.com/embed/${esc(firstVid.youtubeId)}"
                    title="${esc(firstVid.title)}"
                    loading="lazy"
                    allowfullscreen
                  ></iframe>
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:8px;">
                    <span class="poomsae-vid-title" style="font-size:0.86rem; font-weight:600; color:var(--text-secondary);">${esc(firstVid.title)}</span>
                    <a class="poomsae-yt-link" href="https://www.youtube.com/watch?v=${esc(firstVid.youtubeId)}" target="_blank" rel="noopener noreferrer" style="font-size:0.84rem; color:var(--accent-blue); font-weight:600; white-space:nowrap;">
                      YouTube ↗
                    </a>
                  </div>
                `
                    : `
                  <div class="video-placeholder">
                    <strong>Video kommer snart för ${esc(p.ko)}</strong>
                    <span>Fylls på efter hand – se samtliga teknikkrav på gradsidan så länge.</span>
                  </div>
                `
                }
              </div>
            </article>
          `;
        }).join('')}
      </div>

      <section class="section" style="padding-top:48px;">
        <div class="section-head">
          <div>
            <h2>Högre Dan-mönster (4:e – 9:e Dan)</h2>
            <p class="section-sub">Officiella Kukkiwon-genomgångar · Gradering för 4 Dan och uppåt görs av Master Ali.</p>
          </div>
        </div>

        <div class="poomsae-list">
          ${HIGHER_DAN_POOMSAE.map(
            (m) => `
            <article class="poomsae-card">
              <div class="poomsae-card-info">
                <div class="poomsae-card-meta">
                  <span class="grade-code">${esc(m.code)}</span>
                  <span class="grade-badge badge-dan">Master Ali (4 Dan+)</span>
                </div>
                ${renderBeltVisual({ base: '#0f172a', border: '#020617', stripes: ['#eab308'], stripeCount: 1 })}
                <h2>Poomsae ${esc(m.ko)}</h2>
                <p class="poomsae-card-desc">${esc(m.sv)}</p>
              </div>

              <div class="poomsae-video-wrap">
                <iframe
                  src="https://www.youtube-nocookie.com/embed/${esc(m.youtubeId)}"
                  title="${esc(m.title)}"
                  loading="lazy"
                  allowfullscreen
                ></iframe>
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:8px;">
                  <span style="font-size:0.86rem; font-weight:600; color:var(--text-secondary);">${esc(m.title)}</span>
                  <a href="https://www.youtube.com/watch?v=${esc(m.youtubeId)}" target="_blank" rel="noopener noreferrer" style="font-size:0.84rem; color:var(--accent-blue); font-weight:600; white-space:nowrap;">
                    YouTube ↗
                  </a>
                </div>
              </div>
            </article>
          `
          ).join('')}
        </div>
      </section>
    </div>
  `;

  // Koppla flikväxlare mellan Svensk genomgång & Kukkiwon (Officiell)
  document.querySelectorAll('.poomsae-card').forEach((card) => {
    const tabs = card.querySelectorAll('.video-tab');
    if (!tabs.length) return;
    const iframe = card.querySelector('.poomsae-iframe');
    const titleEl = card.querySelector('.poomsae-vid-title');
    const ytLink = card.querySelector('.poomsae-yt-link');

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const id = tab.dataset.ytId;
        const title = tab.dataset.ytTitle;
        iframe.src = `https://www.youtube-nocookie.com/embed/${id}`;
        iframe.title = title;
        titleEl.textContent = title;
        ytLink.href = `https://www.youtube.com/watch?v=${id}`;
      });
    });
  });
}

function renderNotFound() {
  appEl.innerHTML = `
    <div class="container loading-state">
      <h2>Sidan hittades inte</h2>
      <p><a href="#/" class="btn btn-primary" style="margin-top:12px;">Tillbaka till översikten</a></p>
    </div>
  `;
}

// ---------- Pekskärms- / Demoläge ----------

const DEMO_BLOCKED_ROUTES = new Set(['prov', 'nyheter', 'regler', 'konto', 'instruktor']);

function isDemoMode() {
  return document.documentElement.dataset.demo === 'on';
}

function setDemoMode(enabled) {
  if (enabled) {
    document.documentElement.dataset.demo = 'on';
    try {
      localStorage.setItem('chae-demo-mode', 'on');
    } catch {}
    const { segments } = parseRoute();
    if (segments.length && DEMO_BLOCKED_ROUTES.has(segments[0])) {
      window.location.hash = '#/';
      return;
    }
  } else {
    delete document.documentElement.dataset.demo;
    try {
      localStorage.setItem('chae-demo-mode', 'off');
    } catch {}
  }
  router();
}

function injectDemoSubpageBar(segments) {
  if (!isDemoMode() || !segments.length) return;
  const container = appEl.querySelector('.container');
  if (!container || container.querySelector('.demo-back-bar')) return;

  const bar = document.createElement('div');
  bar.className = 'demo-back-bar demo-only';
  bar.innerHTML = `
    <a href="#/" class="btn btn-outline btn-sm">← Tillbaka till översikt</a>
    <a href="#/monster" class="btn btn-outline btn-sm">Mönster &amp; Filmer</a>
    <a href="#/quiz" class="btn btn-outline btn-sm">Quizcenter</a>
    <a href="#/ordlista" class="btn btn-outline btn-sm">Ordlista</a>
  `;
  container.prepend(bar);
}

// ---------- Router ----------

function router() {
  setNoIndexMeta(false);
  closeMobileMenu();
  renderAuthNav();

  // Hantera tillfällig OAuth-callback i URL-hashen (t.ex. från Google-inloggning)
  if (window.location.hash.includes('access_token=') || window.location.hash.includes('refresh_token=')) {
    appEl.innerHTML = `<div class="container loading-state"><p>Slutför inloggning…</p></div>`;
    return;
  }

  const { segments, params } = parseRoute();

  // I pekskärms- / demoläge blockeras inloggning, prov, nyheter och externa regler
  if (isDemoMode() && segments.length && DEMO_BLOCKED_ROUTES.has(segments[0])) {
    window.location.hash = '#/';
    renderHome();
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }

  if (segments.length === 0) {
    renderHome();
  } else if (segments[0] === 'monster' || segments[0] === 'poomsae') {
    renderPoomsaePage();
  } else if (segments[0] === 'grad' && segments[1]) {
    renderGradeDetail(segments[1]);
  } else if (segments[0] === 'quiz') {
    renderQuizPage(params);
  } else if (segments[0] === 'prov') {
    renderExamPage(params);
  } else if (segments[0] === 'ordlista') {
    renderGlossaryPage();
  } else if (segments[0] === 'regler') {
    setActiveNav('regler');
    renderRulesPage(appEl, params);
  } else if (segments[0] === 'nyheter') {
    setActiveNav('nyheter');
    renderNewsPage(appEl);
  } else if (segments[0] === 'sok') {
    setActiveNav('sok');
    renderSearchPage(appEl, params);
  } else if (segments[0] === 'gradering') {
    renderGradingInfoPage();
  } else if (segments[0] === 'konto') {
    window.location.replace('mina-sidor.html');
    return;
  } else if (segments[0] === 'instruktor') {
    const tabMap = {
      results: 'instruktor.html',
      users: 'instruktor-anvandare.html',
      folders: 'instruktor-mappar.html',
      'create-exam': 'instruktor-prov.html',
      news: 'instruktor-nyheter.html'
    };
    window.location.replace(tabMap[params.get('tab')] || 'instruktor.html');
    return;
  } else {
    renderNotFound();
  }

  injectDemoSubpageBar(segments);
  window.scrollTo({ top: 0, behavior: 'instant' });
}

menuToggle.addEventListener('click', () => {
  const isOpen = navEl.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});

const demoToggleBtn = document.getElementById('demo-toggle');
if (demoToggleBtn) {
  demoToggleBtn.addEventListener('click', () => {
    setDemoMode(true);
  });
}

const demoExitBtn = document.getElementById('demo-exit-btn');
if (demoExitBtn) {
  demoExitBtn.addEventListener('click', () => {
    setDemoMode(false);
  });
}

const themeToggleBtn = document.getElementById('theme-toggle');
if (themeToggleBtn) {
  const syncThemeLabel = () => {
    const isDark = document.documentElement.dataset.theme === 'dark';
    themeToggleBtn.setAttribute('aria-label', isDark ? 'Byt till ljust läge (Day mode)' : 'Byt till mörkt läge (Dark mode)');
    themeToggleBtn.setAttribute('title', isDark ? 'Byt till ljust läge' : 'Byt till mörkt läge');
  };
  syncThemeLabel();
  themeToggleBtn.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('chae-theme', next);
    } catch {}
    syncThemeLabel();
  });
}

// ---------- Diskret jultema: fallande snö & växlingsknapp ----------

function initChristmasSnow() {
  const canvas = document.getElementById('xmas-snow-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  let width = 0;
  let height = 0;
  let flakes = [];
  let rafId = null;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function createFlake(startRandomY = false) {
    return {
      x: Math.random() * width,
      y: startRandomY ? Math.random() * height : -10,
      r: 1.2 + Math.random() * 2.6,
      speedY: 0.35 + Math.random() * 0.75,
      drift: (Math.random() - 0.5) * 0.35,
      swayOffset: Math.random() * Math.PI * 2,
      swaySpeed: 0.008 + Math.random() * 0.012,
      alpha: 0.32 + Math.random() * 0.45
    };
  }

  function seedFlakes() {
    const count = Math.min(44, Math.max(20, Math.round(window.innerWidth / 34)));
    flakes = Array.from({ length: count }, () => createFlake(true));
  }

  function frame() {
    if (document.documentElement.dataset.xmas !== 'on' || document.hidden) {
      ctx.clearRect(0, 0, width, height);
      rafId = null;
      return;
    }

    const isDark = document.documentElement.dataset.theme === 'dark';
    ctx.clearRect(0, 0, width, height);

    for (const f of flakes) {
      f.swayOffset += f.swaySpeed;
      f.y += f.speedY;
      f.x += f.drift + Math.sin(f.swayOffset) * 0.35;

      if (f.y > height + 8) {
        f.y = -8;
        f.x = Math.random() * width;
      }
      if (f.x > width + 8) f.x = -8;
      if (f.x < -8) f.x = width + 8;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = isDark
        ? `rgba(241, 245, 249, ${f.alpha * 0.85})`
        : `rgba(148, 163, 184, ${f.alpha * 0.55})`;
      ctx.fill();
    }

    rafId = window.requestAnimationFrame(frame);
  }

  function syncSnowLoop() {
    const active = document.documentElement.dataset.xmas === 'on' && !document.hidden;
    if (active && !rafId) {
      resize();
      if (!flakes.length) seedFlakes();
      rafId = window.requestAnimationFrame(frame);
    } else if (!active && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
      ctx.clearRect(0, 0, width, height);
    }
  }

  window.addEventListener('resize', () => {
    if (document.documentElement.dataset.xmas === 'on') {
      resize();
      seedFlakes();
    }
  });
  document.addEventListener('visibilitychange', syncSnowLoop);

  window.__syncXmasSnow = syncSnowLoop;
  syncSnowLoop();
}

const xmasToggleBtn = document.getElementById('xmas-toggle');
if (xmasToggleBtn) {
  const syncXmasLabel = () => {
    const isOn = document.documentElement.dataset.xmas !== 'off';
    xmasToggleBtn.setAttribute('aria-pressed', String(isOn));
    xmasToggleBtn.setAttribute('aria-label', isOn ? 'Stäng av jultema' : 'Slå på jultema');
    xmasToggleBtn.setAttribute('title', isOn ? 'Stäng av jultema' : 'Slå på jultema');
  };
  syncXmasLabel();
  xmasToggleBtn.addEventListener('click', () => {
    const next = document.documentElement.dataset.xmas === 'off' ? 'on' : 'off';
    document.documentElement.dataset.xmas = next;
    try {
      localStorage.setItem('chae-xmas-mode', next);
    } catch {}
    syncXmasLabel();
    if (typeof window.__syncXmasSnow === 'function') window.__syncXmasSnow();
  });
}

onAuthChange((auth) => {
  renderAuthNav();
  if (isDemoMode()) return;

  const hasOAuthParams =
    window.location.search.includes('code=') ||
    window.location.hash.includes('access_token=') ||
    window.location.hash.includes('refresh_token=');

  if (auth.isLoggedIn && hasOAuthParams) {
    window.location.replace('mina-sidor.html');
    return;
  }

  const { segments } = parseRoute();
  if (segments[0] === 'prov' || segments[0] === 'konto' || segments[0] === 'instruktor') {
    router();
  }
});

window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', () => {
  renderAuthNav();
  router();
  initAuth();
  initChristmasSnow();
});
