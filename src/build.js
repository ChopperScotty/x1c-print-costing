const fs = require('fs'), path = require('path');
const app = require('./app.js');
const css = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');
const js = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
if (/<\/script|<!--/i.test(js) || /<\/style/i.test(css)) { console.error('unsafe closing tag in source'); process.exit(1); }
fs.writeFileSync(path.join(__dirname, '..', 'index.html'), app.buildDoc(css, app.toJson(app.DEFAULT_STATE), js));

// Check the maths: 100 g of $30/kg filament, 4 h print, 10 min labour.
const c = app.compute(app.DEFAULT_STATE, { rows: [{ fid: 'f1', grams: '100' }], h: '4', m: '0', labourMin: '10', extras: '', qty: '1', markup: '' });
const near = (a, b) => Math.abs(a - b) < 0.005;
const ok = near(c.filament, 3) && near(c.power, 0.1764) && near(c.wear, 2) && near(c.fail, 0.51764) && near(c.labour, 3.3333) && near(c.total, 9.0274) && near(c.price, 10.3815);
const hot = app.compute(app.DEFAULT_STATE, { rows: [{ fid: 'f4', grams: '50' }], h: '2', m: '30', qty: '2' });
const ok2 = hot.watts === 150 && near(hot.kwh, 0.375) && near(hot.costEach, hot.total / 2);
const st3 = JSON.parse(JSON.stringify(app.DEFAULT_STATE)); const f1 = st3.filaments.find(f => f.id === 'f1'); f1.price = '35'; f1.spool = '500';
const c3 = app.compute(st3, { rows: [{ fid: 'f1', grams: '100' }], h: '0', m: '0' });
const ok3 = near(c3.filament, 7);
// Check a backup survives the round trip, adds prints without duplicates, and turns away other files.
const print = (id, ts) => ({ id, name: 'Print ' + id, ts, grams: 10, mins: 60, qty: 1, cost: 2, price: 2.3 });
const a = JSON.parse(JSON.stringify(app.DEFAULT_STATE)), b = JSON.parse(JSON.stringify(app.DEFAULT_STATE));
a.log = [print('p2', 2), print('p1', 1)]; a.rates.labour = 40; a.filaments[0].price = 120; a.filaments.push({ id: 'f1', name: 'Mine', price: 50, spool: 500, hot: true });
b.log = [print('p3', 3), print('p1', 1)]; b.rates.labour = 25;
const bk = app.readBackup(app.makeBackup(a, 5));
const m1 = app.mergeBackup(b, bk, true), m2 = app.mergeBackup(b, bk, false), mine = m1.filaments.find(f => f.name === 'Mine');
const ids = m1.filaments.map(f => f.id);
const ok4 = m1.log.map(e => e.id).join() === 'p3,p2,p1' && m1.rates.labour === 40 && m1.filaments[0].price === 120 && mine.spool === 500 && mine.hot && new Set(ids).size === ids.length &&
  m2.log.length === 3 && m2.rates.labour === 25 && m2.filaments[0].price === 146 && b.log.length === 2 &&
  JSON.stringify(app.mergeBackup(m1, bk, true)) === JSON.stringify(m1) &&
  app.readBackup('nope') === null && app.readBackup('{}') === null && app.readBackup('null') === null;
console.log(ok4 ? 'backup ok' : 'BACKUP FAIL');
console.log(ok && ok2 && ok3 ? 'maths ok' : 'MATHS FAIL', c.total.toFixed(4), c.price.toFixed(4));
process.exit(ok && ok2 && ok3 && ok4 ? 0 : 1);
