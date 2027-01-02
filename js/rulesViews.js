/**
 * Vyer för Tävlingsregler (TaekwondoLex-stil: Kyorugi, Poomsae & Kukkiwon),
 * Nyhetsflöde (Facebook / klubbnyheter) och Global Sökning med tydlig källangivelse.
 */

import { GRADES, getItemsForGrade } from '../data/grades.js';
import {
  WT_OFFICIAL_URL,
  KUKKIWON_BOARD_URL,
  KYORUGI_RULES,
  KYORUGI_WEIGHT_CLASSES,
  POOMSAE_RULES,
  KUKKIWON_TECHNIQUES,
  describeTechnique
} from '../data/rules.js';
import { CLUB_NEWS, CLUB_FACEBOOK_URL, CLUB_SITE_URL } from '../data/news.js';
import { TAEKWONDO_OATH, RAINBOW_STRIPES, GRADING_INFO, BELT_MEANINGS } from '../data/reference.js';
import { fetchClubNews, getAuthState } from './auth.js';

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Vy: Tävlingsregler & Tekniklexikon (#/regler?tab=kyorugi|poomsae|kukkiwon)
 */
export function renderRulesPage(appEl, params) {
  let activeTab = params?.get('tab') || 'kyorugi';
  if (!['kyorugi', 'poomsae', 'kukkiwon'].includes(activeTab)) activeTab = 'kyorugi';
  const targetSection = params?.get('section') || '';

  document.title = 'Tävlingsregler & Tekniker – Chae Akademi Ängelholm';

  function draw(scrollSection = '') {
    appEl.innerHTML = `
      <div class="container">
        <div class="page-header" style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:14px;">
          <div>
            <h1>Tävlingsregler &amp; Tekniklexikon</h1>
            <p>
              Strukturerad regelguide för <strong>Kyorugi (Fight)</strong> och <strong>Poomsae (Mönster)</strong>
              enligt World Taekwondo (WT) samt teknikreferenser från Kukkiwon.
            </p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <a href="${WT_OFFICIAL_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">World Taekwondo ↗</a>
            <a href="${KUKKIWON_BOARD_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Kukkiwon ↗</a>
          </div>
        </div>

        <div class="tab-strip" role="tablist">
          <button type="button" class="tab-btn ${activeTab === 'kyorugi' ? 'active' : ''}" data-rules-tab="kyorugi">
            Kyorugi (Fight-regler)
          </button>
          <button type="button" class="tab-btn ${activeTab === 'poomsae' ? 'active' : ''}" data-rules-tab="poomsae">
            Poomsae (Mönster-regler)
          </button>
          <button type="button" class="tab-btn ${activeTab === 'kukkiwon' ? 'active' : ''}" data-rules-tab="kukkiwon">
            Tekniklexikon (Kukkiwon)
          </button>
        </div>

        <div id="rules-content">
          ${
            activeTab === 'kyorugi'
              ? renderRuleCards(KYORUGI_RULES, 'kyorugi')
              : activeTab === 'poomsae'
                ? renderRuleCards(POOMSAE_RULES, 'poomsae')
                : renderKukkiwonCards()
          }
        </div>
      </div>
    `;

    appEl.querySelectorAll('[data-rules-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.rulesTab;
        window.history.replaceState({}, document.title, `#/regler?tab=${activeTab}`);
        draw();
      });
    });

    if (scrollSection) {
      const targetEl = document.getElementById(scrollSection);
      if (targetEl) {
        requestAnimationFrame(() => {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    }
  }

  draw(targetSection);
}

function renderMatDiagramCard(topicKey) {
  if (topicKey === 'kyorugi') {
    return `
      <section class="panel mat-card" id="matta-kyorugi">
        <div class="panel-header">
          <div>
            <span class="source-badge source-wt">World Taekwondo · Kyorugi</span>
            <h2 style="margin-top:6px;">Tävlingsmattan – Zoner &amp; Positioner (Kyorugi / Fight)</h2>
          </div>
          <span style="font-size:0.84rem; color:var(--text-muted); font-weight:600;">8 × 8 m oktagon · 12 × 12 m totalt</span>
        </div>

        <div class="mat-diagram-grid">
          <div class="mat-svg-wrap">
            <svg viewBox="0 0 560 540" role="img" aria-label="Ritning av World Taekwondos Kyorugi-matta med zoner och positioner" class="mat-svg">
              <!-- Bakgrund -->
              <rect x="0" y="0" width="560" height="540" rx="14" fill="var(--bg-subtle)" />

              <!-- Domarbord / IVR längst fram (överst) -->
              <rect x="145" y="14" width="270" height="34" rx="8" fill="#1e293b" stroke="#64748b" stroke-width="1.5" />
              <text x="280" y="35" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700" font-family="Inter, sans-serif">
                DOMARBORD · PSS &amp; IVR (Video)
              </text>

              <!-- Yttre säkerhetszon 12x12 m (Röd) -->
              <rect x="80" y="64" width="400" height="400" rx="8" fill="#dc2626" stroke="#991b1b" stroke-width="2.5" />

              <!-- Etikett säkerhetszon -->
              <text x="280" y="88" text-anchor="middle" fill="#fef2f2" font-size="11.5" font-weight="700" font-family="Inter, sans-serif">
                SÄKERHETSZON / ALERT ZONE (1–2 m) · Utanför = Gam-jeom
              </text>

              <!-- Inre tävlingsyta 8x8 m Oktagon (Blå) -->
              <!-- Oktagon inuti (132,116) till (428,412): storlek 296x296, hörnkapning ~87 -->
              <polygon
                points="219,116 341,116 428,203 428,325 341,412 219,412 132,325 132,203"
                fill="#1d4ed8"
                stroke="#ffffff"
                stroke-width="3.5"
              />

              <!-- Subtilt mattmönster (1x1 m rutor) -->
              <g stroke="rgba(255,255,255,0.14)" stroke-width="1">
                <line x1="206" y1="116" x2="206" y2="412" />
                <line x1="280" y1="116" x2="280" y2="412" />
                <line x1="354" y1="116" x2="354" y2="412" />
                <line x1="132" y1="190" x2="428" y2="190" />
                <line x1="132" y1="264" x2="428" y2="264" />
                <line x1="132" y1="338" x2="428" y2="338" />
              </g>

              <!-- Etikett Tävlingsyta -->
              <text x="280" y="150" text-anchor="middle" fill="#eff6ff" font-size="12" font-weight="700" font-family="Inter, sans-serif">
                TÄVLINGSYTA (Contest Area · 8 × 8 m oktagon)
              </text>

              <!-- Mittpunkt -->
              <circle cx="280" cy="264" r="5" fill="#ffffff" />

              <!-- Startlinje Chong (Blå tävlande, vänster) -->
              <line x1="232" y1="244" x2="232" y2="284" stroke="#93c5fd" stroke-width="5" stroke-linecap="round" />
              <rect x="150" y="246" width="72" height="36" rx="7" fill="#0f172a" fill-opacity="0.72" stroke="#93c5fd" stroke-width="1.5" />
              <text x="186" y="262" text-anchor="middle" fill="#93c5fd" font-size="11.5" font-weight="800" font-family="Inter, sans-serif">CHONG</text>
              <text x="186" y="276" text-anchor="middle" fill="#e2e8f0" font-size="9.5" font-family="Inter, sans-serif">Blå (1 m)</text>

              <!-- Startlinje Hong (Röd tävlande, höger) -->
              <line x1="328" y1="244" x2="328" y2="284" stroke="#fca5a5" stroke-width="5" stroke-linecap="round" />
              <rect x="338" y="246" width="72" height="36" rx="7" fill="#0f172a" fill-opacity="0.72" stroke="#fca5a5" stroke-width="1.5" />
              <text x="374" y="262" text-anchor="middle" fill="#fca5a5" font-size="11.5" font-weight="800" font-family="Inter, sans-serif">HONG</text>
              <text x="374" y="276" text-anchor="middle" fill="#e2e8f0" font-size="9.5" font-family="Inter, sans-serif">Röd (1 m)</text>

              <!-- Avståndsmått 2 m -->
              <line x1="238" y1="226" x2="322" y2="226" stroke="#fde047" stroke-width="1.5" stroke-dasharray="3 3" />
              <text x="280" y="220" text-anchor="middle" fill="#fde047" font-size="10.5" font-weight="700" font-family="Inter, sans-serif">2 m</text>

              <!-- Domare (Referee / Jushim) -->
              <circle cx="280" cy="342" r="14" fill="#0f172a" stroke="#fde047" stroke-width="2" />
              <text x="280" y="346" text-anchor="middle" fill="#fde047" font-size="10" font-weight="800" font-family="Inter, sans-serif">R</text>
              <text x="280" y="372" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700" font-family="Inter, sans-serif">
                Domare (Jushim · 1,5 m)
              </text>

              <!-- Gränslinje-markering (pil) -->
              <text x="280" y="438" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700" font-family="Inter, sans-serif">
                ▲ Gränslinje (Boundary Line / Gyeong-gye-seon)
              </text>

              <!-- Coach Chong (nere till vänster) -->
              <rect x="80" y="480" width="136" height="34" rx="8" fill="#1d4ed8" stroke="#93c5fd" stroke-width="1.5" />
              <text x="148" y="501" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="700" font-family="Inter, sans-serif">
                Coach Chong (Blå)
              </text>

              <!-- Coach Hong (nere till höger) -->
              <rect x="344" y="480" width="136" height="34" rx="8" fill="#b91c1c" stroke="#fca5a5" stroke-width="1.5" />
              <text x="412" y="501" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="700" font-family="Inter, sans-serif">
                Coach Hong (Röd)
              </text>

              <!-- Måttangivelse vänster sida -->
              <line x1="48" y1="64" x2="48" y2="464" stroke="var(--text-muted)" stroke-width="1.5" />
              <line x1="42" y1="64" x2="54" y2="64" stroke="var(--text-muted)" stroke-width="1.5" />
              <line x1="42" y1="464" x2="54" y2="464" stroke="var(--text-muted)" stroke-width="1.5" />
              <text x="34" y="264" text-anchor="middle" fill="var(--text-secondary)" font-size="12" font-weight="700" font-family="Inter, sans-serif" transform="rotate(-90 34 264)">
                Total yta: 12 × 12 m
              </text>

              <!-- Måttangivelse höger sida -->
              <line x1="512" y1="116" x2="512" y2="412" stroke="var(--accent-blue)" stroke-width="1.5" />
              <line x1="506" y1="116" x2="518" y2="116" stroke="var(--accent-blue)" stroke-width="1.5" />
              <line x1="506" y1="412" x2="518" y2="412" stroke="var(--accent-blue)" stroke-width="1.5" />
              <text x="528" y="264" text-anchor="middle" fill="var(--accent-blue)" font-size="12" font-weight="700" font-family="Inter, sans-serif" transform="rotate(90 528 264)">
                Oktagon: 8 × 8 m
              </text>
            </svg>
          </div>

          <div class="mat-legend">
            <h3 style="margin:0 0 10px; font-family:var(--font-display); font-size:1.05rem;">Zonerna på Kyorugi-mattan</h3>
            <ul class="mat-legend-list">
              <li>
                <span class="mat-swatch" style="background:#1d4ed8;"></span>
                <div>
                  <strong>Tävlingsyta (Contest Area – 8 × 8 m oktagon):</strong>
                  Den blå åttkanten där matchen pågår. Oktagonformen minskar risken för att trängas in i 90°-hörn.
                </div>
              </li>
              <li>
                <span class="mat-swatch" style="background:#ffffff; border:2px solid #1d4ed8;"></span>
                <div>
                  <strong>Gränslinje (Boundary Line / Gyeong-gye-seon):</strong>
                  Gränsen mellan blå och röd yta. Enligt WT:s 2026-regler utdelas <strong>Gam-jeom</strong> (1 poäng till motståndaren, +2 p sista 10 sek) så snart <strong>någon del av foten</strong> korsar gränslinjen ut i säkerhetszonen.
                </div>
              </li>
              <li>
                <span class="mat-swatch" style="background:#dc2626;"></span>
                <div>
                  <strong>Säkerhetszon (Alert / Safety Zone – 1–2 m):</strong>
                  Den röda ytterramen runt oktagonen (totalt 10×10 till 12×12 m) som skyddar tävlande vid fall eller utspark.
                </div>
              </li>
              <li>
                <span class="mat-swatch" style="background:#93c5fd;"></span>
                <div>
                  <strong>Startlinjer (Chong &amp; Hong):</strong>
                  Placerade 1 m på var sin sida om mittpunkten (2 m mellan tävlande). Blå (Chong) står till höger om domaren, Röd (Hong) till vänster.
                </div>
              </li>
              <li>
                <span class="mat-swatch" style="background:#fde047;"></span>
                <div>
                  <strong>Domare (Jushim), Domarbord &amp; Coacher:</strong>
                  Domaren står 1,5 m bakom mittpunkten vänd mot domarbordet (PSS/IVR). Coacher sitter i bakre hörnen, minst 1 m utanför ytterlinjen.
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>
    `;
  }

  // Poomsae-mattan
  return `
    <section class="panel mat-card" id="matta-poomsae">
      <div class="panel-header">
        <div>
          <span class="source-badge source-wt">World Taekwondo · Poomsae</span>
          <h2 style="margin-top:6px;">Tävlingsmattan – Zoner &amp; Positioner (Poomsae)</h2>
        </div>
        <span style="font-size:0.84rem; color:var(--text-muted); font-weight:600;">10 × 10 m (12 × 12 m Freestyle Mixed Team) · 12 × 12 m totalt</span>
      </div>

      <div class="mat-diagram-grid">
        <div class="mat-svg-wrap">
          <svg viewBox="0 0 560 520" role="img" aria-label="Ritning av World Taekwondos Poomsae-matta med zoner och domarplatser" class="mat-svg">
            <rect x="0" y="0" width="560" height="520" rx="14" fill="var(--bg-subtle)" />

            <!-- Domarbord 5-7 domare -->
            <rect x="105" y="14" width="350" height="36" rx="8" fill="#1e293b" stroke="#64748b" stroke-width="1.5" />
            <text x="280" y="36" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700" font-family="Inter, sans-serif">
              DOMARBORD (5 eller 7 Poomsae-domare)
            </text>

            <!-- Yttre säkerhetszon 12x12 m -->
            <rect x="85" y="66" width="390" height="390" rx="8" fill="#dc2626" stroke="#991b1b" stroke-width="2.5" />
            <text x="280" y="88" text-anchor="middle" fill="#fef2f2" font-size="11.5" font-weight="700" font-family="Inter, sans-serif">
              SÄKERHETSZON (1–2 m) · Utanför gränslinjen = −0,3 avdrag
            </text>

            <!-- Inre tävlingsyta 10x10 m (Blå kvadrat) -->
            <rect x="125" y="106" width="310" height="310" rx="4" fill="#1d4ed8" stroke="#ffffff" stroke-width="3.5" />

            <!-- Mattmönster -->
            <g stroke="rgba(255,255,255,0.14)" stroke-width="1">
              <line x1="202" y1="106" x2="202" y2="416" />
              <line x1="280" y1="106" x2="280" y2="416" />
              <line x1="358" y1="106" x2="358" y2="416" />
              <line x1="125" y1="183" x2="435" y2="183" />
              <line x1="125" y1="261" x2="435" y2="261" />
              <line x1="125" y1="339" x2="435" y2="339" />
            </g>

            <text x="280" y="138" text-anchor="middle" fill="#eff6ff" font-size="12" font-weight="700" font-family="Inter, sans-serif">
              TÄVLINGSYTA (Contest Area · 10 × 10 m)
            </text>

            <!-- Riktningspil mot domarna -->
            <line x1="280" y1="252" x2="280" y2="186" stroke="#fde047" stroke-width="2.5" stroke-dasharray="5 4" />
            <polygon points="280,174 273,188 287,188" fill="#fde047" />
            <text x="280" y="168" text-anchor="middle" fill="#fde047" font-size="10.5" font-weight="700" font-family="Inter, sans-serif">
              Frontriktning mot domarna
            </text>

            <!-- Startpunkt / Contestant's Mark -->
            <circle cx="280" cy="276" r="14" fill="#0f172a" stroke="#fde047" stroke-width="2.5" />
            <text x="280" y="280" text-anchor="middle" fill="#fde047" font-size="11" font-weight="800" font-family="Inter, sans-serif">★</text>
            <text x="280" y="308" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="700" font-family="Inter, sans-serif">
              Startpunkt (Joonbi)
            </text>
            <text x="280" y="324" text-anchor="middle" fill="#dbeafe" font-size="10" font-family="Inter, sans-serif">
              (Inget avdrag för slutposition, WT)
            </text>

            <text x="280" y="440" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700" font-family="Inter, sans-serif">
              ▲ Gränslinje (Boundary Line)
            </text>

            <!-- Coach -->
            <rect x="200" y="472" width="160" height="32" rx="8" fill="#1e293b" stroke="#94a3b8" stroke-width="1.5" />
            <text x="280" y="492" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700" font-family="Inter, sans-serif">
              Coach-zon (utanför mattan)
            </text>

            <!-- Mått vänster -->
            <line x1="52" y1="66" x2="52" y2="456" stroke="var(--text-muted)" stroke-width="1.5" />
            <line x1="46" y1="66" x2="58" y2="66" stroke="var(--text-muted)" stroke-width="1.5" />
            <line x1="46" y1="456" x2="58" y2="456" stroke="var(--text-muted)" stroke-width="1.5" />
            <text x="36" y="261" text-anchor="middle" fill="var(--text-secondary)" font-size="12" font-weight="700" font-family="Inter, sans-serif" transform="rotate(-90 36 261)">
              Total yta: 12 × 12 m
            </text>

            <!-- Mått höger -->
            <line x1="508" y1="106" x2="508" y2="416" stroke="var(--accent-blue)" stroke-width="1.5" />
            <line x1="502" y1="106" x2="514" y2="106" stroke="var(--accent-blue)" stroke-width="1.5" />
            <line x1="502" y1="416" x2="514" y2="416" stroke="var(--accent-blue)" stroke-width="1.5" />
            <text x="524" y="261" text-anchor="middle" fill="var(--accent-blue)" font-size="12" font-weight="700" font-family="Inter, sans-serif" transform="rotate(90 524 261)">
              Tävlingsyta: 10 × 10 m
            </text>
          </svg>
        </div>

        <div class="mat-legend">
          <h3 style="margin:0 0 10px; font-family:var(--font-display); font-size:1.05rem;">Zonerna på Poomsae-mattan</h3>
          <ul class="mat-legend-list">
            <li>
              <span class="mat-swatch" style="background:#1d4ed8;"></span>
              <div>
                <strong>Tävlingsyta (Contest Area – 10 × 10 m):</strong>
                Kvadratisk matta där hela mönstret (och individuellt/par Freestyle-program) ska genomföras. För Freestyle Mixed Team är tävlingsytan <strong>12 × 12 m</strong>.
              </div>
            </li>
            <li>
              <span class="mat-swatch" style="background:#ffffff; border:2px solid #1d4ed8;"></span>
              <div>
                <strong>Gränslinje (Boundary Line):</strong>
                Om en tävlande trampar utanför gränslinjen under utförandet ger det ett <strong>stort avdrag (−0,3)</strong>.
              </div>
            </li>
            <li>
              <span class="mat-swatch" style="background:#dc2626;"></span>
              <div>
                <strong>Säkerhetszon (1–2 m runt om):</strong>
                Yttre skyddsmatta (totalt 12 × 12 m) som ger trygg marginal vid hopp och akrobatik i Freestyle.
              </div>
            </li>
            <li>
              <span class="mat-swatch" style="background:#fde047;"></span>
              <div>
                <strong>Startpunkt (Joonbi):</strong>
                Tävlande startar vänd mot domarbordet. Enligt nuvarande WT-regler ges inget poängavdrag om slutpositionen avviker från startpunkten.
              </div>
            </li>
            <li>
              <span class="mat-swatch" style="background:#1e293b;"></span>
              <div>
                <strong>Domarbord (5 eller 7 domare) &amp; Coach-zon:</strong>
                Domarna sitter rakt framför mattan och bedömer Accuracy (4,0) och Presentation (6,0). Coachen sitter bakom mattan.
              </div>
            </li>
          </ul>
        </div>
      </div>
    </section>
  `;
}

function renderBracesMouthguardCard() {
  return `
    <section class="panel mat-card" id="tandskydd-tandstallning">
      <div class="panel-header">
        <div>
          <span class="source-badge source-wt">Utrustning · WT / STU &amp; Träning</span>
          <h2 style="margin-top:6px;">Regler för tandskydd &amp; tandställning (räls)</h2>
        </div>
        <span class="score-pill pass">GODKÄNT EXEMPEL</span>
      </div>

      <div class="mat-diagram-grid" style="align-items:center;">
        <figure style="margin:0;">
          <img
            src="assets/tandskydd-tandstallning.jpg"
            alt="Exempel på godkänt genomskinligt dubbelt tandskydd anpassat för tandställning"
            loading="lazy"
            style="width:100%; max-width:440px; display:block; margin:0 auto; border-radius:var(--radius-md); border:1px solid var(--border); box-shadow:var(--shadow-sm);"
          />
          <figcaption style="margin-top:8px; font-size:0.82rem; color:var(--text-muted); text-align:center;">
            Godkänt exempel: genomskinligt (eller vitt) specialtandskydd för tandställning som täcker över- och underkäke med andningshål.
          </figcaption>
        </figure>

        <div class="mat-legend">
          <h3 style="margin:0 0 10px; font-family:var(--font-display); font-size:1.05rem;">Detta gäller om du har tandställning</h3>
          <ul style="margin:0; padding-left:20px; color:var(--text-primary); display:grid; gap:10px; font-size:0.93rem;">
            <li>
              <strong>Endast vitt eller genomskinligt (transparent):</strong> Färgade tandskydd är inte tillåtna enligt WT:s tävlingsregler och stoppas vid utrustningskontrollen.
            </li>
            <li>
              <strong>Specialskydd för tandställning:</strong> Använd ett tandskydd avsett för tandställning (dubbelt skydd om du har räls i både över- och underkäke) så att ingen metall ligger oskyddad mot läppar, kinder eller motståndare.
            </li>
            <li>
              <strong>Skriftligt tandläkarintyg krävs på tävling:</strong> Tävlande med tandställning måste kunna visa upp ett intyg från tandläkare som bekräftar att tandskyddet är rekommenderat och säkert att tävla med.
            </li>
            <li>
              <strong>Gäller även vid sparring på klubben:</strong> Ha alltid ett helt och välsittande tandskydd för tandställning även under matchträning för att undvika skador.
            </li>
          </ul>
        </div>
      </div>
    </section>
  `;
}

function renderWeightClassesCard() {
  const pillStyle =
    'display:inline-block; padding:3px 9px; border-radius:999px; font-size:0.82rem; font-weight:600; background:var(--bg-subtle); border:1px solid var(--border); color:var(--text-primary);';

  const renderPills = (list) =>
    `<div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:4px;">${list
      .map((w) => `<span style="${pillStyle}">${esc(w)}</span>`)
      .join('')}</div>`;

  return `
    <section class="panel" id="viktklasser">
      <div class="panel-header">
        <div>
          <span class="source-badge source-wt">World Taekwondo · Artikel 5 &amp; STU</span>
          <h2 style="margin-top:6px;">Viktklasser – Kyorugi (Samtliga klasser)</h2>
        </div>
        <a href="${WT_OFFICIAL_URL}" target="_blank" rel="noopener noreferrer" style="font-size:0.84rem; color:var(--accent-blue); font-weight:600;">
          Officiell WT-källa ↗
        </a>
      </div>

      <div class="alert-box info" style="margin-bottom:16px;">
        <strong>Notering – Nya viktklasser (OS 2032):</strong> World Taekwondo testar nya viktklasser (6-klassers indelning) främst inför <strong>OS 2032</strong>, men dessa kan ibland testas och användas på tävlingar redan nu. Kontrollera alltid respektive tävlings inbjudan.
      </div>

      <div style="display:grid; gap:14px;">
        ${KYORUGI_WEIGHT_CLASSES.map(
          (cat) => `
          <div style="padding:14px 16px; border-radius:var(--radius-md); border:1px solid ${
            cat.highlight ? 'var(--accent-blue)' : 'var(--border)'
          }; background:${cat.highlight ? 'var(--bg-canvas)' : 'transparent'};">
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:baseline; gap:8px; margin-bottom:8px;">
              <div>
                <h3 style="margin:0; font-family:var(--font-display); font-size:1.02rem;">${esc(cat.title)}</h3>
                <div style="font-size:0.84rem; color:var(--text-secondary); margin-top:2px;">${esc(cat.age)}</div>
              </div>
              <span class="source-badge ${cat.highlight ? 'source-kukkiwon' : 'source-wt'}">${esc(cat.badge)}</span>
            </div>

            ${
              cat.shared
                ? `
              <div style="margin-top:6px;">
                <strong style="font-size:0.86rem; color:var(--text-secondary);">${esc(cat.sharedLabel || 'Alla')}:</strong>
                ${renderPills(cat.shared)}
              </div>
            `
                : `
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:12px; margin-top:6px;">
                <div>
                  <strong style="font-size:0.86rem; color:var(--text-secondary);">Herrar / Pojkar:</strong>
                  ${renderPills(cat.men)}
                </div>
                <div>
                  <strong style="font-size:0.86rem; color:var(--text-secondary);">Damer / Flickor:</strong>
                  ${renderPills(cat.women)}
                </div>
              </div>
            `
            }

            ${
              cat.note
                ? `<p style="margin:10px 0 0; font-size:0.83rem; color:var(--text-muted);">${esc(cat.note)}</p>`
                : ''
            }
          </div>
        `
        ).join('')}
      </div>

      <p style="margin:14px 0 0; font-size:0.84rem; color:var(--text-muted);">
        <strong>Invägning (WT Artikel 5):</strong> Viktgränsen mäts med en decimal. Exempelvis innebär <code>-58 kg</code> upp till <code>58,0 kg</code> (<code>58,1 kg</code> ger diskvalificering). Ålderskategorier räknas efter den ålder man uppnår under kalenderåret tävlingen hålls.
      </p>
    </section>
  `;
}

function renderRuleCards(sections, topicKey) {
  return `
    <div class="detail-grid" style="margin-top:0;">
      ${renderMatDiagramCard(topicKey)}
      ${sections
        .map(
          (sec) => `
        <section class="panel" id="${esc(sec.id)}">
          <div class="panel-header">
            <div>
              <span class="source-badge source-wt">${esc(sec.source)}</span>
              <h2 style="margin-top:6px;">${esc(sec.title)}</h2>
            </div>
            <a href="${esc(sec.sourceUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:0.84rem; color:var(--accent-blue); font-weight:600;">
              Officiell WT-källa ↗
            </a>
          </div>
          <p style="margin:0 0 14px; color:var(--text-secondary);">${esc(sec.summary)}</p>
          <ul style="margin:0; padding-left:20px; color:var(--text-primary); display:grid; gap:8px;">
            ${sec.points.map((pt) => `<li>${esc(pt)}</li>`).join('')}
          </ul>
        </section>
      `
        )
        .join('')}
      ${topicKey === 'kyorugi' ? renderBracesMouthguardCard() : ''}
      ${topicKey === 'kyorugi' ? renderWeightClassesCard() : ''}
      <div class="panel" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:14px; background:var(--bg-canvas);">
        <div>
          <strong>Redo att testa dina kunskaper på ${topicKey === 'kyorugi' ? 'Fight-reglerna' : 'Poomsae-reglerna'}?</strong>
          <p style="margin:4px 0 0; font-size:0.9rem; color:var(--text-secondary);">
            Starta ett avancerat quiz med frågor direkt från World Taekwondos tävlingsregler.
          </p>
        </div>
        <a href="#/quiz?ext=${esc(topicKey)}&onlyExt=1" class="btn btn-primary btn-sm">Öva på reglerna i Quizcenter →</a>
      </div>
    </div>
  `;
}

function renderKukkiwonCards() {
  return `
    <div class="detail-grid" style="margin-top:0;">
      <div class="alert-box info" style="margin-bottom:0;">
        Sammanställning av Kukkiwons officiella 9 teknikkategorier (<em>Composition of Taekwondo</em>).
        <a href="${KUKKIWON_BOARD_URL}" target="_blank" rel="noopener noreferrer" style="font-weight:700; text-decoration:underline; margin-left:6px;">
          Öppna originalreferensen hos Kukkiwon ↗
        </a>
      </div>
      <div class="belt-meaning-grid">
        ${KUKKIWON_TECHNIQUES.map(
          (t) => `
          <article class="panel" style="display:flex; flex-direction:column; gap:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span class="source-badge source-kukkiwon">${esc(t.source)}</span>
              <a href="${esc(t.sourceUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:0.82rem; color:var(--accent-blue); font-weight:600;">Kukkiwon ↗</a>
            </div>
            <h2 style="font-family:var(--font-display); font-size:1.18rem; margin:0;">${esc(t.ko)}</h2>
            <strong style="color:var(--accent-red); font-size:0.92rem;">${esc(t.sv)}</strong>
            <p style="margin:0; font-size:0.9rem; color:var(--text-secondary); flex:1;">${esc(t.description)}</p>
            <div style="padding-top:10px; border-top:1px solid var(--border); font-size:0.84rem; color:var(--text-muted);">
              <strong>Exempel:</strong> ${esc(t.examples.join(' · '))}
            </div>
          </article>
        `
        ).join('')}
      </div>
    </div>
  `;
}

/**
 * Vy: Nyheter & Facebook-flöde (#/nyheter)
 */
export async function renderNewsPage(appEl) {
  document.title = 'Nyheter – Chae Akademi Ängelholm';

  const auth = getAuthState();
  const fbWidth = Math.min(380, Math.max(260, Math.floor((window.innerWidth || 380) - 76)));
  const fbEmbedSrc =
    'https://www.facebook.com/plugins/page.php?' +
    new URLSearchParams({
      href: CLUB_FACEBOOK_URL,
      tabs: 'timeline',
      width: String(fbWidth),
      height: '620',
      small_header: 'true',
      adapt_container_width: 'true',
      hide_cover: 'false',
      show_facepile: 'false'
    }).toString();

  appEl.innerHTML = `
    <div class="container">
      <div class="page-header" style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:14px;">
        <div>
          <h1>Klubbnyheter</h1>
          <p>Aktuellt från Chae Taekwondo Ängelholm – klubbens egna meddelanden samt live-flöde från vår Facebook-sida.</p>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          ${
            auth.isStaff
              ? `<a href="instruktor-nyheter.html" class="btn btn-primary btn-sm">+ Publicera nyhet</a>`
              : ''
          }
          <a href="${CLUB_FACEBOOK_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">
            Följ oss på Facebook ↗
          </a>
          <a href="${CLUB_SITE_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
            engelholmstkd.se ↗
          </a>
        </div>
      </div>

      <div class="news-layout">
        <section>
          <div id="live-club-news-list">
            <div class="panel"><p style="color:var(--text-muted); margin:0;">Hämtar senaste klubbnyheterna…</p></div>
          </div>
        </section>

        <aside class="fb-sidebar">
          <div class="panel" style="padding:18px;">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:12px;">
              <h2 style="font-family:var(--font-display); font-size:1.08rem; margin:0;">Facebook-flöde (Live)</h2>
              <a href="${CLUB_FACEBOOK_URL}" target="_blank" rel="noopener noreferrer" style="font-size:0.83rem; font-weight:600; color:var(--accent-blue); white-space:nowrap;">
                Öppna ↗
              </a>
            </div>
            <div class="fb-embed-wrap">
              <iframe
                src="${esc(fbEmbedSrc)}"
                width="${fbWidth}"
                height="620"
                style="border:none; overflow:hidden; width:100%; max-width:100%;"
                scrolling="no"
                frameborder="0"
                allowfullscreen="true"
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                loading="lazy"
                title="Chae Taekwondo Ängelholm på Facebook"
              ></iframe>
            </div>
            <p style="font-size:0.78rem; color:var(--text-muted); margin:10px 0 0;">
              Visas inte flödet ovan? Vissa webbläsare med strikt spårningsskydd blockerar Facebooks inbäddning –
              <a href="${CLUB_FACEBOOK_URL}" target="_blank" rel="noopener noreferrer" style="color:var(--accent-blue); font-weight:600;">öppna Facebook-sidan direkt här ↗</a>.
            </p>
          </div>
        </aside>
      </div>
    </div>
  `;

  const mount = document.getElementById('live-club-news-list');
  if (!mount) return;

  const { items: dbItems, fromDb } = await fetchClubNews();

  const normalizedDb = dbItems.map((row) => ({
    id: row.id,
    date: row.published_at || (row.created_at ? row.created_at.slice(0, 10) : ''),
    category: row.category || 'Klubb',
    title: row.title,
    summary: row.summary,
    source: 'Chae Taekwondo Ängelholm',
    link: row.link || '',
    linkLabel: row.link_label || (row.link ? 'Läs mer ↗' : ''),
    external: Boolean(row.link && !row.link.startsWith('#'))
  }));

  // Visa databasnyheter överst; fall tillbaka på arkiverade nyheter från engelholmstkd.se om tabellen inte är skapad/tom
  const newsToRender = fromDb && normalizedDb.length
    ? [...normalizedDb, ...CLUB_NEWS.filter((n) => n.id !== 'news-akademi-launch')]
    : CLUB_NEWS;

  mount.innerHTML = `
    <div class="detail-grid" style="margin-top:0;">
      ${newsToRender
        .map(
          (n) => `
          <article class="panel">
            <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px;">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span class="grade-badge">${esc(n.category)}</span>
                <span class="source-badge club">${esc(n.source)}</span>
              </div>
              <time style="font-size:0.84rem; color:var(--text-muted); font-weight:500;">${esc(n.date)}</time>
            </div>
            <h2 style="font-family:var(--font-display); font-size:1.22rem; margin:0 0 8px;">${esc(n.title)}</h2>
            <p style="margin:0 0 ${n.link ? '14px' : '0'}; color:var(--text-secondary); white-space:pre-line;">${esc(n.summary)}</p>
            ${
              n.link
                ? `<a
                    href="${esc(n.link)}"
                    ${n.external ? 'target="_blank" rel="noopener noreferrer"' : ''}
                    style="font-size:0.9rem; color:var(--accent-blue); font-weight:600;"
                  >
                    ${esc(n.linkLabel || 'Läs mer ↗')}
                  </a>`
                : ''
            }
          </article>
        `
        )
        .join('')}
    </div>
  `;
}

/**
 * Bygger det samlade sökindexet över ALLA källor med tydlig källangivelse
 */
function buildGlobalSearchIndex() {
  const index = [];

  // 1. Graderingshäfte v4.02 + Svart bälte (1–3 Dan)
  const allGradeItems = getItemsForGrade(GRADES[GRADES.length - 1].id, {
    cumulative: true,
    category: 'all'
  });

  for (const item of allGradeItems) {
    const isDan = item.gradeId.includes('dan');
    const info = describeTechnique(item.ko);
    index.push({
      title: item.ko,
      subtitle: item.sv,
      extra: info.breakdown ? `Ord-för-ord: ${info.breakdown}` : '',
      sourceType: isDan ? 'dan' : 'booklet',
      sourceLabel: isDan
        ? `Svart bälte (${item.gradeCode})`
        : `Graderingshäfte v4.02 · ${item.gradeCode}`,
      category: item.category,
      href: `#/grad/${item.gradeId}`,
      externalUrl: info.kukkiwonCat ? info.kukkiwonCat.sourceUrl : null,
      searchText: `${item.ko} ${item.sv} ${item.category} ${item.gradeCode} ${info.breakdown}`.toLowerCase()
    });
  }

  // 2. WT Tävlingsregler – Kyorugi
  for (const sec of KYORUGI_RULES) {
    index.push({
      title: sec.title,
      subtitle: sec.summary,
      extra: sec.points.join(' · '),
      sourceType: 'kyorugi',
      sourceLabel: sec.source,
      category: 'Tävlingsregler',
      href: `#/regler?tab=kyorugi&section=${sec.id}`,
      externalUrl: sec.sourceUrl,
      searchText: `${sec.title} ${sec.summary} ${sec.points.join(' ')} kyorugi fight regler wt`.toLowerCase()
    });
  }

  // 2b. Kyorugi – Tävlingsmattan
  index.push({
    title: 'Tävlingsmattan – Zoner & Positioner (Kyorugi / Fight)',
    subtitle: '8 × 8 m oktagon tävlingsyta, 1–2 m röd säkerhetszon (12 × 12 m totalt), startlinjer Chong (Blå) och Hong (Röd), domare (Jushim) och coacher.',
    extra: 'Gränslinje (Boundary Line / Gyeong-gye-seon): Gam-jeom utdelas så snart någon del av foten korsar linjen ut i säkerhetszonen.',
    sourceType: 'kyorugi',
    sourceLabel: 'World Taekwondo · Kyorugi',
    category: 'Tävlingsmatta',
    href: '#/regler?tab=kyorugi&section=matta-kyorugi',
    externalUrl: WT_OFFICIAL_URL,
    searchText: 'tävlingsmattan matta oktagon 8x8 12x12 säkerhetszon alert zone boundary line gränslinje chong hong jushim domare coacher kyorugi fight'.toLowerCase()
  });

  // 2c. Kyorugi – Tandskydd & tandställning (räls)
  index.push({
    title: 'Regler för tandskydd & tandställning (räls)',
    subtitle: 'Endast vitt eller genomskinligt (transparent) tandskydd. Vid tandställning krävs specialskydd (dubbelt vid räls i båda käkarna) och skriftligt tandläkarintyg på tävling.',
    extra: 'Gäller enligt WT/STU på tävling samt vid sparring på klubben. Färgade tandskydd är inte tillåtna.',
    sourceType: 'kyorugi',
    sourceLabel: 'Utrustning · WT / STU & Träning',
    category: 'Utrustning',
    href: '#/regler?tab=kyorugi&section=tandskydd-tandstallning',
    externalUrl: WT_OFFICIAL_URL,
    searchText: 'tandskydd tandställning räls godkänt vitt transparent genomskinligt dubbelt tandläkarintyg intyg utrustning kyorugi fight'.toLowerCase()
  });

  // 2d. Kyorugi – Viktklasser (översikt + samtliga klasser & OS 2032-notering)
  index.push({
    title: 'Viktklasser – Kyorugi (Samtliga klasser)',
    subtitle: 'Senior (8 klasser, OS 4 klasser & 6-klassers test inför OS 2032), Junior (10 klasser), Ungdoms-OS (5 klasser), Kadett (10 klasser), Minior (STU) & Masters.',
    extra: 'Notering: Nya 6-klassers viktklasser testas främst inför OS 2032 men kan ibland testas redan nu. Invägning mäts med 1 decimal (t.ex. -58 kg = max 58,0 kg).',
    sourceType: 'kyorugi',
    sourceLabel: 'World Taekwondo · Artikel 5 & STU',
    category: 'Viktklasser',
    href: '#/regler?tab=kyorugi&section=viktklasser',
    externalUrl: WT_OFFICIAL_URL,
    searchText: 'viktklasser viktklass invägning senior junior kadett minior masters ungdoms-os olympiska os 2032 brisbane 6 klasser 8 klasser 4 klasser 10 klasser kyorugi fight artikel 5 stu'.toLowerCase()
  });

  for (const cat of KYORUGI_WEIGHT_CLASSES) {
    const weightsText = cat.shared
      ? `${cat.sharedLabel || 'Alla'}: ${cat.shared.join(', ')}`
      : `Herrar: ${cat.men.join(', ')} · Damer: ${cat.women.join(', ')}`;
    index.push({
      title: `Viktklasser: ${cat.title}`,
      subtitle: cat.age,
      extra: `${weightsText}${cat.note ? ` · ${cat.note}` : ''}`,
      sourceType: 'kyorugi',
      sourceLabel: `Viktklasser · ${cat.badge}`,
      category: 'Viktklasser',
      href: '#/regler?tab=kyorugi&section=viktklasser',
      externalUrl: WT_OFFICIAL_URL,
      searchText: `viktklasser viktklass ${cat.title} ${cat.age} ${cat.badge} ${weightsText} ${cat.note || ''} invägning kyorugi fight`.toLowerCase()
    });
  }

  // 3. WT Tävlingsregler – Poomsae
  for (const sec of POOMSAE_RULES) {
    index.push({
      title: sec.title,
      subtitle: sec.summary,
      extra: sec.points.join(' · '),
      sourceType: 'poomsae',
      sourceLabel: sec.source,
      category: 'Tävlingsregler',
      href: `#/regler?tab=poomsae&section=${sec.id}`,
      externalUrl: sec.sourceUrl,
      searchText: `${sec.title} ${sec.summary} ${sec.points.join(' ')} poomsae mönster regler wt`.toLowerCase()
    });
  }

  // 3b. Poomsae – Tävlingsmattan
  index.push({
    title: 'Tävlingsmattan – Zoner & Positioner (Poomsae)',
    subtitle: '10 × 10 m kvadratisk tävlingsyta (12 × 12 m för Freestyle Mixed Team) med 1–2 m säkerhetszon (12 × 12 m totalt), startpunkt (Joonbi) och 5 eller 7 domare.',
    extra: 'Utanför gränslinjen (Boundary Line) ger −0,3 och omstart ger −0,6. Inget avdrag för avvikande slutposition enligt nuvarande WT-regler.',
    sourceType: 'poomsae',
    sourceLabel: 'World Taekwondo · Poomsae',
    category: 'Tävlingsmatta',
    href: '#/regler?tab=poomsae&section=matta-poomsae',
    externalUrl: WT_OFFICIAL_URL,
    searchText: 'tävlingsmattan matta poomsae mönster freestyle mixed team 10x10 12x12 säkerhetszon gränslinje boundary line joonbi startpunkt slutposition omstart 0,6 domarbord avdrag 0,3'.toLowerCase()
  });

  // 4. Kukkiwon Teknikreferenser
  for (const tech of KUKKIWON_TECHNIQUES) {
    index.push({
      title: `${tech.ko} – ${tech.sv}`,
      subtitle: tech.description,
      extra: `Exempel: ${tech.examples.join(', ')}`,
      sourceType: 'kukkiwon',
      sourceLabel: tech.source,
      category: 'Teknikreferens',
      href: '#/regler?tab=kukkiwon',
      externalUrl: tech.sourceUrl,
      searchText: `${tech.ko} ${tech.sv} ${tech.description} ${tech.examples.join(' ')} kukkiwon`.toLowerCase()
    });
  }

  // 5. Referenssidan (Taekwondons ed, Bältenas betydelse, Regnbågsbälten, Graderingsinfo)
  index.push({
    title: 'Taekwondons ed (Taekwondo Oath)',
    subtitle: TAEKWONDO_OATH.join(' · '),
    extra: 'Klubbens grundläggande värderingar och förhållningssätt.',
    sourceType: 'booklet',
    sourceLabel: 'Referens & Klubbinfo',
    category: 'Referens',
    href: '#/referens',
    externalUrl: null,
    searchText: `taekwondons ed oath värderingar respekt ${TAEKWONDO_OATH.join(' ')}`.toLowerCase()
  });

  for (const belt of BELT_MEANINGS) {
    index.push({
      title: `Bältets betydelse: ${belt.colorName} (${belt.keyword})`,
      subtitle: belt.description,
      extra: '',
      sourceType: 'booklet',
      sourceLabel: 'Referens · Bältenas betydelse',
      category: 'Referens',
      href: '#/referens',
      externalUrl: null,
      searchText: `bälte bälten betydelse ${belt.colorName} ${belt.keyword} ${belt.description} referens`.toLowerCase()
    });
  }

  if (Array.isArray(RAINBOW_STRIPES) && RAINBOW_STRIPES.length) {
    const stripesText = RAINBOW_STRIPES.map((r) => `${r.name}: ${r.label}`).join(' · ');
    index.push({
      title: 'Regnbågsbälten & streck (Barngrupper)',
      subtitle: stripesText,
      extra: '',
      sourceType: 'booklet',
      sourceLabel: 'Referens · Barngrupper',
      category: 'Referens',
      href: '#/referens',
      externalUrl: null,
      searchText: `regnbågsbälten regnbågsbälte streck barn ${stripesText}`.toLowerCase()
    });
  }

  if (GRADING_INFO) {
    const stepsText = Array.isArray(GRADING_INFO.scheduleSteps) ? GRADING_INFO.scheduleSteps.join(' · ') : '';
    const gradingText = JSON.stringify(GRADING_INFO);
    index.push({
      title: 'Graderingsinformation & regler (Chae Taekwondo Ängelholm)',
      subtitle: GRADING_INFO.intro || 'Information om gradering, krav, klädsel och anmälan.',
      extra: stepsText,
      sourceType: 'booklet',
      sourceLabel: 'Referens · Gradering',
      category: 'Referens',
      href: '#/referens',
      externalUrl: null,
      searchText: `gradering graderingsinfo graderingsregler krav anmälan dobok ${gradingText}`.toLowerCase()
    });
  }

  return index;
}

const GLOBAL_INDEX = buildGlobalSearchIndex();

/**
 * Vy: Global Sökning (#/sok) – visar alltid källan tydligt!
 */
export function renderSearchPage(appEl, params) {
  document.title = 'Sök – Chae Akademi Ängelholm';
  const initialQ = params?.get('q') || '';

  appEl.innerHTML = `
    <div class="container">
      <div class="page-header">
        <h1>Sök i hela Akademin</h1>
        <p>
          Sök samtidigt i <strong>Graderingshäfte v4.02</strong>, <strong>Svartbälteskrav (1–3 Dan)</strong>,
          <strong>WT:s tävlingsregler (Kyorugi, Poomsae &amp; viktklasser)</strong>, <strong>Referenser</strong> och <strong>Kukkiwons teknikreferenser</strong>.
          Varje träff visar tydligt vilken källa den kommer ifrån.
        </p>
      </div>

      <div class="panel">
        <div class="filter-bar">
          <input
            type="search"
            id="global-search-input"
            class="form-input"
            value="${esc(initialQ)}"
            placeholder="Sök t.ex. viktklasser, tandställning, OS 2032, Gam-jeom, Ap chagi, Koryo…"
            aria-label="Sök i hela akademin"
            autofocus
          />
          <select id="global-source-filter" class="form-select" aria-label="Filtrera källa">
            <option value="all">Alla källor (${GLOBAL_INDEX.length})</option>
            <option value="booklet">Graderingshäfte v4.02 (GUP)</option>
            <option value="dan">Svart bälte (1–3 Dan)</option>
            <option value="kyorugi">Tävlingsregler · Kyorugi (WT)</option>
            <option value="poomsae">Tävlingsregler · Poomsae (WT)</option>
            <option value="kukkiwon">Kukkiwon Teknikreferens</option>
          </select>
        </div>

        <p id="global-search-count" style="font-size:0.86rem; color:var(--text-muted); margin:0 0 14px;"></p>
        <div id="global-search-results" class="search-results-list"></div>
      </div>
    </div>
  `;

  const inputEl = document.getElementById('global-search-input');
  const sourceEl = document.getElementById('global-source-filter');
  const countEl = document.getElementById('global-search-count');
  const resultsEl = document.getElementById('global-search-results');

  function badgeClass(sourceType) {
    if (sourceType === 'kyorugi' || sourceType === 'poomsae') return 'source-wt';
    if (sourceType === 'kukkiwon') return 'source-kukkiwon';
    if (sourceType === 'dan') return 'source-dan';
    return 'source-club';
  }

  function runSearch() {
    const q = inputEl.value.trim().toLowerCase();
    const sf = sourceEl.value;

    const matches = GLOBAL_INDEX.filter((entry) => {
      if (sf !== 'all' && entry.sourceType !== sf) return false;
      if (!q) return true;
      return q.split(/\s+/).every((word) => entry.searchText.includes(word));
    });

    const shown = matches.slice(0, 60);
    countEl.textContent =
      matches.length > shown.length
        ? `Visar de första ${shown.length} av ${matches.length} träffar`
        : `Visar ${matches.length} träffar`;

    if (!shown.length) {
      resultsEl.innerHTML = `<p style="text-align:center; color:var(--text-muted); padding:24px;">Inga träffar hittades. Prova ett annat ord på svenska eller koreanska.</p>`;
      return;
    }

    resultsEl.innerHTML = shown
      .map(
        (m) => `
        <article class="search-result-card">
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px;">
            <span class="source-badge ${badgeClass(m.sourceType)}">${esc(m.sourceLabel)}</span>
            <span class="grade-badge">${esc(m.category)}</span>
          </div>
          <h3 style="font-family:var(--font-display); font-size:1.05rem; margin:0 0 4px;">
            <a href="${esc(m.href)}" style="color:var(--text-primary);">${esc(m.title)}</a>
          </h3>
          <p style="margin:0; font-size:0.92rem; color:var(--text-secondary);">${esc(m.subtitle)}</p>
          ${
            m.extra
              ? `<p style="margin:6px 0 0; font-size:0.83rem; color:var(--text-muted);">${esc(m.extra.slice(0, 220))}${m.extra.length > 220 ? '…' : ''}</p>`
              : ''
          }
          <div style="display:flex; gap:14px; flex-wrap:wrap; margin-top:10px; font-size:0.84rem; font-weight:600;">
            <a href="${esc(m.href)}" style="color:var(--accent-blue);">Öppna sida →</a>
            ${
              m.externalUrl
                ? `<a href="${esc(m.externalUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--text-muted);">Extern referens ↗</a>`
                : ''
            }
          </div>
        </article>
      `
      )
      .join('');
  }

  inputEl.addEventListener('input', runSearch);
  sourceEl.addEventListener('change', runSearch);
  runSearch();
}
