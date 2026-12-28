// Generates public/og-image.png (1200x630) — the social share card for the game.
// Uses the Playwright Chromium that the e2e suite already depends on, so there
// are no extra image libraries. Run with:  npm run assets
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outFile = path.join(root, 'public', 'og-image.png');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; overflow: hidden; background: #140c1c; font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif; }
  .card { position: relative; width: 1200px; height: 630px; overflow: hidden;
    background:
      radial-gradient(700px 420px at 22% 78%, rgba(240,138,46,.38), transparent 70%),
      radial-gradient(520px 360px at 82% 18%, rgba(110,70,160,.35), transparent 70%),
      linear-gradient(160deg, #241428 0%, #170e20 55%, #0e0814 100%); }
  .grid { position: absolute; inset: 0; opacity: .16;
    background-image: linear-gradient(#6a4f76 1px, transparent 1px), linear-gradient(90deg, #6a4f76 1px, transparent 1px);
    background-size: 40px 40px; }
  .hills { position: absolute; left: 0; right: 0; bottom: 0; height: 250px;
    background: linear-gradient(180deg, transparent, rgba(8,5,12,.85) 55%); }
  .keep { position: absolute; right: 70px; bottom: 54px; width: 360px; height: 360px; }
  .badge { position: absolute; left: 74px; top: 62px; padding: 8px 18px; border-radius: 999px;
    border: 2px solid #d89a3a; color: #ffe08a; font-size: 20px; font-weight: 700; letter-spacing: 1px;
    background: rgba(30,18,16,.72); }
  .title { position: absolute; left: 68px; top: 118px; font-size: 132px; font-weight: 900; letter-spacing: 10px; line-height: 1;
    color: #fff3d0; text-shadow: 0 6px 0 #7a2e14, 0 0 46px rgba(255,150,50,.55); }
  .sub { position: absolute; left: 76px; top: 272px; font-size: 30px; font-weight: 800; letter-spacing: 5px; color: #f2a93b; }
  .tag { position: absolute; left: 76px; top: 326px; width: 640px; font-size: 23px; line-height: 1.65; color: #d9c9b8; }
  .chips { position: absolute; left: 76px; bottom: 66px; display: flex; gap: 12px; }
  .chip { padding: 9px 16px; border-radius: 10px; background: rgba(36,26,48,.9); border: 2px solid #5a4260; color: #ffe9c8; font-size: 19px; font-weight: 700; }
  .chip b { color: #ffd76a; }
  .ember { position: absolute; width: 8px; height: 8px; border-radius: 2px; background: #ffb040; box-shadow: 0 0 12px #ff8a2e; }
</style></head><body><div class="card">
  <div class="grid"></div>
  <div class="hills"></div>
  <svg class="keep" viewBox="0 0 120 120" shape-rendering="crispEdges">
    <rect x="20" y="52" width="80" height="66" fill="#2c1b34"/>
    <rect x="20" y="52" width="80" height="6" fill="#4a3656"/>
    <rect x="12" y="30" width="20" height="88" fill="#3a2444"/>
    <rect x="88" y="30" width="20" height="88" fill="#3a2444"/>
    <rect x="8" y="22" width="8" height="10" fill="#3a2444"/><rect x="20" y="22" width="8" height="10" fill="#3a2444"/>
    <rect x="84" y="22" width="8" height="10" fill="#3a2444"/><rect x="96" y="22" width="8" height="10" fill="#3a2444"/>
    <rect x="46" y="30" width="28" height="88" fill="#2c1b34"/>
    <rect x="42" y="22" width="8" height="10" fill="#2c1b34"/><rect x="58" y="22" width="8" height="10" fill="#2c1b34"/>
    <rect x="52" y="76" width="16" height="42" fill="#140c1c"/>
    <rect x="52" y="92" width="16" height="6" fill="#f08a2e"/>
    <!-- beacon flame -->
    <rect x="56" y="8" width="8" height="8" fill="#f08a2e"/>
    <rect x="52" y="14" width="16" height="10" fill="#ffd76a"/>
    <rect x="56" y="20" width="8" height="8" fill="#fff3d0"/>
    <rect x="20" y="110" width="80" height="8" fill="#0e0814"/>
  </svg>
  <div class="badge">原创像素塔防 · V1.0 正式版</div>
  <div class="title">烬火王庭</div>
  <div class="sub">THE LAST KINGDOM · 最后的王国</div>
  <div class="tag">圣火将熄，王座待守。统领烬火骑士亚瑟，在三条战线上筑起防线，夺回被灰烬吞没的王国。</div>
  <div class="chips">
    <div class="chip"><b>4</b> 系防御塔 · <b>24</b> 形态</div>
    <div class="chip"><b>13</b> 怪物 + <b>3</b> 首领</div>
    <div class="chip"><b>3</b> 区域 · <b>9</b> 关卡</div>
    <div class="chip">PC / 手机触屏</div>
  </div>
  <div class="ember" style="left:140px;top:96px"></div>
  <div class="ember" style="left:520px;top:78px;width:5px;height:5px"></div>
  <div class="ember" style="left:690px;top:150px;width:6px;height:6px"></div>
  <div class="ember" style="left:250px;top:250px;width:5px;height:5px"></div>
  <div class="ember" style="left:600px;top:420px;width:6px;height:6px"></div>
</div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'load' });
await page.waitForTimeout(250);
fs.mkdirSync(path.dirname(outFile), { recursive: true });
await page.screenshot({ path: outFile, type: 'png' });
await browser.close();
console.log('OG image written:', outFile);
