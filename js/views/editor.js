/**
 * Edição da ficha: exercícios, séries, alternativas.
 */
import { activeSession, maxFor, st } from '../core/stats.js';
import { Data } from '../core/store.js';
import { esc, ic, kg } from '../core/utils.js';
import { exOf, isC, nm, tile } from '../ui/figure.js';
import { V } from '../ui/state.js';
import { home } from './home.js';

/* ----- Editor ----- */
export function editor() {
  const w = Data.workouts[V.wid];
  if (!w) {
    V.v = 'home';
    return home(activeSession());
  }
  const items = w.items || [];
  return `<div class="ed"><div class="hd"><button class="ibtn" data-a="open" data-id="${w.id}" aria-label="Voltar">${ic('l')}</button><span style="flex:1;font-size:14px" class="mute">Salva automaticamente</span><button class="btn gbtn" data-a="open" data-id="${w.id}">Pronto</button></div>
 <label class="lbl" for="wname">Nome da ficha</label><input id="wname" class="nm" data-f="wname" value="${esc(w.name)}" placeholder="Ex.: Peito e tríceps">
 <div id="items">${items.map((it, k) => itemCard(it, k, items.length)).join('')}</div>
 <button class="btn gbtn bigadd" data-a="item-add">${ic('plus')}Adicionar exercício</button>
 <button class="btn danger" data-a="del-w">${ic('trash')}Apagar esta ficha</button></div>`;
}
export function subCard(it, x, j, k) {
  const c = (it.subcfg || {})[x] || {},
    S = st(x),
    mx = maxFor(x),
    cd = isC(x);
  return `<div class="subc"><div class="top">${tile(x)}<div style="flex:1"><b>${nm(x)}</b>${mx != null && !cd ? `<span class="chip g" style="margin-top:3px">${ic('trophy')}Recorde ${kg(mx)} kg</span>` : ''}</div><button class="ibtn" data-a="sub-del" data-k="${k}" data-j="${j}" aria-label="Remover ${nm(x)}">${ic('x')}</button></div>
 <div class="g3"><label><span class="lbl">Séries</span><input inputmode="numeric" data-f="ssets" data-k="${k}" data-ex="${x}" value="${esc(c.sets ?? '')}" placeholder="${esc(it.sets)}"></label><label><span class="lbl">${cd ? 'Minutos' : 'Repetições'}</span><input data-f="sreps" data-k="${k}" data-ex="${x}" value="${esc(c.reps ?? '')}" placeholder="${esc(it.reps || '')}"></label>${cd ? '' : `<label><span class="lbl">Padrão kg</span><input inputmode="decimal" data-f="work" data-ex="${x}" value="${S.work == null ? '' : kg(S.work)}" placeholder="–"></label>`}</div>
 <label style="display:block;margin-top:8px"><span class="lbl">Observação</span><input data-f="snote" data-k="${k}" data-ex="${x}" value="${esc(c.note || '')}" placeholder="Ex.: pegada mais fechada"></label></div>`;
}
export function cfgOf(it, ex) {
  const c = (it.subcfg || {})[ex] || {};
  return {
    sets: parseInt(c.sets) || parseInt(it.sets) || 3,
    reps: c.reps || it.reps || '',
    note: c.note || '',
  };
}
export function itemCard(it, k, n) {
  const s = st(it.ex),
    c = isC(it.ex);
  return `<div class="ic" style="animation-delay:${Math.min(k, 6) * 30}ms"><div class="top">${tile(it.ex)}<div style="flex:1"><b>${nm(it.ex)}</b><small>${esc(exOf(it.ex).g)}</small></div><div class="acts"><button class="ibtn" data-a="item-up" data-k="${k}" ${k ? '' : 'disabled'} aria-label="Subir">${ic('up')}</button><button class="ibtn" data-a="item-down" data-k="${k}" ${k < n - 1 ? '' : 'disabled'} aria-label="Descer">${ic('down')}</button><button class="ibtn del" data-a="item-del" data-k="${k}" aria-label="Remover exercício">${ic('trash')}</button></div></div>
 <div class="g3"><label><span class="lbl">Séries</span><input inputmode="numeric" data-f="isets" data-k="${k}" value="${esc(it.sets)}"></label><label><span class="lbl">${c ? 'Minutos' : 'Repetições'}</span><input data-f="ireps" data-k="${k}" value="${esc(it.reps)}" placeholder="${c ? '20' : '10-12'}"></label>${c ? '' : `<label><span class="lbl">Padrão kg</span><input inputmode="decimal" data-f="work" data-ex="${it.ex}" value="${s.work == null ? '' : kg(s.work)}" placeholder="–"></label>`}</div>
 <label style="display:block;margin-top:10px"><span class="lbl">Observação</span><input data-f="inote" data-k="${k}" value="${esc(it.note || '')}" placeholder="Ex.: banco no 3º furo"></label>
 <div class="subs"><span class="lbl">Se o aparelho estiver ocupado</span>${(it.subs || []).length ? '<p class="hint">Campos em branco usam os valores do exercício principal.</p>' : ''}${(it.subs || []).map((x, j) => subCard(it, x, j, k)).join('')}<button class="btn addsub" data-a="sub-add" data-k="${k}">${ic('plus')}Alternativa</button></div></div>`;
}
