/**
 * Startskript för fristående inloggade HTML-sidor:
 *   mina-sidor.html, mina-filer.html, mina-prov.html,
 *   instruktor.html, instruktor-anvandare.html, instruktor-mappar.html,
 *   instruktor-prov.html, instruktor-nyheter.html
 */

import { initAuth, onAuthChange } from './auth.js';
import { initPageShell } from './pageShell.js';
import { renderAccountPage, renderInstructorPage } from './accountViews.js';

const PAGE_MAP = {
  'account-profile': { nav: 'konto', render: (el) => renderAccountPage(el, 'profile') },
  'account-files': { nav: 'konto', render: (el) => renderAccountPage(el, 'files') },
  'account-exams': { nav: 'konto', render: (el) => renderAccountPage(el, 'exams') },
  'inst-results': { nav: 'instruktor', render: (el) => renderInstructorPage(el, 'results') },
  'inst-users': { nav: 'instruktor', render: (el) => renderInstructorPage(el, 'users') },
  'inst-folders': { nav: 'instruktor', render: (el) => renderInstructorPage(el, 'folders') },
  'inst-exams': { nav: 'instruktor', render: (el) => renderInstructorPage(el, 'create-exam') },
  'inst-news': { nav: 'instruktor', render: (el) => renderInstructorPage(el, 'news') }
};

const pageKey = document.body.dataset.page || 'account-profile';
const config = PAGE_MAP[pageKey] || PAGE_MAP['account-profile'];
const appEl = document.getElementById('app');

initPageShell({ activeNav: config.nav });

let lastAuthSignature = '';
onAuthChange((auth) => {
  const sig = `${auth.loading}|${auth.user?.id || ''}|${auth.role || ''}`;
  if (sig === lastAuthSignature) return;
  lastAuthSignature = sig;
  config.render(appEl);
});

window.addEventListener('DOMContentLoaded', () => {
  config.render(appEl);
  initAuth();
});
