import {
  getPlayerRank,
  getProgress,
  getTotalStars,
  isSoundEnabled,
  subscribeProgress,
  toggleSound,
} from './state/progress.js';
import { playClick } from './audio/sfx.js';
import { openGuideModal } from './views/guideModal.js';
import { renderHomeView } from './views/homeView.js';
import { renderGameView } from './views/gameView.js';
import { renderLabView } from './views/labView.js';

const appEl = document.getElementById('app');
const xpBadgeEl = document.getElementById('navXpBadge');
const starsBadgeEl = document.getElementById('navStarsBadge');
const soundBtnEl = document.getElementById('soundToggleBtn');
const guideBtnEl = document.getElementById('guideOpenBtn');
const navHomeBtn = document.getElementById('navHomeBtn');
const navLabBtn = document.getElementById('navLabBtn');

let currentCleanup = null;
let currentRoute = 'home';

function updateNavbar() {
  const p = getProgress();
  const rank = getPlayerRank(p.xp);
  if (xpBadgeEl) xpBadgeEl.textContent = `${rank.current.icon} ${p.xp} XP`;
  if (starsBadgeEl) starsBadgeEl.textContent = `★ ${getTotalStars()}/15`;
  if (soundBtnEl) {
    const on = isSoundEnabled();
    soundBtnEl.textContent = on ? '🔊' : '🔇';
    soundBtnEl.setAttribute('aria-label', on ? 'Desativar som' : 'Ativar som');
    soundBtnEl.title = on ? 'Som ligado' : 'Som desligado';
  }
  navHomeBtn?.classList.toggle('active', currentRoute === 'home');
  navLabBtn?.classList.toggle('active', currentRoute === 'lab');
}

function clearActiveView() {
  if (typeof currentCleanup === 'function') {
    currentCleanup();
    currentCleanup = null;
  }
}

function goHome() {
  clearActiveView();
  currentRoute = 'home';
  updateNavbar();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  renderHomeView(appEl, {
    onPlayWorld: (worldId) => goGame(worldId),
    onOpenLab: () => goLab(),
    onOpenGuide: () => openGuideModal(),
  });
}

function goLab() {
  clearActiveView();
  currentRoute = 'lab';
  updateNavbar();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  currentCleanup = renderLabView(appEl, {
    onBack: () => goHome(),
  });
}

function goGame(worldId) {
  clearActiveView();
  currentRoute = 'game';
  updateNavbar();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  currentCleanup = renderGameView(appEl, worldId, {
    onExit: () => goHome(),
    onOpenGuide: () => openGuideModal(),
    onPlayNext: (nextWorldId) => goGame(nextWorldId),
  });
}

// Wire global header controls
navHomeBtn?.addEventListener('click', () => {
  playClick();
  goHome();
});

navLabBtn?.addEventListener('click', () => {
  playClick();
  goLab();
});

document.getElementById('brandHomeLink')?.addEventListener('click', (e) => {
  e.preventDefault();
  playClick();
  goHome();
});

guideBtnEl?.addEventListener('click', () => openGuideModal());

soundBtnEl?.addEventListener('click', () => {
  toggleSound();
  updateNavbar();
  if (isSoundEnabled()) playClick();
});

subscribeProgress(() => updateNavbar());

// Boot app
updateNavbar();
goHome();
