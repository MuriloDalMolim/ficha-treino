/**
 * Tela inicial: próximo treino, semana e lista de fichas.
 */
import { doneN, doneSessions, lastWorkout } from '../core/stats.js';
import { Data } from '../core/store.js';
import { dm, esc, ic, ring, wd } from '../core/utils.js';
import { tile } from '../ui/figure.js';

/* ----- Início ----- */
export function greet() {
  const h = new Date().getHours();
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}
export function week() {
  const now = new Date(),
    d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const mon = new Date(d0);
  mon.setDate(d0.getDate() - ((d0.getDay() + 6) % 7));
  const days = [...Array(7)].map((_, i) => {
    const d = new Date(mon);
    d.setDate(mon.getDate() + i);
    return d;
  });
  const done = new Set(
    doneSessions().map(s => {
      const t = new Date(s.start);
      return t.getFullYear() + '-' + t.getMonth() + '-' + t.getDate();
    }),
  );
  return `<div class="week">${days
    .map(d => {
      const k = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
      return `<div class="day ${done.has(k) ? 'on' : ''} ${+d === +d0 ? 'today' : ''}">${'STQQSSD'[(d.getDay() + 6) % 7]}<b>${d.getDate()}</b></div>`;
    })
    .join('')}</div>`;
}
export function home(a) {
  const ws = Object.values(Data.workouts).sort((x, y) => (x.ts || 0) - (y.ts || 0));
  let h = `<div class="hd"><div style="flex:1"><span class="sm">${greet()}</span><h1>Seu treino</h1></div><button class="ibtn" data-a="settings" aria-label="Ajustes">${ic('sl')}</button></div>`;
  if (a) {
    const tot = a.entries.reduce((x, e) => x + e.n, 0),
      dn = a.entries.reduce((x, e) => x + doneN(e), 0);
    h += `<button class="live" data-a="resume">${ring(tot ? dn / tot : 0, 64, 6, `${dn}/${tot}`)}<span style="flex:1"><small style="font-weight:600">Em andamento · <span class="el">0 min</span></small><b>${esc(a.wname)}</b></span>${ic('r')}</button>`;
  }
  if (!ws.length)
    return (
      h +
      `<div class="empty">${tile('supino-inclinado-halteres')}<h2>Monte sua primeira ficha</h2><p>Dê um nome, escolha os exercícios e cadastre aparelhos substitutos para quando a máquina estiver ocupada.</p><div class="row"><button class="btn gbtn" data-a="new">${ic('plus')}Criar treino</button><button class="btn sbtn" data-a="sample">Ver um exemplo</button></div></div>`
    );
  if (!a) {
    const next = ws
      .slice()
      .sort((x, y) => ((lastWorkout(x.id) || {}).start || 0) - ((lastWorkout(y.id) || {}).start || 0))[0];
    const ls = lastWorkout(next.id);
    const items = next.items || [];
    h += `<div class="hero"><span class="k">PRÓXIMO TREINO</span><h2>${esc(next.name || 'Sem nome')}</h2><p>${items.length} exercício${items.length === 1 ? '' : 's'} · ${items.reduce((x, i) => x + (parseInt(i.sets) || 0), 0)} séries${ls ? ` · último ${wd(ls.start)} ${dm(ls.start)}` : ''}</p><div class="th">${items
      .slice(0, 5)
      .map(i => tile(i.ex))
      .join(
        '',
      )}</div><button class="btn gbtn" data-a="start" data-id="${next.id}">${ic('play')}Começar treino</button></div>`;
  }
  h += `<div class="secT"><h2>Esta semana</h2><span class="mute" style="font-size:14px">${(n => `${n} treino${n === 1 ? '' : 's'} em 7 dias`)(doneSessions().filter(s => Date.now() - s.start < 7 * 864e5).length)}</span></div>${week()}`;
  h +=
    `<div class="secT"><h2>Suas fichas</h2></div>` +
    ws
      .map((w, i) => {
        const ls = lastWorkout(w.id),
          items = w.items || [];
        return `<button class="wl" style="animation-delay:${i * 40}ms" data-a="open" data-id="${w.id}"><span class="stack">${
          items
            .slice(0, 3)
            .map(x => tile(x.ex))
            .join('') || tile('generic')
        }</span><span><b>${esc(w.name || 'Sem nome')}</b><small>${items.length} exercício${items.length === 1 ? '' : 's'}${ls ? ` · ${wd(ls.start)} ${dm(ls.start)}` : ''}</small></span><span class="go">${ic('r')}</span></button>`;
      })
      .join('') +
    `<button class="addw" data-a="new">${ic('plus')}Nova ficha</button>`;
  return h;
}
