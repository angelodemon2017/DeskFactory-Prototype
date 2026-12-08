// Автопроверка части 2 в headless Chrome: node tools/shot2.mjs <url> <папка_выхода> [дней]
// Играет дни с ?management=1: решает очередь честно, открывает цех, перетаскивает карточку на место,
// завершает смену, снимает отчёт и отладочный слой. Печатает ошибки консоли.
import { spawn } from 'node:child_process';
import { writeFile, mkdir } from 'node:fs/promises';
const [url, outDir = 'shots-p2', daysArg = '2'] = process.argv.slice(2);
const DAYS = Number(daysArg);
await mkdir(outDir, { recursive: true });
const port = 9800 + Math.floor(Math.random() * 150);
const chrome = spawn('google-chrome', ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--remote-debugging-port=' + port, '--remote-allow-origins=*', '--user-data-dir=/tmp/chrome-desk2-' + process.pid, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let code = 0;
try {
  let tgt; for (let i = 0; i < 60 && !tgt; i++) { try { tgt = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json(); } catch { await sleep(150); } }
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0; const pend = new Map(); const logs = [];
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') logs.push('EXC ' + JSON.stringify(m.params.exceptionDetails).slice(0, 500));
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) logs.push(m.params.type + ' ' + m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 300));
    if (m.method === 'Network.responseReceived' && m.params.response.status >= 400 && !/assets\/img\//.test(m.params.response.url)) logs.push('HTTP ' + m.params.response.status + ' ' + m.params.response.url);
  });
  const call = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await call('Page.enable'); await call('Runtime.enable'); await call('Network.enable');
  await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  const ev = async (ex) => { const r = await call('Runtime.evaluate', { expression: ex, returnByValue: true }); if (r.result?.exceptionDetails) logs.push('EVAL ' + JSON.stringify(r.result.exceptionDetails).slice(0, 300)); return r.result?.result?.value; };
  const mouse = (type, x, y) => call('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  const click = async (x, y) => { await mouse('mouseMoved', x, y); await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y); };
  const drag = async (x0, y0, x1, y1) => { await mouse('mouseMoved', x0, y0); await mouse('mousePressed', x0, y0); for (let i = 1; i <= 10; i++) { await mouse('mouseMoved', x0 + ((x1 - x0) * i) / 10, y0 + ((y1 - y0) * i) / 10); await sleep(30); } await mouse('mouseReleased', x1, y1); };
  const shot = async (name) => { const r = await call('Page.captureScreenshot', { format: 'png' }); await writeFile(`${outDir}/${name}.png`, Buffer.from(r.result.data, 'base64')); console.log('shot', name); };
  const active = () => ev(`window.__game.scene.getScenes(true).map(s=>s.scene.key).join(',')`);
  const desk = `window.__game.scene.getScene('Desk')`;

  await call('Page.navigate', { url: url + (url.includes('?') ? '&' : '?') + 'management=1&seed=14' });
  for (let i = 0; i < 40 && !(await ev('!!window.__game && window.__game.scene.getScenes(true).length>0 && window.__game.scene.getScenes(true)[0].scene.key==="Menu"')); i++) await sleep(250);
  await sleep(800);
  await shot('p2-01-menu');
  await click(740, 80); await sleep(1200);
  console.log('scenes:', await active(), 'p2:', await ev(`${desk}.state.p2`));
  for (let day = 1; day <= DAYS; day++) {
    let n = 0;
    for (let guard = 0; guard < 80; guard++) {
      const ph = await ev(`${desk}.phase`);
      if (ph === 'done') break;
      if (ph === 'deciding') {
        const ok = await ev(`window.__deskDebug.truth(${desk}.visitor, ${desk}.state.day)`);
        if (day === 1 && n === 0) await shot('p2-02-desk');
        await ev(`${desk}.decide('${ok ? 'approve' : 'reject'}')`);
        n++;
      }
      await sleep(300);
    }
    console.log('day', day, 'queue done; decisions', n);
    await click(1110, 86); await sleep(900);
    console.log('floor open:', await active());
    if (day === 1) {
      await shot('p2-03-floor');
      const before = await ev(`JSON.stringify(window.__game.scene.getScene('Floor').state.floor.rooms.warehouse.slots)`);
      await drag(891, 129, 317, 343); await sleep(500);
      const after = await ev(`JSON.stringify(window.__game.scene.getScene('Floor').state.floor.rooms.warehouse.slots)`);
      console.log('drag bench→warehouse:', before, '→', after);
      await shot('p2-04-floor-after-drag');
      // тап по карточке, затем тап по месту
      await click(891, 129); await sleep(300);
      await click(377, 343); await sleep(400);
      console.log('tap-tap bench→warehouse:', await ev(`JSON.stringify(window.__game.scene.getScene('Floor').state.floor.rooms.warehouse.slots)`));
      await click(1190, 29); await sleep(600);
      console.log('back to desk:', await active());
      await click(1110, 86); await sleep(900);
    }
    // все из общего списка — на свободные места (тап по карточке, затем по месту)
    await ev(`(()=>{const f=window.__game.scene.getScene('Floor');const s=f.state;for(const w of s.roster){if(!Object.values(s.floor.rooms).some(r=>r.slots.includes(w.id))){for(const [id,r] of Object.entries(s.floor.rooms)){const i=r.owned?r.slots.indexOf(null):-1;if(i>=0){r.slots[i]=w.id;break;}}}}f.refresh();})()`);
    await sleep(400);
    await shot(`p2-05-floor-day${day}`);
    if (day === 1) {
      await click(20, 708); await sleep(600);
      await shot('p2-06-debug-formula');
      await ev(`document.querySelector('button[data-t=sim]').click()`); await sleep(3000);
      await shot('p2-07-debug-sim');
      await click(20, 708); await sleep(300);
    }
    await click(1040, 29); await sleep(1500);
    console.log('after end shift:', await active());
    await shot(`p2-08-report-day${day}`);
    const rep = await ev(`JSON.stringify((()=>{const r=window.__game.scene.getScene('Report').report;return {day:r.day,plan:r.quota,out:r.output,money:r.moneyAfter,morale:r.moraleAfter,bench:r.bench.length,ending:r.ending&&r.ending.id}})())`);
    console.log('report:', rep);
    if (JSON.parse(rep).ending) break;
    await click(640, 675); await sleep(1500);
    console.log('next:', await active());
  }
  if (logs.length) { console.log('LOGS:\n' + logs.join('\n')); code = 2; } else console.log('no console errors');
} catch (e) { console.log('FAIL', e); code = 1; } finally { chrome.kill(); process.exit(code); }
