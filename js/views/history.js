/**
 * Histórico de treinos.
 */
import { doneN, doneSessions, volume } from '../core/stats.js';
import { dm, esc, ic, kg, mins, wd } from '../core/utils.js';
import { isC, nm, tile } from '../ui/figure.js';

/* ----- Histórico ----- */
export function hist() {
  const ss = doneSessions();
  let h = `<div class="hd"><h1>Histórico</h1></div>`;
  if (!ss.length)
    return (
      h +
      `<div class="empty">${tile('remada-curvada')}<h2>Nada por aqui ainda</h2><p>Quando você finalizar um treino, ele aparece aqui com todas as séries.</p></div>`
    );
  const tv = ss.reduce((a, s) => a + volume(s), 0);
  h += `<div class="stats"><div><b>${ss.length}</b><span>treinos</span></div><div><b>${Math.round(ss.reduce((a, s) => a + (s.end - s.start), 0) / 36e5)}h</b><span>treinando</span></div><div><b>${tv >= 1000 ? kg(Math.round(tv / 100) / 10) + 't' : Math.round(tv) + 'kg'}</b><span>volume total</span></div></div><div style="height:12px"></div>`;
  return (
    h +
    ss
      .map((s, i) => {
        const n = s.entries.reduce((a, e) => a + doneN(e), 0);
        return `<button class="hr" style="animation-delay:${Math.min(i, 8) * 35}ms" data-a="hist-open" data-id="${s.id}"><span class="d">${new Date(s.start).getDate()}<small>${new Date(s.start).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '').toUpperCase()}</small></span><span style="flex:1"><b>${esc(s.wname)}</b><small>${wd(s.start)} · ${mins(s.end - s.start)} min · ${n} séries · ${Math.round(volume(s))} kg</small></span><span class="mute">${ic('r')}</span></button>`;
      })
      .join('')
  );
}
export function histDetail(s) {
  return (
    `<button class="ibtn x" data-a="close" aria-label="Fechar">${ic('x')}</button><h3>${esc(s.wname)}</h3><p class="mute" style="margin:0">${wd(s.start)} ${dm(s.start)} · ${mins(s.end - s.start)} min · ${Math.round(volume(s))} kg de volume</p>` +
    s.entries
      .map(e =>
        e.parts
          .map(
            p =>
              `<div class="hx"><div style="display:flex;gap:10px;align-items:center">${tile(p.ex).replace('class="tile ', 'class="tile" style="width:40px;height:40px;border-radius:10px" data-x="')}<b>${nm(p.ex)}</b></div>${p.ex !== e.base ? `<span class="chip g">${ic('swap')}no lugar de ${nm(e.base)}</span>` : ''}<p>${p.sets.map(x => `${kg(x.w)} ${isC(p.ex) ? 'nv' : 'kg'} × ${x.r}${x.f === 'facil' ? ' (fácil)' : x.f === 'dificil' ? ' (difícil)' : ''}${x.ds ? ' (drop set)' : ''}`).join(' · ')}</p></div>`,
          )
          .join(''),
      )
      .join('') +
    `<button class="btn danger" data-a="hist-del" data-id="${s.id}">${ic('trash')}Apagar este registro</button>`
  );
}
