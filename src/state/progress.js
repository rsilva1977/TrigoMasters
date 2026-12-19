/**
 * Persistent game progress stored in localStorage.
 * Handles XP, player rank, world stars, unlocked achievements, and Arena high scores.
 */

const STORAGE_KEY = 'trigomaster_progress_v1';

export const RANKS = [
  { minXp: 0, title: 'Aprendiz de Ângulos', icon: '🌱' },
  { minXp: 150, title: 'Explorador de Triângulos', icon: '📐' },
  { minXp: 400, title: 'Mestre SOH-CAH-TOA', icon: '⚡' },
  { minXp: 750, title: 'Navegador do Círculo', icon: '🧭' },
  { minXp: 1200, title: 'Grão-Mestre Trigonométrico', icon: '👑' },
];

export const BADGES = [
  {
    id: 'first-win',
    title: 'Primeiro Passo',
    desc: 'Conclui o teu primeiro mundo.',
    icon: '🎯',
  },
  {
    id: 'perfect-stars',
    title: 'Perfeccionista',
    desc: 'Conquista 3 estrelas num mundo.',
    icon: '🌟',
  },
  {
    id: 'combo-5',
    title: 'Em Chamas',
    desc: 'Acerta 5 perguntas seguidas sem errar.',
    icon: '🔥',
  },
  {
    id: 'sohcahtoa',
    title: 'Mestre SOH-CAH-TOA',
    desc: 'Conclui o Mundo 2 com sucesso.',
    icon: '⚡',
  },
  {
    id: 'notables',
    title: 'Memória Notável',
    desc: 'Conclui o Mundo 3 dos ângulos notáveis.',
    icon: '⭐',
  },
  {
    id: 'circle-master',
    title: 'Senhor dos Radianos',
    desc: 'Conclui o Mundo 5 do Círculo Trigonométrico.',
    icon: '🧭',
  },
  {
    id: 'all-worlds',
    title: 'Campanha Completa',
    desc: 'Completa todos os 5 mundos.',
    icon: '🏆',
  },
  {
    id: 'arena-survivor',
    title: 'Gladiador da Arena',
    desc: 'Alcança pelo menos 500 pontos na Arena.',
    icon: '🛡️',
  },
];

function createDefaultState() {
  return {
    xp: 0,
    soundEnabled: true,
    worlds: {}, // { 'world-1': { stars: 3, bestScore: 420, completed: true } }
    badges: [], // array of badge ids
    bestCombo: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    arenaHighScore: 0,
  };
}

let state = loadState();
const listeners = new Set();

function loadState() {
  try {
    if (typeof localStorage === 'undefined') return createDefaultState();
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    return { ...createDefaultState(), ...parsed };
  } catch {
    return createDefaultState();
  }
}

function saveState() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage quota / private mode issues
  }
  listeners.forEach((fn) => fn(state));
}

export function subscribeProgress(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getProgress() {
  return state;
}

export function getPlayerRank(xp = state.xp) {
  let current = RANKS[0];
  let next = RANKS[1] || null;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) {
      current = RANKS[i];
      next = RANKS[i + 1] || null;
    }
  }
  const progressPct = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;
  return { current, next, progressPct };
}

export function getTotalStars() {
  return Object.values(state.worlds).reduce((sum, w) => sum + (w.stars || 0), 0);
}

export function isSoundEnabled() {
  return state.soundEnabled !== false;
}

export function toggleSound() {
  state = { ...state, soundEnabled: !isSoundEnabled() };
  saveState();
  return state.soundEnabled;
}

export function resetProgress() {
  state = createDefaultState();
  saveState();
}

export function recordLevelResult({
  worldId,
  stars = 0,
  score = 0,
  xpEarned = 0,
  correctCount = 0,
  totalCount = 0,
  maxCombo = 0,
  isArena = false,
}) {
  const newlyUnlocked = [];
  const nextBadges = new Set(state.badges);
  const unlock = (id) => {
    if (!nextBadges.has(id)) {
      nextBadges.add(id);
      const badge = BADGES.find((b) => b.id === id);
      if (badge) newlyUnlocked.push(badge);
    }
  };

  const nextWorlds = { ...state.worlds };
  let arenaHighScore = state.arenaHighScore;

  if (isArena) {
    if (score > arenaHighScore) arenaHighScore = score;
    if (score >= 500) unlock('arena-survivor');
  } else if (stars > 0) {
    const prev = nextWorlds[worldId] || { stars: 0, bestScore: 0, completed: false };
    nextWorlds[worldId] = {
      stars: Math.max(prev.stars, stars),
      bestScore: Math.max(prev.bestScore, score),
      completed: true,
    };

    unlock('first-win');
    if (stars >= 3) unlock('perfect-stars');
    if (worldId === 'world-2') unlock('sohcahtoa');
    if (worldId === 'world-3') unlock('notables');
    if (worldId === 'world-5') unlock('circle-master');

    const completedCount = ['world-1', 'world-2', 'world-3', 'world-4', 'world-5'].filter(
      (id) => nextWorlds[id]?.completed
    ).length;
    if (completedCount === 5) unlock('all-worlds');
  }

  if (maxCombo >= 5) unlock('combo-5');

  state = {
    ...state,
    xp: state.xp + xpEarned,
    worlds: nextWorlds,
    badges: [...nextBadges],
    bestCombo: Math.max(state.bestCombo, maxCombo),
    totalCorrect: state.totalCorrect + correctCount,
    totalAnswered: state.totalAnswered + totalCount,
    arenaHighScore,
  };

  saveState();
  return newlyUnlocked;
}
