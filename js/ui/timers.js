/**
 * Cronômetro de descanso e tempo de treino.
 */
import { activeSession } from '../core/stats.js';
import { PREF } from '../core/store.js';
import { $, mins, ring } from '../core/utils.js';

export let restEnd = 0,
  restStart = 0,
  restTick = null;
/* ================= descanso ================= */
export function startRest() {
  if (!PREF.rest) return;
  restStart = Date.now();
  restEnd = restStart + PREF.rest * 1000;
  drawRest(true);
  clearInterval(restTick);
  restTick = setInterval(drawRest, 250);
}
export function drawRest(force) {
  const r = $('#rest');
  if (!restEnd) {
    r.hidden = true;
    clearInterval(restTick);
    return;
  }
  const left = Math.ceil((restEnd - Date.now()) / 1000);
  if (left <= -20) {
    restEnd = 0;
    r.hidden = true;
    clearInterval(restTick);
    return;
  }
  r.hidden = false;
  const end = left <= 0;
  r.classList.toggle('end', end);
  const t = end ? 'Bora!' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  if (force || r.dataset.t !== t) {
    r.dataset.t = t;
    const p = end ? 1 : 1 - (restEnd - Date.now()) / (restEnd - restStart);
    r.innerHTML = `${ring(p, 52, 5, '')}<span class="tt">${end ? 'Próxima série' : 'Descanso'}<b>${t}</b></span><button data-a="rest-add">+15s</button><button data-a="rest-skip">${end ? 'OK' : 'Pular'}</button>`;
    if (end && left === 0)
      try {
        navigator.vibrate && navigator.vibrate([200, 100, 200]);
      } catch (e) {}
  }
}
export function tickElapsed() {
  const a = activeSession();
  if (!a) return;
  const m = mins(Date.now() - a.start) + ' min';
  document.querySelectorAll('.el').forEach(e => (e.textContent = m));
}
export function stopRest() {
  restEnd = 0;
  drawRest();
}
export function addRest(ms) {
  restEnd = Math.max(restEnd, Date.now()) + ms;
  drawRest(true);
}
