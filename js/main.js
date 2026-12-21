/**
 * Ponto de entrada do app.
 */
import { activeSession } from './core/stats.js';
import { connect, normalize } from './core/store.js';
import { render } from './ui/router.js';
import { V } from './ui/state.js';
import { tickElapsed } from './ui/timers.js';
import './actions/events.js';

normalize();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
if (activeSession()) V.v = 'session';
render();
connect();
setInterval(tickElapsed, 20000);
