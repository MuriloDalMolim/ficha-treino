/**
 * Painéis que sobem de baixo: seletor de exercício e confirmações.
 */
import { $, esc, ic } from '../core/utils.js';
import { GROUPS } from '../data/exercises.js';
import { plist } from '../views/library.js';

/* ================= painéis ================= */
export const layer = $('#layer');
export function sheet(html) {
  layer.innerHTML = `<div class="sbg" data-a="bg"><div class="sh" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div></div>`;
}
export function closeSheet() {
  layer.innerHTML = '';
  PK.cb = null;
  PK.ask = null;
}
export const PK = { q: '', g: '', excl: [], title: '', cb: null, ask: null }; // estado do seletor e da confirmação
export function picker(title, cb, excl = []) {
  PK.cb = cb;
  PK.q = '';
  PK.g = '';
  PK.excl = excl;
  PK.title = title;
  drawPicker();
}
export function drawPicker() {
  const cb = PK.cb;
  sheet(
    `<button class="ibtn x" data-a="close" aria-label="Fechar">${ic('x')}</button><h3>${esc(PK.title)}</h3><div class="srch">${ic('search')}<input type="search" id="pq" data-f="pq" placeholder="Buscar exercício ou aparelho" aria-label="Buscar exercício"></div><div class="gch">${['', ...GROUPS].map(g => `<button data-a="pg" data-g="${g}" aria-pressed="${PK.g === g}">${g || 'Todos'}</button>`).join('')}</div><div class="pl" id="plist">${plist(PK.q, PK.g, 'pick', PK.excl)}</div>`,
  );
  PK.cb = cb;
  const i = $('#pq');
  if (i) i.value = PK.q;
}
export function ask(title, text, ok, cb, danger) {
  sheet(
    `<h3>${esc(title)}</h3><p class="mute">${esc(text)}</p><div style="display:flex;gap:10px;margin-top:18px"><button class="btn ${danger ? '' : 'gbtn'}" style="flex:1;${danger ? 'background:var(--bad);color:#1a0b09;font-weight:700' : ''}" data-a="ask-ok">${esc(ok)}</button><button class="btn sbtn" style="flex:1" data-a="close">Cancelar</button></div>`,
  );
  PK.ask = cb;
}
