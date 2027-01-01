# 技术架构（ARCHITECTURE）

> 版本：V1.5 远火篇（2027-01-01）　|　语言：TypeScript 7.1（`strict`）　|　构建：Vite 8.4　|　测试：Vitest 5 + Playwright 1.66
> 运行时依赖：**零**（`package.json` 没有 `dependencies`，产物仅 HTML/CSS/JS 与 `public/art/` 下的 18 张 WebP 静态资源；V1.5 未新增任何图片资源）。
> V1.5 变更概览：第二部「远火篇」六章 18 关（12 章 36 关）、敌人 24→48、英雄 4→6、圣物阁 24 件（`src/data/relics.ts`）、编年史 60 条、过场 13 段（双终章）、成就 48、科技 12（未改）、6 套新主题 + 21 种新道具、远火 6 张章节横幅改用 `src/ui/farArt.ts` 运行时像素绘制、`relics` 存档字段。V1.4 的章节翻页器 / `artUrl` / 适配 2.0 / 五行故事闭环与 `CURRENT_VERSION = 2` 不变。详见 [`CHANGELOG.md`](CHANGELOG.md) 与下文「V1.5 更新」。

---

## V1.5 更新（2027-01-01）· 远火篇：内容翻倍、零新增资源

> 版本：V1.5.0。存档结构 `CURRENT_VERSION = 2` **未改动**；新增 `relics: string[]`（`defaultSave()` 显式 `relics: []`，`migrateSave` 过滤去重），V1.0–V1.4 旧档直接可用。

### 新增 / 重写模块

| 文件 | 变更 |
| --- | --- |
| `src/data/relics.ts`（新） | 24 件圣物 `RELICS`（18 件关卡 / 首领 `r_tide_shell … r_astral_ember` + 6 件里程碑 `r_farfire / r_iron / r_perfect / r_oath / r_bestiary / r_chronicle`，每件含 `name / title / desc / rarity / glyph / tint / how / unlocked(save)`）；`RelicRarity = 'common' \| 'rare' \| 'epic' \| 'legendary'`、`RELIC_RARITY`（凡品 / 珍品 / 秘宝 / 传说）、`RELIC_MAP`、`unlockedRelics`、`relicProgress(save)`、`collectRelics(save)`（把已达标圣物写入 `save.relics` 并返回新入阁 id）。纯收藏、无数值加成，不参与战斗计算 |
| `src/ui/farArt.ts`（新） | 远火篇 6 张章节横幅（`FAR_SCENES` 6..11）在 **320×132 小画布**上逐像素绘制并 ×2 最近邻放大为 data URL；`farChapterArt(regionIdx)` 带缓存、`PAINTED_CHAPTERS = 6`、`hasPaintedChapter(i)`。绘制层：天空色带 + 抖动接缝、星点 / 极光（glacier）/ 天体与日蚀 / 云带（sky）、远近山脊、六种地表（sea / sand / ice / crystal / astral / sky）、地标 `landmark()`（沉钟楼 / 孤城残垣 / 冰穹 / 晶簇巨晶 / 云门与天塔 / 星碑与流星）、道具 `propXs=[212,300,286]`、首领站位 `bx=262, GY=96`、光点。零新增图片资源 |
| `src/data/regions.ts` | `REGIONS` 6 → 12：新增 `tide 潮汐海岸`（unlockAfter `longnight`）、`dune 赤沙荒漠`（`tide`）、`glacier 永冻冰原`（`dune`）、`crystal 晶簇秘境`（`glacier`）、`sky 浮空群岛`（`crystal`）、`astral 星陨天穹`（`sky`）；`isRegionUnlocked` 逐章串联不变 |
| `src/data/maps.ts` | 新增 m19–m36 18 张地图；6 张章末双路图（m21 / m24 / m27 / m30 / m33 / m36）补长 `path2` 并接回主路尾段 |
| `src/data/waves.ts` | `l19–l36` 18 关波次（各 10–15 波）；`FAR_HP`（对非首领波次乘 `hpMult`）、`NEW_BOSSES = { boss7..boss12 }` 跳过；远火篇 `hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 }`；`autoHardExtra` 增 6 个远火主题分支；`DRAGONPEAK_HP / LATE_HP` 未改 |
| `src/data/enemies.ts` | 24 → 48（18 种新常规敌人 + 6 位新首领 `boss7 阿比索 / boss8 赫普图 / boss9 凛霜 / boss10 棱光 / boss11 飓霆 / boss12 阿丝特拉`）；新敌人基础数值按新章节曲线下调，desc / hint 同步 |
| `src/data/heroes.ts` | 4 → 6：`mira 弥拉·潮歌祭司`（远程 · 潮咏，`unlockRegion: 'tide'`，`splash 40 / flyHit / projSpeed 350`，技能「潮涌」`skillKind: 'nova'` 半径 114 / 270% / 眩晕 1.8s / 自愈 14% / CD 23s）、`kail 凯尔·云隼骑手`（近战 · 疾风，`unlockRegion: 'crystal'`，`attackInterval 0.62 / speed 112`，技能「裂空连斩」`skillKind: 'slash'` 半径 88 / 220% / 点燃 20×3s / 自愈 16% / CD 18s） |
| `src/data/story.ts` | 6 → 13 段：`cs_act7 远火`、`cs_act8 赤沙与孤城`、`cs_act9 永冻与霜歌`、`cs_act10 晶光与深渊`、`cs_act11 云海与断桥`、`cs_act12 远火与星穹`、`cs_finale2 远火长明`；`SPEAKERS` 增卡珊 / 弥拉 / 凯尔 / 阿比索 / 赫普图 / 凛霜 / 棱光 / 飓霆 / 阿丝特拉；`eligibleCutscenes` 按 `CUTSCENES` 顺序排队 |
| `src/data/lore.ts` | 30 → 60 条（章节 12 + 世界 16 + 人物 16 + 秘辛 16） |
| `src/data/achievements.ts` | 成就 24 → 48（`tech.ts` 未改动，仍 12 项 / 3 分支） |
| `src/core/types.ts` / `src/core/save.ts` | `RegionId` 增 6 个 id；`SaveData.relics: string[]`、`defaultSave().relics = []`、`migrateSave` 过滤去重 |
| `src/game/battle.ts` | `heroShot` 的 style 判定加入 `mira`（`'orb'`） |
| `src/render/actors.ts` | 24 个新敌人绘制器 + `drawMira` / `drawKail` + `ENEMY_SIZE` 增补；注册 `enemyDrawers` / `heroDrawers` |
| `src/render/palette.ts` / `sprites.ts` / `renderer.ts` | `ThemeId` + 6 套色板（19 套）；`propPaint` + 21 个远火道具分支（shipwreck anchor coral tidebell shell cactus sandpillar tent sunmirror icespire snowhut frozenbanner prism crystalarch gemcluster floatrock cloudpillar skytower starstele meteorcore astralring，共 50 种）；宽屏背景 `kinds` 按主题取用（tide / dune / glacier / crystal / sky / astral），`coldTheme` 加 `glacier\|sky\|crystal`、`darkTheme` 加 `tide\|astral`，`farFlowers` 主题野花配色 |
| `src/ui/api.ts` | `ModalKind` 增 `'relics'`；`UIApi.relicSel: string \| null`；区域索引注释 0..11 |
| `src/ui/menus.ts` | `relicsBody(api)` 圣物阁（`.relic-tally / .relic-cols / .relic-grid / .relic-card r-<rarity> [on\|locked] [selected] / .relic-detail / .relic-how`，`data-testid="relic-<id>"`；`owned(id) = save.relics.includes(id) \|\| RELIC_MAP[id]?.unlocked(save)`）；地图头部新增 `btn-relics`「❖ 圣物阁」（共 8 个 tab）；主菜单 `chip-relics`、`nightSeen / finaleSeen` 双判断、徽章「原创像素塔防 · V1.5 远火篇」、lineup 按 `HEROES` 6 人渲染；`chapterArtUrl(i)` = `hasPaintedChapter(i) ? artUrl('chapters/ch'+(i+1)+'.webp') : farChapterArt(i)`；`STORY_ART` 13 段、`SPEAKER_PORTRAIT` 新角色（`hero:mira` / `hero:kail` / `enemy:boss7..12` / `enemy:starling`）、`storyBody` 对 `hero:` / `enemy:` 前缀用 `spriteDataUrl(pid, 3)` + `.story-portrait.px` 像素化；`CHAPTER_NAMES` 12 项、`LEVEL_ART_IDS` 36 项、`levelArt` 尺寸自适应缩放、`ACH_GLYPH` 新增字形；`chapterDoneText(id, allCleared)`；`helpBody` 改为动态生成；`creditsBody` V1.5 全文 |
| `src/ui/battleHud.ts` | `ResultInfo` 增 `newRelics: { name; title }[]`、`midFinale`、`finale`；`showResult` 追加「圣物入阁：…」（`data-testid="result-relic"`）；`midFinale` →「✦ 长夜已尽 · 火已归还人间 — 迎接『第一缕晨光』，远方的钟声已经响起」（仍可下一关）；`finale` →「✦ 远火长明 · 六座远火尽数重燃 — 返回世界地图，迎接『远火长明』」 |
| `src/main.ts` | `relicSel: string \| null`；`finishBattle` 在 `evaluateAchievements` 之后、`writeSave` 之前 `const newRelics = collectRelics(save)`；`info` 增 `newRelics / midFinale: victory && lv.id === 'l18' / finale: victory && lv.id === 'l36'` |
| `src/style.css` | `.chapter-nav` 46→66px、`.chapter-chips` 2×6 网格（`repeat(6, minmax(0,1fr))`）、`.chapter-chip` 缩小；`.menu-stats .stat-chip` 缩小；文末「V1.5 · 远火篇 界面补充」：`.story-portrait.px`、`.result-ach.result-relic .ra-item`、`#modal-root .modal.modal-relics`、`.relic-*` 全量样式（6 列网格、`.relic-icon` 圆形渐变、`.relic-detail` 270px、`.relic-badge` 86px）及 `@media (max-height:580px) and (orientation:landscape)` 紧凑版（8 列、icon 28px、detail 220px） |
| `index.html` / `package.json` / `scripts/build-offline.mjs` / `scripts/gen-og.mjs` | description 与 og:description 改 V1.5 文案；`version 1.5.0`；离线产物改名 `emberguard-v1.5-offline.html`；OG 徽章 / chips 改 V1.5 |

### 体量与产物（实测）

| 项 | V1.4 | V1.5 | 说明 |
| --- | --- | --- | --- |
| `public/art` 图片 | 18 张约 2.0 MB | **18 张约 2.0 MB** | 未新增图片；远火章幅运行时绘制 |
| JS | 342 KB（gzip 114 KB） | **505,114 字节（505.11 KB；gzip 165,806 字节）** | 39 modules（`index-CIagBLTl.js`） |
| CSS | 78 KB（gzip 16 KB） | **82,613 字节（82.61 KB；gzip 16,898 字节）** | `index-Cnwzck9o.css` |
| 离线单文件 | 3,168,451 字节 | **3,335,963 字节（3258 KB）** | `inlined art: 18 files` |
| `og-image.png` | 923,799 字节 | **918,516 字节** | 徽章「原创像素塔防 · V1.5 远火篇」 |

### 测试与脚本

- `tests/core.test.ts`（36 项）：12 区域 / 36 关 / 48 敌人（36 常规 + 12 首领）/ 48 成就 / 60 编年史 / 13 过场 / 24 圣物 / 6 英雄 / 12 科技；V1.5 旧档兼容（无 `relics` 字段的旧档经 `migrateSave` 后为 `[]`）、`collectRelics` 幂等、`relicProgress`。
- `tests/story.test.ts`（6 项）：12 章 36 关、13 段过场顺序 / 行数 / 说话人、60 条编年史、双终章字段。
- `tests/heroes.test.ts`（7 项）：6 英雄（含弥拉 `nova` / 凯尔 `slash` 与解锁条件）。
- `tests/balance.test.ts`（11 项）：36 关 × 6 场景平衡矩阵（普通无成长 / 困难半成长 / 困难满成长 / 困难零成长 / 单塔 / 容错 / 确定性）。
- `e2e/game.spec.ts`（22 项）：36 关 × 普通 / 困难全量真实流程（`test.setTimeout(5_400_000)`，`wins >= 72`、`hardClears >= 36`、`seenStory.length >= 13`）；12 章节条翻页（`.chapter-pane` 12、`.chapter-pane.hidden` 11、`chapter-12` 点击、远火章幅 `data:image/png;base64,`）；圣物阁（`btn-relics`、`.relic-card` 24、`0/24` → `24/24`、`relic-r_astral_ember` 详情）；双终章（`l18` 后 `result-next` 可见、`l36` 后 `menu-cleared` 含「远火长明」、重温 `cs_finale2` 标题「远火长明」、`chapter-6 → 长夜已尽`、`chapter-12 → 远火长明`）；`headFit.tabs = 8`、`fit.chips = 12`。
- `scripts/layout-audit.mjs`：地图审计对象改为 `.chapter-nav / .chapter-chips / .chapter-chip / .level-card / .brief > * / .tab-btn`，`mapClip` 改查 `.chapter-pane:not(.hidden)` 与章节横幅；弹窗新增 `relics`。
- `scripts/screenshots.mjs`：`pickLevel` 章节 `Math.min(12, …)`；`HEROES_DEMO / FRESH_SAVE` 6 英雄；新增 `V15_SAVE`（36 关全通）并新增 `28-relics / 29-main-menu-v15 / 30-chapter-tide / 31-chapter-astral / 32–35` 远火战场与 `37-mobile-relics-932x430`（共 36 张）。
- `scripts/record-demo.mjs`：6 英雄存档；滚轮切章 `6 → 7（远火锁章预览）→ 6 → 5 → 4`。
- `scripts/gen-og.mjs` / `scripts/build-offline.mjs` / `_tools/make_pack.py`：版本号、文案、产物名同步 V1.5。

---

## V1.4 更新（2027-01-01）· 章节翻页地图、资源解析层、适配 2.0 与故事线闭环

> 版本：V1.4.0。存档结构 `CURRENT_VERSION = 2` **未改动**；V1.0–V1.3 旧档直接可用，无需迁移。

### 新增 / 重写模块

| 文件 | 变更 |
| --- | --- |
| `src/ui/artUrl.ts`（新） | `artUrl(rel)`：优先返回 `window.__EMBER_INLINE_ART__?.[rel]`（离线单文件内联的 data URL 表），否则 `./art/${rel}`；`applyArtVars()`：把 `--art-keyart` 设为 `artUrl('keyart-main.webp')` 的 `url(...)`（`Game` 构造时调用；`.rotate-bg` 使用 `var(--art-keyart, none)`） |
| `src/ui/menus.ts` | `PORTRAITS` 改存相对键（`portraits/arthur.webp` 等），`portraitUrl()` / `chapterArtUrl(idx)` 统一走 `artUrl`；keyart 走 `artUrl('keyart-main.webp')`；主菜单重做（主视觉满铺 + 标题区 + 全屏按钮 `btn-fullscreen-menu` + 尾声状态 `menu-cleared / btn-replay-finale`）；`renderMap` 重写为章节翻页器（`.chapter-banner` / `.chapter-nav` / `.chapter-panes` / `.map-wheel` + 右侧 `.brief-scroll` / `.brief-foot`）；英雄名册、过场说话人、图鉴首领页改用立绘；帮助新增「世界地图与章节」段；制作名单升为 V1.4 典藏版 |
| `src/main.ts` | 构造开头 `applyArtVars()`；`UIApi` 增 `mapChapter / setMapChapter / focusMapLevel`；`onKeyDown` 在地图页（`!this.modal`）处理 `←/→` 与 `PageUp/PageDown` 切章；`finishStory()` 末尾 `if (this.screen !== 'battle') this.rerender()`（终章过场看完后刷新地图 / 主菜单状态）；`ResultInfo` 增 `finale: victory && lv.id === 'l18'`；`rerender` 同步 `api.mapChapter` 与当前选中关卡所在章 |
| `src/ui/api.ts` | `UIApi` 扩展：`mapChapter: number`、`setMapChapter(idx: number)`、`focusMapLevel(levelId: string)`；`debugInfo` 仍输出 `viewW / viewOffX / screen / battle` 等 |
| `src/ui/battleHud.ts` | `ResultInfo.finale: boolean`；`showResult` 在成就之后追加 `.result-finale`（`data-testid="result-finale"`）「✦ 长夜已尽 · 火已归还人间 — 返回世界地图，迎接『第一缕晨光』」 |
| `src/render/renderer.ts` | 地形重绘（4px 网格像素化地表、54 个 8px 阶梯状 drift 色块、手工表面装饰、4px 格斑块水/熔岩/沙/冰/石/林/苔/灰烬、2px 量化圆刷道路 + 路缘石 + 车辙 + 碎石）；重绘 `drawPortal`（石柱 / 拱石 / 符文拱心石 / 漩涡 / 余烬眼 / 火盆）与 `drawKeep`（阶梯基座 / 砖缝 / 金边 / 垛口 / 分层像素火焰），`keepSpots` 记录火心并在每帧绘制径向火光与上升火星 |
| `src/style.css` | `100dvh` 应用容器；`#modal-root` 全屏层（位于 `#app` 内，`position: absolute; inset: 0; z-index: 60; pointer-events: none`，子层 `auto`）；`.modal` 最大高度 + 内部滚动；章节翻页器 / 立绘头像 / 尾声主菜单 / 全屏按钮 / 竖屏引导页 / `.result-finale` 与 compact 媒体查询 |
| `scripts/build-offline.mjs`（重写） | 先以 `base: './'` 构建到 `dist-offline/`，再遍历 `dist-offline/art/**/*.{webp,png}`（18 张）生成 `window.__EMBER_INLINE_ART__ = {...}` 注入 `emberguard-v1.4-offline.html`；不再依赖字面量替换 |
| `scripts/layout-audit.mjs`（新） | Playwright 布局审计：7 分辨率 ×（主菜单、地图、战斗、全部弹窗），统计元素重叠（跳过父子包含）与超出视口，输出 `overlaps / outside / fitsV / errs` |
| `tests/story.test.ts`（新） | 5 项：18 关结构、6 段过场与 9 行、终章标题 / 章节、区域通 2 关不触发 / 3 关触发且仅一次、多区域同时完成按章排队、说话人配色 / 身份 / 文本非空、编年史 30 条四卷、默认存档解锁 2 条 |
| `docs/business/*`（新） | 5 份商务文档（一页纸介绍、交付清单与验收说明、授权与合作谈判要点、录屏与评级准备清单、出售与交付指南）+ `00_START_HERE.txt` / `启动说明.txt`；由 `_tools/make_pack.py` 复制到发行包 `05_business/` 并调用 `scripts/md2pdf.mjs` 生成 PDF |

### 世界地图章节翻页器（交互状态机）

- 状态：`api.mapChapter`（0..5）、`api.mapLevel`（`l1..l18`）、`api.mapRegion`；`api.diff`。
- `setMapChapter(idx)`：夹紧 0..5 → 选中该章「首个已开放未通关关卡」，否则第一关 → 若困难未解锁则回退 `normal` → 播 `page` 音效 → `rerender()`。
- `renderMap` 渲染时若 `api.mapChapter` 与 `mapLevel` 所在章不一致，会强制 `api.mapChapter = selChapter`，保证右侧简报永远属于当前显示的章节。
- 滚轮：`.map-main` 上 `wheel`（`{ passive: false }`）→ 累计 `deltaY`，380ms 节流（`lastChapterWheel`）→ `setMapChapter(±1)`；`preventDefault()` 防止页面滚动。
- 触屏：在 `.map-main` 上 `pointerdown → pointerup` 横向位移 > 42px 切章。
- 键盘：`ArrowLeft / PageUp` 上一章、`ArrowRight / PageDown` 下一章（仅 `screen === 'map'` 且 `!modal` 时生效）。
- 卡片：`.level-card` 选中加 `.selected`、已通关 `.cleared`、未解锁 `.locked`（点击只播 `click2`）；`▶ 推荐` 徽章显示在推荐关卡。

### 界面适配 2.0 规则

- 根容器 `#app` 高度 `100dvh`（移动端地址栏伸缩时不溢出）；舞台按 `viewW`（960..1760）铺满横屏，两侧无黑边。
- 弹窗全部挂在 `#modal-root`（fixed 全屏、不拦截事件），`.overlay` 负责遮罩；`.modal` 统一 `max-height` 并内部滚动，长内容不裁切。
- 主菜单、地图、战斗在 7 种分辨率（1920×1080、1440×900、1366×768、1280×720、1024×768、932×430、844×390）下由 `scripts/layout-audit.mjs` 回归；手机竖屏 `#rotate-hint` 有引导页与 `rotate-fullscreen` 按钮。
- 全屏入口：主菜单 `btn-fullscreen-menu`、暂停面板、设置、竖屏引导页 `rotate-fullscreen` 四处；进入关卡仍自动尝试全屏 + 锁横屏（失败静默回退）。

### 故事线闭环（状态流）

1. `finishBattle` 胜利且 `lv.id === 'l18'` → `ResultInfo.finale = true` → 结算面板渲染 `.result-finale`，不显示「下一关」，仅「返回地图」。
2. 点击「返回地图」→ `goScreen('map')` → `maybePlayPendingStory()`：`pendingCutscene(save)` 返回 `cs_finale`（第六章已通 → `eligibleCutscenes` 含 `cs_finale` 且不在 `seenStory`）→ 打开过场播放器《第一缕晨光》（9 句）。
3. `finishStory()` 将 `cs_finale` 写入 `save.seenStory`（去重）并保存 → 因 `this.screen !== 'battle'` 调用 `rerender()`：第六章横幅状态由「已通关」变为「长夜已尽」，`▶ 推荐` 消失（`recommendLevel` 无可推荐关卡）；主菜单进入尾声状态（`save.seenStory.includes('cs_finale')` → `menu-cleared`、徽章「长夜已尽 · 火已归还人间」、`btn-replay-finale`）。
4. `btn-replay-finale` / 编年史回放 → `watchStory('cs_finale')` 走同一播放器，不改写自动连播语义。

### 离线单文件打包（`scripts/build-offline.mjs`）

1. `vite build --base=./ --outDir dist-offline`（相对路径，任意目录 / 子路径可部署）；
2. 复制 `public/art/**` 到 `dist-offline/art/`（由 Vite `publicDir` 自动完成）；
3. 递归读取 `dist-offline/art` 下所有 `.webp/.png`，`base64` 编码为 `data:image/webp;base64,...`，生成 `<script>window.__EMBER_INLINE_ART__ = {...}</script>` 注入 `dist-offline/index.html` 的 `</head>` 前，写出 `dist-offline/emberguard-v1.4-offline.html`；
4. 运行时 `artUrl(rel)` 命中内联表 → 全部图片为 data URL，`file://` 下零网络请求（实测 18 个键，含 `chapters/ch1..6`、`portraits/*`、`keyart-main.webp`、`cover.webp`）。

### 测试与文档（V1.4）

- `npx tsc --noEmit` 通过；`npx vitest run`：4 个文件 59 项通过（36 + 7 + 11 + 5；约 114 s）；`npx playwright test`：22 项通过（含新增 V1.4 4 项；约 9 分钟）。
- `node scripts/layout-audit.mjs`：7 分辨率全部 `overlaps=0 / outside=0 / fitsV=true / errs=[]`。
- 截图 27 张（新增 25 / 26 / 27）；演示视频约 59 秒（新增滚轮切章段）；单文件离线版 3,168,451 字节、`file://` 实测无请求无报错。
- 下方 V1.3 及更早各段保留当时的数字与结论，未回改（历史记录）。

---

## V1.3 更新（2026-12-31）· 六章史诗、多英雄、编年史与过场

> 版本：V1.3.0。存档结构 `CURRENT_VERSION = 2`：`hero` 迁入 `heroes.arthur`，新增 `heroes / activeHero / seenStory`；V1.0–V1.2 旧档自动迁移，无需手动处理。

### 新增 / 重写模块

| 文件 | 职责 |
| --- | --- |
| `src/data/lore.ts`（新） | 30 条世界编年史（chapter 6 / world 8 / figure 8 / secret 8），每条含 `how` 线索与 `unlocked(save)` 谓词；导出 `LORE_CATEGORIES / LORE_MAP / isLoreUnlocked / loreProgress / unlockedLore` |
| `src/data/story.ts`（新） | 6 段章节过场（`cs_act2…cs_act6 / cs_finale`）、`SPEAKERS` 人物配色与身份、`speakerColor / speakerRole`、`eligibleCutscenes / isCutsceneUnlocked / markCutsceneSeen / pendingCutscene` |
| `tests/heroes.test.ts`（新） | 7 项英雄机制测试：四英雄生成属性与技能冷却、技能自疗与范围伤害、远程弹道样式与不阻挡、塞拉溅射、莉薇娅光环治疗、四英雄均可通关 l1 |
| `src/data/heroes.ts` | 由单英雄扩为 `HEROES`（arthur / lyra / sera / livia）+ `HERO_MAP`、`isHeroUnlocked`、`unlockedHeroCount`、`heroMetaBonus`；`HeroDef` 增 `roleLabel / desc / attackType / damageType / flyHit / projSpeed / splash / skillKind / skillStun / skillHealPct / skillAllyHealPct / auraHeal / unlockRegion / unlockText / accent` |
| `src/data/enemies.ts` | 24 条：新增 `oathbreaker / inquisitor / chaplain / eclipse / duskblade` 与 `boss5 无冕主教·瓦尔莫`、`boss6 永夜之影·诺克斯` |
| `src/data/waves.ts` | `LEVELS` 扩为 18 关（新增 `l13–l18`、`story` 对白、`rewardBase/Step`、`LATE_HP`）；`REGION_ORDER` 增 `crown / longnight` |
| `src/data/regions.ts` | 6 区域（新增 `crown 白金王都`、`longnight 熄火长夜`）与解锁链 `verdant → frostforge → ember → dragonpeak → crown → longnight` |
| `src/data/maps.ts` | 新增 `m13–m18`（`capital / throne / night` 主题，路径、建塔点、道具） |
| `src/data/achievements.ts` | 24 项（+7：`a_companions / a_hero_max / a_lore / a_act5 / a_act6 / a_veteran / a_iron`；`a_allstar` 改 54 星；`a_codex` 改 18 种） |
| `src/game/battle.ts` | 多英雄：`heroId` + `heroMeta` 入参、远程 `heroShot`（不阻挡、`flyHit`、溅射）、`auraHeal`、四种 `skillKind`；英雄事件按 `def.name` 输出 |
| `src/core/save.ts` | `CURRENT_VERSION = 2`；`defaultSave` 增 `heroes / activeHero / seenStory`；`migrateSave` 增 v1→v2 步骤；`addHeroXp(save, xp, heroId?)`、`setActiveHero(save, id)` |
| `src/core/types.ts` | `RegionId` / `ThemeId` 扩展；`HeroDef` 新字段；`SaveData` 新字段；`LoreEntry / LoreCategory / Cutscene / CutsceneLine` |
| `src/render/palette.ts` / `actors.ts` | 新主题 `capital / throne / night`；新英雄立绘 `drawLyra / drawSera / drawLivia`、新敌精灵 `drawOathbreaker / drawInquisitor / drawChaplain / drawEclipse / drawDuskblade / drawBoss5 / drawBoss6`（`ENEMY_SIZE` 增补） |
| `src/ui/menus.ts` | 新增 `heroesBody / loreBody / storyBody` 三种模态；V1.3 主菜单 / 地图头部（7 入口）/ 简报（`brief-hero` 换英雄）/ 帮助 / 制作名单 |
| `src/ui/battleHud.ts` | `BattleHost.selectHero` → `toggleHeroSelect()`（与英雄名册 `selectHero(id)` 区分） |
| `src/main.ts` | `selectHero(id) / watchStory(id) / advanceStory() / skipStory() / finishStory() / maybePlayPendingStory()`；`startLevel` 用 `save.activeHero`；`finishBattle` 按出战英雄记经验；`consumeFx` 动态英雄名；`debugInfo` 增加 `id / activeHero / storyId / storyLine` |
| `src/style.css` | 英雄名册、编年史、过场播放器三套样式 + 紧凑高度适配；`.ico-book`；地图头部 7 键与资源条压缩 |

### 过场调度要点

- `pendingCutscene(save)` 是纯函数：按区域推进顺序返回「已触发且未在 `seenStory` 中」的第一段过场。
- `goScreen('map')` 末尾调用 `maybePlayPendingStory()`；`finishStory()` 写 `seenStory` 后，若本次是自动播放（`storyAuto`）且仍有待播过场则链式继续，否则关闭弹窗。
- 回放（`watchStory`）走同一播放器，但不改变自动连播语义；`Esc` 与 `closeModal()` 在 `modal==='story'` 时等价于跳过。

### 测试与文档

- `tests/core.test.ts` 31 → 36 项；`tests/heroes.test.ts` 新增 7 项；`tests/balance.test.ts` 仍 11 项但矩阵扩至 18 关；`e2e/game.spec.ts` 16 → 18 项（新增英雄名册 / 切换 / 实玩与过场 / 编年史断言，18 关双难度通跑）。
- 文档：README、CHANGELOG、GAME_DESIGN、WORLD_LORE、ART_DIRECTION、SYSTEM_DESIGN、BALANCE、ARCHITECTURE、DEVELOPMENT_PLAN、TEST_REPORT 全部同步到 V1.3；截图新增 20–24。


## V1.2 更新（2026-12-30）· 美术重制 + 第四章「龙脊天险」

> 版本：V1.2.0。存档结构仍为 `CURRENT_VERSION = 1`，V1.0/V1.1 存档直接可用（新增成就/图鉴条目走 `mergeDefaults` 自动补齐）。

### 新增模块

| 文件 | 职责 |
| --- | --- |
| `src/render/art.ts` | `Art` 像素画布工具箱：矩形/像素/圆/圆环/椭圆/线段/条，`finish()` 统一加墨线与斜面光，`rng(seed)`、`hexRgb/mix/shade` 与调色板 `C` |
| `src/render/actors.ts` | 13 种敌人 + 4 位首领 + 英雄 + 3 类士兵的「美术像素」造型；`ENEMY_SIZE` 尺寸表；`boss4`（40×40 古龙） |
| `src/render/towers.ts` | `buildTowerSprite(towerId, level, spec)` 24 种塔形态（4 系 × 4 级 + 8 专精）、`buildEmblem(size)` 主菜单徽章 |
| `src/render/sprites.ts`（重写为门面） | 对外仍导出 `enemySprite / heroSprite / soldierSprite / towerSprite / propSprite / menuEmblem / spriteDataUrl`，内部委托给上面三个模块；28 种道具 `propPaint(kind)` |

### 数据与逻辑改动

- `src/core/types.ts`：`RegionId` 增 `'dragonpeak'`、`ThemeId` 增 `'storm'`、`EnemyDef.family` 增 `'boss4'`、`LevelDef.story?: string[]`（战前对白）。
- `src/data/enemies.ts`：新增首领 `boss4 烬翼古龙·伊格尼斯`（生命 29000 / 护甲 16 / 魔抗 0.5 / 攻击 140 / 金币 600 / 失守扣 5 命；技能 `slam` 半径 80、伤害 100、6.2s 一次并眩晕 2.4s；`summon` 每 9s 召 1 只幼龙、最多 8 只；`enrage` 狂暴）。
- `src/data/maps.ts`：新增 `m10 / m11 / m12`（主题 `storm`，单路 / 双路 / 双路，23–28 个建塔点）。
- `src/data/regions.ts`：新增第四区域 `dragonpeak 龙脊天险`（`unlockAfter: 'ember'`），含区域旁白 `desc`。
- `src/data/waves.ts`：新增 `l10 雷鸣隘口`（12 波）、`l11 风暴祭坛`（13 波，第 7 波强化首领 1.3×、第 12 波首领 2 1.1×）、`l12 龙脊之巅`（15 波，第 7/10/14 波前哨首领，末波 `boss4`）；`l1 / l9 / l10 / l11 / l12` 配 `story` 对白；`autoHardExtra` 增 `dragonpeak` 分支；`DRAGONPEAK_HP = { l10: 1.4, l11: 1.35, l12: 1.05 }` 对非 `boss4` 波次组做 `hpMult` 缩放（见 `BALANCE.md` §V1.2）。
- `src/data/achievements.ts`：新增 `a_act4 屠龙者`（通关龙脊天险全部关卡，奖励 120）；`a_allstar` 条件由 27 星改为 36 星。成就总数 17。
- `src/render/palette.ts`：新增 `storm` 主题（地面 `#46536a`、`waterKind: 'ice'`）。
- `src/render/renderer.ts`：`buildTerrain` 的 `strip()` 增 `theme === 'storm' ? ['pine','icecrystal','rock','brazier']`。

### 交互修复（两个 bug 的根因与修法）

1. **塔详情卡残留**：根因是 `BattleHud.forceRefresh()` 把 `radialSig / towerCardSig` 置为 `''`，而「无选中」时缓存签名本来就是 `''`，`update()` 比较 `'' !== ''` 为假 → 不会调用 `renderTowerCard()` 隐藏卡片；且 `onPointerDown` 在地面分支清空选中后未调用 `forceRefresh()`，点击画布外或 HUD 空白处直接 `return`。
   - 修复：`forceRefresh()` 改置哨兵签名 `'\u0000force'`（并清空 `elNextSig / elBossSig / elCallText`）；
   - `update()` 塔卡刷新条件加兜底：`if (tcsig !== this.towerCardSig || (tcsig === '' && !this.elTowerCard.classList.contains('hidden')))`；
   - `src/main.ts`：点画布外且目标不是控件（`button, .radial-item, .overlay, #modal-root, .hero-card` 之外）且当前有选中/建造菜单时 `closeRadial()`；`toWorld` 越界同样 `closeRadial()`；地面分支 `hadPanel` 为真时在移动英雄前 `this.hud.forceRefresh()`。
2. **全局技能键遮挡出口**：`BattleHud` 移除右下 `.skill-dock`，把 `btn-guardian / btn-meteor` 移入左下 `.hero-console`（与 `.hero-card` 并排），右下完整让出；`.tower-card` 桌面 `left: 440px; width: 344px`，紧凑模式 `left: 498px; width: 420px`。

### 主菜单与发行物料

- `src/ui/menus.ts`：主菜单顶部加 `<img class="menu-art" src="./art/keyart-main.webp">` 与 `.menu-shade` 左暗右透渐变；`levelArt` 敌人展示数组扩为 12 项（含 `boss4`、`drake` 等）；简报面板按 `sel.story?.length` 渲染 `.brief-story`；`creditsBody()` 改 V1.2 文案。
- `public/art/keyart-main.webp`、`public/art/cover.webp`、`public/og-image.png`（由 `scripts/gen-og.mjs` 生成）。
- `LICENSE` 改为中文专有许可《保留所有权利》；`package.json` `license: "UNLICENSED"`、`version 1.2.0`；`README.md` 重写为 V1.2。


## 1. 关键技术决策

### 1.1 为什么用「自研确定性内核 + Canvas 2D」替代 Phaser 3

任务书建议的技术栈是 Phaser 3 + TypeScript + Vite。项目在实际开发中把 Phaser 3 替换为**纯 TypeScript 编写的确定性战斗内核（`src/game/battle.ts`）+ 原生 Canvas 2D 像素渲染器 + 原生 DOM/CSS 界面**，理由是：

1. **数值平衡必须可自动化验证**：任务书要求「可重复运行的战斗模拟测试」评估每座塔输出、每波总生命、精英生存时间、不同组合强度与容错率。Phaser 的场景/Arcade 物理/时间轴都绑定浏览器 `requestAnimationFrame` 与纹理系统，在 Node 中跑无头模拟需要大量桩代码且结果受帧时间影响。自研内核把战斗写成 `tick(dt)` 纯逻辑（不引用 DOM/Canvas），同一套代码既驱动浏览器实时战斗，也被 `tests/balance.test.ts` 在 Node 里直接调用，**测试跑的与玩家玩的是同一份逻辑**。
2. **确定性**：内核使用可播种随机数（`src/core/combat.ts` 中的 `rng(seed)`，Mulberry32 变体），全部战斗逻辑按模拟时间推进；`tick(dt)` 的结果只取决于输入序列（建造动作、技能时机、固定步长）——同一计划两次模拟的生命、击杀与用时完全一致（有单元测试断言）。
3. **产物极小、加载极快**：零运行时依赖，生产包 JS 约 328 KB（gzip 111 KB）+ CSS 约 56 KB（gzip 12 KB）+ HTML 约 2.3 KB，首屏无任何图片/音频请求，弱网与低端手机也能快速进入。
4. **像素渲染完全可控**：Phaser 的纹理过滤、相机缩放与像素对齐在高分屏上需要反复调参；自研渲染器统一 `imageSmoothingEnabled=false`、`Math.round` 对齐、逻辑坐标缩放，960×540 基准在任意视口下效果一致。
5. **依赖风险**：Phaser 为单一大版本依赖，Canvas 2D 由浏览器原生提供；事件、HUD、弹窗使用 DOM 构建，天然支持无障碍焦点、文本选择与高 DPI 字体渲染。

代价：需要自己实现渲染循环、输入处理与音效；这些代码量可控（渲染器约 1070 行，音频约 230 行），且换来测试与打包上的长期收益。

### 1.2 其他决策
- **DOM 负责界面、Canvas 只负责战场**：HUD、环形菜单、面板全部是 DOM，与 Canvas 共用 960×540 的逻辑坐标系；`#stage` 通过 `--k` 整体缩放。这样文本清晰、按钮热区可精确测量（E2E 直接读取 `getBoundingClientRect`），也避免 Canvas 内按钮在触屏上难命中。
- **大型弹窗与战斗内弹窗全部渲染在 `#stage` 之外的 `#modal-root`**：科技树 / 图鉴 / 成就 / 设置 / 帮助 / 制作名单（V1.0 起）以及暂停面板、胜负结算面板（V1.1 起）都按真实屏幕像素排版，不受 `--k` 缩放影响——720p 桌面可完整显示 12 项科技与 17 项成就、手机字号不缩水；窄屏横屏（如 932×430）在弹窗内部滚动，安全区由 `env(safe-area-inset-*)` 内边距兜底。暂停与结算面板由 `BattleHud` 在 `dialogRoot`（`#modal-root`）中创建，`unmount()` 时清理。
- **宽屏延展（V1.1）**：`#stage` 的逻辑宽度不再是固定 960，而是由 `Game.computeScale()` 计算 `viewW = max(960, round(vw / k))`（上限 1760），`k = min(vw/960, vh/540)` 保持不变，因此高度仍恰好铺满视口；多出的宽度 `viewW − 960` 均分为左右两侧的 `offX`。`Renderer.setViewport(viewW)` 重设 Canvas 宽度与离屏地形宽度，并在两侧绘制同主题地面 + 道具 + 柔化暗角（外缘 46% → 中段 10% → 内缘 0）；`Renderer.draw()` 将世界绘制平移 `offX`，并以 `drawImage(terrain, -offX, 0)` 对齐地形与实体。CSS 通过 `--vw` 让 `#stage / #game / .hud` 铺满整个视口。**16:9 及更窄比例（桌面）`viewW` 恒为 960，行为与 V1.0 完全一致。**
- **紧凑布局（V1.1）**：`compact = innerHeight <= 580`，由 `Game.computeScale()` 同步到 `html.ui-compact` 类，并与 CSS 的 `@media (max-height: 580px) and (orientation: landscape)`（阈值两处必须一致）配套，放大 HUD / 技能卡 / 环形菜单 / 菜单与地图的字号和按钮。
- **全屏与横屏锁定（V1.1）**：`canAutoImmersive()` 判断 `(pointer: coarse)` 且非 `navigator.webdriver` 后，`enterImmersive()` 在进入关卡时尝试 `requestFullscreen({ navigationUI: 'hide' })` 与 `screen.orientation.lock('landscape')`，任何失败都静默忽略；`toggleFullscreen()` 供暂停面板与设置按钮调用。
- **WebAudio 实时合成音效/配乐**：不引入任何音频文件，`AudioContext` 首次用户手势后解锁；支持静音与音乐/音效独立音量。
- **存档采用「版本化 + 合并默认值 + 清洗」**：见 §6。
- **测试钩子显式暴露**：`window.__EMBER__` 暴露 `Game` 的 `debugInfo()`、`fastForward()`、`autoFinish()`，仅用于自动化测试与调试，不改变正常玩法路径。

## 2. 目录结构

```
Emberguard/
├── index.html                  入口 HTML（#stage / #game / #boot / #rotate-hint）
├── vite.config.ts              base: '/Emberguard/'，构建到 dist/
├── tsconfig.json               strict TS，include src/tests/e2e
├── vitest.config.ts            单元 + 模拟测试（testTimeout 900s）
├── playwright.config.ts        E2E 配置（webServer: vite preview :4173）
├── public/
│   ├── favicon.svg             手写像素火焰图标
│   └── og-image.png            社交分享卡（scripts/gen-og.mjs 生成）
├── scripts/
│   ├── gen-og.mjs              用 Chromium 渲染 OG 卡片
│   └── screenshots.mjs         对构建产物自动拍摄 docs/screenshots/*.png
├── src/
│   ├── core/                   与平台无关的基础层
│   │   ├── types.ts            全部领域类型（TowerDef/EnemyDef/LevelDef/SaveData/FxEvent…）
│   │   ├── constants.ts        逻辑分辨率、瓦片、路径宽度等常量
│   │   ├── combat.ts           伤害公式（物理/魔法/真实）与可播种随机数 rng(seed)
│   │   ├── path.ts             路径几何（折线长度、取点、最近点、投影进度）
│   │   └── save.ts             存档读写、迁移、清洗、默认值
│   ├── data/                   纯数据（设计即数据）
│   │   ├── towers.ts           4 塔 × 4 级 + 8 专精 + getTowerStats
│   │   ├── enemies.ts          18 常规 + 6 首领（24 条）
│   │   ├── maps.ts             18 张地图（m1–m18）：路径点、建塔点、道具、水域、主题
│   │   ├── waves.ts            18 关波次脚本、关卡元数据、困难加成、波次总生命、剧情对白
│   │   ├── heroes.ts           四位守火人与解锁、全局技能、局外成长公式
   │   ├── lore.ts             世界编年史 30 条（4 分类）与解锁谓词
   │   ├── story.ts            章节过场 6 段、说话人表与待播调度
│   │   ├── tech.ts             12 项科技与加成聚合
│   │   ├── achievements.ts     24 项成就与一次性发奖
│   │   └── regions.ts          6 区域、星级、王国金币、解锁规则
│   ├── game/
│   │   └── battle.ts           ★ 确定性战斗内核（约 1880 行）：波次、敌人、塔、士兵、
│   │                             投射物、英雄、技能、Boss 机制、胜负判定、Fx 事件
│   ├── sim/
│   │   ├── autoPlayer.ts       脚本化「会玩的玩家」：按计划建造/升级/专精，按启发式放技能与移动英雄
│   │   └── plans.ts            每关的均衡建塔计划（balancedPlan）
│   ├── render/
│   │   ├── palette.ts          13 套主题色板
│   │   ├── sprites.ts          程序化像素精灵（敌人/英雄/士兵/塔/道具/图标）与缓存
│   │   └── renderer.ts         地形预渲染（含宽屏延展背景）、实体排序绘制、特效、伤害数字、震屏、引导石台高亮
│   ├── ui/
│   │   ├── dom.ts              el()/txt() 等原生 DOM 工具
│   │   ├── api.ts              UIApi 接口（ui 与 Game 的解耦契约）
│   │   ├── menus.ts            主菜单、世界地图、科技树、英雄名册、图鉴、编年史、过场播放器、成就、设置、帮助、制作名单
│   │   └── battleHud.ts        战斗 HUD、环形菜单、塔面板、暂停、结算、教学
│   ├── audio/audio.ts          WebAudio 合成音效与四主题循环配乐
│   ├── style.css               全部界面样式（逻辑 960×540 + 响应式缩放 + 安全区）
│   └── main.ts                 Game 控制器：状态机、输入、循环、结算、存档、测试钩子
├── tests/
│   ├── core.test.ts            36 项单元测试（公式、路径、存档 v2 迁移、英雄解锁、编年史与过场、内容完整性…）
│   ├── heroes.test.ts          7 项英雄机制测试（四英雄属性 / 技能 / 弹道 / 溅射 / 光环）
│   └── balance.test.ts         11 项平衡/可通关性模拟测试（18 关矩阵，输出数值表供 BALANCE.md 引用）
├── e2e/game.spec.ts            Playwright 全流程端到端测试
├── docs/                       9 份文档 + screenshots/
└── .github/workflows/deploy.yml GitHub Pages 自动部署
```

## 3. 运行时分帧

```
requestAnimationFrame(now)
  └─ Game.loop(dt)                          ← main.ts
       ├─ 若在战斗且未暂停/未结束/未竖屏锁定：
       │    b.update(dt)                     ← battle.ts
       │      ├─ scaled = min(dt, 0.1) * speed
       │      └─ 以 1/60s 为子步循环 tick(s)（最多 14 子步）
       │    fx = b.drainFx()                 ← 取出本次步进产生的 FxEvent[]
       │    consumeFx(fx)                    ← 声音/粒子/横幅/飘字/震屏
       └─ renderer.draw(battle, now)         ← 渲染当前帧（含动画）
  └─ hud.update()（约 10Hz 节流，或状态变化时立即）
```

- **固定子步**：`Battle.update` 将帧时间切为 1/60 秒子步，避免帧率波动改变模拟结果；3× 倍速即每帧跑 3 倍子步。
- **逻辑与表现分离**：内核从不触碰 DOM/Canvas/音频，只产生 `FxEvent`（如 `arrow`、`hit`、`explode`、`death`、`boss`、`coin`、`skill`）到队列，由 `Game.consumeFx` 分发给音频与渲染器。因此在 Node 中调用 `tick` 不需要任何浏览器环境。
- **测试用时间推进**：`fastForward(seconds)` 以 0.05s 步长调用真实 `b.update(0.05)` + `drainFx/consumeFx` + `finishBattle`；`autoFinish(maxSeconds, plan)` 在 UI 创建的真实 `Battle` 上用 `AutoPlayer` 以 1/30s 步长跑完并走真实结算。两者都**不绕过**胜负判定、结算面板与存档写入。

## 4. 战斗内核（`src/game/battle.ts`）

### 4.1 主要实体
- `Battle` 持有：`level`、`difficulty`、`map`、`gold`、`lives`、`time`、`phase`（`prep` / `wave` / `victory` / `defeat`）、`waveIndex`、`spawnQueue`、`enemies[]`、`towers[]`、`projectiles[]`、`hero`、`effects[]`、`fxQueue`、`stats`。
- `Enemy`：沿 `Path` 的进度 `dist`、生命、状态（`burn`、`stun`、`slow`）、被阻挡引用、远程攻击计时、首领技能计时（震地/召唤/狂暴）。飞行单位沿直线路径移动且不参与阻挡。
- `Tower`：`spot`（建塔点索引）、`towerId`、`level` (1–4)、`spec`、冷却、目标、累计投入（用于出售）、士兵列表。
- `Soldier`：由兵营产生，驻守/迎击/返回/阵亡-复活状态机，拥有独立生命与攻击。
- `Hero`：位置、生命、等级、局内经验、冷却、阵亡/复活计时；可被玩家移动，自动索敌。
- `Projectile`：真实飞行弹道（箭、弩箭、飞弹、炮弹抛物线、飞斧、火球、龙息），命中后结算伤害/溅射/连锁/灼烧/眩晕。

### 4.2 关键规则
- **波次**：`startWave()` 将 `getWaveGroups(level, idx, difficulty)` 展开为带绝对时间的 `spawnQueue`；清空后发放波次奖励并进入 `prepTime` 倒计时，倒计时结束自动开下一波。`earlyCall` 提前开波按剩余秒数折算金币奖励。
- **伤害**（`core/combat.ts`）：`physical = max(raw*0.2, raw - armor)`；`magic = raw * (1 - min(0.85, mr))`；`true = raw`。科技倍率、暴击、灼烧、连锁衰减在此之上叠加。
- **火焰/眩晕/连锁**：灼烧刷新而非叠加；眩晕覆盖取最长；连锁在命中后搜索 `chainRange` 内最近目标，每次衰减 `chainFalloff`。
- **Boss**：`slam`（周期范围伤害 + 眩晕士兵/英雄）、`summon`（周期召唤小怪，有总量上限）、`enrage`（生命低于阈值后提升攻速/伤害并触发一次额外震地）、到达终点扣除 `livesCost`。
- **胜负**：全部波次清空且场上无存活敌人 → `victory`；`lives <= 0` → 立即 `defeat`。
- **统计**：`battle.stats` 按来源记录击杀（塔/士兵/英雄/英雄技能）、金币获取、建造数、专精数、陨星最大命中数、释放次数、首领击杀等，供结算、成就与平衡分析使用。

### 4.3 确定性
- 敌人 ID、生成、目标选择（按进度最靠前者优先，稳定排序）、投射物顺序全部确定。
- 测试用固定计划在两次独立运行中比较 `lives / kills / simSeconds` 完全一致。

## 5. 渲染与音频

- **地形预渲染**：每关进入时把 30×15 瓦片地面、噪点、道路、水面底色渲染到离屏 Canvas，逐帧仅整体 `drawImage` + 动态水面/岩浆叠层，节省开销。V1.1 起离屏画布宽度为 `viewW`，先以确定性随机数（`mulberry32(seed*131+17)`）在两侧 `offX` 条带铺同主题地面色块与道具，再 `translate(offX, 0)` 绘制原 960 宽地形，最后叠左右渐变压暗；`viewW` 变化时 `setViewport()` 置空 `terrain` 缓存触发重建。
- **坐标体系（V1.1）**：世界坐标仍为 960×480（30×15 瓦片），屏幕逻辑坐标 = 世界坐标 + `(offX, 60)`。`Renderer.draw()` 首行 `ctx.translate(offX + round(shx), 60 + round(shy))`，随后 `ctx.drawImage(this.terrain, -offX, 0)`——地形离屏画布的像素 0 对应世界 `x = -offX`，因此必须画在 `-offX` 才能与实体、石台、道路对齐（V1.1 开发中曾误画在 `0`，导致左侧 `offX` 条带露出清屏色、地形与实体错位，已修复并由 E2E 用例 15 的画布像素断言守护）；叠层提示（`ViewState`）中的引导石台 `guideSpot` 由 `Game.guideSpotFor()` 计算（第 1 关未完成教学、前 4 波且塔数 < 3 时，取第一条路径 32% 处最近的空石台），渲染为脉冲金环 + 弹跳箭头。
- **精灵缓存**：`sprites.ts` 用 `cache(key, draw)` 惰性生成并保存离屏 Canvas；敌人/塔/士兵/英雄按形态缓存。`spriteDataUrl` 将精灵导出为 dataURL 供 HTML 菜单直接展示（图鉴、科技树、成就）。
- **特效队列**：内核 `emit()` 产生带位置/类型的事件，渲染器维护粒子数组（火花、烟、碎骨、治疗光、爆炸环）；淡出后回收。
- **震屏**：仅 `meteor`、`explode`（大型）、Boss 重砸触发，幅度小且衰减快；设置可关。
- **音频**（`src/audio/audio.ts`）：`AudioEngine` 懒初始化 `AudioContext`；`play(name)` 以振荡器 + 噪声 + 包络合成 26 种音效；`startMusic(theme)` 用定时器调度音符循环（menu/map/battle/boss 四套主题）。音量与静音实时写入 `GainNode` 并持久化到存档。

## 6. 存档与兼容策略

- 键：`localStorage['emberguard.save']`；当前 `CURRENT_VERSION = 2`。
- 结构（`SaveData`）：`version`（2）、`levels{ [id]: { normal: LevelRecord|null, hard: LevelRecord|null } }`（18 关）、`kingdomGold`、`tech{12}`、`heroes{4 位: {level,xp}}`、`activeHero`、`seenStory[]`、`hero{level,xp}`（活跃英雄镜像）、`achievements{}`、`stats{17 项}`、`codex[]`（24 条）、`settings{music,sfx,muted,speed}`、`tutorialDone`。
- 加载流程 `loadSave()`：读原始 JSON → `migrateSave()`（`version` 缺失或 0 的旧结构先归一到 1；v1→v2：`hero` 迁入 `heroes.arthur`，补 `activeHero`、`seenStory`）→ `mergeDefaults(defaultSave(), raw)` → 清洗（类型回退默认、数值夹取、未知字段保留、关卡 `null` 槽位保留、`heroes` 按 `HEROES` 重建、`activeHero` 未解锁回退 `arthur`、`seenStory` 去重）→ 返回。
- **不破坏旧存档的更新规则**（面向后续版本）：
  1. 只增字段、不删不改已有字段含义；新字段必须为旧存档给出默认值（写进 `defaultSave()`）。
  2. 若必须改变结构/含义，把 `CURRENT_VERSION` +1，并在 `migrate()` 末尾追加 `if (s.version === k) { …; s.version = k + 1; }` 的逐步迁移，禁止跳版本改写。
  3. 新增关卡/科技时，旧存档缺少的键由 `mergeDefaults` 自动补齐（例如新增科技项默认 0 级）。
  4. 新增内容枚举（敌人图鉴、成就）通过「无记录 = 未解锁」处理，不改动旧数据。
  5. 任何存档结构变化都必须同步更新 `tests/core.test.ts` 中的存档往返/迁移/清洗用例。

## 7. UI 层与控制器

- `Game` 是唯一状态所有者：`screen`（`menu` / `map` / `battle`）、`modal`、`battle`、`resultInfo`、`save`、`settings`。
- `ui/api.ts` 定义 `UIApi`，`menus.ts` 与 `battleHud.ts` 只通过该接口读取状态与调用动作，防止界面层反向依赖控制器内部。
- 界面以 `innerHTML` + `el()` 构建，每次打开/状态变化时重新渲染自身子树（无虚拟 DOM）；目标节点与输入元素（滑块）单独同步，避免拖动时重建。
- 输入：`Game` 在 `window` 上监听 `keydown`（忽略输入框）；指针事件绑定在 `#game` Canvas 上，按 `sx = ((clientX - rect.left) / rect.width) * viewW − offX`、`sy = ((clientY - rect.top) / rect.height) * 540 − 60` 换算为世界坐标，再交给 `Battle` / `Renderer`。触屏使用 Pointer Events 统一处理，无需 hover。`window.visualViewport` 的 `resize` 也会触发 `computeScale()`（手机地址栏收起/弹出时保持铺满）。
- **触屏宽容命中（V1.1）**：`finger = pointerType !== 'mouse' || compact`。此时空石台命中半径 32（鼠标 22）、`nearestTower(x, y, pad)` 额外容差 12、英雄命中半径 30（鼠标 22），点地面移动英雄时避开石台命中圈，避免「想走位却弹菜单」或「想建塔却点空」。
- **HUD 结构（V1.1）**：`BattleHud(layer, overlayLayer, dialogRoot?)`。`layer` 内是 HUD、英雄卡、技能坞、塔面板、环形菜单、教学条、空场提示条（`#hint-bar` 三步标签）；暂停与结算 overlay 追加到 `dialogRoot`（`#modal-root`），按真实像素排版。`#hint-bar` 设 `pointer-events: none`，位于英雄卡右缘与技能坞左缘之间。
- 环形菜单/塔面板是 DOM 浮层，定位根据逻辑坐标换算为百分比（V1.1 起 X 坐标加 `offX`；环形半径紧凑模式 90 / 84、普通 62 / 58，分别对应 4 项建塔与 3 项英雄菜单；中心点钳制在 `[minX, maxX] × [minY, maxY]`：紧凑 `44 … min(920, 960+offX−40)` × `106 … 486`，普通 `40 … min(920, 960+offX−32)` × `90 … 500`），屏幕边缘自动翻转；`pointer-events` 设置保证不遮挡石台点击。
- **全屏（V1.1）**：`enterImmersive()` 仅在粗指针且非自动化环境进入关卡时调用；`toggleFullscreen()` 通过 `UIApi` 暴露给暂停面板与设置弹窗；全屏状态变化不影响布局计算（`computeScale()` 跟随 `innerWidth/innerHeight`）。

## 8. 测试体系

| 层级 | 文件 | 覆盖 |
| --- | --- | --- |
| 单元 | `tests/core.test.ts`（36 项） | 伤害公式、RNG 确定性、路径几何、存档往返/损坏/v1→v2 迁移/清洗/兼容、星级与王国金币、解锁规则（6 区域 + 英雄解锁链）、科技前置与加成、内容完整性（塔、24 敌、18 关、4 英雄、24 成就、30 编年史、6 过场触发与去重） |
| 英雄 | `tests/heroes.test.ts`（7 项） | 四英雄属性与技能冷却、技能自疗 / 范围伤害、远程弹道样式且不阻挡、塞拉溅射、莉薇娅光环治疗、四英雄均可用均衡计划通关 l1 |
| 模拟 | `tests/balance.test.ts`（11 项） | 数值表输出、18 关普通/困难通关矩阵、单塔与满成长极限组合、容错率（不放技能/被动）、确定性 |
| 故事线 | `tests/story.test.ts`（5 项，V1.4 新增） | 18 关结构、6 段过场顺序与文本、终章字段、区域通关触发与只触发一次、多区域排队、说话人配色 / 身份、编年史 30 条四卷、默认存档解锁 2 条 |
| 端到端 | `e2e/game.spec.ts`（22 项） | 真实浏览器中：主菜单/弹窗/新存档锁定、科技树/英雄名册/编年史/图鉴/成就、困难解锁与回退、建塔/升级/出售/道路不弹菜单/暂停/伤害开关/重开、英雄移动与技能、全局技能、真实点击游玩 l1–l3、英雄切换实玩与经验归属（V1.3）、章节过场自动触发/逐句/跳过/回放（V1.3）、18 关×2 难度完整胜负流程写档、失败结算、刷新保留存档、4 种横屏分辨率布局、竖屏提示与触屏旋转建塔、932×430 宽屏铺满 + 暂停图例、塔卡即点即清与技能键位置回归；**V1.4 新增**：章节翻页（滚轮 ±120 切章与节流、箭头 / 章节条 / 键盘 / 锁定章 / `focusMapLevel` / 锁定简报）、最后一关通关后的「长夜已尽」结算与终章过场 1/9→9/9 与 `seenStory` 含 `cs_finale` 及横幅 / 推荐徽章、终章后主菜单 `menu-cleared` 与重温终章 / 帮助 / 制作信息、竖屏 430×932 引导页与 932×430 地图触屏滑动切章 |
| 布局 | `scripts/layout-audit.mjs`（V1.4 新增） | 7 分辨率 ×（主菜单 / 地图 / 战斗 / 全部弹窗）元素重叠与超出视口审计 |
| 资源 | `scripts/gen-og.mjs`、`scripts/screenshots.mjs`、`scripts/build-offline.mjs` | OG 分享卡、27 张文档截图、单文件离线版（18 张美术内联） |

## 9. 构建与部署

- `npm run build` = `tsc --noEmit && vite build`，产物在 `dist/`；`vite.config.ts` 中 `base: '/Emberguard/'` 保证 GitHub Pages 子路径下资源正确解析。
- GitHub Actions（`.github/workflows/deploy.yml`）：push 到 `main` 或手动触发 → Node 24 → `npm ci` → `npm run build` → 上传 Pages 工件 → `actions/deploy-pages` 部署。
- 仓库 Settings → Pages → Source 选择 **GitHub Actions**。
- 本地验证生产包：`npm run preview`（`http://127.0.0.1:4173/Emberguard/`）。

## 10. 已知边界与限制

- 战斗内核为单线程逻辑；在同一台设备上结果确定，但不同浏览器/CPU 的 `requestAnimationFrame` 帧时间不同，实时战斗的手感与数值模拟（1/30 或 1/60 固定步长）会有极小的浮点差异，不影响胜负判定。
- 音频在首次用户交互前保持静音（浏览器自动播放策略），这是预期行为。
- 存档仅在本机浏览器；清空站点数据或更换设备会丢失进度（无云存档，见后续计划）。
- 游戏文本目前为简体中文硬编码，尚未接入 i18n 框架。
- **全屏与横屏锁定依赖浏览器支持**：`requestFullscreen` 在 iOS Safari（iPhone 不支持元素全屏）与部分内置 WebView 中不可用，`screen.orientation.lock` 在 iOS Safari 不可用；这些情况下 `enterImmersive()` 静默忽略，页面回退为普通横屏布局，竖屏时仍由 `html.force-rotate` 显示「请横屏游玩」提示。
- **宽屏延展上限 1760**：超宽屏（宽高比 > 1760/540 ≈ 3.26）时 `#stage` 不再继续延展，左右会各留一条窄边；这是为了避免战场过宽导致视野与操作距离失衡，属有意设计。
