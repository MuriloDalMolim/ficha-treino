/**
 * Desenha a tela atual e troca de tela.
 */
import { activeSession } from '../core/stats.js';
import { $ } from '../core/utils.js';
import { V } from './state.js';
import { tickElapsed } from './timers.js';
import { editor } from '../views/editor.js';
import { hist } from '../views/history.js';
import { home } from '../views/home.js';
import { lib } from '../views/library.js';
import { session } from '../views/session.js';
import { workView } from '../views/workout.js';

export const nav = $('#nav');

export function render(quiet) {
  const a = activeSession(),
    app = $('#app');
  if (V.v === 'session' && !a) V.v = 'home';
  nav.hidden = !['home', 'hist', 'lib'].includes(V.v);
  nav.querySelectorAll('button').forEach(b => b.setAttribute('aria-current', String(b.dataset.v === V.v)));
  app.innerHTML = `<div class="${quiet ? '' : 'v'}">${V.v === 'edit' ? editor() : V.v === 'work' ? workView() : V.v === 'session' ? session(a) : V.v === 'hist' ? hist() : V.v === 'lib' ? lib() : home(a)}</div>`;
  tickElapsed();
}
export function go(v, extra) {
  Object.assign(V, { v }, extra || {});
  render();
  scrollTo(0, 0);
}
