import {
  formatLiveReadout,
  generateArenaBatch,
  generateQuestionsForWorld,
  getWorldById,
} from '../math/questions.js';
import { getExactSpecialInfo } from '../math/trig.js';
import {
  playClick,
  playCorrect,
  playGameOver,
  playSnap,
  playVictory,
  playWrong,
} from '../audio/sfx.js';
import { recordLevelResult } from '../state/progress.js';
import { highlightTriangleResult, renderTriangleVisual } from '../visual/triangleSvg.js';
import { createUnitCircleCanvas } from '../visual/unitCircleCanvas.js';
import { burstParticles } from '../visual/particles.js';

export function renderGameView(container, worldId, { onExit, onOpenGuide, onPlayNext }) {
  const world = getWorldById(worldId);
  const isArena = Boolean(world.isArena);

  let questions = generateQuestionsForWorld(worldId);
  let currentIndex = 0;
  let score = 0;
  let combo = 0;
  let maxCombo = 0;
  let lives = 3;
  let correctCount = 0;
  let answeredCount = 0;
  let locked = false;
  let hintVisible = false;
  let timeLeft = isArena ? world.timeLimitSeconds : 0;
  let timerId = null;
  let activeKeyHandler = null;

  function cleanup() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    if (activeKeyHandler) {
      document.removeEventListener('keydown', activeKeyHandler);
      activeKeyHandler = null;
    }
  }

  function bindKeys(handler) {
    if (activeKeyHandler) document.removeEventListener('keydown', activeKeyHandler);
    activeKeyHandler = handler;
    if (handler) document.addEventListener('keydown', handler);
  }

  // Step 1: Show mini-lesson briefing before campaign worlds (skip straight to start for Arena)
  if (!isArena && world.lesson) {
    renderLessonIntro();
  } else {
    startGameplay();
  }

  function renderLessonIntro() {
    const cardsHtml = world.lesson.cards
      .map(
        (c) => `
        <div class="lesson-card accent-${c.color}">
          <strong>${c.tag}</strong>
          <p>${c.text}</p>
        </div>
      `
      )
      .join('');

    container.innerHTML = `
      <section class="lesson-panel">
        <div class="lesson-topbar">
          <button class="btn btn-ghost btn-sm" type="button" data-back>← Mapa de Mundos</button>
          <span class="world-badge">Mundo ${world.number} · Lição Rápida</span>
        </div>

        <div class="lesson-hero">
          <div class="lesson-icon">${world.icon}</div>
          <div>
            <h1>${world.lesson.title}</h1>
            <p class="muted">${world.lesson.summary}</p>
          </div>
        </div>

        <div class="lesson-cards">${cardsHtml}</div>

        <div class="lesson-tip">
          <span>💡</span>
          <p>${world.lesson.tip}</p>
        </div>

        <div class="lesson-actions">
          <button class="btn btn-primary btn-lg" type="button" data-start-level>
            Começar Desafios (${world.questionCount} perguntas) →
          </button>
        </div>
      </section>
    `;

    container.querySelector('[data-back]')?.addEventListener('click', () => {
      playClick();
      cleanup();
      onExit();
    });
    container.querySelector('[data-start-level]')?.addEventListener('click', () => {
      playClick();
      startGameplay();
    });

    bindKeys((e) => {
      if (e.key === 'Enter') {
        playClick();
        startGameplay();
      }
    });
  }

  function startGameplay() {
    if (isArena) {
      timerId = setInterval(() => {
        timeLeft -= 1;
        const timerEl = container.querySelector('[data-arena-timer]');
        if (timerEl) {
          timerEl.textContent = `${timeLeft}s`;
          if (timeLeft <= 15) timerEl.classList.add('urgent');
        }
        if (timeLeft <= 0) {
          finishLevel(true);
        }
      }, 1000);
    }
    renderQuestion();
  }

  function renderQuestion() {
    // In Arena, replenish question batch seamlessly if player is fast!
    if (isArena && currentIndex >= questions.length) {
      questions = questions.concat(generateArenaBatch(12));
    }

    if (!isArena && currentIndex >= questions.length) {
      finishLevel(true);
      return;
    }

    const q = questions[currentIndex];
    locked = false;
    hintVisible = false;

    const heartsHtml = [0, 1, 2]
      .map((i) => `<span class="heart ${i < lives ? 'alive' : 'lost'}">❤️</span>`)
      .join('');

    const progressPct = isArena
      ? Math.max(0, Math.round((timeLeft / world.timeLimitSeconds) * 100))
      : Math.round((currentIndex / questions.length) * 100);

    container.innerHTML = `
      <section class="game-shell">
        <header class="game-hud">
          <button class="btn btn-ghost btn-sm" type="button" data-quit>✕ Sair</button>

          <div class="hud-center">
            <div class="hud-title-row">
              <strong>${world.icon} ${world.title}</strong>
              <span class="muted">${
                isArena ? `Respondidas: ${answeredCount}` : `Desafio ${currentIndex + 1} / ${questions.length}`
              }</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width: ${progressPct}%"></div>
            </div>
          </div>

          <div class="hud-stats">
            ${
              isArena
                ? `<span class="hud-pill timer-pill ${timeLeft <= 15 ? 'urgent' : ''}" data-arena-timer>⏱️ ${timeLeft}s</span>`
                : ''
            }
            <span class="hud-pill score-pill">⭐ ${score}</span>
            <span class="hud-pill combo-pill ${combo >= 2 ? 'hot' : ''}">🔥 ${combo}x</span>
            <span class="hearts-group" aria-label="${lives} vidas restantes">${heartsHtml}</span>
          </div>
        </header>

        <div class="question-stage">
          <div class="visual-column">
            <div class="visual-frame" data-visual-slot></div>
            <div class="visual-subbar" data-visual-subbar></div>
          </div>

          <div class="interaction-column">
            <div class="question-meta-row">
              <span class="pill-tag">${q.badge || 'Desafio'}</span>
              <div class="meta-actions">
                <button class="btn btn-ghost btn-xs" type="button" data-hint-btn>💡 Dica</button>
                <button class="btn btn-ghost btn-xs" type="button" data-guide-btn>📖 Fórmulas</button>
              </div>
            </div>

            <h2 class="question-prompt">${q.prompt}</h2>

            <div class="hint-box hidden" data-hint-box>
              <strong>💡 Dica:</strong> ${q.hint}
            </div>

            <div class="answer-zone" data-answer-zone></div>

            <div class="feedback-banner hidden" data-feedback-banner aria-live="polite"></div>
          </div>
        </div>
      </section>
    `;

    const visualSlot = container.querySelector('[data-visual-slot]');
    const visualSubbar = container.querySelector('[data-visual-subbar]');
    const answerZone = container.querySelector('[data-answer-zone]');
    const hintBox = container.querySelector('[data-hint-box]');
    const feedbackBanner = container.querySelector('[data-feedback-banner]');

    container.querySelector('[data-quit]')?.addEventListener('click', () => {
      playClick();
      cleanup();
      onExit();
    });

    container.querySelector('[data-guide-btn]')?.addEventListener('click', () => {
      onOpenGuide();
    });

    container.querySelector('[data-hint-btn]')?.addEventListener('click', () => {
      playClick();
      hintVisible = !hintVisible;
      hintBox.classList.toggle('hidden', !hintVisible);
    });

    // Mount visual & interaction based on question type
    let triangleSvgNode = null;
    let circleController = null;

    if (q.visual.kind === 'triangle' || q.visual.kind === 'scene') {
      const resolveSideButtons = (selectedKey) => {
        answerZone.querySelectorAll('[data-side-btn]').forEach((b) => {
          const k = b.getAttribute('data-side-btn');
          b.disabled = true;
          if (k === q.correctValue) b.classList.add('is-correct');
          else if (k === selectedKey) b.classList.add('is-wrong');
        });
      };

      triangleSvgNode = renderTriangleVisual(q.visual, {
        onSideClick:
          q.interactionType === 'triangle-click'
            ? (sideKey) => {
                if (locked) return;
                const isCorrect = sideKey === q.correctValue;
                highlightTriangleResult(triangleSvgNode, sideKey, q.correctValue);
                resolveSideButtons(sideKey);
                handleSubmission(isCorrect);
              }
            : null,
      });
      visualSlot.appendChild(triangleSvgNode);

      if (q.interactionType === 'triangle-click') {
        visualSubbar.innerHTML = `<span class="subbar-hint">👆 Clica diretamente num dos 3 lados do triângulo acima!</span>`;
        const sideEntries = [
          { key: 'opp', lbl: q.visual.labels.opp },
          { key: 'adj', lbl: q.visual.labels.adj },
          { key: 'hyp', lbl: q.visual.labels.hyp },
        ].sort((x, y) => x.lbl.localeCompare(y.lbl));

        answerZone.innerHTML = `
          <div class="click-instruction-card">
            <p>Ou escolhe pelo rótulo do lado no diagrama:</p>
            <div class="quick-side-buttons">
              ${sideEntries
                .map(
                  (s) =>
                    `<button class="option-btn" type="button" data-side-btn="${s.key}">Lado <strong>${s.lbl}</strong></button>`
                )
                .join('')}
            </div>
          </div>
        `;
        answerZone.querySelectorAll('[data-side-btn]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (locked) return;
            const sideKey = btn.getAttribute('data-side-btn');
            const isCorrect = sideKey === q.correctValue;
            highlightTriangleResult(triangleSvgNode, sideKey, q.correctValue);
            resolveSideButtons(sideKey);
            handleSubmission(isCorrect);
          });
        });
      }
    } else if (q.visual.kind === 'unit-circle') {
      const updateReadout = (deg) => {
        const ro = formatLiveReadout(deg);
        const exact = getExactSpecialInfo(deg);
        const radTxt = exact ? exact.radLabel : `${((deg * Math.PI) / 180).toFixed(2)}`;
        visualSubbar.innerHTML = `
          <div class="circle-readout">
            <span class="c-cyan">cos(θ) ≈ ${ro.cos}</span>
            <span class="c-rose">sen(θ) ≈ ${ro.sin}</span>
            ${q.visual.interactive ? `<span class="c-gold">Arrasta o ponto dourado</span>` : `<span class="c-violet">θ = ${q.visual.showDeg ? `${deg}°` : '?'} ${q.visual.showRad ? `(${radTxt})` : ''}</span>`}
          </div>
        `;
      };

      circleController = createUnitCircleCanvas({
        initialDeg: q.visual.initialDeg,
        interactive: q.visual.interactive,
        showDeg: q.visual.showDeg,
        showRad: q.visual.showRad,
        highlightQuadrant: q.visual.highlightQuadrant,
        snapSpecial: q.visual.snapSpecial,
        onChange: updateReadout,
        onSnap: () => playSnap(),
      });
      visualSlot.appendChild(circleController.element);
      updateReadout(q.visual.initialDeg);

      if (q.interactionType === 'circle-drag') {
        answerZone.innerHTML = `
          <div class="drag-confirm-box">
            <p class="muted">Roda o ponto dourado no círculo unitário até à posição pedida e confirma:</p>
            <button class="btn btn-primary btn-lg" type="button" data-confirm-angle>
              ✓ Confirmar Posição no Círculo
            </button>
          </div>
        `;
        const confirmBtn = answerZone.querySelector('[data-confirm-angle]');
        confirmBtn.addEventListener('click', () => {
          if (locked) return;
          const userDeg = circleController.getDeg();
          const isCorrect = q.validate(userDeg);
          circleController.revealTarget(q.targetDeg);
          confirmBtn.disabled = true;
          handleSubmission(isCorrect);
        });
      }
    }

    // Multiple-choice buttons
    if (q.interactionType === 'choice') {
      const grid = document.createElement('div');
      grid.className = 'options-grid';

      q.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn';
        btn.setAttribute('data-value', opt.value);
        btn.innerHTML = `
          <span class="option-key">${idx + 1}</span>
          <span class="option-main">
            <strong>${opt.label}</strong>
            ${opt.sublabel ? `<small>${opt.sublabel}</small>` : ''}
          </span>
        `;
        btn.addEventListener('click', () => {
          if (locked) return;
          const isCorrect = opt.value === q.correctValue;
          grid.querySelectorAll('.option-btn').forEach((b) => {
            b.disabled = true;
            if (b.getAttribute('data-value') === q.correctValue) {
              b.classList.add('is-correct');
            }
          });
          if (!isCorrect) btn.classList.add('is-wrong');
          if (triangleSvgNode && q.visual.revealColorOnAnswer) {
            highlightTriangleResult(triangleSvgNode, q.visual.revealColorOnAnswer, q.visual.revealColorOnAnswer);
          }
          handleSubmission(isCorrect);
        });
        grid.appendChild(btn);
      });

      answerZone.appendChild(grid);
    }

    // Keyboard support: 1-4 for options, Enter to advance once answered
    bindKeys((e) => {
      if (!locked && q.interactionType === 'choice') {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < q.options.length) {
          const btn = answerZone.querySelectorAll('.option-btn')[idx];
          if (btn && !btn.disabled) btn.click();
        }
      } else if (!locked && q.interactionType === 'circle-drag' && e.key === 'Enter') {
        answerZone.querySelector('[data-confirm-angle]')?.click();
      } else if (locked && e.key === 'Enter') {
        feedbackBanner.querySelector('[data-next-q]')?.click();
      }
    });

    function handleSubmission(isCorrect) {
      locked = true;
      answeredCount += 1;

      if (isCorrect) {
        correctCount += 1;
        combo += 1;
        maxCombo = Math.max(maxCombo, combo);
        const multiplier = Math.min(4, 1 + Math.floor((combo - 1) / 2));
        const gained = (hintVisible ? 70 : 100) * multiplier;
        score += gained;
        playCorrect(combo);
        burstParticles(combo >= 3 ? 36 : 20);

        feedbackBanner.className = 'feedback-banner is-correct';
        feedbackBanner.innerHTML = `
          <div class="feedback-content">
            <strong>✅ Excelente! +${gained} pts ${multiplier > 1 ? `(Combo ${multiplier}x!)` : ''}</strong>
            <p>${q.explanation}</p>
          </div>
          <button class="btn btn-primary" type="button" data-next-q>Continuar →</button>
        `;
      } else {
        combo = 0;
        lives -= 1;
        playWrong();

        feedbackBanner.className = 'feedback-banner is-wrong';
        feedbackBanner.innerHTML = `
          <div class="feedback-content">
            <strong>❌ Quase! A resposta certa é ${q.correctDisplay || q.correctValue}.</strong>
            <p>${q.explanation}</p>
          </div>
          <button class="btn btn-secondary" type="button" data-next-q>
            ${lives <= 0 ? 'Ver Resumo →' : 'Próxima →'}
          </button>
        `;
      }

      // Update HUD counters immediately
      const scorePill = container.querySelector('.score-pill');
      const comboPill = container.querySelector('.combo-pill');
      const heartsGroup = container.querySelector('.hearts-group');
      if (scorePill) scorePill.textContent = `⭐ ${score}`;
      if (comboPill) {
        comboPill.textContent = `🔥 ${combo}x`;
        comboPill.classList.toggle('hot', combo >= 2);
      }
      if (heartsGroup) {
        heartsGroup.innerHTML = [0, 1, 2]
          .map((i) => `<span class="heart ${i < lives ? 'alive' : 'lost'}">❤️</span>`)
          .join('');
      }

      feedbackBanner.querySelector('[data-next-q]')?.addEventListener('click', () => {
        playClick();
        if (lives <= 0) {
          finishLevel(false);
        } else {
          currentIndex += 1;
          renderQuestion();
        }
      });
    }
  }

  function finishLevel(survived) {
    cleanup();
    const won = isArena ? answeredCount > 0 : survived && lives > 0;
    let stars = 0;
    if (!isArena && won) {
      if (lives === 3) stars = 3;
      else if (lives === 2) stars = 2;
      else stars = 1;
    }

    const xpEarned = Math.round(score * 0.25) + stars * 25;
    const newBadges = recordLevelResult({
      worldId,
      stars,
      score,
      xpEarned,
      correctCount,
      totalCount: answeredCount,
      maxCombo,
      isArena,
    });

    if (won) {
      playVictory();
      burstParticles(65);
    } else {
      playGameOver();
    }

    const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
    const starsDisplay = !isArena
      ? `<div class="result-stars">${[1, 2, 3]
          .map((s) => `<span class="big-star ${stars >= s ? 'earned' : ''}">★</span>`)
          .join('')}</div>`
      : `<div class="result-arena-trophy">🏆</div>`;

    const badgesBlock =
      newBadges.length > 0
        ? `
        <div class="unlocked-badges">
          <h3>🎉 Novas Medalhas Desbloqueadas!</h3>
          <div class="unlocked-list">
            ${newBadges
              .map((b) => `<span class="unlocked-pill">${b.icon} ${b.title}</span>`)
              .join('')}
          </div>
        </div>
      `
        : '';

    const nextWorldNum = !isArena && world.number < 5 ? world.number + 1 : null;

    container.innerHTML = `
      <section class="result-panel">
        ${starsDisplay}
        <h1>${
          isArena
            ? 'Fim da Arena!'
            : won
              ? `Mundo ${world.number} Concluído!`
              : 'Sem Vidas — Tenta Outra Vez!'
        }</h1>
        <p class="muted">
          ${
            isArena
              ? 'Excelente treino misto de trigonometria contra-relógio!'
              : won
                ? 'Dominaste os conceitos desta etapa e ganhaste XP para subir de nível.'
                : 'A prática leva à perfeição! Revê o Guia de Fórmulas e tenta novamente.'
          }
        </p>

        <div class="result-metrics">
          <div class="metric-card">
            <span>Pontuação</span>
            <strong>${score}</strong>
          </div>
          <div class="metric-card">
            <span>XP Ganho</span>
            <strong class="c-violet">+${xpEarned} XP</strong>
          </div>
          <div class="metric-card">
            <span>Precisão</span>
            <strong class="c-emerald">${accuracy}%</strong>
          </div>
          <div class="metric-card">
            <span>Melhor Combo</span>
            <strong class="c-gold">${maxCombo}x</strong>
          </div>
        </div>

        ${badgesBlock}

        <div class="result-actions">
          <button class="btn btn-secondary btn-lg" type="button" data-replay>
            ↺ Jogar Novamente
          </button>
          ${
            won && nextWorldNum
              ? `<button class="btn btn-primary btn-lg" type="button" data-next-world="world-${nextWorldNum}">
                   Avançar para Mundo ${nextWorldNum} →
                 </button>`
              : ''
          }
          <button class="btn btn-ghost btn-lg" type="button" data-home>
            🗺️ Mapa de Mundos
          </button>
        </div>
      </section>
    `;

    container.querySelector('[data-replay]')?.addEventListener('click', () => {
      playClick();
      renderGameView(container, worldId, { onExit, onOpenGuide, onPlayNext });
    });

    container.querySelector('[data-next-world]')?.addEventListener('click', (e) => {
      playClick();
      onPlayNext(e.currentTarget.getAttribute('data-next-world'));
    });

    container.querySelector('[data-home]')?.addEventListener('click', () => {
      playClick();
      onExit();
    });
  }

  return cleanup;
}
