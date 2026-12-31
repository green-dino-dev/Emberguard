#!/usr/bin/env node
// md2pdf.mjs — 把 Markdown 文档排成干净的 A4 PDF（中文优先字体、表格、代码块、引语、页码）。
// 用法:
//   node scripts/md2pdf.mjs <a.md> [b.md ...] [--out-dir=docs/pdf]
// 不给 --out-dir 时输出到与 md 同目录、同名 .pdf。
// 依赖：playwright-core（@playwright/test 已带）+ 本机 Chromium（已随 Playwright 安装）。
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

/* ------------------------------------------------------------------ */
/* Markdown -> HTML（够用的子集：标题/段落/粗体/行内代码/代码块/表格/  */
/* 引用/有序无序列表/任务框/分隔线/链接）                              */
/* ------------------------------------------------------------------ */

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const CJK = /[\u2e80-\u9fff\uff00-\uffef\u3000-\u303f]/;

function inline(src) {
  const codes = [];
  let s = src.replace(/`([^`]+)`/g, (_m, c) => {
    codes.push(c);
    return `\u0000${codes.length - 1}\u0000`;
  });
  s = esc(s);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  s = s.replace(/(^|[\s(（])(https?:\/\/[^\s)）<]+)/g, '$1<a href="$2">$2</a>');
  s = s.replace(/\u0000(\d+)\u0000/g, (_m, i) => `<code>${esc(codes[+i])}</code>`);
  return s;
}

function splitRow(line) {
  let t = line.trim();
  if (t.startsWith('|')) t = t.slice(1);
  if (t.endsWith('|')) t = t.slice(0, -1);
  return t.split('|').map((c) => c.trim());
}
const isTableSep = (line) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line);

function renderMarkdown(md, title) {
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let i = 0;

  const joinPara = (arr) => {
    let res = '';
    for (const l of arr) {
      if (!res) res = l;
      else {
        const a = res[res.length - 1];
        const b = l[0] || '';
        res += CJK.test(a) || CJK.test(b) ? '' : ' ';
        res += l;
      }
    }
    return res;
  };

  while (i < lines.length) {
    const line = lines[i];

    // fenced code
    if (/^\s*```/.test(line)) {
      const lang = line.trim().slice(3).trim();
      const buf = [];
      i++;
      while (i < lines.length && !/^\s*```/.test(lines[i])) buf.push(lines[i++]);
      i++; // closing fence
      out.push(`<pre class="code${lang ? ` lang-${esc(lang)}` : ''}"><code>${esc(buf.join('\n'))}</code></pre>`);
      continue;
    }

    // hr
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      out.push('<hr/>');
      i++;
      continue;
    }

    // heading
    const hm = line.match(/^(#{1,4})\s+(.*)$/);
    if (hm) {
      const lv = hm[1].length;
      out.push(`<h${lv}>${inline(hm[2].trim())}</h${lv}>`);
      i++;
      continue;
    }

    // table
    if (line.trim().startsWith('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const head = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(splitRow(lines[i++]));
      const th = head.map((c) => `<th>${inline(c)}</th>`).join('');
      const tb = rows
        .map((r) => `<tr>${head.map((_h, k) => `<td>${inline(r[k] ?? '')}</td>`).join('')}</tr>`)
        .join('\n');
      out.push(`<table><thead><tr>${th}</tr></thead><tbody>\n${tb}\n</tbody></table>`);
      continue;
    }

    // blockquote
    if (/^\s*>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^\s*>\s?/, ''));
      // 引语里可能夹空行（`>` 单独一行）——按段落拆
      const paras = [];
      let cur = [];
      for (const b of buf) {
        if (b.trim() === '') {
          if (cur.length) paras.push(cur);
          cur = [];
        } else cur.push(b.trim());
      }
      if (cur.length) paras.push(cur);
      out.push(`<blockquote>${paras.map((p) => `<p>${inline(joinPara(p))}</p>`).join('')}</blockquote>`);
      continue;
    }

    // lists (unordered / ordered / task)
    const liRe = /^(\s*)([-*+]|\d+\.)\s+(.*)$/;
    if (liRe.test(line)) {
      const ordered = /^\s*\d+\.\s+/.test(line);
      const items = [];
      while (i < lines.length) {
        const m = lines[i].match(liRe);
        if (m) {
          let text = m[3];
          let cls = '';
          if (/^\[[ xX]\]\s+/.test(text)) {
            const done = /^\[[xX]\]/.test(text);
            text = text.replace(/^\[[ xX]\]\s+/, '');
            cls = done ? ' class="task done"' : ' class="task"';
            text = (done ? '☑ ' : '☐ ') + text;
          }
          items.push({ text, cls });
          i++;
        } else if (lines[i].trim() !== '' && !/^(#{1,4}\s|>|\s*```|\s*\||\s*-{3,})/.test(lines[i]) && items.length && /^\s{2,}/.test(lines[i])) {
          // 缩进续行
          items[items.length - 1].text += (CJK.test(items[items.length - 1].text.slice(-1)) ? '' : ' ') + lines[i].trim();
          i++;
        } else break;
      }
      const tag = ordered ? 'ol' : 'ul';
      out.push(`<${tag}>\n${items.map((it) => `<li${it.cls}>${inline(it.text)}</li>`).join('\n')}\n</${tag}>`);
      continue;
    }

    // blank
    if (line.trim() === '') {
      i++;
      continue;
    }

    // paragraph
    const buf = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,4}\s|>|\s*```|\s*\||\s*(-{3,}|\*{3,})\s*$)/.test(lines[i]) &&
      !liRe.test(lines[i])
    ) {
      buf.push(lines[i].trim());
      i++;
    }
    out.push(`<p>${inline(joinPara(buf))}</p>`);
  }
  return { title, body: out.join('\n') };
}

/* ------------------------------------------------------------------ */
/* 版式                                                                */
/* ------------------------------------------------------------------ */

const CSS = `
@page { size: A4; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body {
  margin: 0; color: #1f2430; background: #fff;
  font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", "Source Han Sans SC", "Segoe UI", sans-serif;
  font-size: 10.2pt; line-height: 1.68; letter-spacing: .01em;
  overflow-wrap: anywhere;
}
h1, h2, h3, h4 { color: #16181f; line-height: 1.35; }
h1 {
  font-size: 19pt; margin: 0 0 10px; padding-bottom: 8px;
  border-bottom: 3px solid #e07b2f; letter-spacing: .01em;
}
h1 + blockquote { margin-top: 10px; }
h2 {
  font-size: 13.5pt; margin: 20px 0 8px; padding-left: 9px;
  border-left: 4px solid #e07b2f;
  break-after: avoid; page-break-after: avoid;
}
h3 { font-size: 11.4pt; margin: 14px 0 6px; color: #7a3a0d; break-after: avoid; page-break-after: avoid; }
h4 { font-size: 10.4pt; margin: 10px 0 4px; break-after: avoid; page-break-after: avoid; }
p { margin: 6px 0; }
strong { color: #111; }
a { color: #b45309; text-decoration: none; }
hr { border: 0; border-top: 1px dashed #e4d8cb; margin: 14px 0; }
blockquote {
  margin: 10px 0; padding: 8px 12px; background: #fdf7f0;
  border-left: 3px solid #e07b2f; border-radius: 0 6px 6px 0; color: #5b4636;
  break-inside: avoid;
}
blockquote p { margin: 3px 0; }
code {
  font-family: "Cascadia Mono", Consolas, "Courier New", monospace;
  font-size: 8.8pt; background: #f3efe9; border: 1px solid #e9e0d4;
  border-radius: 4px; padding: 0 4px; color: #6b3410;
}
pre.code {
  margin: 8px 0; padding: 9px 12px; background: #f7f4ef; border: 1px solid #e9e0d4;
  border-radius: 6px; white-space: pre-wrap; word-break: break-word;
  break-inside: avoid; font-size: 8.6pt; line-height: 1.55;
}
pre.code code { background: none; border: 0; padding: 0; color: #2a2f3a; }
ul, ol { margin: 6px 0 8px; padding-left: 22px; }
li { margin: 3px 0; }
li.task { list-style: none; margin-left: -18px; }
table {
  width: 100%; border-collapse: collapse; margin: 8px 0 12px;
  font-size: 8.9pt; line-height: 1.5;
}
thead { display: table-header-group; }
tr { break-inside: avoid; page-break-inside: avoid; }
th {
  background: #fbe9d8; color: #7a2e07; font-weight: 700;
  border: 1px solid #e3c8ad; padding: 5px 7px; text-align: left;
}
td { border: 1px solid #e7dccf; padding: 5px 7px; vertical-align: top; }
tbody tr:nth-child(even) td { background: #fcfaf7; }
`;

function htmlDoc({ title, body }) {
  return `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"/>
<title>${esc(title)}</title>
<style>${CSS}</style></head>
<body>
${body}
</body></html>`;
}

/* ------------------------------------------------------------------ */
/* CLI                                                                 */
/* ------------------------------------------------------------------ */

async function main() {
  const args = process.argv.slice(2);
  let outDir = null;
  const files = [];
  for (const a of args) {
    if (a.startsWith('--out-dir=')) outDir = a.slice('--out-dir='.length);
    else if (!a.startsWith('--')) files.push(a);
  }
  if (!files.length) {
    console.error('usage: node scripts/md2pdf.mjs <file.md> [...] [--out-dir=dir]');
    process.exit(1);
  }

  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const f of files) {
    const abs = path.resolve(f);
    const md = fs.readFileSync(abs, 'utf8');
    const h1 = md.match(/^#\s+(.+)$/m);
    const title = h1 ? h1[1].trim() : path.basename(f, '.md');
    const shortTitle = title.replace(/[（(][^）)]*[)）]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
    const dir = outDir ? path.resolve(outDir) : path.dirname(abs);
    fs.mkdirSync(dir, { recursive: true });
    const out = path.join(dir, path.basename(f, '.md') + '.pdf');

    await page.setContent(htmlDoc(renderMarkdown(md, title)), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts && document.fonts.ready);

    await page.pdf({
      path: out,
      format: 'A4',
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: `<div style="width:100%;padding:0 15mm;font-family:'Microsoft YaHei','PingFang SC',sans-serif;font-size:7.5px;color:#b3a696;display:flex;justify-content:space-between;align-items:center;">
        <span style="letter-spacing:.06em;">烬火王庭：最后的王国 · Emberguard</span>
        <span>${esc(shortTitle)}</span></div>`,
      footerTemplate: `<div style="width:100%;padding:0 15mm;font-family:'Microsoft YaHei','PingFang SC',sans-serif;font-size:7.5px;color:#b3a696;display:flex;justify-content:space-between;align-items:center;">
        <span>V1.2 · 2026-12</span>
        <span>第 <span class="pageNumber"></span> / <span class="totalPages"></span> 页</span></div>`,
      margin: { top: '17mm', bottom: '16mm', left: '15mm', right: '15mm' },
    });
    console.log('pdf ->', path.relative(process.cwd(), out), `(${Math.round(fs.statSync(out).size / 1024)} KB)`);
  }
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
