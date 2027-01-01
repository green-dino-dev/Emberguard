// Generates public/og-image.png (1200x630) — the social share card for the game.
// Uses the painted key art (public/art/keyart-main.webp) and the Playwright Chromium
// that the e2e suite already depends on. Run with:  npm run assets
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outFile = path.join(root, 'public', 'og-image.png');
const artFile = path.join(root, 'public', 'art', 'keyart-main.webp');
const art = fs.existsSync(artFile) ? `data:image/webp;base64,${fs.readFileSync(artFile).toString('base64')}` : '';

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; overflow: hidden; background: #140c1c; font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif; }
  .card { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #140c1c; }
  .art { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 62% center; }
  .shade { position: absolute; inset: 0; background:
      linear-gradient(90deg, rgba(12,7,18,.96) 0%, rgba(13,8,20,.86) 34%, rgba(13,8,20,.3) 62%, rgba(13,8,20,.02) 85%),
      linear-gradient(0deg, rgba(10,6,14,.8) 0%, transparent 34%); }
  .badge { position: absolute; left: 70px; top: 56px; padding: 7px 18px; border-radius: 999px;
    border: 2px solid #d89a3a; color: #ffe08a; font-size: 19px; font-weight: 700; letter-spacing: 1.5px;
    background: rgba(30,18,16,.72); }
  .title { position: absolute; left: 64px; top: 104px; font-size: 128px; font-weight: 900; letter-spacing: 10px; line-height: 1;
    color: #fff3d0; text-shadow: 0 6px 0 #7a2e14, 0 0 46px rgba(255,150,50,.55); }
  .sub { position: absolute; left: 72px; top: 252px; font-size: 27px; font-weight: 800; letter-spacing: 5px; color: #f2a93b; }
  .tag { position: absolute; left: 72px; top: 302px; width: 560px; font-size: 22px; line-height: 1.62; color: #e2d2bd; text-shadow: 0 1px 2px #000; }
  .chips { position: absolute; left: 72px; bottom: 58px; display: flex; flex-wrap: wrap; gap: 12px; width: 640px; }
  .chip { padding: 9px 16px; border-radius: 10px; background: rgba(36,26,48,.9); border: 2px solid #5a4260; color: #ffe9c8; font-size: 19px; font-weight: 700; }
  .chip b { color: #ffd76a; }
</style></head><body><div class="card">
  ${art ? `<img class="art" src="${art}">` : ''}
  <div class="shade"></div>
  <div class="badge">原创像素塔防 · V1.5 远火篇</div>
  <div class="title">烬火王庭</div>
  <div class="sub">EMBERGUARD · 最后的王国</div>
  <div class="tag">圣火将熄，王座待守。六位守火人、十二章三十六战，从边境杀回王都，再越过六片远土点亮六座远火，让长夜之后仍有黎明。</div>
  <div class="chips">
    <div class="chip"><b>4</b> 系防御塔 · <b>24</b> 形态</div>
    <div class="chip"><b>36</b> 怪物 · <b>12</b> 首领</div>
    <div class="chip"><b>12</b> 章节 · <b>36</b> 关卡</div>
    <div class="chip"><b>6</b> 位可选英雄 · <b>24</b> 件圣物</div>
    <div class="chip"><b>60</b> 条编年史 · <b>13</b> 段过场</div>
    <div class="chip">PC / 手机触屏</div>
  </div>
</div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'load' });
await page.waitForTimeout(350);
fs.mkdirSync(path.dirname(outFile), { recursive: true });
await page.screenshot({ path: outFile, type: 'png' });
await browser.close();
console.log('OG image written:', outFile);
