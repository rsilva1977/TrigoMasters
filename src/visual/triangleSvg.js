/**
 * Interactive SVG renderer for right triangles (World 1-3) and real-world trig scenes (World 4).
 * Uses exact vector geometry so Opp/Adj/Hyp, angle arcs, and outward labels are always accurate.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}, text = null) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  if (text !== null) node.textContent = text;
  return node;
}

function sub(a, b) {
  return { x: a.x - b.x, y: a.y - b.y };
}

function add(a, b) {
  return { x: a.x + b.x, y: a.y + b.y };
}

function scale(v, s) {
  return { x: v.x * s, y: v.y * s };
}

function len(v) {
  return Math.hypot(v.x, v.y) || 1;
}

function norm(v) {
  const l = len(v);
  return { x: v.x / l, y: v.y / l };
}

function mid(a, b) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function dot(a, b) {
  return a.x * b.x + a.y * b.y;
}

/**
 * Returns outward normal of segment A-B pointing away from third vertex C.
 */
function outwardNormal(a, b, c) {
  const d = sub(b, a);
  const n1 = norm({ x: -d.y, y: d.x });
  const toC = sub(c, mid(a, b));
  return dot(n1, toC) > 0 ? scale(n1, -1) : n1;
}

const SIDE_COLORS = {
  hyp: '#fbbf24', // Gold
  opp: '#fb7185', // Rose
  adj: '#38bdf8', // Cyan
  default: '#94a3b8',
};

const SIDE_NAMES = {
  hyp: 'Hipotenusa',
  opp: 'Cateto Oposto',
  adj: 'Cateto Adjacente',
};

/**
 * Compute triangle vertices R (right angle), T (theta angle), O (other acute angle)
 * inside a 380x250 viewBox.
 */
function computeVertices(orientation = 0, thetaAtTop = false, angleDeg = null) {
  const cx = 190;
  const cy = 128;
  let w = 185;
  let h = 126;

  if (angleDeg === 30) {
    w = 205;
    h = 118;
  } else if (angleDeg === 45) {
    w = 148;
    h = 148;
  } else if (angleDeg === 60) {
    w = 118;
    h = 180;
  }

  const left = cx - w / 2;
  const right = cx + w / 2;
  const top = cy - h / 2;
  const bottom = cy + h / 2;

  let R;
  let A;
  let B;

  switch (orientation % 4) {
    case 0: // Right angle bottom-left
      R = { x: left, y: bottom };
      A = { x: right, y: bottom }; // horizontal acute
      B = { x: left, y: top }; // vertical acute
      break;
    case 1: // Right angle bottom-right
      R = { x: right, y: bottom };
      A = { x: left, y: bottom };
      B = { x: right, y: top };
      break;
    case 2: // Right angle top-left
      R = { x: left, y: top };
      A = { x: right, y: top };
      B = { x: left, y: bottom };
      break;
    default: // Right angle top-right
      R = { x: right, y: top };
      A = { x: left, y: top };
      B = { x: right, y: bottom };
      break;
  }

  // If angleDeg is set explicitly, place theta at A so tan(theta) = h / w matches geometry
  const useTop = angleDeg ? false : thetaAtTop;
  const T = useTop ? B : A;
  const O = useTop ? A : B;
  return { R, T, O };
}

export function renderTriangleVisual(visual, { onSideClick = null, revealedSide = null } = {}) {
  if (visual.kind === 'scene') {
    return renderSceneVisual(visual);
  }

  const svg = el('svg', {
    viewBox: '0 0 380 250',
    class: 'trig-svg',
    role: 'img',
    'aria-label': 'Triângulo retângulo interativo',
  });

  const { R, T, O } = computeVertices(visual.orientation, visual.thetaAtTop, visual.angleDeg);

  // Soft blueprint grid background
  const gridGroup = el('g', { opacity: '0.14', stroke: '#64748b', 'stroke-width': '1' });
  for (let x = 20; x < 380; x += 28) {
    gridGroup.appendChild(el('line', { x1: x, y1: 0, x2: x, y2: 250 }));
  }
  for (let y = 20; y < 250; y += 28) {
    gridGroup.appendChild(el('line', { x1: 0, y1: y, x2: 380, y2: y }));
  }
  svg.appendChild(gridGroup);

  // Triangle interior fill
  svg.appendChild(
    el('polygon', {
      points: `${R.x},${R.y} ${T.x},${T.y} ${O.x},${O.y}`,
      fill: 'rgba(56, 189, 248, 0.08)',
      stroke: 'none',
    })
  );

  // Right angle marker at R
  const u1 = norm(sub(T, R));
  const u2 = norm(sub(O, R));
  const sq = 17;
  const p1 = add(R, scale(u1, sq));
  const p2 = add(p1, scale(u2, sq));
  const p3 = add(R, scale(u2, sq));
  svg.appendChild(
    el('path', {
      d: `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} L ${p3.x} ${p3.y}`,
      fill: 'rgba(148, 163, 184, 0.16)',
      stroke: '#94a3b8',
      'stroke-width': '2',
    })
  );

  // Theta angle arc at T
  const v1 = norm(sub(R, T));
  const v2 = norm(sub(O, T));
  const arcR = 32;
  const a1 = add(T, scale(v1, arcR));
  const a2 = add(T, scale(v2, arcR));
  const cross = v1.x * v2.y - v1.y * v2.x;
  const sweepFlag = cross > 0 ? 1 : 0;

  svg.appendChild(
    el('path', {
      d: `M ${T.x} ${T.y} L ${a1.x} ${a1.y} A ${arcR} ${arcR} 0 0 ${sweepFlag} ${a2.x} ${a2.y} Z`,
      fill: 'rgba(251, 191, 36, 0.22)',
      stroke: 'none',
    })
  );
  svg.appendChild(
    el('path', {
      d: `M ${a1.x} ${a1.y} A ${arcR} ${arcR} 0 0 ${sweepFlag} ${a2.x} ${a2.y}`,
      fill: 'none',
      stroke: '#fbbf24',
      'stroke-width': '2.8',
    })
  );

  // Theta text label along bisector
  const bisector = norm(add(v1, v2));
  const labelPos = add(T, scale(bisector, 49));
  svg.appendChild(
    el(
      'text',
      {
        x: labelPos.x,
        y: labelPos.y + 5,
        'text-anchor': 'middle',
        fill: '#fbbf24',
        'font-size': '16',
        'font-weight': '800',
        class: 'svg-angle-label',
      },
      visual.angleLabel || 'θ'
    )
  );

  // Sides definition: always mathematically exact
  const sides = [
    { key: 'adj', pA: R, pB: T, third: O },
    { key: 'opp', pA: R, pB: O, third: T },
    { key: 'hyp', pA: T, pB: O, third: R },
  ];

  const highlightSet = new Set(visual.highlightSides || []);
  if (revealedSide) highlightSet.add(revealedSide);

  sides.forEach((s) => {
    const isHighlighted = highlightSet.has(s.key);
    const isInteractive = Boolean(visual.interactiveSides && onSideClick);
    const strokeColor = isHighlighted
      ? SIDE_COLORS[s.key]
      : visual.colorCodeAll
        ? SIDE_COLORS[s.key]
        : '#cbd5e1';

    const g = el('g', {
      class: isInteractive ? 'svg-side-interactive' : 'svg-side',
      'data-side': s.key,
    });

    // Visible line
    const line = el('line', {
      x1: s.pA.x,
      y1: s.pA.y,
      x2: s.pB.x,
      y2: s.pB.y,
      stroke: strokeColor,
      'stroke-width': isHighlighted ? '6' : '4',
      'stroke-linecap': 'round',
      class: 'svg-side-line',
    });
    g.appendChild(line);

    // Wide transparent hit area for clicking/tapping
    if (isInteractive) {
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', `Selecionar lado ${visual.labels?.[s.key] || s.key}`);
      const hit = el('line', {
        x1: s.pA.x,
        y1: s.pA.y,
        x2: s.pB.x,
        y2: s.pB.y,
        stroke: 'transparent',
        'stroke-width': '26',
        'stroke-linecap': 'round',
      });
      g.appendChild(hit);

      const handleSelect = () => onSideClick(s.key, g);
      g.addEventListener('click', handleSelect);
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleSelect();
        }
      });
    }

    // Side label
    const rawLabel = visual.labels?.[s.key];
    if (rawLabel) {
      const n = outwardNormal(s.pA, s.pB, s.third);
      const pos = add(mid(s.pA, s.pB), scale(n, 23));
      const pillW = Math.max(36, rawLabel.length * 10 + 18);

      g.appendChild(
        el('rect', {
          x: pos.x - pillW / 2,
          y: pos.y - 14,
          width: pillW,
          height: 26,
          rx: 13,
          fill: isHighlighted ? 'rgba(15, 23, 42, 0.95)' : 'rgba(15, 23, 42, 0.84)',
          stroke: isHighlighted ? SIDE_COLORS[s.key] : 'rgba(148, 163, 184, 0.35)',
          'stroke-width': isHighlighted ? '2' : '1.2',
        })
      );

      g.appendChild(
        el(
          'text',
          {
            x: pos.x,
            y: pos.y + 4,
            'text-anchor': 'middle',
            fill: isHighlighted ? SIDE_COLORS[s.key] : '#f8fafc',
            'font-size': '14',
            'font-weight': '700',
          },
          rawLabel
        )
      );
    }

    svg.appendChild(g);
  });

  // Vertices dots
  [R, T, O].forEach((pt, idx) => {
    svg.appendChild(
      el('circle', {
        cx: pt.x,
        cy: pt.y,
        r: idx === 1 ? 5.5 : 4.2,
        fill: idx === 1 ? '#fbbf24' : '#e2e8f0',
        stroke: '#0f172a',
        'stroke-width': '2',
      })
    );
  });

  return svg;
}

export function highlightTriangleResult(svg, selectedKey, correctKey) {
  const sideNodes = svg.querySelectorAll('[data-side]');
  sideNodes.forEach((g) => {
    const key = g.getAttribute('data-side');
    const line = g.querySelector('.svg-side-line');
    g.classList.remove('svg-side-interactive');
    g.removeAttribute('tabindex');
    if (key === correctKey) {
      line.setAttribute('stroke', '#34d399');
      line.setAttribute('stroke-width', '7');
    } else if (key === selectedKey && selectedKey !== correctKey) {
      line.setAttribute('stroke', '#f43f5e');
      line.setAttribute('stroke-width', '6');
    } else {
      line.setAttribute('stroke', '#475569');
    }
  });
}

/**
 * Illustrated SVG scenes for World 4 Real-World Missions.
 */
function renderSceneVisual(visual) {
  const svg = el('svg', {
    viewBox: '0 0 420 250',
    class: 'trig-svg scene-svg',
    role: 'img',
    'aria-label': 'Cenário de problema de trigonometria',
  });

  // Sky gradient + ground
  const defs = el('defs');
  const grad = el('linearGradient', { id: 'skyGrad', x1: '0', y1: '0', x2: '0', y2: '1' });
  grad.appendChild(el('stop', { offset: '0%', 'stop-color': '#0f172a' }));
  grad.appendChild(el('stop', { offset: '100%', 'stop-color': '#1e293b' }));
  defs.appendChild(grad);
  svg.appendChild(defs);

  svg.appendChild(el('rect', { x: 0, y: 0, width: 420, height: 250, fill: 'url(#skyGrad)', rx: 14 }));

  // Stars in sky
  [
    [35, 32],
    [95, 22],
    [175, 40],
    [250, 26],
    [360, 34],
    [390, 72],
  ].forEach(([sx, sy]) => {
    svg.appendChild(el('circle', { cx: sx, cy: sy, r: 1.5, fill: '#e2e8f0', opacity: '0.6' }));
  });

  const groundY = 205;
  const isWater = visual.scene === 'lighthouse' || visual.scene === 'bridge';
  svg.appendChild(
    el('rect', {
      x: 0,
      y: groundY,
      width: 420,
      height: 45,
      fill: isWater ? '#0c4a6e' : '#14532d',
      opacity: '0.7',
    })
  );

  // Triangle coordinates on the scene
  const T = { x: 85, y: groundY };
  const R = { x: 320, y: groundY };
  const O = { x: 320, y: 58 };

  // Scene-specific illustration behind the geometry overlay
  if (visual.scene === 'lighthouse') {
    // Lighthouse tower at x=320
    svg.appendChild(el('polygon', { points: '306,205 314,68 326,68 334,205', fill: '#f8fafc' }));
    svg.appendChild(el('polygon', { points: '309,165 311,135 329,135 331,165', fill: '#ef4444' }));
    svg.appendChild(el('polygon', { points: '312,110 313,86 327,86 328,110', fill: '#ef4444' }));
    svg.appendChild(el('circle', { cx: 320, cy: 62, r: 10, fill: '#fde047', opacity: '0.9' }));
    // Boat at T
    svg.appendChild(el('polygon', { points: '65,205 105,205 97,215 73,215', fill: '#e2e8f0' }));
    svg.appendChild(el('polygon', { points: '85,203 85,178 100,203', fill: '#38bdf8' }));
  } else if (visual.scene === 'ramp') {
    svg.appendChild(
      el('polygon', {
        points: `${T.x},${T.y} ${R.x},${R.y} ${O.x},${O.y}`,
        fill: 'rgba(148, 163, 184, 0.22)',
      })
    );
    svg.appendChild(el('rect', { x: 320, y: 58, width: 55, height: 147, fill: '#334155' }));
  } else if (visual.scene === 'ladder') {
    // Wall on right
    svg.appendChild(el('rect', { x: 320, y: 36, width: 42, height: 169, fill: '#475569' }));
    // Ladder rungs
    for (let t = 0.15; t <= 0.85; t += 0.14) {
      const lx = T.x + (O.x - T.x) * t;
      const ly = T.y + (O.y - T.y) * t;
      svg.appendChild(el('circle', { cx: lx, cy: ly, r: 3, fill: '#fbbf24' }));
    }
  } else if (visual.scene === 'kite') {
    // Kite diamond at O
    svg.appendChild(el('polygon', { points: '320,38 338,58 320,78 302,58', fill: '#fb7185', stroke: '#fde047', 'stroke-width': '2' }));
    // Person silhouette at T
    svg.appendChild(el('circle', { cx: 74, cy: 186, r: 7, fill: '#e2e8f0' }));
    svg.appendChild(el('line', { x1: 74, y1: 193, x2: 74, y2: 205, stroke: '#e2e8f0', 'stroke-width': '3' }));
  } else if (visual.scene === 'tree') {
    // Tree trunk + canopy
    svg.appendChild(el('rect', { x: 313, y: 125, width: 14, height: 80, fill: '#92400e' }));
    svg.appendChild(el('circle', { cx: 320, cy: 96, r: 38, fill: '#16a34a' }));
    svg.appendChild(el('circle', { cx: 300, cy: 108, r: 24, fill: '#15803d' }));
    svg.appendChild(el('circle', { cx: 340, cy: 108, r: 24, fill: '#15803d' }));
    // Sun
    svg.appendChild(el('circle', { cx: 378, cy: 36, r: 16, fill: '#facc15' }));
  } else if (visual.scene === 'rocket') {
    // Rocket at O
    svg.appendChild(el('polygon', { points: '320,28 332,56 308,56', fill: '#f8fafc' }));
    svg.appendChild(el('rect', { x: 311, y: 56, width: 18, height: 22, fill: '#e2e8f0' }));
    svg.appendChild(el('polygon', { points: '313,78 327,78 320,96', fill: '#f97316' }));
    // Launchpad
    svg.appendChild(el('rect', { x: 300, y: 198, width: 40, height: 7, fill: '#64748b' }));
  } else if (visual.scene === 'bridge') {
    // Bridge towers
    svg.appendChild(el('rect', { x: 52, y: 135, width: 32, height: 70, fill: '#475569' }));
    svg.appendChild(el('rect', { x: 335, y: 135, width: 32, height: 70, fill: '#475569' }));
  }

  // Geometry triangle overlay
  svg.appendChild(
    el('polygon', {
      points: `${T.x},${T.y} ${R.x},${R.y} ${O.x},${O.y}`,
      fill: 'rgba(56, 189, 248, 0.12)',
    })
  );

  // Right angle mark
  svg.appendChild(
    el('path', {
      d: `M ${R.x - 16} ${R.y} L ${R.x - 16} ${R.y - 16} L ${R.x} ${R.y - 16}`,
      fill: 'none',
      stroke: '#94a3b8',
      'stroke-width': '2',
    })
  );

  // Colored triangle edges
  svg.appendChild(
    el('line', {
      x1: T.x,
      y1: T.y,
      x2: R.x,
      y2: R.y,
      stroke: '#38bdf8',
      'stroke-width': '3.5',
      'stroke-dasharray': '7 4',
    })
  );
  svg.appendChild(
    el('line', {
      x1: R.x,
      y1: R.y,
      x2: O.x,
      y2: O.y,
      stroke: '#fb7185',
      'stroke-width': '3.5',
      'stroke-dasharray': '7 4',
    })
  );
  svg.appendChild(
    el('line', {
      x1: T.x,
      y1: T.y,
      x2: O.x,
      y2: O.y,
      stroke: '#fbbf24',
      'stroke-width': '3.8',
    })
  );

  // Angle arc at T
  svg.appendChild(
    el('path', {
      d: `M ${T.x + 36} ${T.y} A 36 36 0 0 0 ${T.x + 30} ${T.y - 19}`,
      fill: 'none',
      stroke: '#fbbf24',
      'stroke-width': '2.8',
    })
  );
  svg.appendChild(
    el(
      'text',
      {
        x: T.x + 56,
        y: T.y - 10,
        fill: '#fbbf24',
        'font-size': '15',
        'font-weight': '800',
      },
      visual.angleLabel || 'θ'
    )
  );

  // Pills for labels
  const drawPill = (x, y, text, color) => {
    if (!text) return;
    const w = Math.max(46, text.length * 9 + 18);
    svg.appendChild(
      el('rect', {
        x: x - w / 2,
        y: y - 13,
        width: w,
        height: 25,
        rx: 12,
        fill: 'rgba(15, 23, 42, 0.92)',
        stroke: color,
        'stroke-width': '1.8',
      })
    );
    svg.appendChild(
      el(
        'text',
        {
          x,
          y: y + 4,
          'text-anchor': 'middle',
          fill: color,
          'font-size': '13.5',
          'font-weight': '800',
        },
        text
      )
    );
  };

  drawPill((T.x + R.x) / 2, R.y + 22, visual.labels?.adj, '#38bdf8');
  drawPill(R.x + 48, (R.y + O.y) / 2, visual.labels?.opp, '#fb7185');
  drawPill((T.x + O.x) / 2 - 22, (T.y + O.y) / 2 - 14, visual.labels?.hyp, '#fbbf24');

  return svg;
}

export { SIDE_NAMES };
