/**
 * Core trigonometry utilities, special angles table, and formatting helpers.
 */

export const DEG_TO_RAD = Math.PI / 180;
export const RAD_TO_DEG = 180 / Math.PI;

export function degToRad(deg) {
  return deg * DEG_TO_RAD;
}

export function radToDeg(rad) {
  return rad * RAD_TO_DEG;
}

export function normalizeDeg(deg) {
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

export function gcd(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function simplifyFraction(num, den) {
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
}

export function formatFraction(num, den) {
  const { num: n, den: d } = simplifyFraction(num, den);
  if (d === 1) return `${n}`;
  return `${n}/${d}`;
}

export function formatDecimal(val, decimals = 2) {
  const rounded = Number(val.toFixed(decimals));
  return Object.is(rounded, -0) ? '0' : rounded.toString().replace('.', ',');
}

export function getQuadrant(deg) {
  const d = normalizeDeg(deg);
  if (d === 0 || d === 90 || d === 180 || d === 270) return 0; // on axis
  if (d > 0 && d < 90) return 1;
  if (d > 90 && d < 180) return 2;
  if (d > 180 && d < 270) return 3;
  return 4;
}

export function getQuadrantRoman(q) {
  return ['Eixo', '1.º Q', '2.º Q', '3.º Q', '4.º Q'][q] || 'Eixo';
}

export const SPECIAL_ANGLES = [
  { deg: 0, radLabel: '0', sinLabel: '0', cosLabel: '1', tanLabel: '0' },
  { deg: 30, radLabel: 'π/6', sinLabel: '1/2', cosLabel: '√3/2', tanLabel: '√3/3' },
  { deg: 45, radLabel: 'π/4', sinLabel: '√2/2', cosLabel: '√2/2', tanLabel: '1' },
  { deg: 60, radLabel: 'π/3', sinLabel: '√3/2', cosLabel: '1/2', tanLabel: '√3' },
  { deg: 90, radLabel: 'π/2', sinLabel: '1', cosLabel: '0', tanLabel: 'Indef.' },
  { deg: 120, radLabel: '2π/3', sinLabel: '√3/2', cosLabel: '-1/2', tanLabel: '-√3' },
  { deg: 135, radLabel: '3π/4', sinLabel: '√2/2', cosLabel: '-√2/2', tanLabel: '-1' },
  { deg: 150, radLabel: '5π/6', sinLabel: '1/2', cosLabel: '-√3/2', tanLabel: '-√3/3' },
  { deg: 180, radLabel: 'π', sinLabel: '0', cosLabel: '-1', tanLabel: '0' },
  { deg: 210, radLabel: '7π/6', sinLabel: '-1/2', cosLabel: '-√3/2', tanLabel: '√3/3' },
  { deg: 225, radLabel: '5π/4', sinLabel: '-√2/2', cosLabel: '-√2/2', tanLabel: '1' },
  { deg: 240, radLabel: '4π/3', sinLabel: '-√3/2', cosLabel: '-1/2', tanLabel: '√3' },
  { deg: 270, radLabel: '3π/2', sinLabel: '-1', cosLabel: '0', tanLabel: 'Indef.' },
  { deg: 300, radLabel: '5π/3', sinLabel: '-√3/2', cosLabel: '1/2', tanLabel: '-√3' },
  { deg: 315, radLabel: '7π/4', sinLabel: '-√2/2', cosLabel: '√2/2', tanLabel: '-1' },
  { deg: 330, radLabel: '11π/6', sinLabel: '-1/2', cosLabel: '√3/2', tanLabel: '-√3/3' },
];

export const SPECIAL_ANGLES_MAP = new Map(SPECIAL_ANGLES.map((a) => [a.deg, a]));

export function getExactSpecialInfo(deg) {
  const norm = Math.round(normalizeDeg(deg)) % 360;
  return SPECIAL_ANGLES_MAP.get(norm) || null;
}

export const PYTHAGOREAN_TRIPLES = [
  { opp: 3, adj: 4, hyp: 5 },
  { opp: 4, adj: 3, hyp: 5 },
  { opp: 5, adj: 12, hyp: 13 },
  { opp: 12, adj: 5, hyp: 13 },
  { opp: 6, adj: 8, hyp: 10 },
  { opp: 8, adj: 6, hyp: 10 },
  { opp: 8, adj: 15, hyp: 17 },
  { opp: 15, adj: 8, hyp: 17 },
  { opp: 7, adj: 24, hyp: 25 },
  { opp: 9, adj: 12, hyp: 15 },
];

export function angularDistanceDeg(a, b) {
  const diff = Math.abs(normalizeDeg(a) - normalizeDeg(b));
  return Math.min(diff, 360 - diff);
}

export function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
