/**
 * Fluxos de ação: começar/finalizar treino, trocar aparelho, painéis de opções.
 */
import {
  activeSession,
  doneN,
  doneSessions,
  lastFor,
  maxFor,
  setsOf,
  st,
  suggest,
  volume,
} from '../core/stats.js';
import { Data, PREF, connected, del, put } from '../core/store.js';
import { $, deep, dm, esc, ic, kg, mins, nid, toast } from '../core/utils.js';
import { GROUPS } from '../data/exercises.js';
import { exOf, isC, nm, tile } from '../ui/figure.js';
import { go, render } from '../ui/router.js';
import { ask, closeSheet, sheet } from '../ui/sheets.js';
import { V } from '../ui/state.js';
import { stopRest } from '../ui/timers.js';
import { itemCard } from '../views/editor.js';

/* ================= ações ================= */
export function W() {
  return Data.workouts[V.wid];
}
export function saveW() {
  put('workouts', W());
}
export function redrawItems() {
  const it = W().items;
  $('#items').innerHTML = it.map((x, k) => itemCard(x, k, it.length)).join('');
}
export function newEntry(it) {
  const n = Math.max(1, parseInt(it.sets) || 3);
  return {
    iid: it.id,
    base: it.ex,
    n,
    reps: it.reps || '',
    note: it.note || '',
    orig: { n, reps: it.reps || '', note: it.note || '' },
    subcfg: deep(it.subcfg || {}),
    subs: (it.subs || []).slice(),
    parts: [{ ex: it.ex, sets: [] }],
  };
}
export function startWorkout(id) {
  const w = Data.workouts[id];
  if (!w || !(w.items || []).length) {
    toast('Adicione exercícios à ficha primeiro', 'x');
    return;
  }
  const s = {
    id: nid(),
    wid: w.id,
    wname: w.name || 'Treino',
    start: Date.now(),
    end: null,
    entries: w.items.map(newEntry),
  };
  put('sessions', s, 1);
  go('session', { cur: 0, draft: null, dir: 'f' });
}
export function doSwap(i, ex, saveSub) {
  const s = activeSession(),
    e = s.entries[i],
    p = e.parts.at(-1);
  if (p.ex === ex) {
    closeSheet();
    return;
  }
  if (!p.sets.length) p.ex = ex;
  else e.parts.push({ ex, sets: [] });
  const o = e.orig || (e.orig = { n: e.n, reps: e.reps, note: e.note });
  if (ex === e.base) {
    if (!doneN(e)) e.n = o.n;
    e.reps = o.reps;
    e.note = o.note;
  } else {
    let c = (e.subcfg || {})[ex];
    const w0 = Data.workouts[s.wid],
      it0 = w0 && w0.items.find(x => x.id === e.iid);
    if (it0 && (it0.subcfg || {})[ex]) c = it0.subcfg[ex];
    c = c || {};
    if (!doneN(e)) e.n = Math.max(1, parseInt(c.sets) || o.n);
    e.reps = c.reps || o.reps;
    e.note = c.note || '';
  }
  if (saveSub && ex !== e.base) {
    const w = Data.workouts[s.wid];
    const it = w && w.items.find(x => x.id === e.iid);
    if (it) {
      it.subs = it.subs || [];
      if (!it.subs.includes(ex)) {
        it.subs.push(ex);
        put('workouts', w);
      }
    }
    if (!e.subs.includes(ex)) e.subs.push(ex);
  }
  V.draft = null;
  V.dir = 'f';
  put('sessions', s);
  closeSheet();
  render(true);
  toast(`Agora: ${exOf(ex).n}`, 'swap');
}
export function swapSheet(i) {
  const s = activeSession(),
    e = s.entries[i],
    cur = e.parts.at(-1).ex;
  const opts = [e.base, ...e.subs].filter((x, k, a) => x !== cur && a.indexOf(x) === k);
  sheet(`<button class="ibtn x" data-a="close" aria-label="Fechar">${ic('x')}</button><h3>Trocar aparelho</h3><p class="mute" style="margin:0">No lugar de <b style="color:var(--ink)">${nm(e.base)}</b>. Fica registrado como substituição, não como exercício a mais.</p>
 ${
   opts.length
     ? opts
         .map(x => {
           const S = st(x),
             L = lastFor(x);
           return `<button class="opt" data-a="swapto" data-i="${i}" data-ex="${x}">${tile(x)}<span style="flex:1"><b>${nm(x)}${x === e.base ? ' · original' : ''}</b><small>${(() => {
             const o = e.orig || { n: e.n, reps: e.reps };
             const c = x === e.base ? { sets: o.n, reps: o.reps } : (e.subcfg || {})[x] || {};
             return `${parseInt(c.sets) || o.n} × ${esc(c.reps || o.reps || '–')}`;
           })()}${!isC(x) ? ` · ${S.work != null ? `Padrão ${kg(S.work)} kg` : 'sem padrão'}` : ''}${!isC(x) && maxFor(x) != null ? ` · recorde ${kg(maxFor(x))} kg` : ''}${L ? ` · último ${dm(L.t)}` : ''}</small></span>${ic('r')}</button>`;
         })
         .join('')
     : '<p class="mute">Nenhuma alternativa cadastrada ainda.</p>'
 }
 <button class="btn obtn" style="width:100%;margin-top:14px" data-a="swaplib" data-i="${i}">${ic('search')}Escolher outro exercício</button>`);
}
export function exOpts(i) {
  const s = activeSession(),
    e = s.entries[i],
    ex = e.parts.at(-1).ex,
    S = st(ex),
    c = isC(ex);
  sheet(`<button class="ibtn x" data-a="close-render" aria-label="Fechar">${ic('x')}</button><h3>Opções</h3><p class="mute" style="margin:0 0 14px">${nm(ex)}</p>
 ${
   c
     ? ''
     : `<label class="lbl" for="ow">Peso padrão (kg)</label><input id="ow" inputmode="decimal" data-f="work" data-ex="${ex}" value="${S.work == null ? '' : kg(S.work)}" placeholder="–">
 <label class="sw2"><input type="checkbox" data-f="auto" data-ex="${ex}" ${S.auto === false ? '' : 'checked'}> Sugerir ajuste do peso padrão neste exercício</label>`
 }
 <span class="lbl" style="margin-top:18px">Séries hoje</span><div style="display:flex;align-items:center;gap:12px"><button class="ibtn" data-a="tgt" data-i="${i}" data-d="-1" aria-label="Menos uma série">${ic('minus')}</button><b style="font-size:28px;min-width:36px;text-align:center" id="tgt">${e.n}</b><button class="ibtn" data-a="tgt" data-i="${i}" data-d="1" aria-label="Mais uma série">${ic('plus')}</button></div>
 <button class="btn gbtn" style="width:100%;margin-top:20px;min-height:52px" data-a="close-render">Pronto</button>`);
}
export function editSet(pi, j) {
  const s = activeSession(),
    e = s.entries[V.cur],
    x = e.parts[pi].sets[j],
    c = isC(e.parts[pi].ex);
  sheet(`<button class="ibtn x" data-a="close" aria-label="Fechar">${ic('x')}</button><h3>Editar série</h3><div class="g3" style="grid-template-columns:1fr 1fr"><label><span class="lbl">${c ? 'Nível' : 'Peso (kg)'}</span><input id="ew" inputmode="decimal" value="${kg(x.w)}"></label><label><span class="lbl">${c ? 'Minutos' : 'Repetições'}</span><input id="er" inputmode="numeric" value="${x.r}"></label></div>${c ? '' : `<label class="sw2"><input type="checkbox" id="eds" ${x.ds ? 'checked' : ''}> Drop set nesta série</label>`}
 <div style="display:flex;gap:10px;margin-top:18px"><button class="btn gbtn" style="flex:1" data-a="edsave" data-p="${pi}" data-j="${j}">Salvar</button><button class="btn sbtn" style="color:var(--bad)" data-a="eddel" data-p="${pi}" data-j="${j}">${ic('trash')}Apagar</button></div>`);
}
export function finish() {
  const s = activeSession();
  if (!s) return;
  if (!s.entries.some(e => doneN(e))) {
    ask(
      'Nenhuma série concluída',
      'Quer descartar este treino?',
      'Descartar',
      () => {
        del('sessions', s.id);
        go('home');
      },
      1,
    );
    return;
  }
  s.end = Date.now();
  s.entries.forEach(e => (e.parts = e.parts.filter(p => p.sets.length)));
  s.entries = s.entries.filter(e => e.parts.length);
  put('sessions', s, 1);
  stopRest();
  const exs = [...new Set(s.entries.flatMap(e => e.parts.map(p => p.ex)))].filter(x => !isC(x));
  const recs = [];
  exs.forEach(ex => {
    let prev = null;
    for (const z of doneSessions())
      if (z.id !== s.id) for (const x of setsOf(z, ex)) if (prev == null || x.w > prev) prev = x.w;
    const now = Math.max(...setsOf(s, ex).map(x => x.w));
    if (prev != null && now > prev) recs.push([ex, now, prev]);
  });
  const sugs = s.entries
    .flatMap(e => e.parts.map(p => suggest(p.ex, e.reps)))
    .filter(Boolean)
    .filter((g, k, a) => a.findIndex(y => y.ex === g.ex) === k);
  const nsets = s.entries.reduce((a, e) => a + doneN(e), 0);
  go('home');
  sheet(`<div style="text-align:center"><div class="troph">${ic('trophy')}</div><h3>Treino concluído!</h3><p class="mute" style="margin:0">${esc(s.wname)}</p></div>
 <div class="sum"><div><b>${mins(s.end - s.start)}</b><span>minutos</span></div><div><b>${nsets}</b><span>séries</span></div><div><b>${Math.round(volume(s))}</b><span>kg de volume</span></div></div>
 ${recs.map(([ex, n, p]) => `<div class="opt">${tile(ex)}<span><b>${nm(ex)}</b><small class="gold">Novo recorde: ${kg(n)} kg (antes ${kg(p)} kg)</small></span></div>`).join('')}
 ${sugs.length ? `<h3 style="margin-top:20px;font-size:20px">Para o próximo treino</h3>` + sugs.map(g => `<div class="card sug"><b>${nm(g.ex)}: ${esc(g.t)}</b><p>${esc(g.why)}</p><div class="row"><button class="btn gbtn" data-a="sug-ok" data-ex="${g.ex}" data-to="${g.to}" data-sid="${g.sid}" data-stay="1">Aceitar</button><button class="btn sbtn" data-a="sug-no" data-ex="${g.ex}" data-sid="${g.sid}" data-stay="1">Ignorar</button></div></div>`).join('') : ''}
 <button class="btn sbtn" style="width:100%;margin-top:16px" data-a="close">Fechar</button>`);
}
export function sample() {
  const id = nid();
  const mk = (ex, sets, reps, subs = []) => ({ id: nid(), ex, sets, reps, note: '', subs });
  put('workouts', {
    id,
    name: 'Peito e tríceps',
    ts: Date.now(),
    items: [
      mk('supino-inclinado-halteres', 4, '10-12', ['supino-inclinado-barra', 'supino-inclinado-maquina']),
      mk('supino-reto-barra', 4, '10-12', ['supino-reto-halteres', 'supino-maquina']),
      mk('peck-deck', 4, '12', ['crossover-medio', 'crucifixo-reto']),
      mk('triceps-pulley', 4, '12', ['triceps-corda']),
      mk('triceps-frances', 3, '10-12', ['triceps-testa']),
    ],
  });
  render();
}
export function settings() {
  sheet(`<button class="ibtn x" data-a="close" aria-label="Fechar">${ic('x')}</button><h3>Ajustes</h3>
 <label class="lbl" for="rs" style="margin-top:10px">Descanso entre séries (segundos, 0 desliga)</label><input id="rs" inputmode="numeric" data-f="rest" value="${PREF.rest}">
 <p class="mute" style="font-size:14px;margin-top:16px">${connected ? 'Seus dados estão salvos na sua conta e aparecem em qualquer aparelho.' : 'Seus dados estão salvos neste aparelho.'}</p>
 <h3 style="font-size:20px;margin-top:20px">Backup</h3><p class="mute" style="font-size:14px;margin:0 0 10px">Copie seus dados para guardar ou levar para a versão publicada do app depois.</p>
 <button class="btn sbtn" style="width:100%" data-a="copy">Copiar backup</button>
 <label class="lbl" for="imp" style="margin-top:16px">Restaurar backup (cole aqui)</label><textarea id="imp" placeholder='{"workouts":…}'></textarea>
 <button class="btn obtn" style="width:100%;margin-top:10px" data-a="import">Restaurar</button>`);
}
export function exSheet(id) {
  const x = id ? exOf(id) : null;
  const mine = x && Data.custom[id];
  if (x && !mine) {
    sheet(
      `<button class="ibtn x" data-a="close" aria-label="Fechar">${ic('x')}</button><h3>${esc(x.n)}</h3><p class="mute" style="margin:0 0 16px">${esc(x.g)}</p><div class="art" style="margin-bottom:20px">${tile(id)}</div>`,
    );
    return;
  }
  sheet(`<button class="ibtn x" data-a="close" aria-label="Fechar">${ic('x')}</button><h3>${mine ? 'Editar exercício' : 'Novo exercício'}</h3>
 <label class="lbl" for="xn" style="margin-top:10px">Nome</label><input id="xn" value="${esc(mine ? x.n : '')}" placeholder="Ex.: Supino na máquina da academia">
 <label class="lbl" for="xg" style="margin-top:12px">Grupo muscular</label><select id="xg">${GROUPS.map(g => `<option ${mine && x.g === g ? 'selected' : ''}>${g}</option>`).join('')}</select>
 <p class="mute" style="font-size:14px">Exercícios criados por você usam a ilustração padrão.</p>
 <div style="display:flex;gap:10px;margin-top:12px"><button class="btn gbtn" style="flex:1" data-a="lib-save" data-ex="${mine ? id : ''}">Salvar</button>${mine ? `<button class="btn sbtn" style="color:var(--bad)" data-a="lib-del" data-ex="${id}">${ic('trash')}</button>` : ''}</div>`);
  setTimeout(() => $('#xn')?.focus(), 50);
}