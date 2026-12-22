/**
 * Treino em andamento: um exercício e uma série por vez.
 */
import { doneN, lastFor, maxFor, repTop, st, suggest } from '../core/stats.js';
import { dm, esc, ic, kg, wd } from '../core/utils.js';
import { isC, nm, tile } from '../ui/figure.js';
import { V } from '../ui/state.js';

/* ----- Execução ----- */
export function session(s) {
  if (V.cur >= s.entries.length) V.cur = 0;
  const tot = s.entries.reduce((x, e) => x + e.n, 0),
    dn = s.entries.reduce((x, e) => x + doneN(e), 0);
  return `<div class="sbar"><div class="in"><button class="ibtn" data-a="nav" data-v="home" aria-label="Sair (o treino continua)">${ic('l')}</button><div style="flex:1"><b>${esc(s.wname)}</b><small><span class="el">0 min</span> · ${dn}/${tot} séries</small></div><button class="btn fin" data-a="finish">Finalizar</button></div><div class="pbar"><i style="width:${tot ? (dn / tot) * 100 : 0}%"></i></div></div>
 <div class="dots">${s.entries
   .map((x, i) => {
     const p = x.parts.at(-1);
     const ok = doneN(x) >= x.n;
     return `<button class="dt ${i === V.cur ? 'on' : ''} ${ok ? 'ok' : ''}" data-a="goto" data-i="${i}" aria-label="${nm(p.ex)}">${tile(p.ex)}${ok ? `<span class="ck">${ic('check')}</span>` : ''}</button>`;
   })
   .join('')}</div>
 <div class="stage ${V.dir}" id="stage">${focus(s, s.entries[V.cur], V.cur)}</div>
 <div class="swipe"><button class="btn sbtn" data-a="goto" data-i="${V.cur - 1}" ${V.cur ? '' : 'disabled'}>${ic('l')}Anterior</button><button class="btn sbtn" data-a="goto" data-i="${V.cur + 1}" ${V.cur < s.entries.length - 1 ? '' : 'disabled'}>Próximo${ic('r')}</button></div>
 <button class="btn disc" data-a="discard">Descartar treino</button>`;
}
export function focus(s, e, i) {
  const part = e.parts.at(-1),
    ex = part.ex,
    c = isC(ex),
    S = st(ex);
  const dn = doneN(e),
    finished = dn >= e.n,
    L = lastFor(ex),
    mx = c ? null : maxFor(ex),
    prev = maxFor(ex, true);
  const pi = dn - e.parts.slice(0, -1).reduce((a, p) => a + p.sets.length, 0);
  const key = `${s.id}:${i}:${ex}:${dn}`;
  if (!V.draft || V.draft.key !== key) {
    const td = part.sets.at(-1) || e.parts.flatMap(p => p.sets).at(-1);
    const b = (L && (L.sets[pi] || L.sets.at(-1))) || td;
    V.draft = { key, w: b ? b.w : (S.work ?? null), r: b ? b.r : repTop(e.reps), f: '', ds: false };
  }
  const dr = V.draft,
    U1 = c ? 'NÍVEL' : 'KG',
    U2 = c ? 'MIN' : 'REPS',
    u1 = c ? 'nv' : 'kg';
  let h = `<div class="art">${tile(ex)}</div><div class="xn"><h2>${nm(ex)}</h2>${ex !== e.base ? `<span class="sub">${ic('swap')}no lugar de ${nm(e.base)}</span>` : ''}<div class="meta">${e.n} ${e.n === 1 ? 'série' : 'séries'} × ${esc(e.reps || '–')} ${c ? 'min' : 'reps'}</div>
  <div class="chips">${!c ? `<span class="chip">Padrão ${S.work == null ? '–' : kg(S.work) + ' kg'}</span>` : ''}${mx != null ? `<span class="chip g">${ic('trophy')}Recorde ${kg(mx)} kg</span>` : ''}</div>
  <div class="xacts"><button class="btn gbtn" data-a="swap" data-i="${i}">${ic('swap')}Trocar aparelho</button><button class="btn sbtn" data-a="exopts" data-i="${i}" aria-label="Opções do exercício">${ic('sl')}Opções</button></div></div>`;
  if (e.note)
    h += `<p class="mute" style="text-align:center;margin:12px 0 0;font-size:14px">${esc(e.note)}</p>`;
  h += `<div class="card"><div class="t"><span>ÚLTIMO TREINO</span><span>${L ? `${wd(L.t)} ${dm(L.t)}` : ''}</span></div>${L ? `<div class="lch">${L.sets.map((x, k) => `<span class="lc ${k === pi && !finished ? 'on' : ''}"><small>${k + 1}ª série${x.ds ? ' · drop' : ''}</small>${kg(x.w)}${u1} × ${x.r}</span>`).join('')}</div>` : '<span class="mute">Primeira vez neste exercício.</span>'}</div>`;
  const sg = dn === 0 ? suggest(ex, e.reps) : null;
  if (sg)
    h += `<div class="card sug"><b>${esc(sg.t)}</b><p>${esc(sg.why)}</p><div class="row"><button class="btn gbtn" data-a="sug-ok" data-ex="${ex}" data-to="${sg.to}" data-sid="${sg.sid}">Aceitar</button><button class="btn sbtn" data-a="sug-no" data-ex="${ex}" data-sid="${sg.sid}">Ignorar</button></div></div>`;
  if (!finished) {
    h += `<div class="setc"><div class="seth"><b><span>Série ${dn + 1}</span>de ${e.n}</b><div class="segs">${[...Array(e.n)].map((_, k) => `<i class="${k < dn ? 'd' : k === dn ? 'c' : ''}"></i>`).join('')}</div></div>
  <div class="steps"><div class="stp"><label for="dw">${U1}</label><input id="dw" inputmode="decimal" data-f="dw" value="${dr.w == null ? '' : kg(dr.w)}" placeholder="–"><div class="pm"><button data-a="st" data-k="w" data-d="-1" aria-label="Diminuir ${U1}">${ic('minus')}</button><button data-a="st" data-k="w" data-d="1" aria-label="Aumentar ${U1}">${ic('plus')}</button></div></div>
  <div class="stp"><label for="dr">${U2}</label><input id="dr" inputmode="numeric" data-f="dr" value="${dr.r == null ? '' : dr.r}" placeholder="–"><div class="pm"><button data-a="st" data-k="r" data-d="-1" aria-label="Diminuir ${U2}">${ic('minus')}</button><button data-a="st" data-k="r" data-d="1" aria-label="Aumentar ${U2}">${ic('plus')}</button></div></div></div>
  ${c ? '' : `<div class="feel"><button data-a="feel" data-v="facil" aria-pressed="${dr.f === 'facil'}">Foi fácil</button><button data-a="feel" data-v="dificil" aria-pressed="${dr.f === 'dificil'}">Foi difícil</button><button data-a="ds" aria-pressed="${!!dr.ds}">Drop set</button></div>`}
  <button class="btn gbtn done" data-a="done">${ic('check')}Concluir série ${dn + 1}</button></div>`;
  } else {
    const nx = s.entries.findIndex((f, m) => m !== i && doneN(f) < f.n);
    h += `<div class="setc fin2"><div class="ck">${ic('check')}</div><b>Exercício concluído</b><span class="mute">${dn} séries feitas</span>${nx >= 0 ? `<button class="btn gbtn" data-a="goto" data-i="${nx}">Próximo: ${nm(s.entries[nx].parts.at(-1).ex)}${ic('r')}</button>` : `<button class="btn gbtn" data-a="finish">Finalizar treino</button>`}<button class="btn sbtn" style="width:100%;margin-top:8px" data-a="extra" data-i="${i}">${ic('plus')}Série extra</button></div>`;
  }
  if (dn) {
    h += `<div class="card"><div class="t"><span>HOJE</span><span>toque para editar</span></div><div class="tl">`;
    e.parts.forEach((p, ppi) => {
      if (!p.sets.length) return;
      if (e.parts.length > 1) h += `<div class="pname">${nm(p.ex)}</div>`;
      h += p.sets
        .map((x, j) => {
          const pr = !c && prev != null && x.w > prev;
          return `<button class="tc ${pr ? 'pr' : ''}" data-a="edset" data-p="${ppi}" data-j="${j}">${pr ? ic('trophy') : ''}${kg(x.w)}${u1} × ${x.r}${x.f === 'facil' ? ' <small>fácil</small>' : x.f === 'dificil' ? ' <small>difícil</small>' : ''}${x.ds ? ' <small>drop set</small>' : ''}</button>`;
        })
        .join('');
    });
    h += `</div></div>`;
  }
  return h;
}