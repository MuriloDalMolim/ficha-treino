/**
 * Dados: salva no aparelho (localStorage) e, dentro do Claude, sincroniza com a conta.
 */
import { $, deep, toast } from './utils.js';
import { GENERIC } from '../data/exercises.js';
import { render } from '../ui/router.js';
import { V } from '../ui/state.js';

/* ================= dados: conta Claude (db) ou aparelho ================= */
export const COLLS = ['workouts', 'custom', 'stats', 'sessions'];
export const LKEY = 'ficha.v1',
  SKEY = 'ficha.prefs';
export let Data = { workouts: {}, custom: {}, stats: {}, sessions: {} };
export let PREF = { rest: 90 };
try {
  const j = JSON.parse(localStorage.getItem(LKEY));
  if (j) COLLS.forEach(c => (Data[c] = j[c] || {}));
} catch (e) {}
try {
  const j = JSON.parse(localStorage.getItem(SKEY));
  if (j) PREF = Object.assign(PREF, j);
} catch (e) {}
export function normalize() {
  Object.values(Data.custom).forEach(x => (x.p = GENERIC));
  Object.values(Data.workouts).forEach(w => {
    w.items = (w.items || []).map(it => ({ ...it, subs: it.subs || [], subcfg: it.subcfg || {} }));
  });
  Object.values(Data.sessions).forEach(s => {
    s.entries = s.entries || [];
    s.entries.forEach(e => {
      e.subs = e.subs || [];
      e.parts = e.parts || [];
      e.parts.forEach(
        p =>
          (p.sets = (p.sets || [])
            .filter(x => x.d !== false && x.w != null && x.r != null)
            .map(x => ({ w: x.w, r: x.r, f: x.f || '', ...(x.ds ? { ds: true } : {}) }))),
      );
    });
  });
}
export let DB = null,
  UID = null,
  connected = false;
const dirty = new Set(),
  pend = {},
  busy = {};
export function saveLocal() {
  try {
    localStorage.setItem(LKEY, JSON.stringify(Data));
  } catch (e) {}
}
export function savePref() {
  try {
    localStorage.setItem(SKEY, JSON.stringify(PREF));
  } catch (e) {}
}
export const dpath = (c, id) => `data/users/${UID}/lists/${c}` + (id ? '/' + id : '');
export function clean(o) {
  const r = deep(o);
  delete r.p;
  return r;
}
export function put(c, o, now) {
  Data[c][o.id] = o;
  if (c === 'custom') o.p = GENERIC;
  saveLocal();
  const k = c + '|' + o.id;
  if (!DB) {
    dirty.add(k);
    return;
  }
  clearTimeout(pend[k]);
  pend[k] = setTimeout(() => flush(c, o.id), now ? 0 : 500);
}
export function del(c, id) {
  delete Data[c][id];
  saveLocal();
  const k = c + '|' + id;
  if (!DB) {
    dirty.add(k);
    return;
  }
  clearTimeout(pend[k]);
  flush(c, id);
}
export async function flush(c, id) {
  const k = c + '|' + id;
  if (busy[k]) {
    busy[k] = 2;
    return;
  }
  busy[k] = 1;
  try {
    const ref = DB.doc(dpath(c, id));
    const o = Data[c][id];
    if (o) await ref.set(clean(o));
    else await ref.delete();
  } catch (e) {
    toast('Não consegui salvar na conta; ficou salvo neste aparelho', 'x');
  }
  const again = busy[k] === 2;
  busy[k] = 0;
  if (again) flush(c, id);
}
export async function connect() {
  if (typeof claude === 'undefined' || !claude.use) return;
  let db, user;
  try {
    [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
  } catch (e) {}
  if (!db || !user) return;
  const tm = setTimeout(() => {}, 10000);
  try {
    UID = await user.id();
    if (!UID) throw 0;
    const res = await Promise.all(COLLS.map(c => db.collection(dpath(c)).get()));
    clearTimeout(tm);
    // cópia profunda: os dados lidos da conta vêm congelados
    const N = {};
    COLLS.forEach((c, i) => {
      N[c] = {};
      res[i].docs.forEach(d => {
        N[c][d.id] = { ...deep(d.data()), id: d.id };
      });
    });
    for (const k of dirty) {
      const [c, id] = k.split('|');
      if (Data[c][id]) N[c][id] = Data[c][id];
      else delete N[c][id];
    }
    Data = N;
    normalize();
    DB = db;
    connected = true;
    saveLocal();
    for (const k of dirty) {
      const [c, id] = k.split('|');
      flush(c, id);
    }
    dirty.clear();
    if (!V.typing && !$('#layer').innerHTML) render(true);
  } catch (e) {
    clearTimeout(tm);
  }
}
