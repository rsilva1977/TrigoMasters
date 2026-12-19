import {
  degToRad,
  formatDecimal,
  getExactSpecialInfo,
  getQuadrant,
  getQuadrantRoman,
} from '../math/trig.js';
import { createUnitCircleCanvas } from '../visual/unitCircleCanvas.js';
import { playClick, playSnap } from '../audio/sfx.js';

export function renderLabView(container, { onBack }) {
  let activeTab = 'circle'; // 'circle' | 'triangle'
  let angleDeg = 30;
  let hypLen = 10;
  let showTan = false;
  let animRaf = null;
  let playingWave = false;

  function cleanup() {
    if (animRaf) {
      cancelAnimationFrame(animRaf);
      animRaf = null;
    }
  }

  function render() {
    cleanup();
    container.innerHTML = `
      <section class="lab-panel">
        <div class="lab-header">
          <div>
            <button class="btn btn-ghost btn-sm" type="button" data-back>← Voltar ao Mapa</button>
            <h1>🧪 Laboratório Trigonométrico Interativo</h1>
            <p class="muted">Experimenta livremente ângulos, projeções e triângulos para ver como a trigonometria funciona em tempo real.</p>
          </div>
          <div class="tab-switch" role="tablist">
            <button class="tab-btn ${activeTab === 'circle' ? 'active' : ''}" type="button" data-tab="circle">
              🧭 Círculo Unitário &amp; Ondas
            </button>
            <button class="tab-btn ${activeTab === 'triangle' ? 'active' : ''}" type="button" data-tab="triangle">
              📐 Construtor de Triângulo
            </button>
          </div>
        </div>

        <div class="lab-stage" data-lab-stage></div>
      </section>
    `;

    container.querySelector('[data-back]')?.addEventListener('click', () => {
      playClick();
      cleanup();
      onBack();
    });

    container.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playClick();
        activeTab = btn.getAttribute('data-tab');
        playingWave = false;
        render();
      });
    });

    const stage = container.querySelector('[data-lab-stage]');
    if (activeTab === 'circle') {
      mountCircleLab(stage);
    } else {
      mountTriangleLab(stage);
    }
  }

  function mountCircleLab(stage) {
    stage.innerHTML = `
      <div class="lab-circle-wrap">
        <div class="lab-canvas-box" data-circle-mount></div>

        <div class="lab-controls-bar">
          <div class="slider-group">
            <label for="labAngleSlider">Ângulo θ: <strong data-deg-label>${angleDeg}°</strong></label>
            <input id="labAngleSlider" type="range" min="0" max="360" step="1" value="${angleDeg}" />
          </div>

          <div class="lab-btn-row">
            <button class="btn btn-secondary btn-sm" type="button" data-toggle-anim>
              ▶ Animar Onda
            </button>
            <button class="btn btn-ghost btn-sm ${showTan ? 'active-toggle' : ''}" type="button" data-toggle-tan>
              Mostrar Tangente
            </button>
          </div>
        </div>

        <div class="preset-angles">
          ${[0, 30, 45, 60, 90, 120, 135, 150, 180, 225, 270, 315]
            .map((d) => `<button class="preset-chip" type="button" data-preset="${d}">${d}°</button>`)
            .join('')}
        </div>

        <div class="lab-readout-grid" data-readout-grid></div>
      </div>
    `;

    const mount = stage.querySelector('[data-circle-mount]');
    const slider = stage.querySelector('#labAngleSlider');
    const degLabel = stage.querySelector('[data-deg-label]');
    const readoutGrid = stage.querySelector('[data-readout-grid]');
    const animBtn = stage.querySelector('[data-toggle-anim]');
    const tanBtn = stage.querySelector('[data-toggle-tan]');

    function updateReadout(deg) {
      angleDeg = deg;
      slider.value = String(Math.round(deg));
      degLabel.textContent = `${Math.round(deg)}°`;

      const rad = degToRad(deg);
      const s = Math.sin(rad);
      const c = Math.cos(rad);
      const isTanUndef = Math.abs(c) < 0.0001;
      const t = isTanUndef ? null : s / c;
      const exact = getExactSpecialInfo(deg);
      const quad = getQuadrantRoman(getQuadrant(deg));

      readoutGrid.innerHTML = `
        <div class="readout-card rose">
          <small>Seno · sen(θ) = y</small>
          <strong>${exact ? exact.sinLabel : formatDecimal(s, 3)}</strong>
          <span>≈ ${formatDecimal(s, 3)}</span>
        </div>
        <div class="readout-card cyan">
          <small>Cosseno · cos(θ) = x</small>
          <strong>${exact ? exact.cosLabel : formatDecimal(c, 3)}</strong>
          <span>≈ ${formatDecimal(c, 3)}</span>
        </div>
        <div class="readout-card emerald">
          <small>Tangente · tan(θ) = sen/cos</small>
          <strong>${exact ? exact.tanLabel : isTanUndef ? 'Indef.' : formatDecimal(t, 2)}</strong>
          <span>${isTanUndef ? 'cos(θ) = 0' : `≈ ${formatDecimal(t, 2)}`}</span>
        </div>
        <div class="readout-card violet">
          <small>Radianos &amp; Quadrante</small>
          <strong>${exact ? exact.radLabel : `${formatDecimal(rad / Math.PI, 2)}π`} rad</strong>
          <span>${quad} · sen²+cos² = 1</span>
        </div>
      `;
    }

    const circle = createUnitCircleCanvas({
      initialDeg: angleDeg,
      interactive: true,
      showDeg: true,
      showRad: true,
      showTan,
      showWave: true,
      snapSpecial: true,
      onChange: (d) => updateReadout(d),
      onSnap: () => {
        if (!playingWave) playSnap();
      },
    });
    mount.appendChild(circle.element);
    updateReadout(angleDeg);

    slider.addEventListener('input', () => {
      playingWave = false;
      animBtn.textContent = '▶ Animar Onda';
      circle.setDeg(Number(slider.value));
    });

    stage.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playClick();
        playingWave = false;
        animBtn.textContent = '▶ Animar Onda';
        circle.setDeg(Number(btn.getAttribute('data-preset')));
      });
    });

    tanBtn.addEventListener('click', () => {
      playClick();
      showTan = !showTan;
      tanBtn.classList.toggle('active-toggle', showTan);
      circle.setShowTan(showTan);
    });

    animBtn.addEventListener('click', () => {
      playClick();
      playingWave = !playingWave;
      animBtn.textContent = playingWave ? '⏸ Pausar Onda' : '▶ Animar Onda';
      if (playingWave) {
        const tick = () => {
          if (!playingWave) return;
          angleDeg = (angleDeg + 0.9) % 360;
          circle.setDeg(angleDeg);
          animRaf = requestAnimationFrame(tick);
        };
        animRaf = requestAnimationFrame(tick);
      } else if (animRaf) {
        cancelAnimationFrame(animRaf);
        animRaf = null;
      }
    });
  }

  function mountTriangleLab(stage) {
    let triDeg = Math.min(75, Math.max(15, angleDeg || 35));

    stage.innerHTML = `
      <div class="tri-lab-grid">
        <div class="tri-lab-canvas-card">
          <svg viewBox="0 0 420 290" class="trig-svg" data-tri-svg></svg>
        </div>

        <div class="tri-lab-controls">
          <div class="slider-group">
            <label for="triAngleSlider">Ângulo θ: <strong class="c-gold" data-tri-deg>${triDeg}°</strong></label>
            <input id="triAngleSlider" type="range" min="15" max="75" step="1" value="${triDeg}" />
          </div>

          <div class="slider-group">
            <label for="triHypSlider">Hipotenusa (H): <strong class="c-gold" data-tri-hyp>${hypLen} cm</strong></label>
            <input id="triHypSlider" type="range" min="4" max="20" step="1" value="${hypLen}" />
          </div>

          <div class="tri-equations" data-tri-eq></div>

          <div class="lesson-tip">
            <span>🔍</span>
            <p>Repara! Mesmo quando aumentas ou diminuis o tamanho da <strong>Hipotenusa</strong>, os valores de <strong>sen(θ), cos(θ) e tan(θ)</strong> mantêm-se exatamente iguais para o mesmo ângulo!</p>
          </div>
        </div>
      </div>
    `;

    const svg = stage.querySelector('[data-tri-svg]');
    const angleInput = stage.querySelector('#triAngleSlider');
    const hypInput = stage.querySelector('#triHypSlider');
    const degTxt = stage.querySelector('[data-tri-deg]');
    const hypTxt = stage.querySelector('[data-tri-hyp]');
    const eqBox = stage.querySelector('[data-tri-eq]');

    function updateTriangle() {
      const rad = degToRad(triDeg);
      const opp = hypLen * Math.sin(rad);
      const adj = hypLen * Math.cos(rad);
      const sinV = Math.sin(rad);
      const cosV = Math.cos(rad);
      const tanV = Math.tan(rad);

      degTxt.textContent = `${triDeg}°`;
      hypTxt.textContent = `${hypLen} cm`;

      // Scale visual nicely inside 420x290
      const pxScale = 12.5;
      const drawAdj = adj * pxScale;
      const drawOpp = opp * pxScale;
      const startX = Math.max(45, (420 - drawAdj) / 2);
      const baseY = 238;
      const rx = startX + drawAdj;
      const ry = baseY;
      const ox = rx;
      const oy = baseY - drawOpp;

      svg.innerHTML = `
        <polygon points="${startX},${baseY} ${rx},${ry} ${ox},${oy}" fill="rgba(56,189,248,0.1)" />
        <path d="M ${rx - 15} ${ry} L ${rx - 15} ${ry - 15} L ${rx} ${ry - 15}" fill="none" stroke="#94a3b8" stroke-width="2" />
        <line x1="${startX}" y1="${baseY}" x2="${rx}" y2="${ry}" stroke="#38bdf8" stroke-width="4.5" stroke-linecap="round" />
        <line x1="${rx}" y1="${ry}" x2="${ox}" y2="${oy}" stroke="#fb7185" stroke-width="4.5" stroke-linecap="round" />
        <line x1="${startX}" y1="${baseY}" x2="${ox}" y2="${oy}" stroke="#fbbf24" stroke-width="4.5" stroke-linecap="round" />
        <circle cx="${startX}" cy="${baseY}" r="5.5" fill="#fbbf24" />
        <circle cx="${rx}" cy="${ry}" r="4.5" fill="#e2e8f0" />
        <circle cx="${ox}" cy="${oy}" r="4.5" fill="#e2e8f0" />
        <text x="${startX + 34}" y="${baseY - 12}" fill="#fbbf24" font-size="15" font-weight="800">${triDeg}°</text>
        <text x="${(startX + rx) / 2}" y="${baseY + 24}" text-anchor="middle" fill="#38bdf8" font-size="14" font-weight="700">A = ${formatDecimal(adj, 2)}</text>
        <text x="${rx + 12}" y="${(ry + oy) / 2 + 5}" text-anchor="start" fill="#fb7185" font-size="14" font-weight="700">O = ${formatDecimal(opp, 2)}</text>
        <text x="${(startX + ox) / 2 - 14}" y="${(baseY + oy) / 2 - 10}" text-anchor="end" fill="#fbbf24" font-size="14" font-weight="700">H = ${hypLen}</text>
      `;

      eqBox.innerHTML = `
        <div class="eq-row rose">
          <span>sen(${triDeg}°) = O / H</span>
          <strong>${formatDecimal(opp, 2)} / ${hypLen} = ${formatDecimal(sinV, 3)}</strong>
        </div>
        <div class="eq-row cyan">
          <span>cos(${triDeg}°) = A / H</span>
          <strong>${formatDecimal(adj, 2)} / ${hypLen} = ${formatDecimal(cosV, 3)}</strong>
        </div>
        <div class="eq-row emerald">
          <span>tan(${triDeg}°) = O / A</span>
          <strong>${formatDecimal(opp, 2)} / ${formatDecimal(adj, 2)} = ${formatDecimal(tanV, 3)}</strong>
        </div>
      `;
    }

    angleInput.addEventListener('input', () => {
      triDeg = Number(angleInput.value);
      updateTriangle();
    });

    hypInput.addEventListener('input', () => {
      hypLen = Number(hypInput.value);
      updateTriangle();
    });

    updateTriangle();
  }

  render();
  return cleanup;
}
