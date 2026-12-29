
'use strict';
var TITLE = 'X1 Carbon print costing';

/* The page is assembled from these three pieces by build.js. */
function buildDoc(css, json, js) {
  return '<!DOCTYPE html>\n<html lang="en"><head>\n<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '<title>' + TITLE + '</title>\n' +
    '<meta name="description" content="Works out what a 3D print costs on a Bambu Lab X1 Carbon, with sell prices at 10, 15 and 20 percent markup.">\n' +
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600&amp;family=IBM+Plex+Sans:wght@400;500;600&amp;display=swap">\n' +
    '<style id="css">' + css + '</style>\n</head><body>\n<div id="root"></div>\n' +
    '<script type="application/json" id="state">' + json + '<\/script>\n' +
    '<script id="app">' + js + '<\/script>\n</body></html>\n';
}

var DEFAULT_STATE = {
  v: 1, rev: 0,
  rates: { kwh: 0.42, wStd: 105, wHot: 150, printerCost: 2000, lifeHours: 5000, maint: 0.1, labour: 20, fail: 10, markup: 15 },
  hr: 2,
  filaments: [
    { id: 'f0', name: 'BIQU PLA-HR', price: 146, spool: 1000, hot: false },
    { id: 'f1', name: 'PLA Basic', price: 30, spool: 1000, hot: false },
    { id: 'f2', name: 'PLA Matte', price: 30, spool: 1000, hot: false },
    { id: 'f3', name: 'PETG', price: 30, spool: 1000, hot: false },
    { id: 'f4', name: 'ABS', price: 33, spool: 1000, hot: true }
  ],
  log: []
};

/* Filament catalogue: [brand, [[name, guide price in AUD, spool grams, hot material], ...], no brand prefix].
   The prices are only a starting guide. The real price is whatever was paid for the spool. */
var CAT = [
  ['Bambu Lab', [['PLA Basic', 23.99], ['PLA Matte', 23.99], ['PLA Silk+', 23.99], ['PLA Translucent', 30], ['PLA Pure', 28], ['PLA Tough+', 35],
    ['PLA Basic Gradient', 39], ['PLA Galaxy', 40], ['PLA Sparkle', 40], ['PLA Metal', 40], ['PLA Marble', 40], ['PLA Glow', 44], ['PLA Wood', 39],
    ['PLA Aero', 60], ['PLA-CF', 49], ['PETG Basic', 21.99], ['PETG HF', 21.99], ['PETG Matte', 21.99], ['PETG Translucent', 24], ['PETG-CF', 49],
    ['ABS', 36, 1000, 1], ['ABS-GF', 46, 1000, 1], ['ASA', 46, 1000, 1], ['ASA-CF', 57, 1000, 1], ['ASA Aero', 84, 1000, 1], ['PC', 60, 1000, 1], ['PC FR', 70, 1000, 1],
    ['TPU 95A HF', 60], ['TPU for AMS', 60], ['TPU 85A', 70], ['TPU 90A', 70], ['PA6-CF', 66, 1000, 1], ['PA6-GF', 60, 1000, 1], ['PAHT-CF', 77, 1000, 1],
    ['PET-CF', 69, 1000, 1], ['PPA-CF', 150, 750, 1], ['PPS-CF', 190, 750, 1], ['Support for PLA/PETG', 70, 500], ['Support for PLA', 50, 500],
    ['Support for PA/PET', 60, 500, 1], ['PVA', 70, 500]]],
  ['BIQU', [['PLA-HR', 146], ['PLA', 25], ['PETG', 25]]],
  ['eSun', [['PLA+', 24.5], ['PLA Basic', 23], ['PLA Silk', 30], ['PLA Matte', 27], ['PETG', 25], ['ABS+', 25, 1000, 1], ['ASA', 33, 1000, 1], ['TPU 95A', 35], ['PLA-CF', 45]]],
  ['Elegoo', [['PLA', 19.95], ['PLA+', 22.95], ['Rapid PLA+', 23], ['Silk PLA', 26], ['Rapid PETG', 20], ['ABS', 22, 1000, 1], ['ASA', 25, 1000, 1], ['TPU 95A', 30]]],
  ['Sunlu', [['PLA', 22], ['PLA+', 24], ['PLA Matte', 24], ['Silk PLA', 28], ['PETG', 22], ['ABS', 24, 1000, 1], ['TPU', 32]]],
  ['Polymaker', [['PolyLite PLA', 33], ['PolyTerra PLA', 30], ['Panchroma Matte PLA', 30], ['PolyLite PETG', 33], ['PolyLite ABS', 33, 1000, 1],
    ['PolyLite ASA', 40, 1000, 1], ['PolyMax PLA', 55, 750], ['PolyFlex TPU95', 55, 750], ['Fiberon PA6-CF', 110, 500, 1]]],
  ['Creality', [['Hyper PLA', 36], ['Ender PLA', 25], ['Hyper PLA-CF', 48], ['CR-PETG', 27], ['Hyper ABS', 35, 1000, 1]]],
  ['Siddament', [['PLA', 25], ['PLA Matte', 27], ['PETG', 25], ['ABS', 28, 1000, 1], ['ASA', 35, 1000, 1], ['TPU', 38]]],
  ['Prusament', [['PLA', 55], ['PETG', 55], ['ASA', 60, 850, 1], ['PC Blend', 90, 970, 1]]],
  ['Overture', [['PLA', 28], ['PLA Matte', 30], ['PETG', 28], ['TPU', 38]]],
  ['Kingroon', [['PLA', 18], ['PETG', 18]]],
  ['Anycubic', [['PLA', 22], ['PLA+', 24], ['PETG', 24]]],
  ['3DFillies', [['PLA+', 25], ['PETG', 25], ['ABS', 27, 1000, 1]]],
  ['Any brand', [['PLA', 25], ['PLA+', 26], ['Silk PLA', 30], ['Matte PLA', 27], ['Wood PLA', 38], ['Glow PLA', 38], ['PLA-CF', 48], ['PETG', 25], ['PETG-CF', 48],
    ['ABS', 28, 1000, 1], ['ASA', 35, 1000, 1], ['TPU', 38], ['Nylon (PA)', 70, 1000, 1], ['PC', 60, 1000, 1], ['PVA', 70, 500], ['HIPS', 35, 1000, 1]], true]
];

function num(v) { v = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(v) && v > 0 ? v : 0; }
function toJson(s) { return JSON.stringify(s).replace(/</g, '\\u003c'); }

/* All the costing maths lives here, so it can be checked on its own. */
function compute(s, j) {
  var r = s.rates, hours = (num(j.h) * 60 + num(j.m)) / 60;
  var filament = 0, grams = 0, hot = false, parts = [];
  (j.rows || []).forEach(function (row) {
    var g = num(row.grams), f = null;
    s.filaments.forEach(function (x) { if (x.id === row.fid) f = x; });
    if (!f) f = s.filaments[0];
    if (!f || !g) return;
    var perKg = num(f.price) / (num(f.spool) || 1000) * 1000;
    filament += g * perKg / 1000; grams += g;
    if (f.hot) hot = true;
    parts.push({ g: g, price: perKg, name: f.name });
  });
  var watts = hot ? num(r.wHot) : num(r.wStd);
  var kwh = hours * watts / 1000, power = kwh * num(r.kwh);
  var wearRate = (num(r.lifeHours) ? num(r.printerCost) / num(r.lifeHours) : 0) + num(r.maint), wear = hours * wearRate;
  var fail = (filament + power + wear) * num(r.fail) / 100;
  var labour = num(j.labourMin) / 60 * num(r.labour), extras = num(j.extras);
  var total = filament + power + wear + fail + labour + extras;
  var markup = (j.markup === '' || j.markup == null) ? num(r.markup) : num(j.markup);
  var qty = Math.max(1, Math.floor(num(j.qty)) || 1);
  var price = total * (1 + markup / 100);
  return { hours: hours, grams: grams, parts: parts, filament: filament, watts: watts, kwh: kwh, power: power,
    wearRate: wearRate, wear: wear, fail: fail, labour: labour, extras: extras, total: total,
    markup: markup, price: price, qty: qty, costEach: total / qty, priceEach: price / qty };
}

function start() {
  var css = document.getElementById('css').textContent;
  var js = document.getElementById('app').textContent;
  var root = document.getElementById('root');

  function readLocal(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function writeLocal(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }

  var state;
  try { state = JSON.parse(document.getElementById('state').textContent); } catch (e) { state = null; }
  if (!state || !state.rates) state = JSON.parse(JSON.stringify(DEFAULT_STATE));
  var local = readLocal('x1c-state'), sync = '';
  if (local && local.rates && (local.rev || 0) > (state.rev || 0)) {
    state = local;
  }
  if (!state.filaments || !state.filaments.length) state.filaments = JSON.parse(JSON.stringify(DEFAULT_STATE.filaments));
  if (!state.log) state.log = [];
  state.filaments.forEach(function (f) { if (!num(f.spool)) f.spool = 1000; });
  var addedHr = false;
  if ((state.hr || 0) < 2) {
    var hrF = null;
    state.filaments.forEach(function (f) { if (f.name === 'BIQU PLA-HR') hrF = f; });
    if (!hrF && !state.hr) { state.filaments.unshift({ id: 'f0', name: 'BIQU PLA-HR', price: 146, spool: 1000, hot: false }); addedHr = true; }
    else if (hrF && num(hrF.price) === 45) hrF.price = 146;
    state.hr = 2;
    writeLocal('x1c-state', state);
  }
  var NOT_SAVED = 'NOT saved. This device would not store it, so it will be gone when the app closes.';
  /* Edits on the Rates screen that have not been saved yet. Kept so that changing screens does not lose them. */
  var pendingRates = null;
  function saveQuiet() { state.rev = (state.rev || 0) + 1; if (!writeLocal('x1c-state', state)) setSync(NOT_SAVED); }
  function filById(id) { var r = null; state.filaments.forEach(function (x) { if (x.id === id) r = x; }); return r; }
  function addFil(name, price, spool, hot) {
    var hit = null; state.filaments.forEach(function (x) { if (x.name === name) hit = x; });
    if (hit) return hit.id;
    var f = { id: 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: name, price: price, spool: spool, hot: hot };
    state.filaments.push(f);
    if (pendingRates) pendingRates.filaments.push(JSON.parse(JSON.stringify(f)));
    saveQuiet(); return f.id;
  }

  function blankDraft(keep) {
    return { name: '', rows: [{ fid: keep || state.filaments[0].id, grams: '' }], h: '', m: '', labourMin: '10', extras: '', qty: '1', markup: '' };
  }
  var draft = readLocal('x1c-draft');
  if (!draft || !draft.rows || !draft.rows.length) draft = blankDraft();
  if (addedHr && draft.rows.length === 1 && !num(draft.rows[0].grams)) draft.rows[0].fid = 'f0';
  function keepDraft() { writeLocal('x1c-draft', draft); }

  var syncEl = null;
  function setSync(t) { sync = t; if (syncEl) syncEl.textContent = t; }

  function commit() {
    state.rev = (state.rev || 0) + 1;
    sync = writeLocal('x1c-state', state) ? 'Saved on this device.' : NOT_SAVED;
    render();
  }

  function h(tag, attrs) {
    var e = document.createElement(tag), k, i;
    for (k in (attrs || {})) {
      var v = attrs[k];
      if (k === 'class') e.className = v;
      else if (k === 'value') e.value = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else if (v === true) e.setAttribute(k, '');
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    for (i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      if (Array.isArray(c)) c.forEach(function (x) { if (x) e.append(x); }); else e.append(c);
    }
    return e;
  }
  function money(n) { return '$' + (Math.round(n * 100) / 100).toFixed(2); }
  function trim(n, d) { return String(Math.round(n * Math.pow(10, d)) / Math.pow(10, d)); }

  function field(label, id, value, o) {
    o = o || {};
    var inp = h('input', { id: id, type: o.text ? 'text' : 'number', inputmode: o.text ? null : 'decimal', min: o.text ? null : '0',
      step: o.text ? null : 'any', placeholder: o.ph || (o.text ? '' : '0'), value: value == null ? '' : value, autocomplete: 'off',
      oninput: function () { o.on(inp.value); } });
    return h('label', { class: 'f', for: id }, label,
      h('div', { class: 'inwrap' }, o.pre ? h('span', { class: 'pre' }, o.pre) : null, inp, o.unit ? h('span', null, o.unit) : null));
  }
  function line(title, sub, amt, cls) {
    return h('div', { class: 'line' + (cls ? ' ' + cls : '') }, h('div', null, h('b', null, title), sub ? h('small', null, sub) : null), h('div', { class: 'amt' }, amt));
  }

  var totalsEl, barCost, barPrice, saveBtn, sellBtns = [];
  var SELL = [10, 15, 20];
  function updateTotals() {
    var c = compute(state, draft), r = state.rates;
    var filSub = c.parts.length ? c.parts.map(function (p) { return trim(p.g, 1) + ' g × ' + money(p.price) + '/kg'; }).join(' + ') : 'grams × price per kg ÷ 1000';
    totalsEl.replaceChildren(
      h('h2', null, 'Where the cost comes from'),
      h('div', { class: 'lines' },
        line('Filament', filSub, money(c.filament)),
        line('Electricity', trim(c.hours, 2) + ' h × ' + c.watts + ' W = ' + trim(c.kwh, 3) + ' kWh × ' + trim(num(r.kwh) * 100, 1) + 'c', money(c.power)),
        line('Machine use', trim(c.hours, 2) + ' h × ' + money(c.wearRate) + ' an hour', money(c.wear)),
        line('Failed-print allowance', trim(num(r.fail), 1) + '% of the three lines above', money(c.fail)),
        line('Your time', trim(num(draft.labourMin), 0) + ' min × ' + money(num(r.labour)) + ' an hour', money(c.labour)),
        line('Extras', 'Packaging, screws, magnets', money(c.extras)),
        line('Cost', c.qty > 1 ? money(c.costEach) + ' each for ' + c.qty : null, money(c.total), 'sum'),
        line('Sell price', 'Cost + ' + trim(c.markup, 1) + '% markup' + (c.qty > 1 ? ', ' + money(c.priceEach) + ' each' : ''), money(c.price), 'sum sell')));
    barCost.textContent = money(c.total); barPrice.textContent = money(c.price);
    saveBtn.disabled = !(c.total > 0);
    sellBtns.forEach(function (b, i) {
      b.setAttribute('aria-pressed', c.markup === SELL[i] ? 'true' : 'false');
      b.lastChild.textContent = money(c.total * (1 + SELL[i] / 100));
    });
  }

  function viewCost() {
    function ch(fn) { return function (v) { fn(v); keepDraft(); updateTotals(); }; }
    var rows = draft.rows.map(function (row, i) {
      var f = filById(row.fid); if (!f) {
        /* This filament was removed on the Rates screen. Clear the grams so the print is not costed at another filament's price. */
        f = state.filaments[0]; row.fid = f.id;
        if (num(row.grams)) { row.grams = ''; setSync('A filament in this print was removed. Pick one and type the grams again.'); }
        keepDraft();
      }
      var sel = h('select', { id: 'fil-' + i, onchange: function () {
        var v = sel.value, p, c;
        if (v === 'new') row.fid = addFil('My filament ' + (state.filaments.length + 1), 30, 1000, false);
        else if (v.slice(0, 2) === 'c:') { p = v.split(':'); c = CAT[+p[1]][1][+p[2]]; row.fid = addFil((CAT[+p[1]][2] ? '' : CAT[+p[1]][0] + ' ') + c[0], c[1], c[2] || 1000, !!c[3]); }
        else row.fid = v;
        keepDraft(); render();
      } },
        h('optgroup', { label: 'My filaments' }, state.filaments.map(function (x) { return h('option', { value: x.id }, x.name); })),
        CAT.map(function (g, gi) { return h('optgroup', { label: g[0] }, g[1].map(function (c, ci) { return h('option', { value: 'c:' + gi + ':' + ci }, (g[2] ? '' : g[0] + ' ') + c[0]); })); }),
        h('optgroup', { label: 'Not listed' }, h('option', { value: 'new' }, 'Other (add my own)')));
      sel.value = row.fid;
      function setF(key) { return function (v) {
        f[key] = v;
        if (pendingRates) pendingRates.filaments.forEach(function (x) { if (x.id === f.id) x[key] = v; });
        saveQuiet(); updateTotals();
      }; }
      return h('div', { class: 'frowjob' },
        h('div', { class: 'row2' },
          h('label', { class: 'f', for: 'fil-' + i }, i ? 'Filament ' + (i + 1) : 'Filament', h('div', { class: 'inwrap' }, sel)),
          h('button', { class: 'x', type: 'button', 'aria-label': 'Remove this filament', disabled: draft.rows.length < 2,
            onclick: function () { draft.rows.splice(i, 1); keepDraft(); render(); } }, '\u00d7')),
        h('div', { class: 'grid3' },
          field('Used', 'g-' + i, row.grams, { unit: 'g', on: ch(function (v) { row.grams = v; }) }),
          field('Spool price', 'p-' + i, f.price, { pre: '$', on: setF('price') }),
          field('Spool size', 's-' + i, f.spool, { unit: 'g', on: setF('spool') })));
    });
    totalsEl = h('div', { class: 'card' });
    sellBtns = SELL.map(function (p) {
      return h('button', { class: 'sell', type: 'button', 'aria-pressed': 'false', onclick: function () {
        draft.markup = String(p); document.getElementById('job-mk').value = String(p); keepDraft(); updateTotals();
      } }, h('b', null, 'Sell at ' + p + '%'), h('span', null, '$0.00'));
    });
    saveBtn = h('button', { class: 'primary', type: 'button', onclick: function () {
      var c = compute(state, draft); if (!(c.total > 0)) return;
      state.log.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: (draft.name || '').trim() || 'Untitled print',
        ts: Date.now(), grams: c.grams, mins: Math.round(c.hours * 60), qty: c.qty, cost: Math.round(c.total * 100) / 100, price: Math.round(c.price * 100) / 100 });
      draft = blankDraft(draft.rows[0].fid); keepDraft(); location.hash = 'log'; commit();
    } }, 'Save to log');
    var v = h('div', { class: 'stack' },
      pendingRates ? h('p', { class: 'note' }, 'You have changes on the Rates screen that are not saved. This cost does not use them yet.') : null,
      h('div', { class: 'card' }, h('h2', null, 'The print'),
        field('Name', 'job-name', draft.name, { text: true, ph: 'Phone stand', on: function (x) { draft.name = x; keepDraft(); } }),
        rows,
        h('button', { class: 'ghost', type: 'button', onclick: function () { draft.rows.push({ fid: state.filaments[0].id, grams: '' }); keepDraft(); render(); } }, '+ Add another filament'),
        h('div', { class: 'grid2' },
          field('Print time', 'job-h', draft.h, { unit: 'h', on: ch(function (x) { draft.h = x; }) }),
          field('and', 'job-m', draft.m, { unit: 'min', on: ch(function (x) { draft.m = x; }) })),
        h('p', { class: 'hint' }, 'Pick the filament, then type the spool price from your receipt and the spool weight. The app remembers it for that filament. The prices it starts with are only a guide.'),
        h('p', { class: 'hint' }, 'Bambu Studio shows the grams for each filament and the total time after you slice. Bambu Handy shows them on the finished print.')),
      h('div', { class: 'card' }, h('h2', null, 'The job'),
        h('div', { class: 'grid2' },
          field('Hands-on time', 'job-lab', draft.labourMin, { unit: 'min', on: ch(function (x) { draft.labourMin = x; }) }),
          field('Extras', 'job-ext', draft.extras, { pre: '$', on: ch(function (x) { draft.extras = x; }) }),
          field('Items on the plate', 'job-qty', draft.qty, { ph: '1', on: ch(function (x) { draft.qty = x; }) }),
          field('Other markup', 'job-mk', draft.markup, { unit: '%', ph: String(num(state.rates.markup)), on: ch(function (x) { draft.markup = x; }) })),
        h('div', { class: 'sellrow' }, sellBtns),
        h('p', { class: 'hint' }, 'Sell at 10% means the cost plus 10% on top.')),
      totalsEl,
      h('div', { class: 'btns' }, saveBtn,
        h('button', { type: 'button', onclick: function () { draft = blankDraft(draft.rows[0].fid); keepDraft(); render(); } }, 'Clear')));
    return v;
  }

  function viewLog() {
    var tc = 0, tp = 0;
    state.log.forEach(function (e) { tc += e.cost; tp += e.price; });
    var list = state.log.map(function (e) {
      var armed = false;
      var del = h('button', { class: 'small', type: 'button', onclick: function () {
        if (!armed) { armed = true; del.textContent = 'Tap again to delete'; return; }
        state.log = state.log.filter(function (x) { return x.id !== e.id; }); commit();
      } }, 'Delete');
      var d = new Date(e.ts);
      return h('div', { class: 'entry' },
        h('div', null, h('div', { class: 'nm' }, e.name),
          h('div', { class: 'hint' }, d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' + trim(e.grams, 1) + ' g · ' +
            Math.floor(e.mins / 60) + 'h ' + (e.mins % 60) + 'm' + (e.qty > 1 ? ' · ' + e.qty + ' items' : ''))),
        h('div', { class: 'right' }, h('div', { class: 'nums' }, h('div', null, 'Cost ' + money(e.cost)), h('div', { class: 'hint' }, 'Sell ' + money(e.price))), del));
    });
    return h('div', { class: 'stack' },
      h('div', { class: 'card' }, h('h2', null, 'All prints'),
        h('div', { class: 'lines' },
          line('Prints costed', null, String(state.log.length)),
          line('Total cost', null, money(tc)),
          line('Total at sell price', null, money(tp), 'sum sell'))),
      h('div', { class: 'card' }, h('h2', null, 'Print log'),
        list.length ? h('div', null, list) : h('p', { class: 'hint' }, 'Nothing saved yet. Cost a print, then tap Save to log.')));
  }

  function viewRates() {
    var w = pendingRates || JSON.parse(JSON.stringify({ rates: state.rates, filaments: state.filaments }));
    var undo = h('button', { type: 'button', disabled: !pendingRates, onclick: function () { pendingRates = null; render(); } }, 'Undo changes');
    function touched() { pendingRates = w; undo.disabled = false; }
    var wearNote = h('p', { class: 'hint' });
    function wear() {
      var rate = (num(w.rates.lifeHours) ? num(w.rates.printerCost) / num(w.rates.lifeHours) : 0) + num(w.rates.maint);
      wearNote.textContent = 'Machine use works out to ' + money(rate) + ' for every hour of printing. That is the printer price spread across its working life, plus upkeep.';
    }
    function rf(label, key, o) { o = o || {}; o.on = function (v) { w.rates[key] = v; wear(); }; return field(label, 'r-' + key, w.rates[key], o); }
    var filBox = h('div', { class: 'stack' });
    function drawFil() {
      filBox.replaceChildren.apply(filBox, w.filaments.map(function (f, i) {
        var cb = h('input', { type: 'checkbox', id: 'fh-' + i, onchange: function () { f.hot = cb.checked; } });
        cb.checked = !!f.hot;
        var nf = field('Filament name', 'fn-' + i, f.name, { text: true, ph: 'PLA Basic', on: function (v) { f.name = v; } });
        nf.className = 'f full';
        return h('div', { class: 'frow' }, nf,
          field('Spool price', 'fp-' + i, f.price, { pre: '$', on: function (v) { f.price = v; } }),
          field('Spool size', 'fs-' + i, f.spool, { unit: 'g', on: function (v) { f.spool = v; } }),
          h('div', { class: 'meta' },
            h('label', { class: 'check', for: 'fh-' + i }, cb, 'Hot material (ABS, ASA, PC)'),
            h('button', { class: 'small', type: 'button', disabled: w.filaments.length < 2, onclick: function () { w.filaments.splice(i, 1); touched(); drawFil(); } }, 'Remove')));
      }));
    }
    drawFil(); wear();
    return h('div', { class: 'stack', oninput: touched },
      h('p', { class: 'note' }, 'The starting numbers are examples. Change them to what you really pay, then tap Save rates.'),
      h('div', { class: 'card' }, h('h2', null, 'Power'),
        rf('Electricity price', 'kwh', { pre: '$', unit: '/kWh' }),
        h('div', { class: 'grid2' }, rf('Power, normal prints', 'wStd', { unit: 'W' }), rf('Power, hot materials', 'wHot', { unit: 'W' })),
        h('p', { class: 'hint' }, 'Bambu Lab measured the X1 Carbon at about 105 W on PLA and 150 W on ABS. The price per kWh is on your power bill.')),
      h('div', { class: 'card' }, h('h2', null, 'Machine use'),
        h('div', { class: 'grid2' }, rf('What the printer cost', 'printerCost', { pre: '$' }), rf('Hours it should last', 'lifeHours', { unit: 'h' })),
        rf('Upkeep: nozzles, plates, spares', 'maint', { pre: '$', unit: '/h' }),
        wearNote,
        rf('Failed-print allowance', 'fail', { unit: '%' }),
        h('p', { class: 'hint' }, 'Some prints fail and get binned. This adds a little to every print to pay for those.')),
      h('div', { class: 'card' }, h('h2', null, 'Time and profit'),
        h('div', { class: 'grid2' }, rf('Your time', 'labour', { pre: '$', unit: '/h' }), rf('Usual markup', 'markup', { unit: '%' }))),
      h('div', { class: 'card' }, h('h2', null, 'Filaments'), filBox,
        h('button', { class: 'ghost', type: 'button', onclick: function () {
          w.filaments.push({ id: 'f' + Date.now().toString(36), name: '', price: 30, spool: 1000, hot: false }); touched(); drawFil();
        } }, '+ Add a filament')),
      h('div', { class: 'btns' }, h('button', { class: 'primary', type: 'button', onclick: function () {
        var k; for (k in w.rates) state.rates[k] = num(w.rates[k]);
        var fl = w.filaments.filter(function (f) { return String(f.name || '').trim(); })
          .map(function (f) { return { id: f.id, name: String(f.name).trim().slice(0, 40), price: num(f.price), spool: num(f.spool) || 1000, hot: !!f.hot }; });
        if (fl.length) state.filaments = fl;
        pendingRates = null;
        commit();
      } }, 'Save rates'), undo));
  }

  function render() {
    var view = (location.hash || '').replace('#', '');
    if (view !== 'log' && view !== 'rates') view = 'cost';
    function tab(id, label) { return h('a', { href: '#' + id, 'aria-current': view === id ? 'page' : null }, label); }
    syncEl = h('p', { class: 'sync' }, sync);
    var kids = [
      h('h1', null, TITLE),
      h('nav', { class: 'tabs', 'aria-label': 'Sections' }, tab('cost', 'Cost a print'), tab('log', 'Log (' + state.log.length + ')'), tab('rates', 'Rates')),
      view === 'log' ? viewLog() : view === 'rates' ? viewRates() : null
    ];
    kids = kids.filter(Boolean);
    if (view === 'cost') {
      barCost = h('strong', null, '$0.00'); barPrice = h('strong', null, '$0.00');
      kids.push(viewCost(), syncEl, h('div', { class: 'bar', role: 'status' }, h('div', null, h('span', null, 'Cost'), barCost), h('div', null, h('span', null, 'Sell price'), barPrice)));
      root.replaceChildren.apply(root, kids);
      updateTotals();
    } else {
      kids.push(syncEl);
      root.replaceChildren.apply(root, kids);
    }
  }
  window.addEventListener('hashchange', render);
  render();
}

if (typeof module !== 'undefined' && module.exports) module.exports = { buildDoc: buildDoc, DEFAULT_STATE: DEFAULT_STATE, compute: compute, toJson: toJson };
else start();
