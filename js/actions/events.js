/**
 * Eventos: cliques, toque rápido no celular, deslizar entre exercícios e campos digitados.
 */
import {
  W,
  doSwap,
  editSet,
  exOpts,
  exSheet,
  finish,
  redrawItems,
  sample,
  saveW,
  settings,
  startWorkout,
  swapSheet,
} from './flows.js';
import { activeSession, doneN, maxFor, setsOf, st, stepFor } from '../core/stats.js';
import { COLLS, Data, PREF, clean, del, normalize, put, savePref } from '../core/store.js';
import { $, deep, kg, nid, num, toast } from '../core/utils.js';
import { exOf, isC, nm, svgCache } from '../ui/figure.js';
import { go, render } from '../ui/router.js';
import { PK, ask, closeSheet, drawPicker, layer, picker, sheet } from '../ui/sheets.js';
import { V } from '../ui/state.js';
import { addRest, startRest, stopRest } from '../ui/timers.js';
import { histDetail } from '../views/history.js';
import { LS, plist } from '../views/library.js';

document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]');
  if (!b) return;
  if (b.dataset.a !== 'bg' && Date.now() - lastFast < 700 && b === lastFastEl) return; // já tratado no toque
  act(b, ev);
});
/* Toque rápido: no celular, o 'click' às vezes se perde (dedo mexe um pouco, tela ainda rolando).
   Para os botões do treino, a ação dispara direto no fim do toque. */
export const FAST = new Set([
  'goto',
  'done',
  'st',
  'feel',
  'ds',
  'extra',
  'swap',
  'exopts',
  'rest-add',
  'rest-skip',
  'finish',
  'resume',
  'start',
]);
export let tStart = null,
  lastFast = 0,
  lastFastEl = null;
document.addEventListener(
  'touchstart',
  e => {
    const b = e.target.closest && e.target.closest('[data-a]');
    if (!b || e.touches.length > 1 || !FAST.has(b.dataset.a)) {
      tStart = null;
      return;
    }
    const t = e.touches[0];
    tStart = { b, x: t.clientX, y: t.clientY, t: Date.now() };
  },
  { passive: true, capture: true },
);
document.addEventListener(
  'touchend',
  e => {
    if (!tStart) return;
    const st0 = tStart;
    tStart = null;
    const t = e.changedTouches[0];
    if (
      Math.abs(t.clientX - st0.x) > 28 ||
      Math.abs(t.clientY - st0.y) > 28 ||
      Date.now() - st0.t > 1200 ||
      st0.b.disabled ||
      !st0.b.isConnected
    )
      return;
    e.preventDefault();
    lastFast = Date.now();
    lastFastEl = st0.b;
    act(st0.b, e);
  },
  { passive: false, capture: true },
);
export function act(b, ev) {
  const a = b.dataset.a,
    d = b.dataset;
  if (a === 'bg') {
    if (ev.target === b) closeSheet();
    return;
  }
  const s = activeSession(),
    i = +d.i,
    j = +d.j,
    k = +d.k;
  if (
    (a === 'goto' || a === 'done' || a === 'finish') &&
    document.activeElement &&
    document.activeElement.blur
  )
    document.activeElement.blur();
  try {
    switch (a) {
      case 'nav':
        go(d.v);
        break;
      case 'new': {
        const id = nid();
        put('workouts', { id, name: '', ts: Date.now(), items: [] });
        go('edit', { wid: id });
        setTimeout(() => $('#wname')?.focus(), 60);
        break;
      }
      case 'sample':
        sample();
        break;
      case 'open':
        go('work', { wid: d.id });
        break;
      case 'edit':
        go('edit', { wid: d.id });
        break;
      case 'start':
        if (s) {
          ask(
            'Já existe um treino em andamento',
            `"${s.wname}" ainda não foi finalizado. Quer descartá-lo e começar este?`,
            'Descartar e começar',
            () => {
              del('sessions', s.id);
              startWorkout(d.id);
            },
            1,
          );
        } else startWorkout(d.id);
        break;
      case 'resume':
        go('session', { dir: 'f' });
        break;
      case 'del-w':
        ask(
          'Apagar ficha?',
          'O histórico dos treinos já feitos continua guardado.',
          'Apagar',
          () => {
            del('workouts', V.wid);
            go('home');
          },
          1,
        );
        break;
      case 'item-add':
        picker('Adicionar exercício', ex => {
          const w = W();
          w.items = [
            ...(w.items || []),
            { id: nid(), ex, sets: isC(ex) ? 1 : 4, reps: isC(ex) ? '20' : '10-12', note: '', subs: [] },
          ];
          saveW();
          closeSheet();
          redrawItems();
          toast(`${exOf(ex).n} adicionado`);
          setTimeout(() => {
            const c = document.querySelectorAll('.ic');
            c[c.length - 1]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 40);
        });
        break;
      case 'item-up':
      case 'item-down': {
        const w = W(),
          it = [...w.items],
          t = a === 'item-up' ? k - 1 : k + 1;
        if (t < 0 || t >= it.length) return;
        [it[k], it[t]] = [it[t], it[k]];
        w.items = it;
        saveW();
        redrawItems();
        break;
      }
      case 'item-del': {
        const w = W(),
          name = exOf(w.items[k].ex).n;
        ask(
          'Remover exercício?',
          `${name} sai desta ficha.`,
          'Remover',
          () => {
            w.items = w.items.filter((_, x) => x !== k);
            saveW();
            render(true);
            toast(`${name} removido`, 'trash');
          },
          1,
        );
        break;
      }
      case 'sub-add': {
        const w = W(),
          it = w.items[k];
        picker(
          `Alternativa para ${exOf(it.ex).n}`,
          ex => {
            const subs = [...(it.subs || [])];
            if (!subs.includes(ex)) subs.push(ex);
            w.items = w.items.map((x, n) => (n === k ? { ...x, subs } : x));
            saveW();
            closeSheet();
            redrawItems();
          },
          [it.ex, ...(it.subs || [])],
        );
        break;
      }
      case 'sub-del': {
        const w = W();
        w.items = w.items.map((x, n) =>
          n === k ? { ...x, subs: (x.subs || []).filter((_, m) => m !== j) } : x,
        );
        saveW();
        redrawItems();
        break;
      }
      case 'goto':
        if (!s || i < 0 || i >= s.entries.length) return;
        V.dir = i > V.cur ? 'r' : i < V.cur ? 'l' : 'f';
        V.cur = i;
        V.draft = null;
        render(true);
        scrollTo(0, 0);
        setTimeout(
          () => document.querySelector('.dt.on')?.scrollIntoView({ inline: 'center', block: 'nearest' }),
          30,
        );
        break;
      case 'st': {
        const e = s.entries[V.cur],
          ex = e.parts.at(-1).ex,
          dr = V.draft,
          dlt = +d.d;
        if (d.k === 'w') {
          dr.w = Math.max(0, Math.round(((dr.w ?? 0) + dlt * stepFor(ex)) * 100) / 100);
          $('#dw').value = kg(dr.w);
        } else {
          dr.r = Math.max(0, (dr.r ?? 0) + dlt);
          $('#dr').value = dr.r;
        }
        break;
      }
      case 'feel': {
        const dr = V.draft;
        dr.f = dr.f === d.v ? '' : d.v;
        document
          .querySelectorAll('.feel button')
          .forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === dr.f)));
        break;
      }
      case 'ds': {
        // drop set: só uma marcação; explica por que a série teve poucas repetições
        const dr = V.draft;
        dr.ds = !dr.ds;
        b.setAttribute('aria-pressed', String(dr.ds));
        break;
      }
      case 'done': {
        const e = s.entries[V.cur],
          p = e.parts.at(-1),
          dr = V.draft;
        if (dr.w == null || !(dr.r > 0)) {
          toast(isC(p.ex) ? 'Informe o nível e os minutos' : 'Informe o peso e as repetições', 'x');
          return;
        }
        const prev = maxFor(p.ex, true),
          today = Math.max(-1, ...setsOf(s, p.ex).map(x => x.w));
        p.sets.push({ w: dr.w, r: dr.r, f: dr.f || '', ...(dr.ds ? { ds: true } : {}) });
        if (!isC(p.ex) && prev != null && dr.w > prev && dr.w > today)
          toast(`Novo recorde: ${kg(dr.w)} kg`, 'trophy');
        V.draft = null;
        V.dir = 'f';
        put('sessions', s);
        render(true);
        startRest();
        break;
      }
      case 'extra':
        s.entries[i].n++;
        V.draft = null;
        put('sessions', s);
        render(true);
        break;
      case 'tgt': {
        const e = s.entries[i];
        e.n = Math.max(Math.max(1, doneN(e)), e.n + +d.d);
        $('#tgt').textContent = e.n;
        V.draft = null;
        put('sessions', s);
        break;
      }
      case 'close-render':
        closeSheet();
        render(true);
        break;
      case 'edset':
        editSet(+d.p, j);
        break;
      case 'edsave': {
        const x = s.entries[V.cur].parts[+d.p].sets[j];
        const w = num($('#ew').value),
          r = parseInt($('#er').value);
        if (w == null || !(r > 0)) {
          toast('Valores inválidos', 'x');
          return;
        }
        x.w = w;
        x.r = r;
        const dsBox = $('#eds');
        if (dsBox) {
          if (dsBox.checked) x.ds = true;
          else delete x.ds;
        }
        put('sessions', s);
        closeSheet();
        V.draft = null;
        render(true);
        break;
      }
      case 'eddel':
        s.entries[V.cur].parts[+d.p].sets.splice(j, 1);
        put('sessions', s);
        closeSheet();
        V.draft = null;
        render(true);
        break;
      case 'swap':
        swapSheet(i);
        break;
      case 'exopts':
        exOpts(i);
        break;
      case 'swapto':
        doSwap(i, d.ex, false);
        break;
      case 'swaplib': {
        const e = s.entries[i];
        picker(
          'Usar outro exercício',
          ex => {
            sheet(
              `<h3>Salvar como alternativa?</h3><p class="mute">Deixar <b style="color:var(--ink)">${nm(ex)}</b> cadastrado como alternativa para ${nm(e.base)} nesta ficha.</p><div style="display:flex;gap:10px;margin-top:18px"><button class="btn gbtn" style="flex:1" data-a="swapsave" data-i="${i}" data-ex="${ex}">Salvar e trocar</button><button class="btn sbtn" style="flex:1" data-a="swaponce" data-i="${i}" data-ex="${ex}">Só hoje</button></div>`,
            );
          },
          [e.parts.at(-1).ex],
        );
        break;
      }
      case 'swapsave':
        doSwap(i, d.ex, true);
        break;
      case 'swaponce':
        doSwap(i, d.ex, false);
        break;
      case 'finish':
        finish();
        break;
      case 'discard':
        ask(
          'Descartar treino?',
          'As séries registradas hoje serão perdidas.',
          'Descartar',
          () => {
            del('sessions', s.id);
            stopRest();
            go('home');
          },
          1,
        );
        break;
      case 'sug-ok':
      case 'sug-no': {
        const S = { ...st(d.ex), id: d.ex, dis: d.sid };
        if (a === 'sug-ok') {
          S.work = num(d.to);
          toast(`Padrão: ${kg(S.work)} kg`);
        }
        put('stats', S);
        if (d.stay) b.closest('.sug').remove();
        else {
          V.draft = null;
          render(true);
        }
        break;
      }
      case 'hist-open':
        sheet(histDetail(Data.sessions[d.id]));
        break;
      case 'hist-del':
        ask(
          'Apagar registro?',
          'Este treino sai do histórico e deixa de contar para recordes e sugestões.',
          'Apagar',
          () => {
            del('sessions', d.id);
            render(true);
          },
          1,
        );
        break;
      case 'lg':
        LS.g = d.g;
        render(true);
        break;
      case 'pg':
        PK.g = d.g;
        drawPicker();
        break;
      case 'pick':
        if (PK.cb) PK.cb(d.ex);
        break;
      case 'lib-open':
        exSheet(d.ex);
        break;
      case 'lib-new':
        exSheet(null);
        break;
      case 'lib-save': {
        const n = $('#xn').value.trim(),
          g = $('#xg').value;
        if (!n) {
          $('#xn').focus();
          return;
        }
        const id = d.ex || 'c-' + nid();
        put('custom', { id, n, g, custom: true });
        delete svgCache[id];
        closeSheet();
        render(true);
        toast('Exercício salvo');
        break;
      }
      case 'lib-del':
        ask(
          'Apagar exercício?',
          'Ele some da biblioteca e das fichas onde aparece.',
          'Apagar',
          () => {
            const id = d.ex;
            del('custom', id);
            Object.values(Data.workouts).forEach(w => {
              const before = JSON.stringify(w.items);
              w.items = w.items
                .filter(x => x.ex !== id)
                .map(x => ({ ...x, subs: (x.subs || []).filter(y => y !== id) }));
              if (JSON.stringify(w.items) !== before) put('workouts', w);
            });
            render(true);
          },
          1,
        );
        break;
      case 'settings':
        settings();
        break;
      case 'copy': {
        const t = JSON.stringify({
          app: 'ficha',
          v: 1,
          ...Object.fromEntries(
            COLLS.map(c => [c, Object.fromEntries(Object.entries(Data[c]).map(([kk, o]) => [kk, clean(o)]))]),
          ),
        });
        navigator.clipboard.writeText(t).then(
          () => toast('Backup copiado'),
          () => {
            $('#imp').value = t;
            $('#imp').select();
            toast('Selecione e copie o texto');
          },
        );
        break;
      }
      case 'import': {
        let jj;
        try {
          jj = JSON.parse($('#imp').value);
        } catch (e) {
          toast('Backup inválido', 'x');
          return;
        }
        if (!jj || !jj.workouts) {
          toast('Backup inválido', 'x');
          return;
        }
        ask(
          'Restaurar backup?',
          'Os dados atuais serão substituídos pelos do backup.',
          'Restaurar',
          () => {
            COLLS.forEach(c => {
              Object.keys(Data[c]).forEach(id => {
                if (!(jj[c] || {})[id]) del(c, id);
              });
              Object.values(jj[c] || {}).forEach(o => put(c, deep(o), 1));
            });
            normalize();
            render(true);
            toast('Backup restaurado');
          },
          1,
        );
        break;
      }
      case 'ask-ok': {
        const cb = PK.ask;
        closeSheet();
        cb && cb();
        break;
      }
      case 'close':
        closeSheet();
        break;
      case 'rest-add':
        addRest(15000);
        break;
      case 'rest-skip':
        stopRest();
        break;
    }
  } catch (err) {
    console.error(err);
    toast('Algo deu errado: ' + ((err && err.message) || err), 'x');
  }
}

/* deslizar entre exercícios */
export let tx = null,
  ty = null;
document.addEventListener(
  'touchstart',
  e => {
    if (V.v !== 'session' || !e.target.closest('#stage') || e.target.closest('input,button')) return;
    tx = e.touches[0].clientX;
    ty = e.touches[0].clientY;
  },
  { passive: true },
);
document.addEventListener(
  'touchend',
  e => {
    if (tx == null) return;
    const dx = e.changedTouches[0].clientX - tx,
      dy = e.changedTouches[0].clientY - ty;
    tx = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      const s = activeSession();
      const n = V.cur + (dx < 0 ? 1 : -1);
      if (s && n >= 0 && n < s.entries.length) {
        V.dir = dx < 0 ? 'r' : 'l';
        V.cur = n;
        V.draft = null;
        render(true);
        scrollTo(0, 0);
      }
    }
  },
  { passive: true },
);

document.addEventListener('input', ev => {
  const t = ev.target,
    f = t.dataset.f;
  if (!f) return;
  if (f === 'dw') {
    V.draft.w = num(t.value);
  } else if (f === 'dr') {
    V.draft.r = parseInt(t.value) || null;
  } else if (f === 'work') {
    const S = { ...st(t.dataset.ex), id: t.dataset.ex };
    S.work = num(t.value);
    put('stats', S);
  } else if (f === 'wname') {
    W().name = t.value;
    saveW();
  } else if (f === 'isets') {
    W().items[+t.dataset.k].sets = parseInt(t.value) || '';
    saveW();
  } else if (f === 'ireps') {
    W().items[+t.dataset.k].reps = t.value;
    saveW();
  } else if (f === 'inote') {
    W().items[+t.dataset.k].note = t.value;
    saveW();
  } else if (f === 'ssets' || f === 'sreps' || f === 'snote') {
    const it = W().items[+t.dataset.k],
      ex = t.dataset.ex;
    it.subcfg = { ...(it.subcfg || {}) };
    const c = { ...(it.subcfg[ex] || {}) };
    if (f === 'ssets') c.sets = parseInt(t.value) || '';
    else if (f === 'sreps') c.reps = t.value;
    else c.note = t.value;
    it.subcfg[ex] = c;
    saveW();
  } else if (f === 'lq') {
    LS.q = t.value;
    $('#llist').innerHTML = plist(LS.q, LS.g, 'lib-open');
  } else if (f === 'pq') {
    PK.q = t.value;
    $('#plist').innerHTML = plist(PK.q, PK.g, 'pick', PK.excl);
  } else if (f === 'rest') {
    PREF.rest = Math.max(0, parseInt(t.value) || 0);
    savePref();
  }
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.dataset.f === 'auto') {
    const S = { ...st(t.dataset.ex), id: t.dataset.ex };
    S.auto = t.checked;
    put('stats', S);
  }
});
document.addEventListener('focusin', ev => {
  if (ev.target.matches('input,textarea')) V.typing = 1;
});
document.addEventListener('focusout', () => {
  V.typing = 0;
});
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && layer.innerHTML) closeSheet();
  if (ev.key === 'Enter' && (ev.target.id === 'dw' || ev.target.id === 'dr')) ev.target.blur();
});