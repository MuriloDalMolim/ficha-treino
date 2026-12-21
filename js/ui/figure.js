/**
 * Desenha a ilustração (SVG) de cada exercício a partir da pose.
 */
import { Data } from '../core/store.js';
import { esc } from '../core/utils.js';
import { EX, GENERIC } from '../data/exercises.js';

export function eqBack(q) {
  const [t, a, b, c, d] = q,
    E = 'var(--eq)';
  if (t === 'ln')
    return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${E}" stroke-width="4" stroke-linecap="round"/>`;
  if (t === 'thin') return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${E}" stroke-width="1.6"/>`;
  if (t === 'path') return `<path d="${a}" fill="none" stroke="${E}" stroke-width="1.8"/>`;
  if (t === 'pad')
    return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${E}" stroke-width="8" stroke-linecap="round"/>`;
  if (t === 'rect') return `<rect x="${a}" y="${b}" width="${c}" height="${d}" rx="2.5" fill="${E}"/>`;
  if (t === 'pul')
    return `<circle cx="${a}" cy="${b}" r="3.6" fill="none" stroke="${E}" stroke-width="2.2"/>`;
  if (t === 'bench')
    return `<line x1="${a}" y1="${c}" x2="${b}" y2="${c}" stroke="${E}" stroke-width="5" stroke-linecap="round"/><line x1="${a + 6}" y1="${c}" x2="${a + 6}" y2="90" stroke="${E}" stroke-width="3.5"/><line x1="${b - 6}" y1="${c}" x2="${b - 6}" y2="90" stroke="${E}" stroke-width="3.5"/>`;
  return '';
}
export function eqFront(q) {
  const [t, a, b, c] = q,
    E = 'var(--eq)';
  if (t === 'plate')
    return `<circle cx="${a}" cy="${b}" r="${c}" fill="${E}"/><circle cx="${a}" cy="${b}" r="${c * 0.28}" fill="#1c1c1f"/>`;
  if (t === 'db')
    return `<rect x="${a - 7}" y="${b - 1.5}" width="14" height="3" fill="${E}"/><rect x="${a - 8}" y="${b - 4}" width="4" height="8" rx="1" fill="${E}"/><rect x="${a + 4}" y="${b - 4}" width="4" height="8" rx="1" fill="${E}"/>`;
  if (t === 'dbv')
    return `<rect x="${a - 1.5}" y="${b - 7}" width="3" height="14" fill="${E}"/><rect x="${a - 4}" y="${b - 8}" width="8" height="4" rx="1" fill="${E}"/><rect x="${a - 4}" y="${b + 4}" width="8" height="4" rx="1" fill="${E}"/>`;
  if (t === 'roll') return `<circle cx="${a}" cy="${b}" r="${c}" fill="${E}"/>`;
  if (t === 'kb')
    return `<circle cx="${a}" cy="${b + 3}" r="5.5" fill="${E}"/><path d="M${a - 4} ${b - 1} Q${a} ${b - 9} ${a + 4} ${b - 1}" fill="none" stroke="${E}" stroke-width="2.2"/>`;
  return '';
}
export function figure(p) {
  const F = 'var(--fig)';
  const L = (a, b, w, op) =>
    a && b
      ? `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${F}" stroke-width="${w}" stroke-linecap="round"${op ? ` opacity="${op}"` : ''}/>`
      : '';
  const back = p.sym ? 0 : 0.35;
  let o = `<line x1="5" y1="91.5" x2="95" y2="91.5" stroke="var(--eq)" stroke-width="1.2" opacity=".45"/>`;
  (p.q || []).forEach(q => (o += eqBack(q)));
  o += L(p.n, p.e2, 5, back) + L(p.e2, p.w2, 5, back) + L(p.hp, p.k2, 6, back) + L(p.k2, p.f2, 5.5, back);
  o +=
    L(p.n, p.hp, 7.5) +
    L(p.hp, p.k, 6.5) +
    L(p.k, p.f, 5.5) +
    L(p.f, p.t, 4.5) +
    L(p.n, p.e, 5) +
    L(p.e, p.w, 5);
  o += L(p.h, p.n, 4) + `<circle cx="${p.h[0]}" cy="${p.h[1]}" r="6.6" fill="${F}"/>`;
  (p.q || []).forEach(q => (o += eqFront(q)));
  return o;
}
export const svgCache = {};
export function exOf(id) {
  return EX[id] || Data.custom[id] || { id, n: 'Exercício removido', g: '', p: GENERIC };
}
export function tile(id, cls = '') {
  const x = exOf(id);
  if (!svgCache[id]) svgCache[id] = figure(x.p || GENERIC);
  return `<span class="tile ${cls}" aria-hidden="true"><svg viewBox="0 0 100 100">${svgCache[id]}</svg></span>`;
}
export const nm = id => esc(exOf(id).n);
export const isC = id => !!exOf(id).c;
