/**
 * Aba Exercícios: busca e filtros da biblioteca.
 */
import { act } from '../actions/events.js';
import { Data } from '../core/store.js';
import { esc, ic } from '../core/utils.js';
import { EX, GROUPS, LIB } from '../data/exercises.js';
import { tile } from '../ui/figure.js';

/* ----- Biblioteca ----- */
export const LS = { q: '', g: '' }; // busca e filtro da aba Exercícios
export function lib() {
  return `<div class="hd"><h1>Exercícios <span class="mute" style="font-size:18px;font-weight:500">${allEx().length}</span></h1><button class="btn gbtn" data-a="lib-new">${ic('plus')}Novo</button></div>
 <div class="srch">${ic('search')}<input type="search" id="lq" data-f="lq" placeholder="Buscar exercício ou aparelho" value="${esc(LS.q)}" aria-label="Buscar exercício"></div>
 <div class="gch">${['', ...GROUPS].map(g => `<button data-a="lg" data-g="${g}" aria-pressed="${LS.g === g}">${g || 'Todos'}</button>`).join('')}</div>
 <div class="pl" id="llist">${plist(LS.q, LS.g, 'lib-open')}</div>`;
}
export const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export function allEx() {
  return [...LIB.map(x => EX[x[0]]), ...Object.values(Data.custom).sort((a, b) => a.n.localeCompare(b.n))];
}
export function plist(q, g, act, excl = []) {
  const qs = norm(q).split(/\s+/).filter(Boolean);
  const r = allEx().filter(
    x => (!g || x.g === g) && qs.every(w => norm(x.n + ' ' + x.g).includes(w)) && !excl.includes(x.id),
  );
  if (!r.length)
    return `<p class="mute">Nenhum exercício encontrado. Você pode criar um na aba Exercícios.</p>`;
  return r
    .map(
      x =>
        `<button class="pi" data-a="${act}" data-ex="${x.id}">${tile(x.id)}<span>${esc(x.n)}<small>${esc(x.g)}${Data.custom[x.id] ? ' · seu' : ''}</small></span></button>`,
    )
    .join('');
}
