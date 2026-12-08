// Автопроверка и скриншоты в headless Chrome (через CDP, без зависимостей).
// node tools/shot.mjs <url> <сценарий> <папка_выхода>
//   сценарий: smoke  — загрузка, старт, пара решений, ошибки консоли -> shots/
import { spawn } from 'node:child_process';
import { writeFile, mkdir } from 'node:fs/promises';
const [url, , outDir = 'shots'] = process.argv.slice(2);
await mkdir(outDir, { recursive: true });
const port = 9500 + Math.floor(Math.random() * 300);
const chrome = spawn('google-chrome', ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--remote-debugging-port=' + port, '--remote-allow-origins=*', '--user-data-dir=/tmp/chrome-desk-' + process.pid, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let code = 0;
try {
  let tgt; for (let i = 0; i < 60 && !tgt; i++) { try { tgt = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json(); } catch { await sleep(150); } }
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0; const pend = new Map(); const logs = [];
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') logs.push('EXC ' + JSON.stringify(m.params.exceptionDetails).slice(0, 400));
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) logs.push(m.params.type + ' ' + m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 300));
    if (m.method === 'Network.responseReceived' && m.params.response.status >= 400 && !/assets\/img\//.test(m.params.response.url)) logs.push('HTTP ' + m.params.response.status + ' ' + m.params.response.url);
  });
  const call = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await call('Page.enable'); await call('Runtime.enable'); await call('Network.enable');
  await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  const ev = async (ex) => { const r = await call('Runtime.evaluate', { expression: ex, returnByValue: true }); if (r.result?.exceptionDetails) logs.push('EVAL ' + JSON.stringify(r.result.exceptionDetails).slice(0, 300)); return r.result?.result?.value; };
  const click = async (x, y) => { for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await call('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); };
  const shot = async (name) => { const r = await call('Page.captureScreenshot', { format: 'png' }); await writeFile(`${outDir}/${name}.png`, Buffer.from(r.result.data, 'base64')); console.log('shot', name); };
  const scene = (k) => `window.__game.scene.getScene('${k}')`;
  const active = () => ev(`window.__game.scene.getScenes(true).map(s=>s.scene.key).join(',')`);

  await call('Page.navigate', { url: url + (url.includes('?') ? '&' : '?') + 'seed=14' });
  await sleep(3000);
  console.log('scenes:', await active());
  await shot('01-menu');
  await click(740, 80); await sleep(800);           // начать
  console.log('scenes:', await active());
  await shot('02-rules');
  await click(640, 380); await sleep(2500);          // закрыть правила, подойти, документы
  console.log('phase:', await ev(`${scene('Desk')}.phase`), 'docs:', await ev(`${scene('Desk')}.docs.length`));
  await shot('03-desk');
  // играем день 1 кликами: решаем «честно» через кнопки (подсказка из движка), потом итоги
  const decideTruth = `(()=>{const d=${scene('Desk')};return d.visitor&&window.__truth?window.__truth(d.visitor,d.state.day):null})()`;
  await ev(`import('./src/game/engine.js').then(m=>{window.__truth=(v,day)=>m.violations(v,day).length===0})`);
  await sleep(300);
  for (let day = 1; day <= 3; day++) {
    for (let guard = 0; guard < 40; guard++) {
      const sc = await active();
      if (sc.includes('Summary')) break;
      if (sc.includes('Desk')) {
        const ph = await ev(`${scene('Desk')}.phase`);
        if (await ev(`${scene('Desk')}.rulesOpen`)) { await click(640, 380); await sleep(300); continue; }
        if (ph === 'deciding') {
          if (!globalThis.__gotSprites) globalThis.__gotSprites = {};
          const spr = await ev(`${scene('Desk')}.visitor && ${scene('Desk')}.visitor.look && ${scene('Desk')}.visitor.look.sprite`);
          if (spr && !globalThis.__gotSprites[spr] && ph === 'deciding') { globalThis.__gotSprites[spr] = true; await sleep(400); await shot('char-'+spr); }
          if (day === 2 && guard === 3) { await sleep(800); } if (day === 2 && guard === 3) await shot('04-day2-android');
          if (day === 3 && guard === 2) { await sleep(800); } if (day === 3 && guard === 2) await shot('05-day3-robot');
          const ok = await ev(decideTruth);
          await click(...(ok ? [820, 680] : [1000, 680])); await sleep(250);
          if (day === 1 && guard === 0) await shot('04b-after-stamp');
        }
      }
      await sleep(400);
    }
    await sleep(600);
    if (day === 1) await shot('06-summary1');
    console.log('day', day, 'summary:', await active());
    if (day < 3) { await click(640, 678); await sleep(900); }
  }
  await shot('07-final');
  console.log('final state:', await ev(`JSON.stringify(window.__game.scene.getScene('Summary').state.history.map(h=>[h.day,h.output,h.quota,h.moneyAfter]))`));
  if (logs.length) { console.log('LOGS:\n' + logs.join('\n')); }
  else console.log('no console errors');
} catch (e) { console.log('FAIL', e); code = 1; } finally { chrome.kill(); process.exit(code); }
