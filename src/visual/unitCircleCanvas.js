import { SPECIAL_ANGLES, degToRad, getExactSpecialInfo, normalizeDeg } from '../math/trig.js';

/**
 * Interactive Unit Circle Canvas with optional live Sine/Cosine wave display.
 * Supports smooth pointer dragging on mouse and touch screens.
 */
export function createUnitCircleCanvas({
  initialDeg = 30,
  interactive = true,
  showDeg = true,
  showRad = true,
  showTan = false,
  showWave = false,
  highlightQuadrant = false,
  snapSpecial = true,
  onChange = null,
  onSnap = null,
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = showWave ? 'unit-circle-canvas lab-canvas' : 'unit-circle-canvas';
  canvas.setAttribute('aria-label', 'Círculo Trigonométrico Interativo');

  let currentDeg = normalizeDeg(initialDeg);
  let targetDegMarker = null;
  let dragging = false;
  let lastSnappedDeg = null;
  let locked = false;

  const logicalWidth = showWave ? 720 : 340;
  const logicalHeight = showWave ? 320 : 320;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = logicalWidth * dpr;
  canvas.height = logicalHeight * dpr;
  canvas.style.width = '100%';
  canvas.style.maxWidth = `${logicalWidth}px`;
  canvas.style.aspectRatio = `${logicalWidth} / ${logicalHeight}`;

  const ctx = canvas.getContext('2d');

  const circleCenter = showWave ? { x: 165, y: 160 } : { x: 170, y: 160 };
  const radius = showWave ? 112 : 114;

  function draw() {
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, logicalWidth, logicalHeight);

    const cx = circleCenter.x;
    const cy = circleCenter.y;
    const rad = degToRad(currentDeg);
    const cosVal = Math.cos(rad);
    const sinVal = Math.sin(rad);
    const px = cx + cosVal * radius;
    const py = cy - sinVal * radius;

    // Optional quadrant highlight
    if (highlightQuadrant) {
      const q = Math.floor(normalizeDeg(currentDeg) / 90);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, -((q + 1) * Math.PI) / 2, -(q * Math.PI) / 2);
      ctx.closePath();
      ctx.fillStyle = 'rgba(167, 139, 250, 0.16)';
      ctx.fill();
      ctx.restore();
    }

    // Subtle concentric grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.5, 0, Math.PI * 2);
    ctx.stroke();

    // Quadrant labels
    ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('1.º Q', cx + radius * 0.52, cy - radius * 0.52);
    ctx.fillText('2.º Q', cx - radius * 0.52, cy - radius * 0.52);
    ctx.fillText('3.º Q', cx - radius * 0.52, cy + radius * 0.58);
    ctx.fillText('4.º Q', cx + radius * 0.52, cy + radius * 0.58);

    // Axes
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - radius - 26, cy);
    ctx.lineTo(cx + radius + 26, cy);
    ctx.moveTo(cx, cy - radius - 26);
    ctx.lineTo(cx, cy + radius + 26);
    ctx.stroke();

    // Axis markers
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.fillText('1', cx + radius + 12, cy + 14);
    ctx.fillText('-1', cx - radius - 14, cy + 14);
    ctx.fillText('1', cx + 10, cy - radius - 8);
    ctx.fillText('-1', cx + 12, cy + radius + 15);

    // Main unit circle
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Special angle tick dots around circumference
    SPECIAL_ANGLES.forEach((sa) => {
      const r = degToRad(sa.deg);
      const tx = cx + Math.cos(r) * radius;
      const ty = cy - Math.sin(r) * radius;
      ctx.fillStyle = sa.deg % 90 === 0 ? '#cbd5e1' : 'rgba(148, 163, 184, 0.45)';
      ctx.beginPath();
      ctx.arc(tx, ty, sa.deg % 90 === 0 ? 3.2 : 2.1, 0, Math.PI * 2);
      ctx.fill();
    });

    // Optional target marker (shown after answering a drag question)
    if (targetDegMarker !== null) {
      const tr = degToRad(targetDegMarker);
      const tx = cx + Math.cos(tr) * radius;
      const ty = cy - Math.sin(tr) * radius;
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.arc(tx, ty, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Angle sweep wedge
    if (currentDeg > 0) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 28, 0, -rad, true);
      ctx.closePath();
      ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, 28, 0, -rad, true);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }

    // Optional Tangent line (at x = 1)
    if (showTan && Math.abs(cosVal) > 0.12) {
      const tanVal = sinVal / cosVal;
      const clampedTan = Math.max(-2.1, Math.min(2.1, tanVal));
      const tanY = cy - clampedTan * radius;
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + radius, tanY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx + radius, cy);
      ctx.lineTo(cx + radius, tanY);
      ctx.stroke();
    }

    // Cosine projection (horizontal cyan)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, cy);
    ctx.stroke();

    // Sine projection (vertical rose)
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    // Radius vector (gold)
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    // Draggable handle point
    ctx.fillStyle = dragging ? '#fef08a' : '#fbbf24';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(px, py, interactive && !locked ? 9.5 : 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (interactive && !locked) {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 15, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Angle readout pill inside top-left if enabled
    if (showDeg || showRad) {
      const exact = getExactSpecialInfo(currentDeg);
      const parts = [];
      if (showDeg) parts.push(`${Math.round(currentDeg)}°`);
      if (showRad) parts.push(exact ? `${exact.radLabel} rad` : `${(rad / Math.PI).toFixed(2)}π`);
      const text = parts.join('  ·  ');
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(10, 10, Math.max(90, text.length * 8.4 + 20), 28, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.font = '700 13px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(text, 20, 29);
    }

    // Optional Sine & Cosine wave graph on the right side (Lab mode)
    if (showWave) {
      const gx = 340;
      const gw = 355;
      const gy = cy;

      // Dashed horizontal bridge from circle point to sine wave
      const currentWaveX = gx + (currentDeg / 360) * gw;
      ctx.strokeStyle = 'rgba(251, 113, 133, 0.35)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(currentWaveX, py);
      ctx.stroke();
      ctx.setLineDash([]);

      // Wave axes
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + gw, gy);
      ctx.moveTo(gx, gy - radius - 14);
      ctx.lineTo(gx, gy + radius + 14);
      ctx.stroke();

      // Quarter markers on wave axis
      const labels = ['0', 'π/2', 'π', '3π/2', '2π'];
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      labels.forEach((lbl, i) => {
        const lx = gx + (i / 4) * gw;
        ctx.fillText(lbl, lx, gy + radius + 24);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
        ctx.beginPath();
        ctx.moveTo(lx, gy - radius);
        ctx.lineTo(lx, gy + radius);
        ctx.stroke();
      });

      // Cosine wave (faint cyan)
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let d = 0; d <= 360; d += 2) {
        const wx = gx + (d / 360) * gw;
        const wy = gy - Math.cos(degToRad(d)) * radius;
        if (d === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();

      // Sine wave (bright rose)
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let d = 0; d <= 360; d += 2) {
        const wx = gx + (d / 360) * gw;
        const wy = gy - Math.sin(degToRad(d)) * radius;
        if (d === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();

      // Active dots on waves
      const cosY = gy - cosVal * radius;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(currentWaveX, cosY, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(currentWaveX, py, 6.5, 0, Math.PI * 2);
      ctx.fill();

      // Legend
      ctx.textAlign = 'left';
      ctx.font = '700 12px system-ui, sans-serif';
      ctx.fillStyle = '#fb7185';
      ctx.fillText('● y = sen(θ)', gx + 10, 24);
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('● y = cos(θ)', gx + 110, 24);
    }

    ctx.restore();
  }

  function updateFromPointer(e) {
    if (!interactive || locked) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * logicalWidth;
    const y = ((e.clientY - rect.top) / rect.height) * logicalHeight;
    const dx = x - circleCenter.x;
    const dy = circleCenter.y - y;
    let deg = normalizeDeg((Math.atan2(dy, dx) * 180) / Math.PI);

    if (snapSpecial) {
      let snapped = null;
      for (const sa of SPECIAL_ANGLES) {
        const dist = Math.min(Math.abs(deg - sa.deg), 360 - Math.abs(deg - sa.deg));
        if (dist <= 4.5) {
          snapped = sa.deg;
          break;
        }
      }
      if (snapped !== null) {
        deg = snapped;
        if (lastSnappedDeg !== snapped) {
          lastSnappedDeg = snapped;
          if (onSnap) onSnap(snapped);
        }
      } else {
        lastSnappedDeg = null;
      }
    }

    currentDeg = Math.round(deg);
    draw();
    if (onChange) onChange(currentDeg);
  }

  if (interactive) {
    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', (e) => {
      if (locked) return;
      dragging = true;
      canvas.style.cursor = 'grabbing';
      canvas.setPointerCapture(e.pointerId);
      updateFromPointer(e);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      updateFromPointer(e);
    });
    const endDrag = () => {
      dragging = false;
      canvas.style.cursor = locked ? 'default' : 'grab';
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
  }

  draw();

  return {
    element: canvas,
    getDeg: () => currentDeg,
    setDeg: (d) => {
      currentDeg = normalizeDeg(d);
      draw();
      if (onChange) onChange(currentDeg);
    },
    setShowTan: (val) => {
      showTan = Boolean(val);
      draw();
    },
    revealTarget: (targetDeg) => {
      locked = true;
      targetDegMarker = normalizeDeg(targetDeg);
      showDeg = true;
      showRad = true;
      canvas.style.cursor = 'default';
      draw();
    },
  };
}
