(() => {
'use strict';
/* ============ costanti ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const MESI = ['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
const MESI3 = ['Gen','Feb','Mar','Apr','Mag','Giu','Lug','Ago','Set','Ott','Nov','Dic'];
const CATS = ['Weekend','Auto','Shopping','Abbonamenti','Viaggi','Salute','Extra'];
const KNOWN = ['weekend','auto','shopping','abbonamenti','viaggi','salute','extra','spesa','mobilita','casa'];
const colorOf = c => { if (c === 'Entrate') return 'var(--accent)'; const k = String(c).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); return KNOWN.includes(k) ? `var(--c-${k})` : 'var(--s-other)'; };
const PREVIEW = !!window.__SEED__;
const LS = { cfg: 'ge_cfg', base: PREVIEW ? 'ge_preview' : 'ge_demo', live: 'ge_live', theme: 'ge_theme' };
const ICON = {
  prev: '<svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  mese: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
  mov: '<svg viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>',
  anno: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>'
};

/* ============ utilità ============ */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const intIt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const eur = (v, o = {}) => {
  const [i, d] = Math.abs(v).toFixed(2).split('.');
  const neg = v < 0 && Math.abs(v) >= 0.005;
  const s = (neg ? '−' : (o.sign && v > 0 ? '+' : '')) + intIt(i) + (o.noCents ? '' : ',' + d) + ' €';
  return s;
};
const kfmt = v => Math.abs(v) >= 1000 ? (v / 1000).toString().replace('.', ',') + 'k' : String(v);
const mkOfDate = d => d.slice(0, 7);
const mkOfSheet = n => { const m = /^([A-Za-zÀ-ú]{3})(\d\d)$/.exec(n || ''); if (!m) return null; const i = MESI3.indexOf(m[1]); return i < 0 ? null : `20${m[2]}-${pad(i + 1)}`; };
const mkParts = mk => { const [y, m] = mk.split('-').map(Number); return { y, m }; };
const mkLabel = mk => { const { y, m } = mkParts(mk); return `${MESI[m - 1]} ${y}`; };
const mkAdd = (mk, n) => { let { y, m } = mkParts(mk); m += n; while (m > 12) { m -= 12; y++; } while (m < 1) { m += 12; y--; } return `${y}-${pad(m)}`; };
const dayLabel = d => { const [y, m, dd] = d.split('-').map(Number); const wd = ['dom','lun','mar','mer','gio','ven','sab'][new Date(y, m - 1, dd).getDay()]; return `${wd} ${dd} ${MESI3[m - 1].toLowerCase()}`; };
const parseAmount = s => { const n = parseFloat(String(s).trim().replace(/\s/g, '').replace(/\./g, m => /,/.test(s) ? '' : m).replace(',', '.')); return isFinite(n) ? Math.round(n * 100) / 100 : NaN; };
const load = (k, f) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : f; } catch { return f; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

/* ============ dati demo ============ */
function demoData() {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const tx = []; let id = 1;
  const now = new Date(); const cur = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const pool = [['Benzina','Auto',45,70],['Cena fuori','Weekend',18,45],['Aperitivo','Weekend',8,20],['Farmacia','Salute',8,40],['Vestiti','Shopping',30,120],['Regalo','Extra',10,40],['Caffè','Extra',1.2,4],['Cinema','Weekend',9,14]];
  for (let k = -3; k <= 0; k++) {
    const mk = mkAdd(cur, k); const { y, m } = mkParts(mk); const last = k === 0 ? now.getDate() : new Date(y, m, 0).getDate();
    tx.push({ id: 'd' + id++, date: `${mk}-${pad(Math.min(27, last))}`, desc: 'Stipendio', cat: 'Entrate', amt: 1750 });
    tx.push({ id: 'd' + id++, date: `${mk}-01`, desc: 'Spotify', cat: 'Abbonamenti', amt: -3.5 });
    for (let i = 0; i < 14; i++) { const [d, c, lo, hi] = pick(pool); tx.push({ id: 'd' + id++, date: `${mk}-${pad(1 + Math.floor(rnd() * last))}`, desc: d, cat: c, amt: -Math.round((lo + rnd() * (hi - lo)) * 100) / 100 }); }
  }
  return { opening: 300, tx, n: id };
}

/* ============ stato ============ */
let cfg = PREVIEW ? null : load(LS.cfg, null);
let live = !!(cfg && cfg.url && cfg.key);
let base, queue = [], viewTx = [], idx = {}, minMk = '', maxMk = '';
const TODAY = todayStr(), CUR = mkOfDate(TODAY);
const ui = { tab: 'mese', mk: CUR, year: +CUR.slice(0, 4), cat: null, q: '', fc: '', fm: '', limit: 60, loading: false, sync: 'ok' };

function initData() {
  if (live) { const c = load(LS.live, null); base = c?.base || { opening: 0, tx: [] }; queue = c?.queue || []; ui.loading = !c?.base; }
  else { base = load(LS.base, null); if (!base) { base = window.__SEED__ ? { opening: window.__SEED__.opening, tx: window.__SEED__.tx.map(t => ({ ...t })), n: 1 } : demoData(); store(LS.base, base); } queue = []; }
}
const persist = () => live ? store(LS.live, { base, queue }) : store(LS.base, base);

function applyOps() {
  let tx = base.tx.map(t => ({ ...t }));
  for (const op of queue) {
    if (op.op === 'add') tx.push({ id: op.tmp, ...op.tx, sheet: null, pending: true });
    else if (op.op === 'update') { const t = tx.find(x => x.id === op.id); if (t) { Object.assign(t, op.tx, { label: undefined, pending: true }); } }
    else if (op.op === 'delete') tx = tx.filter(x => x.id !== op.id);
  }
  return tx;
}

function recompute() {
  viewTx = applyOps();
  for (const t of viewTx) t.mk = mkOfSheet(t.sheet) || mkOfDate(t.date);
  idx = {};
  for (const t of viewTx) {
    const m = idx[t.mk] ||= { inc: 0, exp: 0, cats: {}, list: [], start: 0, end: 0 };
    m.list.push(t);
    if (t.amt > 0) m.inc += t.amt; else { m.exp += -t.amt; m.cats[t.cat] = (m.cats[t.cat] || 0) + -t.amt; }
  }
  const keys = Object.keys(idx).sort();
  let bal = base.opening || 0;
  for (const k of keys) { idx[k].start = bal; bal += idx[k].inc - idx[k].exp; idx[k].end = bal; }
  minMk = keys[0] || CUR; maxMk = keys.length && keys[keys.length - 1] > CUR ? keys[keys.length - 1] : CUR;
  if (ui.mk < minMk) ui.mk = minMk;
}
const M = mk => idx[mk] || { inc: 0, exp: 0, cats: {}, list: [], start: balBefore(mk), end: balBefore(mk) };
function balBefore(mk) { let b = base.opening || 0, last = null; for (const k of Object.keys(idx).sort()) { if (k < mk) last = k; } return last ? idx[last].end : b; }

/* ============ sincronizzazione ============ */
async function api(body, c = cfg) {
  const r = await fetch(c.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ key: c.key, ...body }) });
  const txt = await r.text();
  try { return JSON.parse(txt); } catch { return { ok: false, error: 'Risposta non valida dallo script. Controlla che l’app web sia pubblicata con accesso “Chiunque”.' }; }
}
function merge(res) {
  if (res.opening != null) base.opening = res.opening;
  if (res.touched) { base.tx = base.tx.filter(t => !res.touched.includes(t.sheet)).concat(res.tx); }
  else if (res.tx) base.tx = res.tx;
}
let pumping = false, retryT = null;
async function pump() {
  if (!live || pumping) return; pumping = true; setSync('busy');
  while (queue.length) {
    const op = queue[0]; let res;
    try { res = await api(op.op === 'add' ? { action: 'add', tx: op.tx } : op.op === 'update' ? { action: 'update', id: op.id, orig: op.orig, tx: op.tx } : { action: 'delete', id: op.id, orig: op.orig }); }
    catch { pumping = false; setSync('off'); clearTimeout(retryT); retryT = setTimeout(pump, 8000); return; }
    queue.shift();
    if (!res.ok) { toast('Non salvato: ' + res.error); await refresh(true); continue; }
    merge(res); persist(); recompute(); render();
  }
  pumping = false; persist(); setSync('ok');
}
async function refresh(silent) {
  if (!live) return;
  if (queue.length && !silent) { await pump(); return; }
  setSync('busy');
  try { const res = await api({ action: 'list' }); if (!res.ok) { setSync('off'); toast(res.error); return; } base = { opening: res.opening, tx: res.tx }; ui.loading = false; persist(); recompute(); render(); setSync('ok'); }
  catch { setSync('off'); ui.loading = false; render(); }
}
function setSync(s) {
  ui.sync = s; const el = $('#sync'); if (!el) return;
  const n = queue.length;
  const map = PREVIEW ? ['demo', 'Anteprima'] : !live ? ['demo', 'Demo'] : s === 'busy' ? ['busy', 'Sincronizzo…'] : s === 'off' ? ['off', n ? `Offline · ${n} in coda` : 'Offline'] : ['', 'Sincronizzato'];
  el.className = 'pill ' + map[0]; el.innerHTML = `<i></i>${map[1]}`;
}

/* ============ operazioni ============ */
function dispatch(op) {
  if (live) { queue.push(op); persist(); recompute(); render(); pump(); return; }
  if (op.op === 'add') base.tx.push({ id: 'd' + (base.n = (base.n || 1000) + 1), ...op.tx });
  else if (op.op === 'update') { const t = base.tx.find(x => x.id === op.id); if (t) { Object.assign(t, op.tx); delete t.label; } }
  else base.tx = base.tx.filter(x => x.id !== op.id);
  persist(); recompute(); render();
}
function opAdd(tx) { dispatch({ op: 'add', tmp: 't' + Date.now() + Math.random().toString(36).slice(2, 6), tx }); }
function opUpdate(id, orig, tx) {
  if (live) { const q = queue.find(o => o.op === 'add' && o.tmp === id); if (q) { q.tx = tx; persist(); recompute(); render(); return; } }
  dispatch({ op: 'update', id, orig, tx });
}
function opDelete(id, orig) {
  if (live) { const i = queue.findIndex(o => o.op === 'add' && o.tmp === id); if (i >= 0) { queue.splice(i, 1); persist(); recompute(); render(); return; } }
  dispatch({ op: 'delete', id, orig });
}

/* ============ rendering ============ */
const txHtml = t => {
  const c = colorOf(t.cat), inc = t.amt > 0;
  return `<button class="tx${t.pending ? ' pending' : ''}" data-id="${esc(t.id)}" style="--c:${c}">
    <span class="ic" style="background:color-mix(in srgb,${c} 26%,var(--surface))">${esc((t.cat || '?')[0])}</span>
    <span class="t"><b>${esc(t.desc || t.cat)}</b><span>${esc(t.cat)}${t.label ? ' · ' + esc(t.label) : ''}</span></span>
    <span class="a${inc ? ' in' : ''}">${eur(t.amt, { sign: true })}</span></button>`;
};
function listHtml(list, o = {}) {
  if (!list.length) return `<div class="empty"><b>${o.emptyTitle || 'Nessun movimento'}</b>${o.emptyText || 'Premi “Nuova spesa” per aggiungerne uno.'}</div>`;
  const sorted = [...list].sort((a, b) => b.date.localeCompare(a.date) || String(b.id).localeCompare(String(a.id)));
  const shown = sorted.slice(0, o.limit || 9999); let out = '', cur = '';
  for (const t of shown) {
    if (t.date !== cur) { cur = t.date; const dsum = sorted.filter(x => x.date === cur).reduce((s, x) => s + x.amt, 0); out += `<div class="day"><span>${dayLabel(cur)}${o.year ? ' ' + cur.slice(0, 4) : ''}</span><span>${eur(dsum, { sign: true })}</span></div>`; }
    out += txHtml(t);
  }
  if (sorted.length > shown.length) out += `<button class="more" data-more>Mostra altri ${Math.min(60, sorted.length - shown.length)}</button>`;
  return out;
}
function catRows(cats, total, pressable) {
  const rows = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  if (!rows.length) return `<div class="empty">Nessuna spesa in questo periodo.</div>`;
  return rows.map(([c, v]) => { const p = total ? v / total * 100 : 0;
    return `<div class="cat-row" ${pressable ? `role="button" tabindex="0" data-cat="${esc(c)}" aria-pressed="${ui.cat === c}"` : ''}>
      <span class="n"><i class="dot" style="background:${colorOf(c)}"></i>${esc(c)}</span>
      <span class="v">${eur(v)}<em>${p < 1 ? '<1' : Math.round(p)}%</em></span>
      <span class="track"><span class="fill" style="display:block;width:${p}%;background:${colorOf(c)}"></span></span></div>`; }).join('');
}

function renderTop() {
  const el = $('#topLeft');
  if (ui.tab === 'mese') {
    el.innerHTML = `<div class="month-nav"><button class="icon-btn" data-mnav="-1" aria-label="Mese precedente" ${ui.mk <= minMk ? 'disabled style="opacity:.3"' : ''}>${ICON.prev}</button>
      <h1 id="mTitle">${mkLabel(ui.mk)}</h1><button class="icon-btn" data-mnav="1" aria-label="Mese successivo" ${ui.mk >= maxMk ? 'disabled style="opacity:.3"' : ''}>${ICON.next}</button></div>`;
  } else {
    const years = [...new Set(Object.keys(idx).map(k => +k.slice(0, 4)))].sort();
    el.innerHTML = ui.tab === 'mov' ? `<div class="month-nav"><h1>Movimenti</h1></div>`
      : `<div class="month-nav"><h1>Anno</h1></div><div class="yr-sw" style="margin-left:6px">${(years.length ? years : [ui.year]).map(y => `<button data-year="${y}" aria-pressed="${y === ui.year}">${y}</button>`).join('')}</div>`;
  }
}

function renderMese() {
  const m = M(ui.mk), { y, m: mo } = mkParts(ui.mk), n = new Date(y, mo, 0).getDate();
  const isCur = ui.mk === CUR, past = ui.mk < CUR;
  const upTo = m.list.filter(t => t.date <= TODAY).reduce((s, t) => s + t.amt, 0);
  const bal = isCur ? m.start + upTo : m.end, label = isCur ? 'Saldo attuale' : past ? 'Saldo a fine mese' : 'Saldo previsto a fine mese';
  const [ip, dp] = eur(bal).replace(' €', '').split(',');
  const perDay = Array(n + 1).fill(0), incDay = Array(n + 1).fill(0), cntDay = Array(n + 1).fill(0);
  for (const t of m.list) { const d = +t.date.slice(8, 10); if (t.date.slice(0, 7) !== ui.mk) continue; cntDay[d]++; if (t.amt < 0) perDay[d] += -t.amt; else incDay[d] += t.amt; }
  const mx = Math.max(...perDay, 1);
  const elapsed = isCur ? +TODAY.slice(8) : past ? n : 0;
  const avg = elapsed ? m.list.filter(t => t.amt < 0 && t.date <= TODAY).reduce((s, t) => s - t.amt, 0) / elapsed : 0;
  let bars = '';
  for (let d = 1; d <= n; d++) {
    const tip = `<b>${d} ${MESI[mo - 1]}</b>${perDay[d] ? 'Uscite ' + eur(perDay[d]) : 'Nessuna uscita'}${incDay[d] ? '<br>Entrate ' + eur(incDay[d]) : ''}`;
    bars += `<div class="tape-col${isCur && d === +TODAY.slice(8) ? ' today' : ''}" tabindex="0" data-tip="${esc(tip)}" aria-label="${d} ${MESI[mo - 1]}: uscite ${eur(perDay[d])}">
      ${perDay[d] ? `<span class="b" style="height:${Math.max(5, perDay[d] / mx * 100)}%"></span>` : `${ui.mk}-${pad(d)}` <= TODAY ? '<span class="b zero"></span>' : ''}${incDay[d] ? '<span class="inc"></span>' : ''}</div>`;
  }
  const sav = m.inc > 0 ? (m.inc - m.exp) / m.inc * 100 : null;
  const list = ui.cat ? m.list.filter(t => t.cat === ui.cat) : m.list;
  $('#v-mese').innerHTML = `<div class="grid mese-grid">
    <div class="col-l">
      <div class="card hero">
        <div class="lbl">${label}</div>
        <div class="big">${bal < 0 ? '−' : ''}${bal < 0 ? ip.replace('−', '') : ip}<small>,${dp} €</small></div>
        <div class="delta">Partenza del mese ${eur(m.start)}</div>
        <div class="tape"><div class="tape-title">Uscite giorno per giorno</div><div class="tape-bars" role="group" aria-label="Uscite giorno per giorno">${bars}</div>
          <div class="tape-axis"><span>1</span><span>${Math.ceil(n / 2)}</span><span>${n}</span></div>
          <div class="tape-cap">${avg ? `Media ${eur(avg)} al giorno. ` : ''}Ogni barra è un giorno: più è alta, più hai speso. Una base appena accennata è un giorno senza spese. Il trattino blu sotto una colonna è oggi, il pallino un’entrata.</div></div>
      </div>
      <div class="kpis">
        <div class="kpi"><span>Entrate</span><b class="pos">${eur(m.inc, { noCents: m.inc >= 1000 })}</b></div>
        <div class="kpi"><span>Uscite</span><b>${eur(m.exp, { noCents: m.exp >= 1000 })}</b></div>
        <div class="kpi"><span>Risparmio</span><b class="${sav == null ? '' : sav < 0 ? 'neg' : 'pos'}">${sav == null ? '—' : Math.round(sav) + '%'}</b></div>
      </div>
    </div>
    <div class="card"><h2>Dove sono andati i soldi</h2>${catRows(m.cats, m.exp, true)}</div>
  </div>
  <div class="card" style="margin-top:14px"><h2>${ui.cat ? esc(ui.cat) + ' · ' + MESI[mo - 1] : 'Movimenti del mese'} ${ui.cat ? '<button class="pill" data-clearcat style="margin-left:6px">Mostra tutto ✕</button>' : ''}</h2>
    ${listHtml(list, { emptyTitle: 'Questo mese è ancora vuoto' })}</div>`;
}

function renderMov() {
  const cats = [...new Set(viewTx.map(t => t.cat))].sort(), months = Object.keys(idx).sort().reverse();
  const q = ui.q.trim().toLowerCase();
  const list = viewTx.filter(t => (!ui.fc || t.cat === ui.fc) && (!ui.fm || t.mk === ui.fm) && (!q || (t.desc + ' ' + t.cat).toLowerCase().includes(q)));
  const inc = list.filter(t => t.amt > 0).reduce((s, t) => s + t.amt, 0), exp = list.filter(t => t.amt < 0).reduce((s, t) => s - t.amt, 0);
  const keep = document.activeElement && document.activeElement.id === 'fq';
  $('#v-mov').innerHTML = `<div class="card"><div class="tools">
      <input id="fq" class="search" type="search" placeholder="Cerca (es. benzina, Zara)" value="${esc(ui.q)}" aria-label="Cerca">
      <select id="fc" class="sel" aria-label="Categoria"><option value="">Tutte le categorie</option>${cats.map(c => `<option ${ui.fc === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
      <select id="fm" class="sel" aria-label="Mese"><option value="">Tutti i mesi</option>${months.map(k => `<option value="${k}" ${ui.fm === k ? 'selected' : ''}>${mkLabel(k)}</option>`).join('')}</select></div>
    <div class="muted" style="font-size:.86rem">${list.length} movimenti · uscite ${eur(exp)} · entrate ${eur(inc)}</div>
    ${listHtml(list, { limit: ui.limit, year: true, emptyTitle: 'Nessun risultato', emptyText: 'Prova a cambiare ricerca o filtri.' })}</div>`;
  if (keep) { const f = $('#fq'); f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
}

/* ---- grafici SVG ---- */
const niceStep = v => { if (v <= 0) return 25; const p = 10 ** Math.floor(Math.log10(v)), f = v / p; return ([1, 1.5, 2, 2.5, 3, 4, 5, 10].find(n => n >= f - 1e-9)) * p; };
function scale(lo, hi) { lo = Math.min(lo, 0); hi = Math.max(hi, 1); const step = niceStep((hi - lo) / 4), top = Math.ceil(hi / step) * step, bot = Math.floor(lo / step) * step, ticks = []; for (let v = bot; v <= top + 1e-9; v += step) ticks.push(v); return { top, bot, ticks }; }
function barPath(x, y0, w, h, r) { r = Math.min(r, h, w / 2); return `M${x},${y0}v${-(h - r)}a${r},${r} 0 0 1 ${r},${-r}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - r}z`; }
function chartBars(el, rows) {
  const W = Math.max(280, el.clientWidth), H = W < 520 ? 240 : 290, L = 38, R = 8, T = 16, B = 22, iw = W - L - R, ih = H - T - B;
  const bal = rows.filter(r => r.has);
  const sc = scale(Math.min(0, ...bal.map(r => r.end)), Math.max(...rows.flatMap(r => [r.inc, r.exp]), ...bal.map(r => r.end), 1));
  const top = sc.top, bot = sc.bot, gw = iw / rows.length, bw = Math.max(3, Math.min(16, (gw - 6) / 2));
  const y = v => T + ih - (v - bot) / (top - bot) * ih, y0 = y(0), x = i => L + gw * i + gw / 2;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Entrate, uscite e saldo per mese">`;
  for (const v of sc.ticks) { s += `<line class="gl" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${kfmt(Math.round(v))}</text>`; }
  rows.forEach((r, i) => {
    const cx = x(i);
    if (r.inc > 0) s += `<path d="${barPath(cx - bw - 1, y0, bw, y0 - y(r.inc), 4)}" fill="var(--c-in)"/>`;
    if (r.exp > 0) s += `<path d="${barPath(cx + 1, y0, bw, y0 - y(r.exp), 4)}" fill="var(--c-out)"/>`;
    s += `<text x="${cx}" y="${H - 6}" text-anchor="middle">${r.label}</text>`;
  });
  if (bal.length) {
    s += `<polyline fill="none" stroke="var(--c-bal)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${rows.map((r, i) => r.has ? `${x(i)},${y(r.end)}` : null).filter(Boolean).join(' ')}"/>`;
    rows.forEach((r, i) => { if (r.has) s += `<circle cx="${x(i)}" cy="${y(r.end)}" r="4" fill="var(--c-bal)" stroke="var(--surface)" stroke-width="2"/>`; });
  }
  rows.forEach((r, i) => {
    const tip = `<b>${r.full}</b>Entrate ${eur(r.inc)}<br>Uscite ${eur(r.exp)}<br>Risparmio ${r.inc ? Math.round((r.inc - r.exp) / r.inc * 100) + '%' : '—'}${r.has ? `<br>Saldo ${eur(r.end)}` : ''}`;
    s += `<rect class="hit" x="${L + gw * i}" y="${T}" width="${gw}" height="${ih + B}" data-tip="${esc(tip)}"/>`;
  });
  el.innerHTML = s + '</svg>';
}
function chartLine(el, rows) {
  const pts = rows.map((r, i) => ({ ...r, i })).filter(r => r.has);
  if (!pts.length) { el.innerHTML = '<div class="empty">Nessun dato.</div>'; return; }
  const W = Math.max(280, el.clientWidth), H = W < 520 ? 190 : 230, L = 40, R = 40, T = 14, B = 22, iw = W - L - R, ih = H - T - B, gw = iw / rows.length;
  const sc = scale(Math.min(...pts.map(p => p.end)), Math.max(...pts.map(p => p.end))), top = sc.top, bot = sc.bot, y = v => T + ih - (v - bot) / (top - bot) * ih, x = i => L + gw * i + gw / 2;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Saldo a fine mese">`;
  for (const v of sc.ticks) { s += `<line class="gl" x1="${L}" x2="${W - R + 30}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${kfmt(Math.round(v))}</text>`; }
  rows.forEach((r, i) => { s += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${r.label}</text>`; });
  s += `<polyline fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${pts.map(p => `${x(p.i)},${y(p.end)}`).join(' ')}"/>`;
  pts.forEach(p => { s += `<circle cx="${x(p.i)}" cy="${y(p.end)}" r="4.5" fill="var(--accent)" stroke="var(--surface)" stroke-width="2"/>`; });
  const last = pts[pts.length - 1], prev = pts[pts.length - 2], below = prev && last.end < prev.end; s += `<text x="${x(last.i)}" y="${y(last.end) + (below ? 20 : -11)}" text-anchor="middle" style="fill:var(--ink);font-weight:700">${eur(last.end, { noCents: true })}</text>`;
  rows.forEach((r, i) => { if (r.has) s += `<rect class="hit" x="${L + gw * i}" y="${T}" width="${gw}" height="${ih + B}" data-tip="${esc(`<b>${r.full}</b>Saldo ${eur(r.end)}`)}"/>`; });
  el.innerHTML = s + '</svg>';
}

function renderAnno() {
  const y = ui.year, rows = [];
  for (let m = 1; m <= 12; m++) { const mk = `${y}-${pad(m)}`, d = idx[mk]; rows.push({ mk, label: MESI3[m - 1], full: `${MESI[m - 1]} ${y}`, inc: d?.inc || 0, exp: d?.exp || 0, end: d?.end || 0, start: d?.start || 0, has: !!d }); }
  const tinc = rows.reduce((s, r) => s + r.inc, 0), texp = rows.reduce((s, r) => s + r.exp, 0), cats = {};
  rows.forEach(r => Object.entries(idx[r.mk]?.cats || {}).forEach(([c, v]) => cats[c] = (cats[c] || 0) + v));
  const withData = rows.filter(r => r.has), lastR = withData[withData.length - 1];
  $('#v-anno').innerHTML = `<div class="kpis" style="margin-bottom:14px">
      <div class="kpi"><span>Entrate ${y}</span><b class="pos">${eur(tinc, { noCents: true })}</b></div>
      <div class="kpi"><span>Uscite ${y}</span><b>${eur(texp, { noCents: true })}</b></div>
      <div class="kpi"><span>Risparmio</span><b class="${tinc && tinc < texp ? 'neg' : 'pos'}">${tinc ? Math.round((tinc - texp) / tinc * 100) + '%' : '—'}</b></div></div>
    <div class="grid year-grid">
      <div class="card wide"><h2>Entrate, uscite e saldo mese per mese</h2><div class="legend"><span><i style="background:var(--c-in)"></i>Entrate</span><span><i style="background:var(--c-out)"></i>Uscite</span><span><i style="background:var(--c-bal);height:4px;width:16px;border-radius:3px"></i>Saldo a fine mese</span></div><div class="chart" id="ch1"></div></div>
      <div class="card"><h2>Spese per categoria nel ${y}</h2>${catRows(cats, texp, false)}</div>
      <div class="card"><h2>Mese per mese</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Mese</th><th>Entrate</th><th>Uscite</th><th>Risp.</th><th>Saldo</th></tr></thead><tbody>
        ${withData.map(r => `<tr><td>${r.label}</td><td>${eur(r.inc, { noCents: true })}</td><td>${eur(r.exp, { noCents: true })}</td><td>${r.inc ? Math.round((r.inc - r.exp) / r.inc * 100) + '%' : '—'}</td><td>${eur(r.end, { noCents: true })}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">Nessun dato per quest’anno</td></tr>'}
      </tbody></table></div></div></div>`;
  chartBars($('#ch1'), rows);
}

function render() {
  renderTop();
  $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + ui.tab));
  $$('[data-tab]').forEach(b => b.toggleAttribute('aria-current', b.dataset.tab === ui.tab) || (b.dataset.tab === ui.tab ? b.setAttribute('aria-current', 'page') : 0));
  $$('[data-tab]').forEach(b => { if (b.dataset.tab === ui.tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  if (ui.loading) { $('#v-' + ui.tab).innerHTML = '<div class="card empty"><b>Carico i dati dal foglio…</b>Alla prima apertura può servire qualche secondo.</div>'; setSync(ui.sync); return; }
  if (ui.tab === 'mese') renderMese(); else if (ui.tab === 'mov') renderMov(); else renderAnno();
  setSync(ui.sync);
}

/* ============ tooltip & toast ============ */
const tip = $('#tip'); let tipT;
function showTip(el, x, y) {
  tip.innerHTML = el.dataset.tip; tip.classList.add('on');
  const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + 'px'; tip.style.top = Math.max(8, y - h - 14) + 'px';
}
document.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const el = e.target.closest?.('[data-tip]'); if (el) showTip(el, e.clientX, e.clientY); else tip.classList.remove('on'); });
document.addEventListener('click', e => { const el = e.target.closest?.('[data-tip]'); if (el && e.pointerType !== 'mouse' && matchMedia('(hover:none)').matches) { const r = el.getBoundingClientRect(); showTip(el, r.left + r.width / 2, r.top); clearTimeout(tipT); tipT = setTimeout(() => tip.classList.remove('on'), 2200); } });
document.addEventListener('focusin', e => { const el = e.target.closest?.('[data-tip]'); if (el) { const r = el.getBoundingClientRect(); showTip(el, r.left + r.width / 2, r.top); } });
document.addEventListener('focusout', () => tip.classList.remove('on'));
let toastT; function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3400); }

/* ============ form movimento ============ */
const dlg = $('#dlgTx'); let form = null;
function openTx(t) {
  const isIn = t ? t.amt > 0 : false;
  form = { id: t?.id || null, orig: t ? { date: t.date, desc: t.desc, cat: t.cat, amt: t.amt } : null, inc: isIn, cat: t ? t.cat : 'Extra', legacy: t && t.cat !== 'Entrate' && !CATS.includes(t.cat) ? t.cat : null };
  $('#fTitle').textContent = t ? 'Modifica movimento' : 'Nuovo movimento';
  $('#fAmount').value = t ? Math.abs(t.amt).toFixed(2).replace('.', ',') : '';
  $('#fDesc').value = t ? t.desc : '';
  $('#fDate').value = t ? (t.date.slice(0, 7) === ui.mk || ui.tab !== 'mese' ? t.date : t.date) : (ui.tab === 'mese' && ui.mk !== CUR ? `${ui.mk}-01` : TODAY);
  $('#fDel').hidden = !t; $('#fErr').textContent = '';
  const counts = {}; viewTx.forEach(x => { const k = x.desc.trim(); if (k) counts[k] = (counts[k] || 0) + 1; });
  $('#descs').innerHTML = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 200).map(([d]) => `<option value="${esc(d)}">`).join('');
  syncForm(); dlg.showModal(); if (!t) setTimeout(() => $('#fAmount').focus(), 60);
}
function syncForm() {
  $$('#fType button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.t === 'in') === form.inc)));
  const cats = form.legacy ? [...CATS, form.legacy] : CATS;
  $('#fCatWrap').hidden = form.inc;
  if (!form.inc && !cats.includes(form.cat)) form.cat = 'Extra';
  $('#fCats').innerHTML = cats.map(c => `<button type="button" class="chip" role="radio" aria-checked="${form.cat === c}" data-c="${esc(c)}"><i style="background:${colorOf(c)}"></i>${esc(c)}</button>`).join('');
}
$('#fType').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; form.inc = b.dataset.t === 'in'; syncForm(); });
$('#fCats').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; form.cat = b.dataset.c; syncForm(); });
$('#fDesc').addEventListener('change', e => {
  if (form.id) return; const v = e.target.value.trim().toLowerCase(); if (!v) return;
  const hit = [...viewTx].sort((a, b) => b.date.localeCompare(a.date)).find(t => t.desc.trim().toLowerCase() === v);
  if (hit) { form.inc = hit.amt > 0; form.cat = hit.cat === 'Entrate' ? 'Extra' : hit.cat; if (!CATS.includes(form.cat) && form.cat !== 'Entrate') form.legacy = form.cat; syncForm(); }
});
$('#fSave').addEventListener('click', () => {
  const amt = parseAmount($('#fAmount').value), date = $('#fDate').value, desc = $('#fDesc').value.trim();
  if (!(amt > 0)) { $('#fErr').textContent = 'Inserisci un importo maggiore di zero.'; $('#fAmount').focus(); return; }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { $('#fErr').textContent = 'Scegli una data valida.'; return; }
  const cat = form.inc ? 'Entrate' : form.cat, tx = { date, desc: desc || cat, cat, amt: form.inc ? amt : -amt };
  if (form.id) opUpdate(form.id, form.orig, tx); else opAdd(tx);
  const mk = mkOfDate(date); if (ui.tab === 'mese') { ui.mk = mk; ui.cat = null; } render();
  dlg.close(); toast(form.id ? 'Modificato' : 'Aggiunto');
});
$('#fDel').addEventListener('click', () => { if (!confirm('Eliminare questo movimento?')) return; opDelete(form.id, form.orig); dlg.close(); toast('Eliminato'); });
$('#fCancel').addEventListener('click', () => dlg.close());
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
$('#fForm').addEventListener('submit', e => { e.preventDefault(); $('#fSave').click(); });

/* ============ impostazioni ============ */
const dset = $('#dlgSet');
function openSettings() {
  $('#sUrl').value = cfg?.url || ''; $('#sKey').value = cfg?.key || ''; $('#sErr').textContent = '';
  $('#sTheme').value = load(LS.theme, 'auto');
  $('#sConn').hidden = PREVIEW; $('#sPrev').hidden = !PREVIEW;
  $('#sDisc').hidden = !live; $('#sState').textContent = PREVIEW ? '' : live ? 'Collegato a Google Sheets.' : 'Modalità demo: i dati sono di prova e restano su questo dispositivo.';
  dset.showModal();
}
$('#sSave').addEventListener('click', async () => {
  const c = { url: $('#sUrl').value.trim(), key: $('#sKey').value.trim() }; const err = $('#sErr');
  if (!/^https:\/\/script\.google\.com\//.test(c.url)) { err.textContent = 'L’indirizzo deve iniziare con https://script.google.com/'; return; }
  if (!c.key) { err.textContent = 'Inserisci la chiave segreta.'; return; }
  err.textContent = 'Provo a collegarmi…';
  try { const res = await api({ action: 'list' }, c); if (!res.ok) { err.textContent = res.error; return; }
    cfg = c; store(LS.cfg, c); live = true; queue = []; base = { opening: res.opening, tx: res.tx }; ui.loading = false; persist(); recompute(); render(); dset.close(); toast(`Collegato · ${res.tx.length} movimenti`); }
  catch { err.textContent = 'Non riesco a raggiungere lo script. Controlla indirizzo e connessione.'; }
});
$('#sDisc').addEventListener('click', () => { if (!confirm('Scollegare il foglio? Torni ai dati demo su questo dispositivo (il foglio non viene toccato).')) return; try { localStorage.removeItem(LS.cfg); localStorage.removeItem(LS.live); } catch {} cfg = null; live = false; initData(); recompute(); render(); dset.close(); });
$('#sTheme').addEventListener('change', e => { store(LS.theme, e.target.value); applyTheme(); });
$('#sClose').addEventListener('click', () => dset.close());
$('#sCsv').addEventListener('click', () => {
  const rows = [...viewTx].sort((a, b) => a.date.localeCompare(b.date)).map(t => [t.date.split('-').reverse().join('/'), t.desc, t.cat, String(t.amt).replace('.', ',')]);
  const csv = '﻿' + [['Data', 'Descrizione', 'Categoria', 'Importo'], ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = `spese-${TODAY}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
});
function applyTheme() { const t = load(LS.theme, 'auto'); if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme = t; }

/* ============ eventi ============ */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-tab]'); if (t) { ui.tab = t.dataset.tab; ui.limit = 60; location.hash = ui.tab; render(); scrollTo(0, 0); return; }
  const mn = e.target.closest('[data-mnav]'); if (mn && !mn.disabled) { ui.mk = mkAdd(ui.mk, +mn.dataset.mnav); ui.cat = null; render(); return; }
  const yr = e.target.closest('[data-year]'); if (yr) { ui.year = +yr.dataset.year; render(); return; }
  const cr = e.target.closest('[data-cat]'); if (cr) { ui.cat = ui.cat === cr.dataset.cat ? null : cr.dataset.cat; render(); return; }
  if (e.target.closest('[data-clearcat]')) { ui.cat = null; render(); return; }
  if (e.target.closest('[data-more]')) { ui.limit += 60; render(); return; }
  const tx = e.target.closest('.tx'); if (tx) { const t = viewTx.find(x => String(x.id) === tx.dataset.id); if (t) openTx(t); return; }
  if (e.target.closest('[data-add]')) { openTx(null); return; }
  if (e.target.closest('[data-settings]')) { openSettings(); return; }
  if (e.target.closest('#sync')) { if (live) refresh(); else openSettings(); }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.cat-row[data-cat]')) { e.preventDefault(); e.target.click(); } });
document.addEventListener('input', e => { if (e.target.id === 'fq') { ui.q = e.target.value; ui.limit = 60; renderMov(); } });
document.addEventListener('change', e => { if (e.target.id === 'fc') { ui.fc = e.target.value; ui.limit = 60; renderMov(); } if (e.target.id === 'fm') { ui.fm = e.target.value; ui.limit = 60; renderMov(); } });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (ui.tab === 'anno' && !ui.loading) renderAnno(); }, 150); });
addEventListener('online', () => live && pump());
let hid = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) hid = Date.now(); else if (live && Date.now() - hid > 60000) refresh(); });
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (['mese', 'mov', 'anno'].includes(h) && h !== ui.tab) { ui.tab = h; render(); } });

/* ============ avvio ============ */
function mountChrome() {
  $$('[data-ico]').forEach(el => el.innerHTML = ICON[el.dataset.ico]);
}
applyTheme(); mountChrome(); initData(); recompute();
{ const h = location.hash.slice(1); if (['mese', 'mov', 'anno'].includes(h)) ui.tab = h; }
const yrs = Object.keys(idx).map(k => +k.slice(0, 4)); if (yrs.length && !yrs.includes(ui.year)) ui.year = Math.max(...yrs);
render();
if (live) { (queue.length ? pump() : Promise.resolve()).then(() => refresh(true)); }
window.__ge = { ui, get idx() { return idx; }, get viewTx() { return viewTx; }, render, eur };
})();
