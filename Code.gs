/**
 * Gestione Spese — backend del sito
 * Incolla questo file in: Google Sheets → Estensioni → Apps Script
 * (guida completa in GUIDA.md)
 *
 * Il sito legge e scrive i fogli mensili (Nov25, Dic25, Gen26 … Dic26, Gen27 …)
 * con le colonne B Data · C Descrizione · D Categoria · E Importo, da riga 6.
 * Le uscite sono salvate con segno negativo, le entrate positive: come nel tuo file.
 */

// 1) Scegli una chiave lunga e casuale. Va inserita identica nelle impostazioni del sito.
const SECRET_KEY = 'CAMBIA-QUESTA-CHIAVE';

const MESI = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];
const FIRST_ROW = 6;          // la riga 5 è l'intestazione
const COL = 2;                // colonna B
const NCOL = 4;               // Data, Descrizione, Categoria, Importo
const OPENING_SHEET = '2026'; // foglio riepilogo che contiene il saldo iniziale
const OPENING_CELL = 'C4';

function doGet() {
  return json_({ ok: true, msg: 'Gestione Spese: script attivo' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);
    const req = JSON.parse(e.postData.contents);
    if (!SECRET_KEY || SECRET_KEY === 'CAMBIA-QUESTA-CHIAVE') {
      return json_({ ok: false, error: 'Imposta SECRET_KEY nello script prima di usarlo.' });
    }
    if (req.key !== SECRET_KEY) return json_({ ok: false, error: 'Chiave non valida.' });
    switch (req.action) {
      case 'list':   return json_(list_());
      case 'add':    return json_(add_(req.tx));
      case 'update': return json_(update_(req.id, req.orig, req.tx));
      case 'delete': return json_(delete_(req.id, req.orig));
      default:       return json_({ ok: false, error: 'Azione sconosciuta.' });
    }
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

/* ---------- azioni ---------- */

function list_() {
  const tx = [];
  monthSheets_().forEach(function (sh) { readSheet_(sh).forEach(function (t) { tx.push(t); }); });
  return { ok: true, opening: opening_(), tx: tx };
}

function add_(raw) {
  const tx = clean_(raw);
  const sh = sheetFor_(tx.date);
  writeRow_(sh, freeRow_(sh), tx);
  SpreadsheetApp.flush();
  return { ok: true, touched: [sh.getName()], tx: readSheet_(sh) };
}

function update_(id, orig, raw) {
  const tx = clean_(raw);
  const loc = locate_(id, orig);
  const newName = sheetNameFor_(tx.date);
  if (newName === loc.sh.getName()) {
    writeRow_(loc.sh, loc.row, tx);
    SpreadsheetApp.flush();
    return { ok: true, touched: [newName], tx: readSheet_(loc.sh) };
  }
  // la data è passata a un altro mese: sposto la riga nel foglio giusto
  const target = sheetFor_(tx.date);
  writeRow_(target, freeRow_(target), tx);
  loc.sh.getRange(loc.row, COL, 1, NCOL).clearContent();
  SpreadsheetApp.flush();
  return { ok: true, touched: [loc.sh.getName(), target.getName()], tx: readSheet_(loc.sh).concat(readSheet_(target)) };
}

function delete_(id, orig) {
  const loc = locate_(id, orig);
  loc.sh.getRange(loc.row, COL, 1, NCOL).clearContent(); // svuota senza spostare le altre righe
  SpreadsheetApp.flush();
  return { ok: true, touched: [loc.sh.getName()], tx: readSheet_(loc.sh) };
}

/* ---------- lettura ---------- */

function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function tz_() { return ss_().getSpreadsheetTimeZone(); }

function sheetKey_(name) {
  const m = /^([A-Za-z]{3})(\d{2})$/.exec(name);
  if (!m) return null;
  const i = MESI.indexOf(m[1]);
  return i < 0 ? null : { y: 2000 + Number(m[2]), m: i + 1 };
}
function monthSheets_() {
  return ss_().getSheets().filter(function (s) { return sheetKey_(s.getName()); });
}
function sheetNameFor_(dateStr) {
  return MESI[Number(dateStr.slice(5, 7)) - 1] + dateStr.slice(2, 4);
}
function opening_() {
  try {
    const v = ss_().getSheetByName(OPENING_SHEET).getRange(OPENING_CELL).getValue();
    return typeof v === 'number' ? v : 0;
  } catch (e) { return 0; }
}

// Date scritte come testo (es. "12-15/11/2026" per un viaggio): uso il primo giorno
function parseTextDate_(v) {
  const s = String(v).trim();
  let m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
  if (m) return m[3] + '-' + pad_(m[2]) + '-' + pad_(m[1]);
  m = /^(\d{1,2})\D+\d{1,2}\/(\d{1,2})\/(\d{4})$/.exec(s);
  if (m) return m[3] + '-' + pad_(m[2]) + '-' + pad_(m[1]);
  return null;
}
function pad_(n) { return ('0' + n).slice(-2); }

function rowToTx_(vals, sheetName, row) {
  const d = vals[0], desc = vals[1], cat = vals[2], imp = vals[3];
  if (typeof imp !== 'number') return null; // righe vuote o da compilare
  let date, label;
  if (d instanceof Date) date = Utilities.formatDate(d, tz_(), 'yyyy-MM-dd');
  else { date = parseTextDate_(d); label = String(d).trim(); }
  if (!date) return null;
  const t = {
    id: sheetName + '!' + row, sheet: sheetName, row: row, date: date,
    desc: String(desc || '').trim(), cat: String(cat || 'Extra').trim(),
    amt: Math.round(imp * 100) / 100
  };
  if (label) t.label = label;
  return t;
}

function readSheet_(sh) {
  const last = sh.getLastRow();
  if (last < FIRST_ROW) return [];
  const vals = sh.getRange(FIRST_ROW, COL, last - FIRST_ROW + 1, NCOL).getValues();
  const out = [];
  for (let i = 0; i < vals.length; i++) {
    const t = rowToTx_(vals[i], sh.getName(), FIRST_ROW + i);
    if (t) out.push(t);
  }
  return out;
}

/* ---------- scrittura ---------- */

function clean_(tx) {
  if (!tx) throw new Error('Dati mancanti.');
  const date = String(tx.date || '');
  const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!dm || Number(dm[2]) < 1 || Number(dm[2]) > 12 || Number(dm[3]) < 1 || Number(dm[3]) > 31) throw new Error('Data non valida.');
  const amt = Number(tx.amt);
  if (!isFinite(amt) || amt === 0) throw new Error('Importo non valido.');
  const cat = String(tx.cat || '').trim();
  if (!cat) throw new Error('Categoria mancante.');
  return { date: date, desc: String(tx.desc || cat).trim().slice(0, 120), cat: cat, amt: Math.round(amt * 100) / 100 };
}

function writeRow_(sh, row, tx) {
  const date = Utilities.parseDate(tx.date, tz_(), 'yyyy-MM-dd');
  sh.getRange(row, COL, 1, NCOL).setValues([[date, tx.desc, tx.cat, tx.amt]]);
  sh.getRange(row, COL).setNumberFormat('dd/MM/yyyy');
  sh.getRange(row, COL + 3).setNumberFormat('[$€-2]\\ #,##0.00');
}

// prima riga completamente vuota nelle colonne B:E
function freeRow_(sh) {
  const last = sh.getLastRow();
  if (last < FIRST_ROW) return FIRST_ROW;
  const vals = sh.getRange(FIRST_ROW, COL, last - FIRST_ROW + 1, NCOL).getValues();
  for (let i = 0; i < vals.length; i++) {
    if (vals[i].every(function (v) { return v === '' || v === null; })) return FIRST_ROW + i;
  }
  return last + 1;
}

// foglio del mese; se manca lo crea copiando il mese precedente (formule e menu inclusi)
function sheetFor_(dateStr) {
  const name = sheetNameFor_(dateStr);
  let sh = ss_().getSheetByName(name);
  if (sh) return sh;
  const key = sheetKey_(name), want = key.y * 12 + key.m, all = monthSheets_();
  let tpl = null, best = -1;
  all.forEach(function (s) {
    const k = sheetKey_(s.getName()), v = k.y * 12 + k.m;
    if (v < want && v > best) { best = v; tpl = s; }
  });
  if (!tpl) tpl = all[0];
  if (!tpl) throw new Error('Non trovo un foglio mensile da usare come modello.');
  sh = tpl.copyTo(ss_());
  sh.setName(name);
  sh.getRange(FIRST_ROW, COL, sh.getMaxRows() - FIRST_ROW + 1, NCOL).clearContent();
  if (sh.isSheetHidden()) sh.showSheet();
  ss_().setActiveSheet(sh);
  ss_().moveActiveSheet(tpl.getIndex() + 1);
  return sh;
}

// ritrova la riga da modificare anche se nel frattempo hai spostato righe a mano nel foglio
function locate_(id, orig) {
  const m = /^(.+)!(\d+)$/.exec(String(id || ''));
  if (!m) throw new Error('Movimento non riconosciuto: aggiorna la pagina.');
  const sh = ss_().getSheetByName(m[1]);
  if (!sh) throw new Error('Foglio ' + m[1] + ' non trovato.');
  const same = function (t) {
    return t && (!orig || (t.date === orig.date && t.desc === String(orig.desc || '').trim() && Math.abs(t.amt - orig.amt) < 0.005));
  };
  const row = Number(m[2]);
  if (row >= FIRST_ROW && same(rowToTx_(sh.getRange(row, COL, 1, NCOL).getValues()[0], sh.getName(), row))) return { sh: sh, row: row };
  const found = readSheet_(sh).filter(same)[0];
  if (found) return { sh: sh, row: found.row };
  throw new Error('Questo movimento è cambiato nel foglio. Aggiorna la pagina e riprova.');
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
