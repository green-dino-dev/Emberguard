# 测试报告（TEST REPORT）— 《烬火王庭：最后的王国》V1.5.0 远火篇

> 本报告记录 **V1.5 最终代码** 上实际执行过的检查、测试与人工审查结果。所有数字、耗时与结论均来自真实命令输出，未做任何虚构。V1.0 执行日期：2026-12-28；V1.1（移动端体验优化）2026-12-29；V1.2（美术重制 + 第四章 + 体验修复）2026-12-30；V1.3（六章史诗、四位守火人与世界编年史）2026-12-31；V1.4 典藏版（章节翻页地图、六章插画与立绘、适配 2.0、故事线闭环、离线全量内联、发行交付）2027-01-01；**V1.5 远火篇（不增资源体量、内容翻倍：12 章 36 关、48 敌人、6 英雄、24 圣物、60 编年史、13 过场、48 成就、19 主题、6 张运行时章节横幅）执行日期：2027-01-01**——**以 §0 的 V1.5 记录为准**，§0-A（V1.4）、§0-B（V1.3）与 §1–§6 为历史阶段记录。

## 0. V1.5 测试记录（2027-01-01，最终代码，全部为真实命令输出）

### 0.1 质量门禁总表

| 门禁 | 命令 | 实测结果 |
| --- | --- | --- |
| 类型检查 | `npx tsc --noEmit` | ✅ 通过，0 错误（`TSC_OK rc=0`，耗时 15.8 s） |
| 单元 + 英雄 + 平衡 + 故事线 | `npx vitest run` | ✅ **4 个测试文件 / 60 项全部通过**（`tests/core.test.ts` 36 + `tests/heroes.test.ts` 7 + `tests/story.test.ts` 6 + `tests/balance.test.ts` 11；`Duration 249.22s (tests 99%, import 1%)`；分文件：core 820 ms、heroes 2,497 ms、story 104 ms、balance 246,387 ms；退出码 0） |
| 端到端（生产构建 + preview） | `npx playwright test` | ✅ **22 passed (11.7m)**，单 worker 串行，退出码 0；`Slow test file: e2e/game.spec.ts (11.5m)`。含：实玩第 1–3 关真实点击 (3.6m)、**36 关 × 普通 / 困难全部可胜利结算并写档 (4.5m，真实打满 72 场：`wins` 72→144、`hardClears` 36→72、72 场全胜 0 超时)**、失败结算、刷新不丢档、英雄切换、章节过场、4 档横屏 + 竖屏 + 触屏 + 手机横屏铺满、V1.4 的章节翻页 / 终章通关闭环 / 终章后主菜单 / 竖屏引导与 932×430 地图滑动 |
| 正式构建 | `npm run build` | ✅ `dist/index.html` 2,945 字节（gzip 1,373）、`assets/index-CIagBLTl.js` **505,114 字节（505.11 KB，gzip 165,806）**、`assets/index-Cnwzck9o.css` **82,613 字节（82.61 KB，gzip 16,898）**；`dist/` 合计 **3,567,639 字节（3.40 MiB）**（含 `og-image.png` 918,516 字节与 `art/` 18 张约 1.96 MB）；JS 39 modules |
| 单文件离线版 | `node scripts/build-offline.mjs` | ✅ `dist-offline/emberguard-v1.5-offline.html` **3258 KB（3,335,963 字节）**，`inlined art: 18 files`（**未新增任何图片资源**） |
| 离线 `file://` 实测 | 临时脚本 `_offline-check.mjs`（Chromium `pathToFileURL`，验证后已删除，不入库） | ✅ `reqs: []`（零网络请求）、`failed: []`、`errs: []`；主菜单徽章 `原创像素塔防 · V1.5 远火篇`、`levels: 36`；把 l1–l18 置为已通关后进入地图自动播放《远火》（`storyOpen: { title: '远火', chapter: '第七章 · 黎明之后的钟声' }`）→ 跳过 → 12 章节条、`tide` 章节页横幅为 `data:image/png` 天然尺寸 640×264（320×132 小画布 ×2）、三张卡片 `[open, locked, locked]`；圣物阁弹窗 24 张圣物卡（`relic-r_*`）；全程零请求 |
| 7 分辨率布局审计 | `node scripts/layout-audit.mjs`（针对 preview 的 dist，退出码 0） | ✅ 7 档（1920×1080、1440×900、1366×768、1280×720、1024×768、932×430、844×390）：`overlaps=0` ×21（7 档 × 菜单 / 地图 / 战斗）、`outside=0` ×21、`fitsV=true` ×49（7 档 × heroes / lore / relics / codex / tech / achievements / settings）、`errs=[]` ×7；地图 `chipCount=12 / chipsOut=0 / chipsClip=0 / cards=3 / textFits=true` ×7；932×430 战斗 `viewW=1170, compact=true`，844×390 `viewW=1169, compact=true`；圣物阁 `bodyScroll`：1280×720 为 542/542（整屏放下）、932×430 为 360/360、844×390 为 320/320 |
| 正式截图 | `node scripts/screenshots.mjs`（针对最新 dist，耗时 267.4 s） | ✅ **36 张（01–36 连续编号）**，新增 `28-relics.png`、`29-main-menu-v15.png`、`30-chapter-tide.png`、`31-chapter-astral.png`、`32-battle-l19-tide.png`、`33-battle-l25-glacier.png`、`34-battle-l31-sky.png`、`35-battle-l36-astral.png`、`36-mobile-relics-932x430.png`；脚本输出 `desktop console errors: []`、`done` |
| 演示录屏 | `node scripts/record-demo.mjs`（84.7 s）＋ ffmpeg（`libx264 -crf 24 -pix_fmt yuv420p -movflags +faststart`） | ✅ `autoFinish {"victory":true,"lives":19,...}`、`console errors: []`；`Emberguard_v1.5_demo.mp4` **64.48 s / 1280×720 / 25 fps / H.264 High / 无音轨 / 6,444,752 字节（6.15 MiB）**；抽帧核对：t=8 s 主菜单（V1.5 远火篇徽章 + 六位守火人 + 星辉 32/108 · 圣物 0/24）、t=13 s 第六章「熄火长夜」+ 12 章节条、t=22 s 滚轮停在第四章（7–12 章锁定预览）、t=45 s 雷鸣隘口 2 倍速战斗、t=60 s 胜利结算 |
| 发行包 | `python _tools/make_pack.py` | ✅ `deliverable/Emberguard_v1.5_publisher_pack/` + `.zip`：**zip 33.0 MB（34,607,007 字节；原始 34.82 MB / 36,512,401 字节；103 个文件）**；`01_game_offline/Emberguard_v1.5_offline.html`（3.18 MB）+ `启动说明.txt`；`02_web_build_dist/`（相对路径构建，不含离线单文件，约 3.4 MB）；`03_press_kit/`（**36 张截图** + 6 章插画 + 10 张立绘 + 封面 / 主视觉 / OG / cover-512）；`04_demo_video/Emberguard_v1.5_demo.mp4`（6.15 MB，64.48 s）；`05_business/` 5 份 md + 5 份 PDF（01 492 / 02 400 / 03 518 / 04 461 / 05 567 KB）；`06_docs/` README + 9 份 docs（不含 business 与源码） |
| 线上 | GitHub Pages（推送后核对） | GitHub Pages（`main` 推送后自动部署）：工作流 = 类型检查 → `npm test`（60 项，含 `story.test.ts`）→ `npm run build` → 发布；线上冒烟 = 首页徽章「原创像素塔防 · V1.5 远火篇」、圣物阁 24 件、12 章节条 / 36 关、远火章节横幅正常（推送结果与冒烟详见交付回复；线上构建随 `main` 最新提交自动更新） |

### 0.2 本轮修复与调整记录（V1.5，均为实测发现）

| # | 项目 | 说明 |
| --- | --- | --- |
| 1 | E2E「36 关 × 普通/困难」只跑了 18 关 | 全量跑时断言 `wins ≥ before + 72` 收到 `before + 36`（seed 后为 108 而非 144）。排查确认应用逻辑无误（临时脚本 72 场后 `wins` 72→144、`hardClears` 36→72），真因是测试顶部 `ALL_LEVELS` 仅列 `l1..l18`，sweep 从未覆盖 l19–l36。修复：`ALL_LEVELS` 补全到 l36；断言改为基于基线的真实增量（`before.wins + 72`、`before.hard + 36`）；单独复跑 4.8 m 通过，全量 4.5 m 通过 |
| 2 | 小屏下 12 章节条第 2 行文字被纵向裁切 | 844×390 / 932×430 目视发现 `chapter-chip` 两行格子（约 33 px CSS 高）塞了「序号 + 名称 + 未解锁」三行；紧凑媒体查询（`max-height: 580px` 横屏）改为 `flex-direction: row` 单行并隐藏 `small`；`layout-audit.mjs` 新增 `chipsClip`（`scrollHeight/scrollWidth > clientWidth` 计数），重跑 7 档全 0 |
| 3 | 截图圣物阁显示 23/24 | `V15_SAVE` 沿用 `DEMO_SAVE` 的 23 条图鉴，缺 `r_bestiary`（需 48 条）→ 为 `V15_SAVE` 显式写全 48 条图鉴；重拍后 `28-relics.png` 与 `36-mobile-relics-932x430.png` 均为 **24/24**、四档全亮 |
| 4 | 截图脚本「02 世界地图」被过场挡住 | `setSave` 是合并写入：从 `V15_SAVE`（36 关全通）切回 `DEMO_SAVE` 后 l19–l36 仍为已通关，远火篇过场自动弹出拦截 `chapter-3` 点击。修复：该处改用 `freshWithSave(page, DEMO_SAVE)`（清空 localStorage 后写入） |
| 5 | 截图编号跳号 | 新增手机圣物阁原编号 `37-` 而 `36-` 空缺 → 改为 `36-mobile-relics-932x430.png`，截图集为连续 01–36 共 36 张；文档中「35 张」统一改为「36 张」 |
| 6 | 文档「科技 21 项（新增 9 项）」与代码不符 | 核对 `src/data/tech.ts` 实际仍为 V1.4 的 **12 项 / 3 分支**（`tests/balance.test.ts` 输出 `[TECH] 12 nodes, total 2930 kingdom gold`），本轮未新增科技。以代码为准：README、CHANGELOG、ARCHITECTURE、GAME_DESIGN、DEVELOPMENT_PLAN 与全部 business 文档统一改为「12 项（沿用 V1.4，未改动）」 |
| 7 | 体量数字校正 | 文档原写「完整 Web 构建约 6.5 MB」实为把离线单文件重复计入 → 更正为约 **3.4 MB（3,567,639 字节）**；离线单文件、JS/CSS 字节数按最终构建同步（3,335,963 / 505,114 / 82,613） |
| 8 | 离线单文件与 `og-image` | CSS 改动后重新生成离线单文件（3,335,963 字节）并复跑 `file://` 冒烟；`og-image.png` 918,516 字节为 V1.5 徽章与 chips 版本 |

### 0.3 测试增量（V1.5）

- `tests/core.test.ts`（**36 项**）：内容完整性更新为 12 区域 / 36 关（每关 8–15 波、多路与足够建塔点）/ 48 敌人（36 常规 + 12 首领）/ 48 成就 / 60 编年史 / 13 过场 / 24 圣物 / 6 英雄 / 12 科技；新增 V1.4 旧档（version 2、无 `relics` 字段）经 `migrateSave` 得 `relics: []`、`collectRelics` 幂等、`relicProgress` 统计。
- `tests/story.test.ts`（**6 项**）：13 段过场 id 顺序（`cs_act2..cs_finale, cs_act7..cs_act12, cs_finale2`）、触发与去重、多区域同时完成时的链式排队、说话人配色/角色与每句非空、编年史 60 条（12/16/16/16）与新档默认解锁 2 条。
- `tests/heroes.test.ts`（**7 项**）：6 位英雄（含 `mira` / `kail`）均可用均衡计划通关 l1；技能字段完整。
- `tests/balance.test.ts`（**11 项**）：数据表（塔 / 英雄 / 科技 12 节点全满 2930 金币 / 逐关波数与血量 / 精英与首领 TTK）；36 关矩阵：NORMAL 无成长 36/36、HARD 半成长 36/36、HARD 满成长 36/36、HARD 零成长门槛（l1 / l2 / l4 胜，l3 与 l5–l36 全败）、NORMAL 单塔（弓 25 / 法 21 / 兵营 4 / 火炮 7，均不满通）、HARD 满成长单塔（弓 35 缺 l8、法 29 缺 7 关）、容错（无成长 ×8 36/36；只移动英雄 1/36；纯被动 0/36）、确定性（l3 胜、余命 11、击杀 236、模拟 359.43 s）。
- `e2e/game.spec.ts`（**22 项**，全部通过）：保留 V1.0–V1.4 的 22 项并适配 36 关 / 12 章 / 圣物阁；完整数据见 `BALANCE.md`「V1.5 更新」。

### 0.4 截图与录屏人工审查（V1.5，已逐张目视新增图）

- `29-main-menu-v15.png`：徽章「原创像素塔防 · V1.5 远火篇」、尾声状态「✦ 远火长明 · 长夜已尽，六火重燃」、按钮「继续征战 / 设置 / 玩法说明 / 制作信息 / 全屏 / ✦ 重温终章」、状态条「星辉 108/108 · 亚瑟 Lv.12 · 王国金币 3600 · 编年史 60/60 · 圣物 24/24」、六位守火人像素队列；
- `28-relics.png`：圣物阁「已收集 24/24 件圣物」、四档计数 凡品 6/6 · 珍品 7/7 · 秘宝 8/8 · 传说 3/3、6 列 × 4 行卡面、选中「远火余烬（传说）」详情文案与「✓ 已入阁 · 击败『蚀星之母阿丝特拉』」；`36-mobile-relics-932x430.png` 在 932×430 上 8 列 × 3 行、右侧详情完整、无裁切；
- `30-chapter-tide.png`：第七章「潮汐海岸」——代码绘制的沉钟楼横幅（320×132 ×2 最近邻）、12 章节条第 7 章金框、三张关卡卡（贝壳滩 / 沉船湾 / 沉钟楼，均 3★ 已通关）、右侧简报与「开始战斗」；
- `31-chapter-astral.png`：第十二章「星陨天穹」——星碑与流星横幅、状态「远火长明」「困难 3/3」、星陨回廊 / 群星之墓 / 蚀星之渊三张卡，第 34/35/36 战；
- `32-battle-l19-tide.png`：潮汐海岸青蓝水下地表 + 珊瑚 / 沉船锚 / 贝壳道具 + 礁甲巨蟹与溺亡水手 + 第 2 波提示条；
- `33-battle-l25-glacier.png`：永冻冰原的冰蓝地表 + 冰柱 / 冰屋 / 雪旗 + 冰壳行尸与霜影；
- `34-battle-l31-sky.png`：断桥云渡的云海桥面 + 浮空岩 / 云柱 / 天塔 + 云海骑士与逐风鹰身女妖；
- `35-battle-l36-astral.png`：蚀星之渊的暗紫星陨地表 + 陨星巨构 / 星碑 / 星环 + 陨星巨像；四张远火战场 HUD 与 V1.4 一致（含英雄控制台与底部提示条）；
- 抽检 `02-world-map.png`（回退为 18 关进度后落在第三章，6 章时的高亮与右侧简报正确）、`26-mobile-map-932x430.png`（932×430 下 12 章节条两行 6 列单行文字、无裁切）、`20-hero-roster.png` 与 `22-story-cutscene.png` 在新截图集中重新生成；
- 录屏抽帧见 0.1：t=8 / 13 / 22 / 45 / 60 s 五个时间点均符合预期。

### 0.5 离线与发行包核对

- `dist-offline/art/` 文件清单（18）：`keyart-main.webp`、`cover.webp`、`chapters/ch1..6.webp`（6）、`portraits/{arthur,lyra,sera,livia,boss1..boss6}.webp`（10）；`dist-offline/emberguard-v1.5-offline.html` 3,335,963 字节；`dist-offline/` 合计 6,903,582 字节（含离线单文件 + 可部署 Web 构建）。
- 发行包 zip 解压清单核对：103 个文件，含 `00_START_HERE.txt`、`01_game_offline/`（离线 html + 启动说明）、`02_web_build_dist/`（index.html、assets、art、favicon.svg、og-image.png，**不含**离线 html 与源码）、`03_press_kit/`（36 截图 + 6 章节插画 + 10 立绘 + cover.webp / keyart-main.webp / og-image.png / cover-512.png）、`04_demo_video/Emberguard_v1.5_demo.mp4`（64.48 s / 6.15 MB）、`05_business/`（01–05 md + 5 份 pdf）、`06_docs/`（README + 9 份 docs，**不含** `business/` 与源码）。
- 商务 PDF 均由 `scripts/md2pdf.mjs` 现场生成：01（492 KB）、02（400 KB）、03（518 KB）、04（461 KB）、05（567 KB）。
- V1.5 未新增任何随包图片素材（`public/art` 仍 18 张、2.0 MB）：远火篇 6 张章节横幅与两位新英雄像素形象均在运行时由代码绘制；`03_press_kit` 的截图 / 插画 / 立绘数量与 V1.4 素材一致、仅截图由 27 张增至 36 张。

---

## 0-A. V1.4 测试记录（2027-01-01，历史）

### 0.1 质量门禁总表

| 门禁 | 命令 | 实测结果 |
| --- | --- | --- |
| 类型检查 | `npx tsc --noEmit` | ✅ 通过，0 错误（`TSC_OK`，耗时 20.2 s） |
| 单元 + 英雄 + 平衡 + 故事线 | `npx vitest run` | ✅ **4 个测试文件 / 59 项全部通过**（`tests/core.test.ts` 36 + `tests/heroes.test.ts` 7 + `tests/story.test.ts` 5 + `tests/balance.test.ts` 11；`Duration 113.81s (tests 98%)`，其中 `balance.test.ts` 110,921 ms；退出码 0） |
| 端到端（生产构建 + preview） | `npx playwright test` | ✅ **22 passed (8.5m)**，单 worker 串行，退出码 0；`Slow test file: e2e/game.spec.ts (8.3m)`。22 项含：V1.0–V1.3 的 18 项（已适配章节翻页：`focusLevel` 先点章节条再点关卡卡片；18 关 × 普通 / 困难 全部真实结算并写档）＋ **V1.4 新增 4 项**（章节翻页 8.6 s、终章通关 9.7 s、终章后主菜单 8.1 s、竖屏引导与 932×430 地图 8.5 s） |
| 正式构建 | `npm run build`（`tsc --noEmit && vite build`） | ✅ `dist/index.html 2.86 kB (gzip 1.37)`、`assets/index-k7bzAeL5.css 78.25 kB (gzip 16.10)`、`assets/index-8lTU96uZ.js 342.01 kB (gzip 116.08)`；`dist/` 合计 3.25 MB（3,405,410 字节，含 `og-image.png` 923,799 字节与 `art/` 18 张约 1.96 MB） |
| 单文件离线版 | `node scripts/build-offline.mjs` | ✅ `dist-offline/emberguard-v1.4-offline.html` **3094 KB（3,168,451 字节）**，`inlined art: 18 files`（`keyart-main.webp`、`cover.webp`、`chapters/ch1–6`、`portraits/*` 10 张） |
| 离线 `file://` 实测 | 临时脚本 `_offline-check.mjs`（Chromium `pathToFileURL`，验证后已删除，不入库） | ✅ `reqs: []`（零网络请求）、`errs: []`（零 pageerror / console error）；`.menu-art` 为 `data:image/webp`；地图 `.chapter-art / .level-portrait img / .bh-portrait` 全部为 data URL（章节插画、关卡缩略图、英雄头像 `naturalWidth` 均 > 0，立绘 `512`）；英雄名册 `heroImgs` 4 张 `data:image/webp` 512 且 `shown: true`；竖屏 `.rotate-bg` 的 `backgroundImage` 为 `url("data:image/webp;base64,...")`。注：脚本点 `codex-boss1` 取 `.cd-painted` 得 `null`——新存档下首领图鉴条目尚未解锁（需遭遇后才可点开），属取样问题而非报错 |
| 7 分辨率布局审计 | `node scripts/layout-audit.mjs`（针对 preview 的 dist，日志 116 行，退出码 0） | ✅ 7 档（1920×1080、1440×900、1366×768、1280×720、1024×768、932×430、844×390）：`overlaps=0` ×21（7 档 × 菜单 / 地图 / 战斗）、`outside=0` ×21、`fitsV=true` ×42（7 档 × heroes / lore / codex / tech / achievements / settings）、`errs=[]` ×7；地图 `brief.blocks=[]` 无裁切；932×430 战斗 `viewW=1170, compact=true`，844×390 `viewW=1169, compact=true`。内容超出弹窗时由 `.modal-body` 滚动（如 932×430：heroes `sh 457 / ch 368`、tech `sh 547 / ch 368`、achievements `sh 511 / ch 368`） |
| 正式截图 | `node scripts/screenshots.mjs`（针对最新 dist，耗时 182.9 s） | ✅ **27 张**（`01`–`27`，新增 `25-chapter-longnight.png`、`26-mobile-map-932x430.png`、`27-main-menu-finale.png`），脚本输出 `desktop console errors: []`、`l1 autoFinish {"victory":true,"lives":22,...}`、`l9 no-defence autoFinish {"victory":false,"lives":0}`、`boss {"x":205,"y":272,"hp":756,"max":3800}`、`done` |
| 演示录屏 | `node scripts/record-demo.mjs`（76.2 s）＋ ffmpeg（`libx264 -crf 24 -pix_fmt yuv420p -movflags +faststart`） | ✅ `autoFinish {"victory":true,"lives":18}`、`console errors: []`；`Emberguard_v1.4_demo.mp4` **59.12 s / 1280×720 / 25 fps / H.264 High / 无音轨 / 5.98 MB（6,273,193 字节）**；抽帧 t=7 s 为主菜单（V1.4 典藏版徽章），t=11 s 为第五章「白金王都」章节页（证明滚轮切章段已录到） |
| 发行包 | `python _tools/make_pack.py` | ✅ `deliverable/Emberguard_v1.4_publisher_pack/` + `.zip`：**zip 28.14 MB（原始 29.65 MB，94 个文件）**；`01_game_offline/Emberguard_v1.4_offline.html`（3.02 MB）+ `启动说明.txt`；`02_web_build_dist/`（不含离线单文件）；`03_press_kit/`（27 张截图 + 6 章插画 + 10 张立绘 + 封面 / 主视觉 / OG / cover-512）；`04_demo_video/Emberguard_v1.4_demo.mp4`（5.98 MB）；`05_business/` 5 份 md + 5 份 PDF（415 / 373 / 504 / 432 / 561 KB）；`06_docs/` README + 9 份 docs |
| 线上 | GitHub Pages（推送后核对） | 部署工作流：类型检查 → `npm test`（59 项，含 `story.test.ts`）→ 构建 → 发布；推送与线上冒烟结果见交付记录 |

### 0.2 本轮修复与调整记录（V1.4）

| # | 项目 | 说明 |
| --- | --- | --- |
| 1 | 终章过场后地图 / 主菜单状态不刷新 | E2E「最后一关通关后」首次失败：`chapter-banner` 仍显示「已通关」而非「长夜已尽」——`finishStory()` 写入 `seenStory` 后没有重绘。修复：`finishStory()` 末尾 `if (this.screen !== 'battle') this.rerender();`，重跑 V1.4 4 项通过 |
| 2 | 旧 E2E 直接点隐藏 pane 里的关卡卡片 | 翻页器一次只显示一章，旧用例 `page.click('[data-testid="level-l1"]')` 在新存档 / 演示存档下超时（`element is not visible`）。修复：`e2e/game.spec.ts` 新增 `focusLevel(page, levelId)`（先点 `chapter-${ch}` 再点卡片），`startLevel` 与 18 关循环全部改走它；`scripts/screenshots.mjs` 新增 `pickLevel(page, levelId)` 并替换残留的 `level-l1` 直接点击（否则截图脚本在 22-story-cutscene 之后中断） |
| 3 | 地形 drift 色块对比过强 | 首版 34 个、透明度 0.09–0.18 中部分块过亮，出现草地「绿色棋盘」与王座紫色格；改为 54 个 8px 对齐阶梯块（顶底内缩）、宽 16–40px / 高 16–24px、`alpha = 0.09 + rnd*0.09`，重拍 l1 / l10 / l13 / l15 / l18 目视确认自然 |
| 4 | 离线单文件只内联了 keyart | 旧 `build-offline.mjs` 只替换 `./art/...` 字面量，章节插画 / 立绘 / `.rotate-bg` 的 CSS url 在 `file://` 下 404。重写：遍历 `dist-offline/art` 下全部 `.webp/.png` 生成 `window.__EMBER_INLINE_ART__` 注入；新增 `src/ui/artUrl.ts` 统一解析；`.rotate-bg` 改用 `var(--art-keyart)`。复测 `reqs: []`、`errs: []` |
| 5 | 932×430 名册三列网格与战斗提示条 | 布局审计 + 目视复查发现紧凑高度下英雄名册卡宽异常、`.hint-bar` 压住英雄控制台，调整 CSS 后重跑审计与截图确认 |
| 6 | `tests/story.test.ts` 断言阈值 | 初稿要求每句台词长度 > 8 / > 4 字符，`cs_act2`「圣座……白袍。」7 字与 `cs_act4`「借的？」3 字失败；改为 `> 1`（非空）后 5 项通过；`tsc` 对 `c.subtitle` 可能为 undefined 报 `TS18048`，改为 `(c.subtitle ?? '').length` 后 `npm run build` 通过 |
| 7 | 帮助 / 制作名单 / 一页纸文案 | 帮助页新增「世界地图与章节」段（五种切章方式、简报、锁定规则）；制作名单与商务文档统一说明 AI 生成像素风插画范围（主视觉、封面、分享图、六章插画、10 张立绘）与代码绘制范围（战斗角色 / 塔 / 地形 / 特效 / 图标） |
| 8 | 截图脚本存档夹具 | 新增 `FINALE_SAVE`（仅 l18 未通、tech 全 9、四英雄 10 级、`seenStory` 含 `cs_finale`、`kingdomGold 2380`、`codex` 含 `boss6`）拍 `27-main-menu-finale.png`；`DEMO_SAVE` 下点 `chapter-3` / `chapter-6` 拍 `02` / `25`；手机段新增 tap `chapter-2` 拍 `26`；`20-hero-roster.png` 不再点 `hero-lyra` 避免切换出战污染后续战斗 |

### 0.3 测试增量（V1.4）

- `tests/story.test.ts`（**5 项，新增**）：
  1. 6 区域 × 3 关 = 18 关、区域顺序 `verdant → frostforge → ember → dragonpeak → crown → longnight`；
  2. 6 段过场 id 顺序 `cs_act2..cs_act6, cs_finale`，每段行数 ≥ 8（`cs_finale` 9 行），`cs_finale.chapter === '终章'`、`title === '第一缕晨光'`；
  3. 区域通 2 关不触发、通 3 关触发 `eligibleCutscenes`，且 `markCutsceneSeen` 后不再触发（只触发一次）；
  4. 多区域同时完成时 `pendingCutscene` 按章节顺序返回第一段，连续取完依次为 `cs_act2..cs_finale`；
  5. 所有说话人都在 `SPEAKERS` 中有 `color` 与 `role`、每行文本长度 > 1；`LORE.length === 30` 且四卷（chapter 6 / world 8 / figure 8 / secret 8）；默认存档解锁 2 条编年史。
- `e2e/game.spec.ts` 新增 `Emberguard V1.4 — 章节翻页地图 / 全屏入口 / 终章` 4 项（全部通过）：
  1. **章节翻页（8.6 s）**：地图默认落在 chapter-6（演示存档仅 l18 未通）；`map-main` 上 `mouse.wheel(0, -120)` → `mapChapter` 5，间隔 120ms 再滚被 380ms 节流忽略（拍 440ms 后再滚 → 4）；`chapter-next` → 5、`chapter-6` → 5、`chapter-prev` → 4；锁定章（新档 chapter-2）3 张 `.level-card.locked` 且点击后 `mapChapter` 不变；`ArrowLeft` / `ArrowRight` 切章；`focusMapLevel('l10')` → chapter-4 `.active`、`level-l10.selected`、简报含「该关卡尚未解锁」；断言全程无 console error；
  2. **最后一关通关后（9.7 s）**：改 localStorage 存档只差 l18（tech 全 9、四英雄 10 级），进地图开在 chapter-6、`level-l18 .next-badge` 可见；`autoFinish()` 胜利；`result-title` 匹配 `/胜\s*利/`、`result-finale` 含「长夜已尽」、`result-next` 数量 0；点 `result-map` → `modal-story` 可见、`.story-title`=「第一缕晨光」、`.story-chapter` 含「终章」、`story-count` 1/9 → 点 8 次 `story-next` 到 9/9 且按钮含「结束」→ 结束；`save.seenStory` 含 `cs_finale`；`chapter-banner` 含「熄火长夜」「长夜已尽」、`level-l18.cleared`、`.next-badge` 数量 0；
  3. **终章后主菜单（8.1 s）**：`menu-cleared` 可见，`btn-replay-finale / btn-help / btn-credits / btn-fullscreen-menu` 可见；点「重温终章」→ `modal-story` `.story-title`「第一缕晨光」→ 跳过；再进地图 chapter-6 banner 含「长夜已尽」且无 `.next-badge`；帮助 / 制作信息弹窗可开合；
  4. **竖屏与 932×430 地图（8.5 s）**：430×932 下 `#rotate-hint` 可见含「EMBERGUARD」、`rotate-fullscreen` 可见、`.rotate-phone` 可见；932×430 下 6 个章节条、`map-main` 与右侧简报边界都在视口内、`scrollWidth/scrollHeight` 不溢出；派发 touch `pointerdown/pointerup` 横向滑动（dx = -80）→ `mapChapter === 1`、`chapter-2.active`。
- 旧 18 项 E2E 全部在新地图下通过（含 18 关 × 双难度真实通关 1.7 min、真实点击实玩 l1–l3 3.6 m）。

### 0.4 截图与录屏人工审查（V1.4，已逐张目视）

- `01-main-menu.png`：V1.4 典藏版徽章、满铺主视觉、按钮「开始征战 / 设置 / 玩法说明 / 制作信息 / 全屏」、四位守火人缩略，无遮挡；
- `02-world-map.png`：第三章「烬火王庭」章节页——插画横幅 + 「第 3 / 6 章」、状态「已通关」「困难 0/3」、6 章节条（第三章高亮金边）、三张关卡卡片（第 7/8/9 战全部「已通关 ✓」）、底部滚轮提示条与 6 个圆点；右侧简报「灰烬荒原」含军议对白、军师提示、敌情预报、亚瑟 Lv.9、普通（最佳 3★）/ 困难、开始战斗；
- `25-chapter-longnight.png`：第六章「熄火长夜」——终章插画（逆流火柱 + 黑暗中的影子）、状态「征战中」「困难 0/3」、三张卡片中「初火之座」选中金边且带 `▶ 推荐`、普通「适合熟悉关卡」/ 困难锁定「通关普通难度后开放」；
- `26-mobile-map-932x430.png`：932×430 第二章「霜铁要塞」——横幅、6 章节条、三张卡片、右侧简报与「开始战斗」全部在 430 高度视口内，无横向滚动；
- `27-main-menu-finale.png`：尾声主菜单——徽章「✦ 长夜已尽 · 火已归还人间」，按钮含「全屏」「✦ 重温终章」，底部统计 星辉 35/54、亚瑟 Lv.9、王国金币 2380、编年史 30/30；
- `20-hero-roster.png`：名册 4/4 守火人，四张立绘头像（亚瑟 / 莱拉 / 塞拉 / 莉薇娅）清晰无拉伸，属性 / 技能 / 冷却 / 经验条完整；
- `22-story-cutscene.png`：第五章过场「白垩城门」——说话人「亚瑟」立绘头像 56px 显示在台词框右侧，章节小标、进度点 3/6、「跳过 / 下一句」正常；
- 截图中 03 / 10 / 11 / 12 / 13 / 19 / 23 / 24 重拍后与 V1.3 布局一致（仅地图页与 HUD 细节随 V1.4 变化），`desktop console errors: []`；
- 录屏抽帧：t=7 s 主菜单（V1.4 徽章）、t=11 s 第五章章节页（滚轮 6→5→4 后停在第五章，说明滚轮切章真实生效），末段 `autoFinish` 胜利 `lives 18`。

### 0.5 离线与发行包核对

- `dist-offline/art/` 文件清单（18）：`keyart-main.webp`、`cover.webp`、`chapters/ch1..6.webp`（6）、`portraits/{arthur,lyra,sera,livia,boss1..boss6}.webp`（10）；`dist-offline/emberguard-v1.4-offline.html` 3,168,451 字节；`dist-offline/` 合计 6.57 MB（含离线单文件 + Web 构建）。
- 发行包 zip 解压清单核对：94 文件，含 `00_START_HERE.txt`、`01_game_offline/`（离线 html + 启动说明）、`02_web_build_dist/`（index.html、assets、art、favicon.svg、og-image.png，**不含**离线 html 与源码）、`03_press_kit/`（27 截图 + 6 章节插画 + 10 立绘 + cover.webp / keyart-main.webp / og-image.png / cover-512.png）、`04_demo_video/Emberguard_v1.4_demo.mp4`、`05_business/`（01–05 md + pdf）、`06_docs/`（README + 9 份 docs，**不含** `business/` 与源码）。
- 商务 PDF 均由 `scripts/md2pdf.mjs` 现场生成：01（415 KB）、02（373 KB）、03（504 KB）、04（432 KB）、05（561 KB）。

## 0-A. V1.3 测试记录（2026-12-31，历史）

### 0.1 质量门禁总表

| 门禁 | 命令 | 实测结果 |
| --- | --- | --- |
| 类型检查 | `npm run build` 内联 `tsc --noEmit` | ✅ 通过，0 错误（退出码 0） |
| 单元 + 英雄 + 平衡模拟 | `npm test`（`vitest run`） | ✅ **3 个测试文件 / 54 项全部通过**（`tests/core.test.ts` 36 项 + `tests/heroes.test.ts` 7 项 + `tests/balance.test.ts` 11 项；总耗时 103 s，其中 balance 100.068 s） |
| 端到端（生产构建） | `npx playwright test --reporter=line` | ✅ **18 passed（8.2 min，单 worker 串行，exit 0）**；含 18 关 × 普通 / 困难 完整通关写档（`wins ≥ 36`、`hardClears ≥ 18`）、英雄名册切换出战、章节过场自动播放 / 逐句 / 跳过 / 编年史回放 |
| 正式构建 | `npm run build` | ✅ `dist/index.html 2.33 kB (gzip 1.08)`、`assets/index-yC_27wZU.css 56.23 kB (gzip 12.15)`、`assets/index-DCUvwFLn.js 328.45 kB (gzip 111.39)`；`dist/` 约 1.8 MB（含 923 KB 分享图与封面主视觉） |
| 单文件离线版 | `node scripts/build-offline.mjs` | ✅ `dist-offline/emberguard-v1.3-offline.html` **645 KB（660,419 字节）**，零外部资源引用 |
| 离线 `file://` 实测 | Chromium 打开本地文件（独立脚本，未入库） | ✅ 主视觉 `naturalWidth 1600` 加载成功；新档地图 **18 张关卡卡片、其中 17 张锁定**；进入第 1 关开波出怪 `enemies 8`；`errors: []`、`failed: []` |
| 正式截图 | `node scripts/screenshots.mjs`（针对最新 dist） | ✅ **24 张（`01`–`24`）**，脚本日志 `desktop console errors: []`；`l1 autoFinish {"victory":true,"lives":22,...}`、`l9 no-defence {"victory":false,"lives":0}`、`boss {"x":206,"y":272,"hp":756,"max":3800}` |
| 演示录屏 | `node scripts/record-demo.mjs` + ffmpeg | ✅ 录得 56.6 s / 1280×720 H.264 MP4（**5.0 MB**，5,225,692 字节）；`autoFinish {"victory":true,"lives":18}`、`console errors: []` |
| 线上 | GitHub Pages（推送后核对） | 见交付报告；部署工作流：类型检查 → `npm test` → 构建 → 发布 |

### 0.2 本轮调参与修正记录

| # | 项目 | 说明 |
| --- | --- | --- |
| 1 | 第 5–6 章关卡强度 | 新增逐关生命系数 `LATE_HP`，经 3 轮平衡模拟定稿 `{ l13: 1.7, l14: 1.3, l15: 1.4, l16: 1.15, l17: 0.85, l18: 1.0 }`；18 关通关矩阵与首领 TTK 见 `BALANCE.md` V1.3 段 |
| 2 | 普通无成长 l11 实测差异 | 历史记录为 W15、本次日志为 W12（均胜利，不影响断言）；`BALANCE.md` 以本次日志为准并已注明 |
| 3 | 过场标题文档初稿有误 | 初稿误写为「灰烬之上 / 龙的旧梦 / 无冠之王 / 长夜降临 / 星火之约」；核对 `src/data/story.ts` 后全局改为真实标题：`cs_act2 霜铁之下`、`cs_act3 灰烬里的低语`、`cs_act4 古龙的方向`、`cs_act5 白垩城门`、`cs_act6 王冠之下，长夜之上`、`cs_finale 第一缕晨光` |
| 4 | 教学文案方位写反 | 文档误写全局技能在「右下角」，实际自 V1.2 起已收进**左下**英雄控制台；`GAME_DESIGN.md` / `SYSTEM_DESIGN.md` 已改 |
| 5 | 新增文案错字 | 一处「收范围治疗」改为「范围治疗」 |
| 6 | 截图脚本存档夹具 | `setSave` 适配存档 v2（`heroes / activeHero / seenStory`，并同步镜像 `hero`）；新增 `HEROES_DEMO`、`FRESH_SAVE`（01/16/17）、`STORY_SAVE`（22 号过场截图：清 l13–l17 并保留 `seenStory: cs_act2..cs_act4`，进地图自动弹出 `cs_act5`），统一替换旧的 `{...DEMO_SAVE, levels:{}}` 写法 |

### 0.3 单元 / 英雄 / 平衡测试增量（V1.3）

- `tests/core.test.ts`（31 → **36 项**）：新增 / 更新覆盖——v1 → v2 存档迁移不丢进度（`hero` 迁入 `heroes.arthur`）、四英雄各自等级 / 经验与 `activeHero`、按通关所属区域解锁可选英雄、英雄名册与 2 个全局技能数据、≥18 常规敌 + 6 首领、24 项成就、30 条编年史随战役推进逐条解锁、通关区域后章节过场只触发一次、6 区域 18 关（每关 8–15 波、多路径）。
- `tests/heroes.test.ts`（**7 项，新增文件**）：四位英雄按各自属性与主动技能入场；每位英雄技能可释放（自疗 / 冷却 / 范围伤害）；远程英雄（莱拉 / 塞拉 / 莉薇娅）发射弹道且不阻挡道路、亚瑟为近战；塞拉星陨溅射半伤；莉薇娅光环治疗附近士兵；四位英雄用均衡打法均可通关首关；英雄局外成长按英雄独立存储。
- `tests/balance.test.ts`（11 项，全量 18 关）：断言不变、覆盖扩至 18 关；结果见 `BALANCE.md` V1.3 段（普通 ×10 全通；困难半成长全通但终章余命紧张；困难满成长全通；困难零成长 l1/l2 后全败；只靠英雄无技能仅 l1 通过；完全被动全败；确定性用例 l3：胜利、余命 11、击杀 236、模拟 359.43 s）。

### 0.4 E2E 用例清单（18 项，全部通过）

1. 主菜单、全部弹窗可开合，新存档默认只开放第 1 关与普通难度（18 张关卡卡片 / 17 张锁定；科技树 12 项等计数已随 V1.3 更新）
2. 困难难度需先通关普通难度（界面与逻辑双重校验）
3. 建造 / 升级 / 出售、塔菜单、暂停与重开
4. 塔详情卡即点即清；全局技能收进左下英雄控制台，不再遮挡右侧出口
5. 英雄与全局技能：点击地面移动英雄、圣焰斩、陨星审判、圣火援军
6. 依次通关前三关并进入下一关，结算与存档正确（真实点击实玩）
7. 18 关 × 普通 / 困难 全部可胜利结算并写档（`wins ≥ 36`、`hardClears ≥ 18`）
8. 失败结算：不建塔必败，可再次挑战或返回地图
9. 通关后刷新不丢档：关卡记录、王国金币、英雄经验、设置全部保留
10. **V1.3 新增**：英雄名册可切换出战英雄，战斗 HUD 与结算都使用所选英雄
11. **V1.3 新增**：章节过场：通关区域后自动播放、可逐句阅读、跳过并在编年史回放，不会重复弹出
12–15. 1920×1080 / 1366×768 / 932×430 / 844×390 横屏：舞台完整可见、无滚动溢出、边缘石台环形菜单不出屏
16. 竖屏 768×1024：显示「请横屏游玩」提示
17. 手机触屏：竖屏提示 → 横屏后点击石台建塔，全程 touch 事件
18. 手机横屏铺满：932×430 宽屏舞台无黑边、HUD 文字说明、空场提示条不被控制台遮挡且在屏内、控制台与技能键位置、暂停图例

> 断言口径说明：E2E 全程对每个用例监听 `pageerror` 并断言为 `[]`；用例 1–18 的耗时以本次 `--reporter=line` 日志为准（慢文件 `e2e/game.spec.ts` 7.9 min，总 8.2 min）。

### 0.5 截图与录屏人工审查（V1.3）

- `01-main-menu.png`：V1.3 徽章、新 tagline（「统领四位守火人，踏过六章征途……」）、四位守火人像素阵容、统计「2/30 编年史」、页脚完整；
- `02-world-map.png`：**6 区域 18 关**、星级 `32/54`、7 个头部入口；右侧简报为第 18 关「初火之座」（诺克斯 / 亚瑟 / 老执火人战前对白、军师提示、敌情预报），英雄 Lv.9 亚瑟经验 180/860；
- `11-codex.png`：24 格图鉴，末格「？？？」未解锁，右侧幼焰龙详情完整；`12-achievements.png`：20/24 已达成（含「星辉满堂 32/54」「同行的灯火」「屠龙者」）；
- `14-mobile-932x430.png`：紧凑布局、铁砧关，HUD 与提示条无遮挡；
- `20-hero-roster.png`：**4/4 守火人**名册，亚瑟为当前出战、莱拉显示「出战」按钮，四维属性 / 技能 / 冷却 / 经验条完整；
- `21-lore-book.png`：**29/30 条**编年史，四卷计数 6 / 8 / 8 / 7，条目详情「以火借火，以血偿血」，回放区列 `cs_act2`–`cs_act6` 可点、终章「？？？」锁定；
- `22-story-cutscene.png`：第五章过场「**白垩城门**」（章节小标「第五章 · 回家的人成了叛徒」），说话人「亚瑟 烬火骑士」，进度 3/6，底部「跳过 / 下一句」；
- `23-battle-l15-throne.png`：第 15 关「王座之间」、`throne` 主题、2/14 波、下波预告「背誓骑士×2 / 暗夜蝠×9 / 荒野萨满×3」；
- `24-battle-l18-night.png`：第 18 关「初火之座」、`night` 主题、下波预告「白袍审判官×4 / 暮刃刺客×7 / 余烬狂徒×6」；
- 录屏关键帧（t≈8 / 20 / 36 / 56 s）：主菜单（V1.3 徽章 + 四英雄阵容）→ 第 10 关「雷鸣隘口」战斗 → 胜利结算（`lives 18`，亚瑟·烬火骑士经验 +172）。

## 0-B. V1.2 测试记录（2026-12-30，历史）

### 0.1 质量门禁总表

| 门禁 | 命令 | 实测结果 |
| --- | --- | --- |
| 类型检查 | `npx tsc --noEmit` | ✅ 通过，0 错误 |
| 单元 + 平衡模拟 | `npx vitest run` | ✅ **2 个测试文件 / 42 项全部通过**（`tests/core.test.ts` 31 项 + `tests/balance.test.ts` 11 项，耗时约 93 s 含类型检查） |
| 端到端（生产构建） | `npx playwright test --reporter=line` | ✅ **16 项全部通过（7.5 min，单 worker 串行）**，含 12 关 × 普通/困难 完整通关写档与 1 项新增回归用例 |
| 正式构建 | `npm run build` | ✅ 通过；`dist/index.html`、`assets/*.css 47.27 kB (gzip 10.51)`、`assets/*.js 248.83 kB (gzip 84.72)`；`dist/` 约 1.7 MB（含封面与 923 KB 分享图） |
| 单文件离线版 | `node scripts/build-offline.mjs` | ✅ 生成 `dist-offline/emberguard-v1.2-offline.html` **558 KB**，零外部资源引用 |
| 离线 `file://` 实测 | Chromium 打开本地文件（独立脚本 `_offline_check.mjs`，未入库） | ✅ 主视觉 `naturalWidth 1600` 加载成功；地图 **12 张关卡卡片**；进入第 1 关开波出怪 `enemies 8`；`console errors: []`、`requestfailed: []` |
| 正式截图 | `node scripts/screenshots.mjs`（针对最新 dist） | ✅ 19 张（`01`–`19`），脚本日志 `desktop console errors: []`；`l1 autoFinish victory:true lives:22`、`l9 no-defence autoFinish victory:false` |
| 演示录屏 | `node scripts/record-demo.mjs` | ✅ 录制 1 条 1280×720 演示（约 56 s，`autoFinish victory:true lives:18`，`console errors: []`），ffmpeg 转 H.264 MP4 5.3 MB |
| 线上 | GitHub Pages（推送后核对） | 见交付报告；部署工作流：类型检查 → `npm test` → 构建 → 发布 |

### 0.2 本轮发现并修复的问题

| # | 问题 | 发现方式 | 根因 | 修复 |
| --- | --- | --- | --- | --- |
| 1 | 塔详情卡在点空白 / 点地面 / 点画布外后仍残留 | 客户端反馈 + 新增 E2E 复现 | `BattleHud.forceRefresh()` 把 `radialSig / towerCardSig` 置 `''`，而「无选中」时缓存签名本来就是 `''`，`update()` 比较 `'' !== ''` 为假不重绘；且 `onPointerDown` 地面分支清空选中后未 `forceRefresh()`，点画布外/HUD 空白直接 return | 哨兵签名 `'\u0000force'`；`update()` 增兜底隐藏（签名为空但卡片可见时强制 `renderTowerCard()`）；`main.ts` 三条路径补 `closeRadial()` / `forceRefresh()`；新增 E2E 用例断言三种点击后卡片均 hidden |
| 2 | 全局技能键遮挡右下出口城堡 | 客户端反馈 | 两个 `.gskill` 固定在右下 `.skill-dock` | 移入左下 `.hero-console`（与英雄卡并排）；`.tower-card` 右移；E2E 断言 `.skill-dock` 不存在且技能键在 `hero-console` 内、控制台右缘 < 56% 屏宽 |
| 3 | 空场操作提示条被左下英雄控制台遮挡（"① 点＋石台"被技能键盖住） | 重拍截图目视审查（`03-battle-l1.png`、`14-mobile-932x430.png`、`19-battle-l10-storm.png` 三张均可见） | `.hint-bar` 原用 `left: calc(50% + 76px); translateX(-50%)` 居中，V1.2 左下控制台变宽后左缘伸入控制台下方 | 改为紧贴控制台右侧：桌面 `left: 442px`、紧凑模式 `left: 500px`（取消居中 transform）；同步改写 E2E 用例 16 断言（提示条左缘 ≥ 控制台右缘、右缘不出屏、取代已删除的 `.skill-dock` 引用）；重拍截图确认完整可见 |
| 4 | 旧断言 / 旧计数过期（仅测试与文档） | 全量 E2E 失败项 + 文档复核 | 图鉴 16→17、成就 16→17、仅通 l1 时锁定关卡 7→10；科技树文档误记为 13 项（实际数据 12 项：5+4+3，满级总价 2930 与此吻合） | 更新 `e2e/game.spec.ts` 三处计数、E2E 用例 16 的移动端几何断言；README 与 5 份 docs 的「13 项」改为「12 项」 |
| 5 | 新关卡平衡（第四章） | 平衡模拟失败（困难零成长可通 l10/l11；初版普通 ×8 容错失败） | 新关卡波次生命偏低 / 初版 `DRAGONPEAK_HP` 过高 | 定稿 `DRAGONPEAK_HP = { l10: 1.4, l11: 1.35, l12: 1.05 }`、`boss4` 生命 29000 / 护甲 16；11 项平衡断言全部通过（数据见 `BALANCE.md` V1.2 段） |

### 0.3 E2E 用例清单（16 项，全部通过）

1. 主菜单、全部弹窗可开合，新存档默认只开放第 1 关与普通难度（图鉴 17、成就 17）
2. 困难难度需先通关普通难度（界面与逻辑双重校验）
3. 建造 / 升级 / 出售、塔菜单、暂停与重开
4. **新增**：塔详情卡即点即清；全局技能收进左下英雄控制台，不再遮挡右侧出口（点 HUD 空白 / 点地面 / 点英雄卡三种路径）
5. 英雄与全局技能：点击地面移动英雄、圣焰斩、陨星审判、圣火援军
6. 实玩第 1–3 关（真实点击）并进入下一关，结算与存档正确
7. 12 关 × 普通/困难 全部可胜利结算并写档（24 场胜利）
8. 失败结算：不建塔必败，可再次挑战或返回地图
9. 通关后刷新不丢档
10–13. 1920×1080 / 1366×768 / 932×430 / 844×390 横屏：舞台完整、无滚动溢出、边缘石台环形菜单不出屏
14. 竖屏 768×1024：显示「请横屏游玩」提示
15. 手机触屏：竖屏提示 → 横屏后点击石台建塔，全程 touch 事件
16. 手机横屏铺满：932×430 宽屏舞台无黑边、HUD 文字说明、空场提示条不被控制台遮挡且在屏内、控制台与技能键位置、暂停图例

### 0.4 截图与录屏人工审查（V1.2）

- `01-main-menu.png`：主视觉居右、左侧菜单与 4 个按钮完整可读；
- `02-world-map.png`：4 区域 12 关、36 星、推荐徽章；
- `03-battle-l1.png` / `14-mobile-932x430.png` / `19-battle-l10-storm.png`：修正提示条后重拍，提示条位于控制台右侧、不被遮挡；右下出口城堡无遮挡；
- `10-tech-tree.png`：12 项科技完整显示；`11-codex.png` / `12-achievements.png`：17 条 / 17 项；
- `demo` 关键帧（t=2/9/14/22/30/40/47/53 s）：主菜单 → 地图与关卡简报（龙脊之巅 / 雷鸣隘口）→ 风暴战场建塔 → 技能与战斗 → 暂停面板图例 → 胜利结算 ★★★ 均清晰可见。


## 1. 测试环境

| 项目 | 版本 / 值 |
| --- | --- |
| 操作系统 | Windows（win32），Git Bash |
| Node.js / npm | v22.23.4 / 10.9.9 |
| TypeScript / Vite | typescript ^7.1.2 / vite ^8.4.6（`tsc --noEmit` 严格模式） |
| 单元测试 | vitest ^5.1.2（Node 环境，无头） |
| 端到端 | @playwright/test ^1.66.1，Chromium（headless），针对 `vite preview` 的生产构建 `http://127.0.0.1:4173/Emberguard/` |
| 运行时依赖 | 无（`dependencies` 为空，全部为 devDependencies） |
| 测试对象 | `npm run build` 产出的 `dist/`（与部署到 GitHub Pages 的产物一致） |

## 2. 质量门禁结果总表

| 门禁 | 命令 | 结果（V1.1 最终代码，2026-12-29） |
| --- | --- | --- |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | ✅ 通过，0 错误（退出码 0；`npm run build` 内联执行同命令） |
| 正式构建 | `npm run build`（`tsc --noEmit && vite build`） | ✅ 通过；`dist/index.html 2.28 kB (gzip 1.07)`、`assets/index-BzEb9v0V.css 46.69 kB (gzip 10.37)`、`assets/index-XNgrW2xx.js 207.86 kB (gzip 70.16)`，31 modules，构建 4.29 s |
| 核心单元测试 | `npm test`（vitest run） | ✅ **2 个文件 / 42 项全部通过**（44.77 s，最终代码重跑）：`tests/core.test.ts` 31 项 + `tests/balance.test.ts` 11 项 |
| 自动化交互测试 | `npx playwright test --reporter=list`（生产构建） | ✅ **15 项全部通过**（见 §5.1，单 worker 串行） |
| 建塔 / 升级 / 出售 | E2E「建造 / 升级 / 出售、塔菜单、暂停与重开」 | ✅ 通过 |
| 怪物沿路径移动 | 单元测试路径系统 + E2E / 模拟（波次推进、漏怪扣生命、结算） | ✅ 通过 |
| 兵营阻挡与战斗 | 单元测试内容完整性 + 平衡模拟（兵营阻挡、士兵存活、复活）+ 实玩 l1–l3 | ✅ 通过 |
| 英雄移动 / 攻击 / 技能 | E2E「英雄与全局技能」+ 实玩 l1–l3 | ✅ 通过 |
| 全部关卡开始并判定胜负 | E2E「9 关 × 普通/困难 全部可胜利结算并写档」+「失败结算」 | ✅ 通过（18 场全胜写档 + l9 无防御必败） |
| 刷新后存档正常 | E2E「通关后刷新不丢档」+ 单元测试存档往返 / 迁移 / 清洗 | ✅ 通过 |
| 手机端无严重遮挡 | E2E 4 种横屏分辨率 + 竖屏提示 + 触屏用例 + 手机横屏铺满用例 + 18 张截图人工审查 | ✅ 通过 |
| 手机横屏铺满与可读性 | E2E 新增用例 15 + 932×430 / 844×390 / 1280×720 布局实测（§5.1） | ✅ 通过 |
| 控制台无阻断性错误 | E2E 全程监听 `pageerror` 断言为 `[]`；截图脚本记录 `desktop console errors: []` | ✅ 通过 |
| GitHub Pages 可访问 | 见 `docs/CHANGELOG.md` 与 README 徽章 / 交付说明（部署后实测） | ✅ 见交付报告 |

## 3. 单元测试（`tests/core.test.ts`，31 项）

`npx vitest run tests/core.test.ts` — 31 passed。覆盖：

- **战斗公式**（5）：物理伤害减免与 20% 保底、魔法减伤上限 85%、真实伤害、`unitDps`、`rng` 同种子确定性。
- **路径系统**（4）：瓦片中心换算、路径总长与端点、任意点最近路径点、越界钳制。
- **存档系统**（8）：默认存档完整、通关记录往返（回归测试：曾因 `null` 默认值被覆盖导致通关记录丢失）、空 / 损坏存储回退、无版本号旧档迁移、越界值清洗、未知字段保留、英雄加经验升级 / 余数 / 满级封顶、缺新字段旧档可读。
- **进度规则**（4）：星级阈值、王国金币首通与困难加成、关卡顺序解锁与区域解锁、区域元数据覆盖全部关卡。
- **科技树**（3）：费用递增与满级封顶、前置校验、加成随等级线性聚合。
- **内容完整性**（7）：4 基础塔费用（70/80/100/125）与 4 级 × 2 专精；≥12 常规敌人 + 3 首领且覆盖全部原型；3 区域 9 关、每关 10–15 波、多路径与足够建塔点；困难模式难度倍率与波次预告自洽；英雄与 2 全局技能；16 项成就均有正奖励；成就只结算一次且发放奖励。

## 4. 平衡模拟测试（`tests/balance.test.ts`，11 项）

`npm run sim` 或 `npm test` — 11 passed（约 42–45 s）。全部在 Node 中无头运行真实 `Battle.tick(0.05)` 内核（与浏览器共用同一份代码），输出记录见 `docs/BALANCE.md`。

| 用例 | 断言要点 | 实测摘要 |
| --- | --- | --- |
| 塔形态数值表 | 24 形态 DPS / 造价随等级与专精单调合理 | 与 `BALANCE.md` §2 表一致（如 Lv1 弓箭塔 DPS 约 25 → Lv4 约 53；专精后 64 / 69 等） |
| 关卡波次与金币 | 每关波数、逐波总生命、金币产出与数据一致 | 普通总生命 l1 25,180 → l9 95,270；困难 l1 40,367 → l9 146,724；l3 首领波在第 12 波、l9 在第 7/11/15 波 |
| 精英 / 首领 TTK | 参考防线（Lv4 弓 + 法 + 炮，无专精科技）下 TTK 在预期区间 | 食人魔 3.5 s、铁甲兽人 2.4 s、幼焰龙 3.7 s、石魔 7.5 s；三首领 20.9 s / 42.7 s / 105.1 s；食人魔对 Lv1 弓箭塔 118 s（强调需要配合） |
| NORMAL 均衡零成长 | 9 关全通 | 全胜：l1 W20、l2 W20、l3 W11、l4 W20、l5 W10、l6 W9、l7 W16、l8 W8、l9 W10（首关满血三星，l3 首领消耗 9 点生命） |
| HARD 半成长（半数科技 + 英雄 6 级） | 9 关全通且余命紧张 | 全胜：22 / 21 / 4 / 22 / 17 / 9 / 21 / 13 / 19 |
| HARD 满成长（全科技 + 英雄 12 级） | 9 关全通但仍有压力 | 全胜：24 / 24 / 22 / 24 / 22 / 24 / 24 / 17 / 24（l8 掉 7 血，不满星） |
| HARD 零成长 | 仅前两关可过，后期失败 | l1 W15、l2 W17、l3 L、l4 W1、l5–l9 L（成长门槛成立） |
| NORMAL 无成长单塔 | 不存在一种单塔无脑通全部地图 | 单弓箭 l8 / l9 失败；单法师 l8 / l9 失败；单兵营 l5 起全败；单火炮 l4 起全败 |
| HARD 满成长单塔 | 满成长也不能单塔通全部困难 | 单弓箭 l8 失败（l9 W18）；单法师 l8 失败（l9 W7）；单兵营 / 单火炮多关失败 |
| 容错 | 8 塔均衡可过普通；只靠英雄不点技能 / 完全不操作必败 | 8 塔均衡全通；只移动英雄不放技能仅 l1 W14，其余全败；完全不操作（无英雄微操无技能）9 关全败 |
| 确定性 | 同方案同种子结果完全一致 | l3：胜利、余命 11、击杀 236、模拟时长 359.43 s，多次运行完全一致 |

> 说明：NORMAL + **满成长**（全科技 + 英雄 12 级）下单弓箭 / 单法师可通普通全关，属于已知的成长红利偏强项，已如实记入 `BALANCE.md` §8 注、§10 与 README「已知问题」。

## 5. 端到端测试（`e2e/game.spec.ts`，15 项全部通过）

命令：`npx playwright test --reporter=list`（复用已有 `vite preview`，Chromium headless，单 worker）。**V1.1 最终构建结果：15 passed（7.4 min）**。下表单列用例耗时取 V1.1 最终构建（2026-12-29）的实测值。

| # | 用例 | 耗时（V1.1 终构建） | 验证内容 |
| --- | --- | --- | --- |
| 1 | 主菜单、全部弹窗可开合，新存档默认只开放第 1 关与普通难度 | 13.5 s | 主菜单文案、帮助 / 制作 / 设置 / 科技树 / 图鉴（16 条，未遭遇不泄露名称）/ 成就（16 项）可开合；新档只开 l1、困难锁定、其余 7 关锁定；图鉴未遭遇条目显示「尚未遭遇」 |
| 2 | 困难难度需先通关普通难度（界面与逻辑双重校验） | 5.1 s | 界面 `disabled` + `aria-disabled="true"`，强制点击无反应；直接调用 `startLevel('l1','hard')` 被逻辑回退为普通 |
| 3 | 建造 / 升级 / 出售、塔菜单、暂停与重开 | 12.1 s | 真实点击石台打开环形菜单（4 项）、建造 4 种塔、金币扣减、升级、出售返还 70%、点道路不弹菜单、空格暂停 / 继续、重开满血、塔面板 DPS 文案 |
| 4 | 英雄与全局技能：点击地面移动英雄、圣焰斩、陨星审判、圣火援军 | 18.2 s | 点击地面英雄移动并到达、点击技能按钮释放圣焰斩进入冷却、全局技能瞄准并落点生效、冷却显示、金币不足 / 冷却中不可释放；倍速按钮三态文案（x1/x2/x3 倍速） |
| 5 | 依次通关前三关并进入下一关，结算与存档正确 | 4.3 min | **真实鼠标点击实玩**（每 2 秒轮决策：建塔 / 升级 / 移动英雄 / 释放技能，含真实 `fastForward` 推进）：l1 余命 20、l2 余命 20、l3 余命 19 均胜利；结算面板「下一关」流转 l1→l2→l3→l4；存档记录 l1–l3 通关、困难解锁 |
| 6 | 9 关 × 普通/困难 全部可胜利结算并写档 | 1.0 min | 9 关 × 2 难度 = 18 场完整战斗（真实内核 + UI 结算）全部胜利，`levels[id].normal.cleared` / `hard.cleared` 均为 true，累计 `wins ≥ 18`、`hardClears ≥ 9`，`pageerror` 为空 |
| 7 | 失败结算：不建塔必败，可再次挑战或返回地图 | 9.1 s | l9 无防御必败、结算标题「败北」、无「下一关」按钮、失败不写通关记录；「再次挑战」重开满生命、进入 prep；暂停 → 返回地图可用 |
| 8 | 通关后刷新不丢档：关卡记录、王国金币、英雄经验、设置全部保留 | 11.7 s | 真实建造 3 塔后通关 l1 → 修改静音 → `reload()` → 关卡记录 / 王国金币 / 英雄等级经验 / 静音设置完全一致；主菜单显示「继续征战」；地图 l1 带已通关样式、默认选中下一关 l2、选中 l1 后困难解锁、7 关锁定、图鉴已解锁条目保留 |
| 9 | 1920×1080 横屏 | 7.3 s | 舞台完整可见、无横向 / 纵向溢出、不出现竖屏提示；最左 / 最下 / 最上 3 个边缘石台环形菜单 4 项全部在舞台内、最小按钮逻辑尺寸 ≥ 40 px、无 `pageerror` |
| 10 | 1366×768 横屏 | 7.3 s | 同上 |
| 11 | 932×430 横屏（手机横屏尺寸） | 7.4 s | 同上（含安全区域与极小高度） |
| 12 | 844×390 横屏（小屏手机） | 7.1 s | 同上 |
| 13 | 竖屏 768×1024：显示「请横屏游玩」提示 | 2.5 s | `html.force-rotate`、提示可见、文案含「请横屏游玩」 |
| 14 | 手机触屏：竖屏提示 → 横屏后点击石台建塔，全程 touch 事件 | 7.7 s | 430×932 竖屏提示；旋转到 932×430 后提示消失；全程 `tap` / `touchscreen.tap`：开始征战 → 进入 l5 → 点石台 → 点「弓箭塔」→ 塔数 = 1 → 点暂停 → 继续，环形菜单不出屏且按钮 ≥ 40 逻辑像素 |
| 15 | **手机横屏铺满：932×430 宽屏舞台无黑边、HUD 文字说明、空场提示条与暂停图例**（V1.1 新增） | 6.7 s | `compact === true`、`viewW > 960`、`offX > 0`、Canvas 宽度 = `viewW`、舞台宽高 ≈ 视口（铺满）、地图出现「▶ 推荐」徽章（含「推荐」）；进入战斗后 HUD 宽 ≈ 视口、4 个 HUD 按钮均含中文标签（菜单 / 倍速 / 音效 / 暂停，`hud-speed` 含 `x3` 与「倍速」）；教学与空场提示条可见且含「建防御塔 / 指挥英雄」；提示条位于英雄卡右缘与技能坞左缘之间；HUD 按钮高 ≥ 38、`btn-meteor` 高 ≥ 64；暂停面板完整在视口内且标题字号 ≥ 24；展开图例后含「守备之火」「陨星审判」；**画布像素断言**：采样左右延展带（`x = 2 / offX/2 / offX−3` 与右镜像，6 个 y 值共 36 点）不得为清屏色 `#0e0a12`（≥ 34 点已绘制），防止「地形画在 0,0 导致左侧露底/错位」回归；无 `pageerror` |

补充：E2E 全程对每个用例监听 `pageerror`，全部断言为 `[]`（无未捕获异常）。V1.1 中用例 9–12 与 14 已改为按 `viewW / offX` 换算石台与道路坐标（宽屏延展后舞台宽度不再是 960 逻辑像素），断言阈值（按钮 ≥ 40 逻辑像素、不出屏、无溢出）未放宽。

### 5.1 V1.1 移动端与引导专项验证（2026-12-29，最终构建）

**质量门禁（在最终提交代码上重新执行）**

| 项目 | 命令 | 实测结果 |
| --- | --- | --- |
| 类型检查 | `npm run build` 内联 `tsc --noEmit` | ✅ 0 错误（退出码 0） |
| 生产构建 | `npm run build` | ✅ 31 modules，4.29 s；`index.html 2.28 kB (gzip 1.07)`、`index-BzEb9v0V.css 46.69 kB (gzip 10.37)`、`index-XNgrW2xx.js 207.86 kB (gzip 70.16)` |
| 单元 + 平衡测试 | `npm test` | ✅ 2 files / 42 passed（44.77 s） |
| 端到端 | `npx playwright test` | ✅ 15 passed（7.4 min；用例 5 为 4.3 min 真实点击实玩，用例 6 为 1.0 min 的 18 场全关卡） |
| 截图脚本 | `node scripts/screenshots.mjs` | ✅ 18 张生成；`l1 autoFinish {"victory":true,"lives":22}`、`boss {"x":214,"y":272,"hp":746,"max":3800}`、`l9 no-defence {"victory":false,"lives":0}`、`desktop console errors: []` |

**手机横屏布局实测（Playwright 驱动真实构建，读取元素包围盒）**

| 视口 | viewW / offX / canvas 宽 | compact | 舞台实际尺寸 | 关键包围盒（CSS px） | 溢出元素 | pageerror |
| --- | --- | --- | --- | --- | --- | --- |
| 932×430（触屏 + 移动） | 1170 / 105 / 1170 | true | 932×430（铺满） | `hud` 0–48 高；`tutorial` 203–729（文字高 276–333）；`hero-card` 7–274；技能坞 779–925；`hint-bar` 348–705（文字 394–424）；环形菜单按钮 56 CSS px（设计 70，V1.0 为 54） | 无（`bad: []`） | 无 |
| 844×390（触屏 + 移动） | 1169 / 104.5 / 1169 | true | 844×390（铺满） | E2E 用例 12 验证舞台完整可见、无滚动溢出、边缘石台环形菜单不出屏，全部通过 | — | 无 |
| 932×430 地图页 | 1170 / 105 | true | 932×430 | 关卡卡片 88 高、简报 15px、难度按钮 52 高且小字不换行；「▶ 推荐」徽章在 `.level-flags` 行内不遮挡 | 无（`bad: []`） | 无 |
| 1280×720（桌面） | 960 / 0 / 960 | false | 1280×720（16:9 全屏） | 与 V1.0 相同；暂停面板 h = 339 无需滚动 | 无 | 无 |

**暂停 / 结算 / 暂停图例弹窗尺寸（`#modal-root`，真实像素）**

| 视口 | 暂停面板 | 暂停面板（展开图例） | 结算面板 |
| --- | --- | --- | --- |
| 932×430 | 274px 高，无需滚动，标题字号 ≥ 24 | 展开图例后面板在视口内滚动，按钮在面板顶部（「继续战斗」可见） | 379px 高，无需滚动 |
| 1280×720 | 339px 高，无需滚动 | 展开图例后面板完整显示在 720 视口内（`docs/screenshots/13-pause-panel.png`） | 完整显示 |

**真实流程验证**：在 932×430 触屏环境用 `tap` 进入 l1 后调用 `autoFinish` → `{victory: true, lives: 20}`；正常点击流（点石台 → 点建造 → 点暂停 → 展开图例 → 继续）无 `pageerror`。

**V1.1 期间发现并修复的问题**（均由真实构建实测发现，修复后复测）：

| 问题 | 修复 | 复测 |
| --- | --- | --- |
| **宽屏地形与实体错位（严重，发布前逐像素复查发现）**：`Renderer.draw()` 将已含 `offX` 内边距的地形画在 `(0,0)` 而非 `(-offX,0)`，导致 932×430 下最左 105 逻辑像素（约 84 CSS px）是清屏色 `#0e0a12`（看起来像黑条），且地形（道路/湖泊）相对塔、石台、英雄、敌人整体右移 `offX` | 改为 `ctx.drawImage(this.terrain, -this.offX, 0)`；两侧暗角由 66% 线性渐变改为 46% → 10% → 0 柔化；E2E 用例 15 增加 36 点画布像素断言防回归 | 像素探针：修复前 `x=2/80/100` 均为 `#0e0a12`、世界道路出现在错误位置；修复后 36/36 点为地形色；新截图 14/15 中道路、出生点、石台、敌人全部对齐并延伸到屏幕左右边缘；E2E 用例 15 通过（6.7 s） |
| 地图「▶ 推荐」徽章绝对定位遮住卡片「第 1 战」行 | 改为 `.level-flags` 行内 `inline-block` 徽章，文案缩为「▶ 推荐」 | 932×430 与 1280×720 截图均不遮挡 |
| 空场提示条与英雄技能卡轻微重叠（hint 390–611 vs hero-card 至 398） | `.hint-bar` 改为 `left: calc(50% + 76px)` 居中偏右 | 复测 hint 348–705 落在 hero-card 右缘 274 与技能坞左缘 779 之间 |
| 技能冷却遮罩只盖底部，「圣火援军 / 陨星审判」文字从数字后透出 | `.cd-mask` 改为整卡覆盖（`top:0;bottom:0` + 圆角）并放大字号 | 截图确认冷却时只显示剩余秒数 |
| 暂停面板展开图例后「继续战斗」按钮被滚出面板 | 图例移到按钮**下方** | 展开后按钮在面板顶部可见 |
| 紧凑模式英雄名「亚瑟 · 烬火骑士 Lv.1」略挤 | 紧凑下 `.hero-name` 15px → 14px | 截图确认单行显示 |
| 暂停图例仍写「右上三个按钮」，与 V1.1 的四个 HUD 按钮不符 | 改为「右上按钮：☰ 菜单（打开本页）· x1 倍速 · ♪ 音效 · ⏸ 暂停」，并补「底部提示条」一条（共 11 条） | 截图确认文案与 HUD 一致 |
| 困难按钮小字在紧凑布局换行 | `.diff-btn small` 11.5px + `white-space: nowrap` | 截图确认单行 |

## 6. 截图与人工目视审查

`node scripts/screenshots.mjs` 驱动真实生产构建生成 `docs/screenshots/` 共 18 张（1280×720 桌面 13 张、1920×1080 1 张、932×430 手机横屏及环形菜单 2 张、手机竖屏提示 1 张、平板竖屏提示 1 张）。V1.1 在最终构建上重拍：脚本输出 `l1 autoFinish {"victory":true,"lives":22,"phase":"victory","timedOut":false}`、`boss {"x":214,"y":272,"hp":746,"max":3800}`、`l9 no-defence autoFinish {"victory":false,"lives":0,"phase":"defeat","timedOut":false}`、`desktop console errors: []`。脚本已适配 `viewW / offX` 指针换算，并在暂停截图前展开按钮图例。

逐张目视检查结论与据此修复的问题：

| 截图 | 审查结论 |
| --- | --- |
| `01-main-menu.png` | 标题、副标题、主按钮、4 项统计、角色阵容与页脚完整，无溢出；V1.1 重拍：徽章「原创像素塔防 · V1.1 正式版」，页脚「手机请横屏游玩 · 触屏点按即可操作 · 进度自动保存在本机 · 无需联网」 |
| `02-world-map.png` | 3 区域 9 关卡、星级 / 难度旗标、右侧简报（军师提示、敌情预报、4 项数据、难度切换、开始按钮）均完整；默认选中下一关 l9，困难按钮锁定态正确；V1.1：l9 卡片信息行内出现「▶ 推荐」徽章，未遮挡「第 9 战」标题或星级 |
| `03-battle-l1.png` | 5 种塔混编、士兵交战、箭矢 / 法术特效、英雄、下波预告、HUD 与技能坞正常；V1.1：HUD 四键带中文标签、技能卡带副标题、底部显示三步提示条 |
| `04-build-radial.png` | 4 项环形建塔菜单围绕石台，价格标签、塔图标与名称完整不出屏 |
| `05-tower-panel.png` | Lv.4 弓箭塔面板：伤害 / 攻速 / 射程 / DPS、描述、专精提示齐全；环形菜单显示两条专精分支、出售 +244、关闭 |
| `06-specialization.png` | 选择「鹰眼游侠」后塔立即换装为专精外形，面板显示 202 射程 / DPS 69 / 暴击描述，出售 +352 |
| `07-combat-l3-boss.png` | 第 12 波首领巨魔王·格鲁姆（764/3800）进入战场，首领血条、首领名、「最终波·倾尽全力！」提示、法师塔面板同屏；**首版曾误拍到胜利结算弹窗**（步进过粗 + 等待过久导致首领已死），已改为 0.3 s 细步进并在首领存活时立即抓拍 |
| `08-victory.png` | 三星胜利结算：8 项统计、王国金币 / 骑士经验、三按钮完整 |
| `09-defeat.png` | 败北结算（l9 无防御，1:25 熄火）：0/22、统计、无「下一关」、两按钮正常 |
| `10-tech-tree.png` | **首次审查发现底部一行科技被裁切**（弹窗在舞台内被 `--k` 放大，1280×720 下只有 327 逻辑像素可视高度）。修复后 12 项科技（5+4+3）完整显示、无滚动条 |
| `11-codex.png` | 16 条图鉴网格 + 右侧幼焰龙详情（标签、6 项属性、描述、对策、背景）完整 |
| `12-achievements.png` | **首次审查发现第 6 行之后被裁切**。修复后 16 项成就全部可见（含进度条与奖励） |
| `13-pause-panel.png` | **V1.0 首次审查发现背景残留上一张塔面板卡片**（脚本未先关闭塔菜单），已补 `closeRadial()`。**V1.1**：暂停面板迁至 `#modal-root` 按真实像素渲染，脚本展开「这一屏的按钮分别是干什么的？」图例；最终图 1280×720 下按钮 + 11 条图例（守备之火 / 金币 / 波次 / ＋石台 / 已建防御塔 / 英雄卡 / 圣焰斩 / 圣火援军 / 陨星审判 / 右上按钮 / 底部提示条）完整显示，背景干净 |
| `14-mobile-932x430.png` | 手机横屏 l5（932×430，2× 像素比）：HUD 四键带文字（菜单 / 倍速 / 音效 / 暂停）、提前开波大按钮、带副标题的技能卡（圣焰斩 · 灼烧回血、圣火援军 · 召唤守卫、陨星审判 · 范围眩晕）、底部三步提示条；**修复地形偏移后重拍**：道路、湖泊、出生点与塔/敌人严格对齐，画面从最左到最右都是战场（此前版本最左约 84 CSS px 为清屏色暗条、地形右移），无遮挡无溢出 |
| `15-mobile-radial-932x430.png` | 触屏打开环形菜单：4 项大圆钮（约 56 CSS px / 70 设计像素）与价格清晰、全部在屏内；顶部圆钮叠加在下波预告横幅之上（环形菜单为临时浮层，选完即关，4 项均可点），其余按钮不与其他 HUD 元素重叠 |
| `16-mobile-portrait-hint.png` | 430×932 竖屏：「请横屏游玩」+ 说明文案居中清晰 |
| `17-tablet-768x1024-hint.png` | 平板竖屏同样显示横屏提示 |
| `18-desktop-1920x1080.png` | 1920×1080 下画面锐利、9 座塔与交战特效清晰；**首次审查发现战斗金币显示 99290（脚本造塔用的沙盒金币）**，已在脚本中于截图前恢复为自然数值（566） |

弹窗高度实测（修复后，通过 Playwright 读取 `modal-body` 的 `clientHeight / scrollHeight`）：

| 分辨率 | 科技树 | 图鉴 | 成就 | 设置 |
| --- | --- | --- | --- | --- |
| 1280×720 | 540 / 540（完整） | 330 / 330（完整） | 586 / 586（完整） | 293 / 293（完整） |
| 1920×1080 | 540 / 540（完整） | 330 / 330（完整） | 586 / 586（完整） | 293 / 293（完整） |
| 932×430（手机横屏） | 346 / 540（弹窗内滚动） | 330 / 330（完整） | 346 / 586（弹窗内滚动） | 293 / 293（完整） |

## 7. 实玩记录（真实点击完成前 3 关）

E2E 用例 5「依次通关前三关并进入下一关，结算与存档正确」在真实浏览器中以真实鼠标事件完成：

- **第 1 关 · 绿野村口（普通）**：胜利，余命 20/20；教学可跳过；林间双路单出口，适合新手，满血三星。
- **第 2 关 · 风车农庄（普通）**：胜利，余命 20/20；双出生点汇入单出口，需要兼顾两侧。
- **第 3 关 · 古木哨所（普通）**：胜利，余命 19/20；双出口 + 第 12 波首领巨魔王·格鲁姆，脚本在首领波前后手动释放圣焰斩、陨星审判与圣火援军保住 19 点生命。

三关均通过 UI 走完「开始战斗 → 建造 / 升级 / 移动英雄 / 放技能 → 结算 → 下一关」全流程，结算后存档即时写入，下一关入口正确切换为 l2 / l3 / l4。

## 8. 测试期间发现并修复的缺陷

| 类别 | 问题 | 修复 |
| --- | --- | --- |
| 存档（严重） | `mergeDefaults` 把 `levels[id].normal = null` 的默认槽位当成缺失并覆盖已保存的通关记录，导致刷新后通关记录丢失 | 默认值为 `null` 时保留原始数据再经 `sanitizeRecord` 校验；新增回归测试 `round-trips cleared level records through writeSave/loadSave` |
| 布局 | 4 个建塔点被顶部 HUD / 下波预告遮挡（m2、m7、m9 共 4 处） | 迁移石台坐标并脚本复查 9 张地图无重叠 |
| 布局 | `.tower-card` 覆盖底部石台并拦截点击 | `pointer-events: none`（内部按钮单独启用） |
| 布局 | 暂停面板音量滑块标签换行错位；教学浮条与下波预告重叠 | CSS 修正 |
| 功能 | 设置中的「伤害数字」开关无效 | 渲染器文字粒子读取 `showDamage` |
| 体验 | 锁定态困难按钮只是样式禁用，逻辑可绕过 | `disabled` + 逻辑双层校验 |
| 体验 | 图鉴未遭遇条目泄露怪物名称 | 未遭遇只显示「？？？」与线索 |
| 弹窗（本轮） | 1280×720 下科技树 / 成就底部被裁切；手机上弹窗文字缩到 0.8× | 弹窗迁出 `#stage` 至 `#modal-root`，按真实屏幕像素排版（详见 CHANGELOG） |
| 测试脚本 | 塔面板 / 环形菜单在连续点击时互相切换关闭导致 E2E 超时；点击石台附近被判定为开菜单而非移动英雄；结算后地图默认选中下一关导致 `diff-hard` 断言对象错误 | `tryAction` 先关闭现有菜单并改用短超时；英雄目标点排除石台 28 px 内；地图默认选中下一关，存档用例先点选 l1 再断言困难解锁 |
| 测试脚本 | 截图脚本的 Boss 战误拍胜利结算、沙盒金币露馅、暂停背景残留塔面板 | 细步进抓拍存活首领、恢复自然金币、暂停前关闭塔面板 |
| 手机适配（V1.1） | 宽屏手机横屏左右留黑边；手机界面字号与按钮偏小 | 宽屏延展渲染（`viewW / offX`）+ 紧凑布局（`ui-compact`）放大字号与触控圆钮，详见 §5.1 |
| 渲染（V1.1，严重） | 宽屏下地形画在 `(0,0)` 而非 `(-offX,0)`：左侧约 84 CSS px 露出清屏色，地形与实体/石台整体错位 `offX` | `drawImage(terrain, -offX, 0)`；柔化两侧暗角；E2E 加画布像素断言；重拍截图确认（§5.1） |
| 布局（V1.1） | 地图「推荐」徽章遮挡卡片标题；空场提示条与英雄技能卡轻微重叠；紧凑模式英雄名偏挤；困难按钮小字换行 | 徽章改为信息行内；提示条居中偏右；紧凑英雄名 14px；小字 `nowrap`（§5.1） |
| 引导（V1.1） | 技能冷却遮罩只盖底部导致文字透出；暂停图例写「右上三个按钮」与四键不符 | 遮罩整卡覆盖；图例改为「右上按钮」并补「底部提示条」共 11 条（§5.1） |
| 弹窗（V1.1） | 暂停面板展开图例后「继续战斗」被滚出 | 图例移到按钮下方，按钮固定在面板顶部（§5.1） |

## 9. 已知限制与未自动化覆盖项

1. **真机与浏览器矩阵**：E2E 在桌面 Chromium（含移动端触屏仿真 932×430 / 844×390 / 430×932）上执行；未在真实 iOS Safari / Android Chrome 真机、Firefox、WebKit 上跑全套。CSS 使用了 `env(safe-area-inset-*)`、`dvh` 回退与 `touch-action: none`，但真机刘海屏与手势栏仍需人工确认。V1.1 新增的全屏 API 与 `screen.orientation.lock('landscape')` 在自动化环境中按设计不自动触发（`navigator.webdriver` 与鼠标指针），因此**自动全屏/锁横屏的实际效果、iOS Safari 与微信 WebView 的回退表现尚未在真机上验证**；手动「全屏切换」按钮的代码路径已通过 `toggleFullscreen()` 审查，但同样未做真机截图验证。
2. **音效与配乐**：WebAudio 为实时合成，自动化只验证音频不抛错与静音开关写入存档；音色听感未经人工监听评估。
3. **平衡矩阵为脚本策略**：`AutoPlayer` 是确定性规则型 AI（按波次与金币按优先级建塔、升级、专精，英雄与技能按阈值释放），不等同于人类玩家；普通难度满成长下存在单塔全通（已记录为已知问题）。
4. **帧率与性能**：未在低端手机上做帧率剖析；场景实体数量在 9 关模拟与实玩中未观察到卡顿，但无量化 FPS 指标。
5. **l9 首领波**：三个首领同关（第 7 / 11 / 15 波），全流程由自动化覆盖，但未录制人工长局视频。
6. **弹窗滚动**：932×430 等极矮横屏下科技树 / 成就需在弹窗内滚动查看（桌面 720p 及以上无需滚动）；V1.1 起暂停面板展开 11 条按钮图例后在 932×430 也需在面板内滚动（按钮固定在顶部，不遮挡「继续战斗」），1280×720 下完整显示。
7. **满成长普通难度偏易**：普通难度 + 全科技 + 英雄 12 级时，单弓箭塔或单法师塔（配技能与英雄）也可通关全部普通关卡（实测 l1–l8 满血、l9 余命 19）；困难难度第 8 关已能拦住满成长单塔。已列入 V1.1 收紧计划（见 `BALANCE.md` §10）。
8. **帧循环与模拟步长**：浏览器实时循环按帧时间累积子步（子步 0.05 s），与测试中 `fastForward` 的 1/30 s 固定步长在极端情况下存在浮点级差异，不影响胜负；所有「结果级」断言都以真实内核跑完后判定。
9. **音频自动播放策略**：WebAudio 需首次用户手势（点击 / 按键 / 触摸）后方可发声，这是浏览器限制；无声音时游戏逻辑不受影响。
10. **语言与存档范围**：V1.0 仅简体中文；存档仅保存在当前浏览器的 `localStorage`，清站点数据会重置进度（暂未提供导入 / 导出）。
11. **超宽屏上限**：宽屏延展的逻辑宽度上限为 1760（约 3.26:1），比这更宽的屏幕会在左右各留一条窄边（有意限制，避免战场过宽）；932×430、844×390 等常见手机横屏远低于上限，均完整铺满。

## 10. 复现方式

```bash
npm ci
npm run typecheck          # 类型检查
npm test                   # 42 项单元 + 平衡模拟测试（约 45 s）
npm run build              # 正式构建
npm run preview            # 终端 A：预览生产构建 http://127.0.0.1:4173/Emberguard/
npx playwright test        # 终端 B：15 项 E2E（约 7.4 min，复用已启动的 preview 或自动启动）
node scripts/screenshots.mjs   # 生成 docs/screenshots/ 18 张截图
npm run sim                # 仅跑平衡/数值表并打印详细日志
```

验证用调试入口：`window.__EMBER__`（`Game` 实例）提供 `debugInfo()`、`fastForward(seconds)`、`autoFinish(maxSeconds, plan)`、`closeRadial()`、`goScreen()`、`startLevel()`。这些入口仅用于测试与调试，不改变正常玩法路径。
