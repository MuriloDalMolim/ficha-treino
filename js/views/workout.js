/**
 * Página de uma ficha (pré-visualização antes de começar).
 */
import { activeSession, lastWorkout, maxFor, st } from '../core/stats.js';
import { Data } from '../core/store.js';
import { dm, esc, ic, kg } from '../core/utils.js';
import { isC, nm, tile } from '../ui/figure.js';
import { V } from '../ui/state.js';
import { cfgOf } from './editor.js';
import { home } from './home.js';

/* ----- Detalhe da ficha ----- */
export function workView() {
  const w = Data.workouts[V.wid];
  if (!w) {
    V.v = 'home';
    return home(activeSession());
  }
  const items = w.items || [],
    ls = lastWorkout(w.id);
  return `<div class="hd"><button class="ibtn" data-a="nav" data-v="home" aria-label="Voltar">${ic('l')}</button><span style="flex:1"></span><button class="btn sbtn" data-a="edit" data-id="${w.id}">${ic('edit')}Editar</button></div>
 <div class="wd"><div class="cover">${items
   .slice(0, 4)
   .map(i => tile(i.ex))
   .join('')}</div><h1 style="font-size:36px;font-weight:800">${esc(w.name || 'Sem nome')}</h1>
 <div class="stats" style="margin-top:14px"><div><b>${items.length}</b><span>exercícios</span></div><div><b>${items.reduce((x, i) => x + (parseInt(i.sets) || 0), 0)}</b><span>séries</span></div><div><b>${ls ? dm(ls.start) : '–'}</b><span>último treino</span></div></div>
 ${
   items.length
     ? items
         .map(it => {
           const S = st(it.ex),
             mx = maxFor(it.ex),
             c = isC(it.ex);
           return `<div class="xr">${tile(it.ex)}<div style="flex:1"><b>${nm(it.ex)}</b><small>${esc(it.sets)} × ${esc(it.reps || '–')}${c ? ' min' : ''}</small><div>${!c && S.work != null ? `<span class="chip">Padrão ${kg(S.work)} kg</span>` : ''}${!c && mx != null ? `<span class="chip g">${ic('trophy')}${kg(mx)} kg</span>` : ''}</div>${(
             it.subs || []
           )
             .map(x => {
               const c = cfgOf(it, x),
                 S2 = st(x),
                 m2 = isC(x) ? null : maxFor(x);
               return `<div class="altr">${tile(x)}<span><b>${ic('swap')} ${nm(x)}</b><small>${c.sets} × ${esc(c.reps || '–')}${!isC(x) && S2.work != null ? ` · Padrão ${kg(S2.work)} kg` : ''}${m2 != null ? ` · Recorde ${kg(m2)} kg` : ''}</small></span></div>`;
             })
             .join('')}</div></div>`;
         })
         .join('')
     : `<p class="mute">Nenhum exercício ainda. Toque em Editar para adicionar.</p>`
 }
 </div><div style="height:90px"></div><div class="dock"><div class="in"><button class="btn gbtn" data-a="start" data-id="${w.id}" ${items.length ? '' : 'disabled'}>${ic('play')}Começar treino</button></div></div>`;
}
