import { getSpecialAngleRows } from '../math/questions.js';
import { playClick } from '../audio/sfx.js';

let modalEl = null;

export function openGuideModal() {
  if (!modalEl) {
    modalEl = buildModal();
    document.body.appendChild(modalEl);
  }
  playClick();
  modalEl.classList.add('open');
  modalEl.setAttribute('aria-hidden', 'false');
}

export function closeGuideModal() {
  if (!modalEl) return;
  modalEl.classList.remove('open');
  modalEl.setAttribute('aria-hidden', 'true');
}

function buildModal() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Guia Rápido de Trigonometria');

  const rows = getSpecialAngleRows()
    .map(
      (r) => `
      <tr>
        <td><strong>${r.deg}°</strong> <span class="muted">(${r.radLabel})</span></td>
        <td class="c-rose">${r.sinLabel}</td>
        <td class="c-cyan">${r.cosLabel}</td>
        <td class="c-emerald">${r.tanLabel}</td>
      </tr>
    `
    )
    .join('');

  overlay.innerHTML = `
    <div class="modal-card">
      <div class="modal-header">
        <div>
          <span class="pill-tag">Referência Rápida</span>
          <h2>📖 Guia Trigonométrico</h2>
        </div>
        <button class="icon-btn" type="button" data-close aria-label="Fechar guia">✕</button>
      </div>

      <div class="modal-body">
        <section class="guide-block">
          <h3>1. Mnemónica SOH · CAH · TOA</h3>
          <div class="formula-grid">
            <div class="formula-chip rose">
              <strong>SOH</strong>
              <span>sen(θ) = O / H</span>
              <small>Oposto ÷ Hipotenusa</small>
            </div>
            <div class="formula-chip cyan">
              <strong>CAH</strong>
              <span>cos(θ) = A / H</span>
              <small>Adjacente ÷ Hipotenusa</small>
            </div>
            <div class="formula-chip emerald">
              <strong>TOA</strong>
              <span>tan(θ) = O / A</span>
              <small>Oposto ÷ Adjacente</small>
            </div>
          </div>
        </section>

        <section class="guide-block">
          <h3>2. Tabela de Ângulos Notáveis</h3>
          <div class="table-wrap">
            <table class="trig-table">
              <thead>
                <tr>
                  <th>Ângulo</th>
                  <th class="c-rose">sen(θ)</th>
                  <th class="c-cyan">cos(θ)</th>
                  <th class="c-emerald">tan(θ)</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </section>

        <section class="guide-block">
          <h3>3. Sinais nos Quadrantes &amp; Radianos</h3>
          <div class="quadrant-mini-grid">
            <div class="q-cell"><strong>2.º Q (90°–180°)</strong><br><span class="c-rose">sen +</span> · <span class="c-cyan">cos −</span></div>
            <div class="q-cell"><strong>1.º Q (0°–90°)</strong><br><span class="c-rose">sen +</span> · <span class="c-cyan">cos +</span></div>
            <div class="q-cell"><strong>3.º Q (180°–270°)</strong><br><span class="c-rose">sen −</span> · <span class="c-cyan">cos −</span></div>
            <div class="q-cell"><strong>4.º Q (270°–360°)</strong><br><span class="c-rose">sen −</span> · <span class="c-cyan">cos +</span></div>
          </div>
          <p class="guide-note">Conversão: <strong>180° = π rad</strong> · <strong>360° = 2π rad</strong> · Relação Fundamental: <strong>sen²(θ) + cos²(θ) = 1</strong></p>
        </section>
      </div>
    </div>
  `;

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay || e.target.closest('[data-close]')) {
      playClick();
      closeGuideModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) {
      closeGuideModal();
    }
  });

  return overlay;
}
