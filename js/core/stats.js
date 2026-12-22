/**
 * Consultas sobre o histórico: último treino, recorde, passo de carga e sugestão de peso padrão.
 */
import { Data } from './store.js';
import { dm, kg } from './utils.js';
import { exOf, isC } from '../ui/figure.js';

/* ================= consultas ================= */
export const doneSessions = () =>
  Object.values(Data.sessions)
    .filter(s => s.end)
    .sort((a, b) => b.start - a.start);
export const activeSession = () => Object.values(Data.sessions).find(s => !s.end);
export function setsOf(s, ex) {
  const r = [];
  (s.entries || []).forEach(e =>
    (e.parts || []).forEach(p => {
      if (p.ex === ex) p.sets.forEach(x => r.push(x));
    }),
  );
  return r;
}
export function lastFor(ex) {
  for (const s of doneSessions()) {
    const st = setsOf(s, ex);
    if (st.length) return { sid: s.id, t: s.start, sets: st };
  }
  return null;
}
export function maxFor(ex, onlyDone) {
  let m = null;
  for (const s of Object.values(Data.sessions)) {
    if (onlyDone && !s.end) continue;
    for (const x of setsOf(s, ex)) if (m == null || x.w > m) m = x.w;
  }
  return m;
}
export const st = ex => Data.stats[ex] || { id: ex, work: null, auto: true };
export function repLo(r) {
  const m = String(r || '').match(/(\d+)\s*(?:-|–|a|\/)\s*(\d+)/);
  if (m) return Math.min(+m[1], +m[2]);
  const n = parseInt(r);
  return n ? Math.max(1, n - 2) : 0;
}
export function repTop(r) {
  const m = String(r || '').match(/\d+/g);
  return m ? +m[m.length - 1] : 10;
}
export function lastWorkout(wid) {
  return doneSessions().find(s => s.wid === wid);
}
export function stepFor(ex) {
  if (isC(ex)) return 1;
  const ws = [...new Set(Object.values(Data.sessions).flatMap(s => setsOf(s, ex).map(x => x.w)))].sort(
    (a, b) => a - b,
  );
  let m = null;
  for (let i = 1; i < ws.length; i++) {
    const d = Math.round((ws[i] - ws[i - 1]) * 100) / 100;
    if (d > 0 && (m == null || d < m)) m = d;
  }
  if (m) return Math.min(10, Math.max(0.5, m));
  return /halter/i.test(exOf(ex).n) ? 2 : 1;
}
export const doneN = e => e.parts.reduce((a, p) => a + p.sets.length, 0);
export const volume = s =>
  s.entries.reduce(
    (a, e) =>
      a + e.parts.reduce((b, p) => b + (isC(p.ex) ? 0 : p.sets.reduce((c, x) => c + x.w * x.r, 0)), 0),
    0,
  );

/* Sugestão de peso padrão (nunca muda sozinha). Olha o último treino do exercício,
   ignora a 1ª série se foi mais leve (aquecimento) e vê o peso mais usado nas séries de trabalho. */
export function suggest(ex, reps) {
  if (isC(ex)) return null;
  const s = st(ex);
  if (s.auto === false) return null;
  const L = lastFor(ex);
  if (!L || s.dis === L.sid) return null;
  // séries com drop set não entram na conta: as repetições baixas ali são esperadas
  let ws = L.sets.filter(x => !x.ds);
  if (ws.length < 2) return null;
  const top = Math.max(...ws.map(x => x.w));
  if (ws.length >= 3 && ws[0].w < top) ws = ws.slice(1);
  const cnt = {};
  ws.forEach(x => (cnt[x.w] = (cnt[x.w] || 0) + 1));
  let mode = null;
  for (const w in cnt) {
    const v = +w;
    if (mode == null || cnt[w] > cnt[mode] || (cnt[w] === cnt[mode] && v < mode)) mode = v;
  }
  const lo = repLo(reps),
    work = s.work;
  if (work == null)
    return {
      ex,
      to: mode,
      sid: L.sid,
      t: `Definir padrão: ${kg(mode)} kg`,
      why: `No último treino (${dm(L.t)}) suas séries de trabalho foram com ${kg(mode)} kg.`,
    };
  if (mode > work) {
    const at = ws.filter(x => x.w >= mode);
    if (at.every(x => x.r >= lo && x.f !== 'dificil'))
      return {
        ex,
        to: mode,
        sid: L.sid,
        t: `Subir para ${kg(mode)} kg`,
        why: `No último treino (${dm(L.t)}) você fez ${at.length} séries com ${kg(mode)} kg ou mais e bateu as repetições.`,
      };
    return null;
  }
  if (mode < work)
    return {
      ex,
      to: mode,
      sid: L.sid,
      t: `Baixar para ${kg(mode)} kg`,
      why: `No último treino (${dm(L.t)}) a maior parte das séries de trabalho foi com ${kg(mode)} kg, abaixo do padrão de ${kg(work)} kg.`,
    };
  const atw = ws.filter(x => x.w === work),
    bad = atw.filter(x => x.r < lo || x.f === 'dificil');
  if (atw.length >= 2 && bad.length === atw.length) {
    let low = null;
    for (const z of doneSessions())
      for (const x of setsOf(z, ex)) if (x.w < work && (low == null || x.w > low)) low = x.w;
    if (low != null)
      return {
        ex,
        to: low,
        sid: L.sid,
        t: `Considerar ${kg(low)} kg`,
        why: `No último treino (${dm(L.t)}) você não bateu as repetições com ${kg(work)} kg em nenhuma série.`,
      };
  }
  return null;
}
