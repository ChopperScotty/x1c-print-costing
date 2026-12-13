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
console.log(ok && ok2 && ok3 ? 'maths ok' : 'MATHS FAIL', c.total.toFixed(4), c.price.toFixed(4));
process.exit(ok && ok2 && ok3 ? 0 : 1);
