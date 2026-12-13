const fs = require('fs'), path = require('path');
const app = require('./app.js');
const css = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');
const js = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
if (/<\/script|<!--/i.test(js) || /<\/style/i.test(css)) { console.error('unsafe closing tag in source'); process.exit(1); }
fs.writeFileSync(path.join(__dirname, 'index.html'), app.buildDoc(css, app.toJson(app.DEFAULT_STATE), js));

const js2 = js.replace('var STANDALONE = false;', 'var STANDALONE = true;');
if (js2 === js) { console.error('flag missing'); process.exit(1); }
fs.writeFileSync(path.join(__dirname, 'X1-Carbon-print-costing.html'), app.buildDoc(css, app.toJson(app.DEFAULT_STATE), js2));

// Check the maths: 100 g of $30/kg filament, 4 h print, 10 min labour.
const c = app.compute(app.DEFAULT_STATE, { rows: [{ fid: 'f1', grams: '100' }], h: '4', m: '0', labourMin: '10', extras: '', qty: '1', markup: '' });
const near = (a, b) => Math.abs(a - b) < 0.005;
const ok = near(c.filament, 3) && near(c.power, 0.1764) && near(c.wear, 2) && near(c.fail, 0.51764) && near(c.labour, 3.3333) && near(c.total, 9.0274) && near(c.price, 10.3815);
const hot = app.compute(app.DEFAULT_STATE, { rows: [{ fid: 'f4', grams: '50' }], h: '2', m: '30', qty: '2' });
const ok2 = hot.watts === 150 && near(hot.kwh, 0.375) && near(hot.costEach, hot.total / 2);
console.log(ok && ok2 ? 'maths ok' : 'MATHS FAIL', c.total.toFixed(4), c.price.toFixed(4));
process.exit(ok && ok2 ? 0 : 1);
