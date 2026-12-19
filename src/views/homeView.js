import { ARENA_META, WORLDS } from '../math/questions.js';
import {
  BADGES,
  getPlayerRank,
  getProgress,
  getTotalStars,
  resetProgress,
} from '../state/progress.js';
import { playClick } from '../audio/sfx.js';

export function renderHomeView(container, { onPlayWorld, onOpenLab, onOpenGuide }) {
  const progress = getProgress();
  const rankInfo = getPlayerRank(progress.xp);
  const totalStars = getTotalStars();
  const maxStars = WORLDS.length * 3;
  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  const worldCardsHtml = WORLDS.map((w, idx) => {
    const wState = progress.worlds[w.id] || { stars: 0, bestScore: 0, completed: false };
    const starsHtml = [1, 2, 3]
      .map((s) => `<span class="star ${wState.stars >= s ? 'earned' : ''}">★</span>`)
      .join('');
    const isNextRecommended =
      !wState.completed &&
      (idx === 0 || Boolean(progress.worlds[WORLDS[idx - 1].id]?.completed));

    return `
      <article class="world-card ${wState.completed ? 'completed' : ''} ${
      isNextRecommended ? 'recommended' : ''
    }" style="--world-accent: ${w.color}">
        <div class="world-card-top">
          <span class="world-badge">Mundo ${w.number}</span>
          <div class="star-row" aria-label="${wState.stars} de 3 estrelas">${starsHtml}</div>
        </div>
        <div class="world-icon">${w.icon}</div>
        <h3>${w.title}</h3>
        <p>${w.subtitle}</p>
        <div class="world-card-footer">
          <span class="world-meta">${
            wState.completed ? `Recorde: ${wState.bestScore} pts` : `${w.questionCount} desafios`
          }</span>
          <button class="btn btn-primary" type="button" data-play-world="${w.id}">
            ${wState.completed ? 'Jogar de Novo' : 'Iniciar Missão'} →
          </button>
        </div>
      </article>
    `;
  }).join('');

  const badgesHtml = BADGES.map((b) => {
    const unlocked = progress.badges.includes(b.id);
    return `
      <div class="badge-item ${unlocked ? 'unlocked' : 'locked'}" title="${b.desc}">
        <div class="badge-icon">${unlocked ? b.icon : '🔒'}</div>
        <div class="badge-text">
          <strong>${b.title}</strong>
          <span>${b.desc}</span>
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <section class="hero-panel">
      <div class="hero-copy">
        <span class="pill-tag">Observatório Trigonométrico · Jogo Educativo</span>
        <h1>Domina a <span class="gradient-text">Trigonometria</span> a Jogar!</h1>
        <p>
          Explora triângulos retângulos, desvenda o segredo do <strong>SOH-CAH-TOA</strong>,
          memoriza ângulos notáveis e controla o <strong>Círculo Unitário</strong> em 5 mundos interativos.
        </p>
        <div class="hero-actions">
          <button class="btn btn-primary btn-lg" type="button" data-quick-play>
            🚀 Continuar Aventura
          </button>
          <button class="btn btn-secondary btn-lg" type="button" data-open-lab>
            🧪 Laboratório Interativo
          </button>
          <button class="btn btn-ghost btn-lg" type="button" data-open-guide>
            📖 Guia de Fórmulas
          </button>
        </div>
      </div>

      <div class="hero-profile-card">
        <div class="rank-row">
          <span class="rank-icon">${rankInfo.current.icon}</span>
          <div>
            <small class="muted">Nível Atual</small>
            <strong>${rankInfo.current.title}</strong>
          </div>
          <span class="xp-pill">${progress.xp} XP</span>
        </div>
        <div class="xp-bar-track" aria-label="Progresso de XP">
          <div class="xp-bar-fill" style="width: ${rankInfo.progressPct}%"></div>
        </div>
        <p class="xp-caption">
          ${
            rankInfo.next
              ? `Faltam <strong>${rankInfo.next.minXp - progress.xp} XP</strong> para ${rankInfo.next.title}`
              : 'Alcançaste o título máximo de Grão-Mestre!'
          }
        </p>
        <div class="mini-stats">
          <div>
            <strong>${totalStars}/${maxStars}</strong>
            <span>Estrelas</span>
          </div>
          <div>
            <strong>${progress.bestCombo}x</strong>
            <span>Melhor Combo</span>
          </div>
          <div>
            <strong>${accuracy}%</strong>
            <span>Precisão</span>
          </div>
        </div>
      </div>
    </section>

    <section class="section-block">
      <div class="section-head">
        <div>
          <h2>🗺️ Mapa de Mundos</h2>
          <p class="muted">Todos os mundos estão abertos para aprenderes ao teu ritmo — segue a ordem recomendada para dominar os conceitos passo a passo.</p>
        </div>
      </div>

      <div class="world-grid">
        ${worldCardsHtml}

        <article class="world-card arena-card" style="--world-accent: ${ARENA_META.color}">
          <div class="world-card-top">
            <span class="world-badge arena-badge">Modo Arcade</span>
            <span class="arena-record">🏆 ${progress.arenaHighScore} pts</span>
          </div>
          <div class="world-icon">${ARENA_META.icon}</div>
          <h3>${ARENA_META.title}</h3>
          <p>${ARENA_META.subtitle}</p>
          <div class="world-card-footer">
            <span class="world-meta">⏱️ 90 segundos · 3 vidas</span>
            <button class="btn btn-gold" type="button" data-play-world="arena">
              Entrar na Arena →
            </button>
          </div>
        </article>
      </div>
    </section>

    <section class="section-block">
      <div class="section-head">
        <div>
          <h2>🏅 Medalhas &amp; Conquistas (${progress.badges.length}/${BADGES.length})</h2>
          <p class="muted">Desbloqueia todas as medalhas completando missões e mantendo sequências perfeitas.</p>
        </div>
        <button class="btn btn-ghost btn-sm" type="button" data-reset-progress>
          ↺ Reiniciar Progresso
        </button>
      </div>
      <div class="badges-grid">${badgesHtml}</div>
    </section>
  `;

  // Pick next incomplete world for quick play
  const nextWorld =
    WORLDS.find((w) => !progress.worlds[w.id]?.completed)?.id || WORLDS[0].id;

  container.querySelector('[data-quick-play]')?.addEventListener('click', () => {
    playClick();
    onPlayWorld(nextWorld);
  });

  container.querySelector('[data-open-lab]')?.addEventListener('click', () => {
    playClick();
    onOpenLab();
  });

  container.querySelector('[data-open-guide]')?.addEventListener('click', () => {
    onOpenGuide();
  });

  container.querySelectorAll('[data-play-world]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playClick();
      onPlayWorld(btn.getAttribute('data-play-world'));
    });
  });

  container.querySelector('[data-reset-progress]')?.addEventListener('click', () => {
    playClick();
    if (window.confirm('Tens a certeza de que queres apagar todo o teu progresso, estrelas e medalhas?')) {
      resetProgress();
      renderHomeView(container, { onPlayWorld, onOpenLab, onOpenGuide });
    }
  });
}
