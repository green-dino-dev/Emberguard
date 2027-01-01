# 系统设计（SYSTEM_DESIGN）

> 版本：V1.5 远火篇（2027-01-01）　|　实现入口：`src/game/battle.ts`（战斗）、`src/main.ts`（流程 / 视口 / 输入 / 全屏 / 过场调度 / 地图翻页状态 / 圣物同步）、`src/ui/*`（交互，含 `artUrl.ts` 资源解析与 `farArt.ts` 远火章幅）、`src/render/renderer.ts`（场景与地形、传送门、守火台）
> 本文档描述每个系统的状态、规则、数据流与边界条件；与代码一一对应，便于后续维护与扩展。
> V1.5 主要新增：圣物阁（§19）、双终章与尾声状态（§20）、英雄技能统一规则（§21）、远火章节横幅 `farArt.ts`（§22）、`relics` 存档字段与 36 关迁移（§14 增补）。V1.4 的章节翻页器、终章闭环、适配 2.0 与资源解析层仍有效，只是章节数由 6 变为 12。

---

## V1.5 更新（2027-01-01）· 圣物阁、双终章、六英雄与 12 章

### 19. 圣物阁（`src/data/relics.ts` + `menus.ts` `relicsBody`）
- **数据**：`RELICS: RelicDef[]`（24 件）= 18 件关卡 / 首领圣物（`unlocked: s => cleared(s, 'lNN')`）+ 6 件里程碑（`allLevelsCleared`、`s.stats.hardClears >= 18`、`totalNormalStars(s) >= 108`、`HEROES.every(h => isHeroUnlocked(s, h.id))`、`s.codex.length >= 48`、`loreProgress(s).got >= 45`）。`RelicDef = { id, name, title, desc, rarity, glyph, tint, how, unlocked }`；`RELIC_RARITY = { common: 凡品, rare: 珍品, epic: 秘宝, legendary: 传说 }`。
- **不变量**：圣物不参与任何战斗计算（`battle.ts` 不引用 `relics.ts`），因此加入圣物前后平衡矩阵结果完全一致。
- **获取流程**：`Game.finishBattle()` 顺序为 `evaluateAchievements(save, summary)` → `collectRelics(save)` → `writeSave(save)` → `ResultInfo.newRelics = newRelics.map(id => ({ name, title }))`；`collectRelics` 幂等（只追加 `save.relics` 中尚不存在的达标圣物，返回新入阁 id 数组）；`relicProgress(save)` 实时计算 `{ got, total }`。
- **界面状态**：`UIApi.relicSel: string | null`（`Game` 字段）；`relicsBody(api)` 渲染规则：
  - `owned(id) = save.relics.includes(id) || RELIC_MAP[id]?.unlocked(save)`（旧档未同步时也能显示已达标圣物）；
  - 若 `api.relicSel` 为空或不在 `RELIC_MAP` → 默认选中「第一件已拥有的圣物」，否则 `RELICS[0]`；
  - 卡片 `data-testid="relic-<id>"`，类 `relic-card r-<rarity> [on|locked] [selected]`，点击 `api.play('click') → api.relicSel = id → api.rerender()`；
  - 右侧详情 `data-testid="relic-detail"`（大图标 `.relic-badge`、名称、称号、稀有度、`desc`、`data-testid="relic-how"` 获取条件：已得显示 `how`，未得显示「🔒 尚未获得 · {how}」）。
- **入口**：地图头部 `btn-relics`「❖ 圣物阁」（`api.openModal('relics')`，8 个 tab）；`ModalKind` 增 `'relics'`；主菜单 `chip-relics` 显示 `relicProgress(save).got/24`；结算 `result-relic` 显示「圣物入阁：…」。

### 20. 双终章与尾声状态
- **结算字段**（`ResultInfo`）：`midFinale = victory && lv.id === 'l18'`、`finale = victory && lv.id === 'l36'`、`newRelics`。`battleHud.showResult` 优先级：`finale` → `.result-finale`「✦ 远火长明 · 六座远火尽数重燃 — 返回世界地图，迎接『远火长明』」且不显示「下一关」；`else if midFinale` →「✦ 长夜已尽 · 火已归还人间 — 迎接『第一缕晨光』，远方的钟声已经响起」且「下一关」可见（`nextLevelId = l19`，因为 `l18` 通关后 `tide` 已解锁）。
- **过场触发**：`regionCleared(s, 'longnight') → cs_finale`（V1.4 既有）；`regionCleared(s, 'tide' | 'dune' | 'glacier' | 'crystal' | 'sky' | 'astral') → cs_act7..cs_act12`；`cs_finale2` 的 `when = regionCleared(s, 'astral')`，`eligibleCutscenes` 按 `CUTSCENES` 数组顺序返回，`finishStory()` 在自动播放模式下取 `pendingCutscene(save)` 实现链式连播，全部看完后 `if (this.screen !== 'battle') this.rerender()`。
- **尾声判断**（`menus.ts` 主菜单）：`nightSeen = save.seenStory.includes('cs_finale')`、`finaleSeen = save.seenStory.includes('cs_finale2')`。
  - `finaleSeen` → 徽章/文案「✦ 远火长明 · 长夜已尽，六火重燃」；`else if nightSeen` →「✦ 长夜已尽 · 远方的火还没有灭」；
  - 重温按钮 `btn-replay-finale` 的 `replayId = finaleSeen ? 'cs_finale2' : 'cs_finale'`（标题分别为《远火长明》/《第一缕晨光》）。
- **章节状态**（`chapterDoneText(id, allCleared)`）：`longnight → nightSeen ? '长夜已尽' : '已通关'`；`astral → finaleSeen ? '远火长明' : '已通关'`；其余为「已通关」。
- **`▶ 推荐`**：仅出现在「首个已解锁且未普通通关的关卡」；36 关全通后消失。

### 21. 英雄技能统一规则（`battle.ts` `castHeroSkill`）
- 条件：`h.alive && h.skillCd <= 0 && h.stunUntil <= time && phase ∉ {victory, defeat}`。
- 效果：对 `hypot(e - h) <= def.skillRadius` 的存活敌人造成 `h.dmg × def.skillMult` 的 `def.skillType ?? 'true'` 伤害（`kind: 'heroSkill'`）；存活者按 `skillStun` 眩晕、按 `skillBurnDps / skillBurnDur` 点燃；随后 `h.hp += h.maxHp × def.skillHealPct`（所有英雄施法自愈）；若 `skillAllyHealPct > 0`（仅莉薇娅）再治疗圈内受伤士兵并 `emit('heal')`；`h.skillCd = h.skillCdMax`、`h.skillAnim = 0.45`、`stats.heroSkillCasts++`、`emit('heroSkill', { x, y, r })`。
- 新英雄：弥拉 `skillKind: 'nova'`（魔法、眩晕 1.8s、`skillHealPct 0.14`、CD 23s，普攻 `splash 40 / flyHit / projSpeed 350`，`heroShot` 判定 `'orb'`）；凯尔 `skillKind: 'slash'`（物理、点燃 20×3s、`skillHealPct 0.16`、CD 18s，`attackInterval 0.62`）。
- 解锁：`isHeroUnlocked(save, id)` = `unlockRegion` 区域的关卡全部普通通关；`mira → tide`、`kail → crystal`。

### 22. 远火章节横幅（`src/ui/farArt.ts`）
- `farChapterArt(regionIdx)`：`regionIdx` 6..11 → 在 320×132 离屏 canvas 上像素绘制（`FAR_SCENES[regionIdx]` 配置地表 / 地标 / 天体 / 光点 / 首领）→ ×2 最近邻放大 → `canvas.toDataURL('image/png')`，结果按 regionIdx 缓存在模块级 `Map`。
- `PAINTED_CHAPTERS = 6`；`hasPaintedChapter(regionIdx)`：`true` 表示该章有随包发布的 AI 插画（`regionIdx` 0..5，即 `chapters/ch1–ch6.webp`）；`chapterArtUrl(i)` 实现为 `hasPaintedChapter(i) ? artUrl('chapters/ch' + (i+1) + '.webp') : farChapterArt(i)`——远火篇（i = 6..11）一律走运行时绘制的 `farChapterArt(i)`。
- 零新增资源：不写入 `public/art`，离线单文件版无需内联任何新图；E2E 断言远火章幅 `img.chapter-art` 的 `src` 以 `data:image/png;base64,` 开头。

### 23. 12 章下的地图状态
- `REGIONS.length = 12`，`setMapChapter(idx)` 的钳制范围随之为 `0..11`；`mapChapter` 初始定位到当前选中关卡所在章；章节条 `.chapter-chip` 12 个（CSS `grid-template-columns: repeat(6, minmax(0,1fr))` 两行）；`.chapter-pane` 12 个、非当前加 `.hidden`。
- `focusMapLevel(levelId)` 不校验解锁（测试 / 推荐入口）；`l19` 在 `l18` 普通通关前锁定、之后解锁（`isRegionUnlocked('tide', clearedNormal)`）。

### 14 增补 · 存档 v2 的 `relics` 字段
- `SaveData.relics: string[]`；`defaultSave().relics = []`；`migrateSave`：`merged.relics = [...new Set((Array.isArray(merged.relics) ? merged.relics : []).filter(id => typeof id === 'string' && !!RELIC_MAP[id]))]`（未知 id 丢弃、重复合并）；`CURRENT_VERSION` 仍为 `2`。
- `LEVELS` 36 条，旧档缺少的 `l19–l36` 由 `mergeDefaults` 自动补默认；`stats.bossesSlain` 等字段不变。

---

## V1.4 更新（2027-01-01）· 章节翻页地图、终章闭环、适配 2.0 与资源层

### 1. 新增界面状态（`Game` / `UIApi`）
- `Game.mapChapter: number`（0..5，当前显示章节）；`UIApi` 增 `mapChapter`、`setMapChapter(idx)`、`focusMapLevel(levelId)`（测试 / 跳转用）。
- `UIApi` 其余接口不变；`debugInfo` 仍返回 `screen / viewW / viewOffX / battle` 等。
- 新增只读数据流：`PORTRAITS`（`src/ui/menus.ts` 内相对键）、`chapterArtUrl(idx)`、`portraitUrl(id)`、`levelArt(lv)`（关卡卡片缩略图）。

### 2. 章节翻页规则（`setMapChapter` / `focusMapLevel` / `renderMap`）
- `setMapChapter(idx)`：仅 `screen === 'map'` 生效；`next = clamp(round(idx), 0, REGIONS.length - 1)`；`next === mapChapter` → 播 `click2` 并返回；否则：
  1. `mapChapter = next`；
  2. 选关：该章若已解锁 → 「首个已开放且未普通通关」的关卡，否则该章第一关；若该章未解锁 → 第一关（简报显示锁定）；
  3. `mapLevel / mapRegion` 同步为该关卡；若 `mapDiff === 'hard'` 且该关普通未通 → `mapDiff = 'normal'`；
  4. `audio.play('page')` → `rerender()`。
- `focusMapLevel(levelId)`：直接设 `mapLevel / mapRegion`，`mapChapter` 设为该关卡所在章；困难未解锁回退 `normal`；若在地图页则重绘（**不校验解锁**——供测试 / 推荐入口使用；锁定关卡在简报中不可开战）。
- `renderMap` 一致性：若 `mapChapter` 非数字 → 设为 `mapLevel` 所在章；若 `mapChapter` 与 `mapLevel` 所在章不一致 → 强制 `mapChapter = selChapter`，因此**右栏简报永远属于当前显示的章节**。
- 章节状态：
  - `open = isRegionUnlocked(reg.id, cleared)`；`cleared = clearedNormalSet(save)`；
  - 徽章文本：未解锁 `🔒 未解锁`；已解锁未全通 `征战中`；全通 `已通关`；`longnight` 且全通且 `save.seenStory.includes('cs_finale')` → `长夜已尽`；
  - `困难 n/3`：该章普通已通且困难记录数；未解锁章不显示；
  - 章节条：`★ 该章普通星数 / 9` 或 `🔒 未解锁`；`.active` 当前章、`.done` 全通、`.locked` 未解锁。
- 关卡卡片：`.selected` 当前 `mapLevel`；`.cleared` 普通已通；`.locked` 未解锁（点击只播 `click2`）；`.next-badge` 仅在 `recommendLevel(save)` 返回的关卡上；未解锁卡片追加 `.level-lock` 🔒 遮罩。

### 3. 输入与手势（`renderMap` 内绑定在 `.map-main` 上）
- 滚轮：`main.addEventListener('wheel', ev, { passive: false })` → `e.preventDefault()`；`d = |deltaY| >= |deltaX| ? deltaY : deltaX`，`|d| < 4` 忽略（防抖）；`now - lastChapterWheel < 380` 忽略；否则 `lastChapterWheel = now` 并 `setMapChapter(mapChapter + (d > 0 ? 1 : -1))`。单次轻拨不会跨两章；滚轮向下 = 下一章，向上 = 上一章。
- 触屏滑动：`pointerdown` 且 `pointerType === 'touch'` 记录起点；`pointerup` 时 `dx = clientX - x`、`dy = clientY - y`；`|dx| > 42 && |dx| > |dy| * 1.3` 才生效，`dx < 0`（左滑）→ 下一章，`dx > 0` → 上一章。
- 键盘（`Game.onKeyDown`，仅 `screen === 'map' && !modal`）：`ArrowLeft / PageUp` → 上一章；`ArrowRight / PageDown` → 下一章；`preventDefault()`。弹窗打开时键盘事件先被 `Escape` 分支处理或忽略，不切章。
- 箭头 / 章节条：按钮 `click` 直接 `api.setMapChapter(chapterIdx ± 1 / i)`；到首末章时箭头带 `.edge`（仍可点，`setMapChapter` 夹紧后播 `click2`）。

### 3.5 终章闭环与尾声状态
- `finishBattle` 生成 `ResultInfo` 时 `finale = victory && lv.id === 'l18'`；`nextLevelId` 取 `LEVELS[lv.index + 1]`（l18 为最后一关，天然为 `null`）；`showResult` 在成就列表之后、按钮区之前插入 `.result-finale` 横幅（仅 `victory && finale`）；「下一关」按钮仅在 `victory && nextLevelId` 时渲染，所以终章结算只有「重试 / 返回世界地图」+ 终章横幅。
- 返回地图 → `goScreen('map')` → `maybePlayPendingStory()`：`pendingCutscene(save)` 为 `eligibleCutscenes(save)` 中第一条不在 `seenStory` 的过场；第六章三个区域全通后 `cs_finale` 进入 `eligibleCutscenes`。
- `finishStory()`：`markCutsceneSeen(save, storyId)` + `markDirty()`；若自动连播且仍有下一段则继续；否则 `modal = null`、`clearOverlays()`，并 **`if (this.screen !== 'battle') this.rerender()`**（地图横幅「长夜已尽」、`▶ 推荐` 消失、主菜单尾声状态都在这一步刷新）。
- 主菜单尾声判定：`finaleSeen = save.seenStory.includes('cs_finale')` → 显示 `.menu-cleared`（`data-testid="menu-cleared"`，文案「✦ 长夜已尽 · 火已归还人间」）与 `btn-replay-finale`（点击 `api.watchStory('cs_finale')`，回放走同一播放器、不改 `seenStory` 语义）。
- 一致性：`seenStory` 含 `cs_finale` 且第六章全通 → 章节横幅 `长夜已尽`；`recommendLevel` 无可推荐关卡 → 全图无 `.next-badge`。

### 4. 界面适配 2.0（布局规则）
- `#app { position: fixed; inset: 0; height: 100dvh }`；`#modal-root` 位于 `#app` 内：`position: absolute; inset: 0; z-index: 60; pointer-events: none`（子层 `.overlay` `pointer-events: auto`、`padding` 含安全区），`#modal-root .overlay` 铺满并居中；`#modal-root .modal` 为 `width: min(860px, 100%); max-height: 100%`（`.wide` 900px / `.narrow` 560px），`.modal-body` 为 `overflow-y: auto; flex: 1; min-height: 0`；暂停 / 结算面板（`.pause-panel / .result-panel`）同样挂在 `#modal-root`，`max-height: 100%; overflow-y: auto`。弹窗类名 `modal modal-${kind}`（可选 `wide`）。
- 舞台缩放沿用 V1.1：`computeScale()` 计算 `viewW (960..1760) / viewOffX / compact`，写 CSS 变量 `--vw`；`Renderer.setViewport(viewW)` 延展两侧背景。
- 手机竖屏：`html.force-rotate` + `#rotate-hint`（主视觉背景 `var(--art-keyart)` + `.rotate-phone` + `#rotate-fullscreen` 按钮）显示，战斗时钟暂停；`#rotate-fullscreen` 点击 `toggleFullscreen()`。
- 全屏入口：主菜单 `btn-fullscreen-menu`、竖屏 `rotate-fullscreen`、暂停面板、设置；进入关卡仍 `canAutoImmersive → enterImmersive`（全屏 + 锁横屏，失败静默）。
- 回归：`node scripts/layout-audit.mjs` 在 7 分辨率下检查 `overlaps`（跳过父子包含）/`outside`/弹窗是否完整在视口内/`console error`。

### 5. 资源解析层（`src/ui/artUrl.ts`）
- `artUrl(rel: string): string`：`const inl = (window as any).__EMBER_INLINE_ART__; return (inl && inl[rel]) || './art/' + rel;`
- `applyArtVars(): void`：`document.documentElement.style.setProperty('--art-keyart', 'url("' + artUrl('keyart-main.webp') + '")')`；`Game` 构造函数第一行调用。
- 离线构建 `scripts/build-offline.mjs` 注入的 `__EMBER_INLINE_ART__` 键与 `public/art/` 相对路径一致：`keyart-main.webp`、`cover.webp`、`chapters/ch1..6.webp`、`portraits/{arthur,lyra,sera,livia,boss1..boss6}.webp`（共 18 个）。
- 线上构建 `artUrl` 返回 `./art/...`（相对路径），配合 `base: './'` 的离线构建与 `base: '/Emberguard/'` 的线上构建都可正确解析。

### 6. 新增测试
- `tests/story.test.ts`（5 项）；`e2e/game.spec.ts` 增 V1.4 4 项并新增 `focusLevel(page, levelId)` 辅助（先点 `chapter-${ch}` 再点 `level-${levelId}`；`startLevel` 与 18 关循环均改走它）。
- `scripts/layout-audit.mjs`、`scripts/_offline-check`（离线实测，已删除临时脚本）。

---

## V1.3 更新（2026-12-31）· 多英雄、编年史、章节过场与存档 v2

### 1. 数据与类型
- `HeroDef` 扩展：`roleLabel / desc / attackType('melee'|'ranged') / damageType / flyHit? / projSpeed? / splash? / skillKind('slash'|'volley'|'nova'|'sanctuary') / skillStun? / skillHealPct / skillAllyHealPct? / auraHeal? / unlockRegion / unlockText / accent`；`HEROES` 由 1 位扩为 4 位（`arthur / lyra / sera / livia`），`HERO_MAP` 索引。
- `isHeroUnlocked(save, heroId)`：无 `unlockRegion` 恒真；否则要求该区域全部关卡普通通关（`verdant → lyra`、`frostforge → sera`、`ember → livia`）。
- `ThemeId` 增 `capital / throne / night`；`RegionId` 增 `crown / longnight`；`LEVELS` 扩为 18（`l13 白垩长桥`、`l14 圣焰大教堂`、`l15 王座之间`、`l16 熄火之阵`、`l17 观星高塔`、`l18 初火之座`）。
- `src/data/lore.ts`：`LORE: LoreEntry[]`（30 条，`cat: 'chapter'|'world'|'figure'|'secret'`，`unlocked(save)` 谓词）；`LORE_CATEGORIES`、`isLoreUnlocked`、`loreProgress`、`unlockedLore`。
- `src/data/story.ts`：`CUTSCENES: Cutscene[]`（6 段，`id / chapter / subtitle / title / trigger / lines`，`lines: { who?: string; text: string }[]`）；`SPEAKERS` 说话人配色与身份；`speakerColor / speakerRole`；`eligibleCutscenes(save)`、`isCutsceneUnlocked`、`markCutsceneSeen`、`pendingCutscene`。

### 2. 多英雄规则（`battle.ts` / `main.ts`）
- `new Battle({ level, difficulty, tech, heroId, heroMeta })`：未传 `heroId` 默认 `arthur`；英雄基础属性来自 `HeroDef`，局外加成 `heroMeta.level / xp` 与科技（不灭意志、圣焰之刃）叠加。
- 每英雄独立局外进度：`save.heroes[id] = { level, xp }`（上限 12）；`save.activeHero` 为出战英雄；`save.hero` 始终镜像 `save.heroes[activeHero]`（兼容旧读取方）。
- 攻击：
  - 近战 `arthur`：`range` 内优先路径最靠前敌人，按间隔造成物理伤害；
  - 远程（`lyra / sera / livia`）：生成 `heroShot` 投射物（按 `heroId` 选择箭矢 / 法球 / 星光样式），**不进入阻挡/阻挡列表**，不阻挡地面敌人；`sera` 命中造成 `splash` 范围伤害；`flyHit` 允许攻击飞行单位；
  - `livia` 被动 `auraHeal`：每 `interval` 秒治疗 `radius` 内生命比例最低的受伤士兵 `amount` 点。
- 主动技能（Q，`useHeroSkill`）：`slash`（亚瑟，真实伤害 + 点燃 + 自疗）、`volley`（莱拉，物理群伤 + 眩晕）、`nova`（塞拉，魔法群伤 + 眩晕 + 点燃）、`sanctuary`（莉薇娅，魔法群伤 + 治疗范围内士兵 + 自疗）；冷却各自独立，不共享。
- 英雄切换：`Game.selectHero(id)` 校验 `HERO_MAP[id]` 与 `isHeroUnlocked` → `setActiveHero(save, id)` → 写存档并重绘；战场 `startLevel` 用 `save.activeHero` 创建战斗；结算 `addHeroXp(save, xp, battle.hero.def.id)` 只记给本场出战英雄。
- 战斗事件文案（阵亡 / 复活 / 升级等 toast）使用当前 `battle.hero.def.name`。

### 3. 编年史与过场（`main.ts` / `menus.ts`）
- `Game.modal` 增 `'heroes' | 'lore' | 'story'`；`UIApi` 增 `loreSel / loreCat / heroSel / storyId / storyLine` 与 `selectHero(id) / watchStory(id) / advanceStory() / skipStory()`。
- 过场状态机：`goScreen('map')` 末尾调用 `maybePlayPendingStory()`——若 `screen==='map'`、无弹窗且 `pendingCutscene(save)` 返回一段未看且已触发的过场，则设 `storyId`、`storyLine=0`、`modal='story'` 并打开播放器。
- `advanceStory()`：`storyLine < lines.length−1` 时 +1 并播放 `page` 音效；到达末行时播放 `unlock` 并 `finishStory()`。
- `skipStory()`：直接 `finishStory()`（无 `storyId` 时仅关弹窗）。
- `finishStory()`：`markCutsceneSeen(save, storyId)` + 写档；若为连播（`storyAuto`）且仍有其他待播过场则自动播下一段，否则关弹窗；回放（`watchStory`）不会重复删除或改写 `seenStory`（去重）。
- `Esc`：过场弹窗中先 `skipStory()` 再处理其他；`closeModal()` 对 `'story'` 等价于跳过。

### 4. 存档 v2（`src/core/save.ts`）
- `CURRENT_VERSION = 2`。`defaultSave()` 新增 `heroes`（四英雄 `{level:1,xp:0}`）、`activeHero: 'arthur'`、`seenStory: []`。
- `migrateSave` 新增 v1 → v2 步骤：旧 `hero` 写入 `heroes.arthur`；`activeHero` 缺省 `'arthur'`；`seenStory` 缺省 `[]`；旧的 `heroLevel` 扁平字段也兼容迁入。
- 清洗：`heroes` 按 `HEROES` 重建，等级 `clamp(1,12)`、`xp ≥ 0` 取整；`activeHero` 非法或未解锁时回退 `'arthur'`；v2 存档中顶层 `hero` 若被改动则以它覆盖 `heroes[activeHero]`（往返一致）；`seenStory` 去重且过滤非字符串；最后把 `hero` 同步为 `heroes[activeHero]`。
- 写档：`addHeroXp(save, xp, heroId?)` 只更新 `save.heroes[heroId]`（默认 `activeHero`）并在其为当前英雄时同步 `save.hero`；`setActiveHero(save, heroId)` 切换并同步镜像。

### 5. 界面新增
- 英雄名册弹窗：4 张 `.hero-roster`（头像 `spriteDataUrl('hero:'+id, 3)`、名称 / 称号 / 定位、简介、等级与经验条、五项属性、技能名与说明 / 冷却、出战 / 尚未招募按钮）；锁定英雄显示 `.silhouette` 与 `🔒 unlockText`。
- 编年史弹窗：顶部 `lore-progress`；4 个分类页签（含 `got/total`）；左侧条目列表（未解锁显示「？？？」+ 解锁线索）；右侧详情（分类、标题、副标题、分段正文或线索）；底部 6 个过场回放按钮（已看 / 已触发可点，否则锁定）。
- 过场播放器：`.story-stage`（`--sacc` 随说话人配色）、章节与副标题、标题、前两句字幕、当前台词框（说话人 + 身份 / 旁白）、进度点、`story-count` 与「跳过 / 下一句（末行：结束 · 合上这一页）」。
- 简报面板：`.brief-hero` 当前英雄（头像、名称、技能）与 `btn-pick-hero`「更换英雄」。

---

## V1.2 更新（2026-12-30）· 系统补充

- **关卡简报对白**：`LevelDef.story?: string[]`；`menus.ts` 的简报面板在 `desc` 之后按 `sel.story?.length` 渲染 `<div class="brief-story" data-testid="brief-story">`。
- **塔卡刷新与清理**（修复残留 bug）：
  - `BattleHud.forceRefresh()` 使用哨兵签名 `'\u0000force'` 使所有签名缓存失效；
  - `update()` 增加兜底：选中签名为空但卡片仍可见时强制 `renderTowerCard()`；
  - `Game.onPointerDown`：点画布外非控件区域、`toWorld` 越界、点地面清空选中后，有面板打开时统一 `closeRadial()` / `this.hud.forceRefresh()`。
- **全局技能位置**：`.hero-console`（左下，`left:8px; bottom:8px; display:flex; gap:7px`）包含 `.hero-card` 与两个 `.gskill`；右下不再有 `.skill-dock`；`.tower-card` 桌面 `left:440px; width:344px`、紧凑 `left:498px; width:420px`。
- **新主题与区域**：`ThemeId` 增 `'storm'`；`RegionId` 增 `'dragonpeak'`；`buildTerrain` 为 `storm` 标注了 `pine / icecrystal / rock / brazier` 装饰物池。
- **主菜单主视觉**：`<img class="menu-art" src="./art/keyart-main.webp">` + `.menu-shade` 遮罩；`.menu-keep` 与 `.menu-silhouette` 隐藏。
- **发行物料**：`scripts/gen-og.mjs` 重写为读取 keyart 生成 1200×630 `public/og-image.png`。


## 1. 游戏状态机

```
[主菜单] ──开始游戏──▶ [世界地图] ──选择关卡/难度──▶ [战斗]
   ▲                      ▲   │                         │
   │                      │   └──科技树/图鉴/成就/设置──┤（弹窗，不离开当前屏幕）
   └──────返回主菜单──────┘                             │
                                                      ├─ 暂停 ─▶ 暂停面板（继续/重开/返回）
                                                      ├─ 胜利 ─▶ 结算（下一关/重试/地图）
                                                      └─ 失败 ─▶ 结算（重试/地图）
```

- `Game.screen`：`'menu' | 'map' | 'battle'`；`Game.modal`：`'tech' | 'heroes' | 'codex' | 'lore' | 'achievements' | 'settings' | 'help' | 'credits' | 'story' | null`。进入地图且无弹窗时，若有待播章节过场（`pendingCutscene(save)`）则自动打开 `'story'` 播放器。
- `Battle.phase`：`'prep' | 'wave' | 'victory' | 'defeat'`。
- 进入战斗：`startLevel(levelId, difficulty)` → 校验解锁与**困难难度门槛**（请求 `hard` 但该关普通未通关时自动回退 `normal`）→ 创建 `Battle(level, diff, save)` → 挂载 HUD 与渲染器 → 播放开场提示与（如为 l1 且未完成教学）教学浮条 → 若为触屏真实用户环境则 `enterImmersive()` 尝试全屏并锁定横屏（V1.1）。
- 离开战斗：结算或暂停面板中返回地图；销毁 HUD、弹窗（`#modal-root`）与渲染器，保存存档。
- 暂停面板（V1.1）：继续战斗 / 重新开始 / 返回地图 / 全屏切换，外加可折叠的「这一屏的按钮分别是干什么的？」图例；面板与胜负结算均在 `#modal-root` 按真实屏幕像素渲染。

## 2. 战斗流程与波次

### 2.1 阶段
1. **准备阶段（prep）**：`prepTimer = level.prepTime`（18–20 秒）倒计时；可建塔/升级/移动英雄；可随时点击「提前开波」获得奖励金币并立即开始第 1 波。
2. **波次阶段（wave）**：按 `spawnQueue` 出怪；出怪完毕且队列空时进入等待下一波：`waitingNext = true`、`prepTimer = prepTime`。倒计时归零自动开下一波，或玩家提前开波。清空最后一波且场上无敌人 → `victory`。
3. **结算阶段**：`victory` / `defeat` 后战斗时钟停止（`update` 只累计 `realTime`），`Game.finishBattle()` 统一结算。

### 2.2 出怪
- `startWave(idx)`：`getWaveGroups(level, idx, difficulty)` 返回 `SpawnGroup[]`（类型、数量、间隔、延迟、路径、可选生命倍率），展开为 `{ t（绝对模拟时间）, type, path, hpMult }` 并按时间降序压栈（`pop()` 取最早）。
- 困难模式：`getWaveGroups` 在每波（第 3 波起）追加 `hardExtra` 或 `autoHardExtra` 小队；生命倍率 `hard.hpMult=1.35`、伤害 `dmgMult=1.2`、速度 `speedMult=1.04`、击杀金币 `goldMult=0.92` 在生成时应用。
- 敌人沿 `Map.paths[path]` 以 `speed × speedMult × 状态修正` 前进；到终点扣 `livesCost`（普通 1，首领 3 或 5），触发 `leak` 音效与 HUD 警告；`lives <= 0` 立即 `defeat`。

### 2.3 波次奖励
`waveReward(level, idx) = wave.reward ?? (level.rewardBase ?? 22) + idx × (level.rewardStep ?? 2)`，清波时发放。l8 使用自定义 `rewardBase=54, rewardStep=7` 匹配其 700 初始金币的高经济节奏。

### 2.4 波次预告
HUD 顶部胶囊显示下一波（或当前准备波）的敌人图标与数量（`previewWave` 汇总同类型数量）；准备倒计时显示剩余秒数与提前开波奖励。

## 3. 经济系统

| 来源 | 规则 |
| --- | --- |
| 初始金币 | `level.startGold + 科技「王国馈赠」25×等级` |
| 击杀金币 | `enemy.gold × (困难 0.92) × (1 + 0.05×战利品征收)`，向下取整 |
| 波次奖励 | 见 §2.3 |
| 提前开波奖励 | `min(12, max(1, ceil(prepTimer × 0.75)))` |
| 出售返还 | `floor(tower.totalSpent × 0.7)`，`totalSpent` 累计建造、升级与专精费用（含折扣后的实付） |
| 结算王国金币 | 见 §7 |

消耗：建造（`tower.levels[0].cost × (1 − 工匠行会折扣)`）、升级（`levels[level].cost × (1 − 折扣)`）、专精（`spec.cost × (1 − 古代图纸折扣)`）。所有费用向下取整，显示在环形菜单与塔面板上；金币不足时按钮禁用并提示。

**防滚雪球设计**：
- 波次奖励与敌人数量增长绑定地有限，核心金币来自击杀；敌人生命随波次增长的速度高于玩家 DPS 的线性增长，因此后期需要升级/专精而非无限铺 1 级塔。
- 困难模式击杀金币 ×0.92 并追加精英小队，使「经济溢出」被额外敌人吸收；模拟显示困难满成长仍有 l8 等关卡无法满血（见 BALANCE.md）。
- 出售只返还 70%，避免无损重排；提前开波奖励封顶 +12，防止极限刷经济。

## 4. 防御塔系统

### 4.1 建造
- `build(spotIdx, towerId)`：校验石台存在且空闲、非胜利/失败/暂停、金币足够 → 扣费、创建塔对象、初始化冷却=0.3 秒、放映建塔特效与音效、写统计 `towersBuilt++`。
- 建塔点由地图静态定义（`MapSpot { x, y }` 瓦片坐标，17–26 个/关）；所有点与 HUD 覆盖区、英雄卡片、技能按钮、波次预告互不重叠（E2E 对极端点位做环形菜单出屏检查）。
- **触屏命中宽容（V1.1）**：`finger = pointerType !== 'mouse' || compact`；空石台判定半径 32（鼠标 22），点已有塔用 `nearestTower(x, y, 12)`（鼠标 0），点英雄判定半径 30（鼠标 22），因此手指稍偏也能点中目标。判定顺序固定为「空石台 → 已有塔 → 英雄 → 空地移动英雄」，与 V1.0 的桌面逻辑一致。点击只接受世界区域（`0 ≤ x ≤ 960, 0 ≤ y ≤ 480`），宽屏两侧延展出来的装饰带不响应移动指令。

### 4.2 升级与专精
- `upgrade(spot)`：`level < 4` 时按 `levels[level].cost` 扣费并 `level++`；Lv4 后 `upgrade` 不可用，改由 `specialize(spot, specId)` 二选一支付 `spec.cost`（`spec = specId`），此后 `maxLevel` 为真。
- 升级/专精后刷新塔属性（伤害、射速、射程、士兵属性、溅射、灼烧等，见 `getTowerStats`）；`totalSpent` 累加；专精时写统计 `specsBuilt++`。
- 兵营升级/专精会按新属性刷新存活士兵（阵亡者按新上限复活）。

### 4.3 索敌与攻击
- 索敌范围：以塔为圆心 `range × (1 + 0.05×鹰眼瞭望)`；**优先选择路径进度最靠前（最接近终点）**的敌人；火炮/法师可攻击范围内任意可命中敌人（火炮不能打飞行）；兵营无远程武器。
- 冷却结束且有目标时发射投射物（`multiShot=2` 时并排两发；`critEvery` 计数到达时 `critMult` 倍伤害）；投射物按 `projSpeed` 飞向目标当前位置（炮弹为抛物线并在落点结算 `splash`）。
- 命中：兵营不产生投射物；近战/敌人在攻击间隔内由士兵结算伤害。

### 4.4 士兵与阻挡
- 每个兵营在 `build/upgrade/specialize` 时生成 `count` 名士兵，站位于石台朝向道路的集结点（塔位向最近路径点方向偏移）。
- 士兵状态机：`idle`（集结点待命）→ `move`（追向 `leash` 范围内可拦截的地面敌人）→ `attack`（进入攻击间隔循环）→ 目标死亡/超出拉力后返回；`dead` 后 `respawnTimer` 计时（7–9 秒，专精 6 秒）复活满血。
- 被拦截的地面敌人停下与士兵互殴；每个敌人同时只被一名士兵锁定（避免堆叠）；远程敌人停在射程内攻击士兵/英雄；飞行单位忽略士兵。
- 士兵属性 = `SoldierDef × (1 + 0.08×铁血操练)`（生命与攻击），圣殿骑士与狂战士套用各自专精基础值。

### 4.5 出售
`tower.totalSpent`、清空塔与士兵、返还 70% 金币、播放 `sell` 音效与烟尘；若该塔被选中则关闭塔面板。

## 5. 敌人系统

- 定义字段：`hp, speed, armor, mr, dmg, attackInterval, gold, flying, ranged, heal, slam, summon, enrage, scale, livesCost, boss, region, lore/hint`。
- **远程近战**：沿路径前进，遇阻挡者停下按其攻击间隔造成物理伤害（大师伤害受困难 `dmgMult` 影响）。
- **远程**（萨满、掷斧手、幼焰龙）：射程内有士兵/英雄时停下，按其 `ranged` 间隔发射投射物（魔法/物理，可被护甲/魔抗减免）。
- **治疗**（雾苔祭司）：每 `interval` 秒治疗半径内生命比例最低的最多 `maxTargets` 名受伤友军 `amount` 点。
- **飞行**（暗夜蝠、幼焰龙）：沿路径飞行，不被士兵/英雄阻挡，火炮塔无法以它们为目标；弓箭塔、法师塔、英雄可命中飞行单位，其中**弓箭塔对飞行单位额外造成 30% 伤害**（专职防空）。
- **重甲/双抗**（铁甲兽人、符文石魔、瓦尔加、莫尔葛）：通过 `armor/mr` 筛选有效输出手段。
- **首领**：
  - `slam`：首次 `firstDelay` 秒后每 `interval` 秒对半径内士兵与英雄造成范围伤害并眩晕 `stun` 秒。
  - `summon`：首次 `firstDelay` 后每 `interval` 秒召唤 `count` 只 `type`，总量上限 `maxTotal`。
  - `enrage`：生命 ≤ 30% 时触发一次震地并进入狂暴（攻击间隔与伤害提升约 20–25%，受击闪红）。
  - 首领死亡发放 `gold`、记入 `bossesSlain`；首领出场时发出 `bossEnter` 事件（横幅 + 入场音效）。
- **状态**：`burn`（灼烧，刷新不叠加；首领吃满时长）、`stun`（眩晕，覆盖取最长）、受击闪白（`hitFlash`）、治疗光效。

## 6. 英雄系统（V1.3：四位守火人）

- 每位英雄的开局属性（`battle.ts` 创建英雄时）：`maxHp = round((def.hp + meta.hp) × heroHpMult)`，`dmg = (def.dmg + meta.dmg) × heroDmgMult`；`meta = heroMetaBonus(heroMeta.level)`（局外等级每级 +9 生命 / +1.5 攻击），`heroHpMult / heroDmgMult` 来自科技「不灭意志」「圣焰之刃」。局内升级时 `maxHp += def.hpPerLevel`、`dmg += def.dmgPerLevel`。
- 移动：玩家点击地面设置目标点，英雄以各自 `def.speed` 直线移动（不阻挡敌人，不受地形阻挡）；到点停下。触屏点按同样生效（触屏/紧凑下英雄自身命中半径 30，点英雄卡或点英雄本体都会选中；其余位置点按即移动）。
- 自动攻击：
  - `attackType === 'melee'`（亚瑟）：`range` 内路径进度最靠前的敌人，按 `attackInterval` 造成物理伤害；
  - `attackType === 'ranged'`（莱拉 / 塞拉 / 莉薇娅）：以 `projSpeed` 发射 `heroShot` 投射物（按 `heroId` 选择样式），可命中飞行单位（`flyHit`），**不阻挡、不参与地面阻挡**；塞拉命中时对 `splash` 半径内敌人造成溅射；
  - 莉薇娅 `auraHeal`：每 `interval` 秒治疗 `radius` 内生命比例最低的受伤士兵 `amount` 点。
- 经验与升级：对敌造成伤害与击杀获得经验；`xpNext = 60 + 40×(等级−1)`，局内最高 10 级；升级提升生命上限与攻击并回满生命。
- 主动技能（Q）：`skillKind` 分四种——`slash`（亚瑟：半径 84，`dmg×2.6` 真实伤害 + 点燃 18/秒×3 秒 + 回复 18% 最大生命，冷却 22 秒）、`volley`（莱拉：半径 118，`dmg×2.0` 物理伤害 + 眩晕 1 秒，含飞行，回复 10%，冷却 20 秒）、`nova`（塞拉：半径 108，`dmg×3.0` 魔法伤害 + 眩晕 1.6 秒 + 点燃 22/秒×3 秒，回复 12%，冷却 24 秒）、`sanctuary`（莉薇娅：半径 132，`dmg×1.8` 魔法伤害 + 治疗范围内士兵 35% 最大生命 + 回复自身 30%，冷却 26 秒）；释放即进入冷却（无需命中目标）。
- 阵亡：生命归零 → `alive=false`、`respawnTimer=def.respawn`（11–13 秒）；在出生点后方圣火满血复活（若战斗已结束则不复活）。
- 局外成长：结算按 `heroXpReward(victory, difficulty, levelIndex)` 发放经验到**当前出战英雄** `save.heroes[battle.hero.def.id]`（`addHeroXp(save, xp, id)`）；`heroXpToNext(lv)=140+(lv−1)×90`，上限 12 级；每级 +9 生命 +1.5 攻击；`save.hero` 始终镜像 `save.heroes[save.activeHero]`。
- 切换与解锁：`isHeroUnlocked(save, id)` 按区域通关判定（亚瑟初始；莱拉＝翠绿边境；塞拉＝霜铁要塞；莉薇娅＝烬火王庭）；`setActiveHero(save, id)` 切换当前英雄并同步镜像，未解锁 / 不存在的英雄不可选中。

## 7. 全局技能

| 技能 | 数据 | 实现要点 |
| --- | --- | --- |
| 圣火援军（W） | `GUARDIAN_BASE{count:3, hp:160, dmg:19, armor:5, attackInterval:0.85, life:18, leash:112, speed:104}`；冷却 58s，开局 14s | 在目标点（限制在世界范围内）生成 3 名 `guardian` 士兵，持续 `18 + 3×科技等级` 秒，攻击 ×`(1+0.1×科技等级)`，倒计时结束消散；可放在任意地面点，但只有拉力范围内有敌人时才会拦截；多次释放可叠加存在 |
| 陨星审判（E） | `METEOR_BASE{dmg:430, fallDelay:1.1, burnDps:26, burnDur:3, stun:1.0}`；冷却 42s，开局 10s | 进入瞄准 → 点击目标点 → 落点出现预警圈与 1.1 秒下坠过程 → 落地对半径 74（对首领 +10）内所有敌人（含飞行）造成 `430×(1+0.15×等级)` **魔法伤害**、眩晕 1 秒并点燃 3 秒；冷却 = `max(20, 42−2×等级)` 秒；记录单次最大命中数 |

- 冷却在 HUD 按钮上以扇形遮罩与秒数显示；开局冷却避免开场即用。
- 瞄准状态：`Game.targeting = 'guardian' | 'meteor' | null`；点击地面确认、`Esc`/右键/再次点击按钮取消；触屏同样为点按两次（技能按钮 → 目标点）。

## 8. 结算与进度

### 8.1 星级
`calcStars(lives, maxLives)`：`lives<=0 → 0`；`lives>=maxLives → 3`；`lives>=ceil(0.6×maxLives) → 2`；否则 1。`maxLives = level.lives + 2×守备结界等级`。

### 8.2 结算流程（`finishBattle`）
1. 计算星级、是否首次通关（该难度此前未 `cleared`）。
2. 更新 `save.levels[id][diff]`：`cleared`、`bestStars=max`、`bestLives=max`、`plays++`；胜利时 `wins++`，三星 `perfectClears++`，困难 `hardClears++`。
3. 发放**王国金币**（仅胜利时发放，公式 `kingdomGoldReward(levelIndex, diff, stars, firstClear) = round((22 + 关卡序号×6 + 星级×8 + 困难(26 + 序号×4)) × (首次通关 ? 1.6 : 1))`）。
4. 发放**英雄经验**：胜利 `40 + 关卡序号×12 + 困难 25 + 星级×12`；失败 `8 + min(20, floor(击杀数 / 30))`；由 `addHeroXp(save, xp, battle.hero.def.id)` 记入当前出战英雄的 `save.heroes[id]`，并同步 `save.hero` 镜像；结算面板显示该英雄名称与经验增量。
5. 更新 `stats`（kills、goldEarned、soldierKills、heroKills、heroSkillKills、meteorsCast、guardianCasts、bestMeteorHits、bossesSlain 等）与 `codex`（合并本场 `battle.discovered`，敌人首次生成时即被记录）。
6. `evaluateAchievements(save, summary)` 返回本次新解锁成就并发放奖励金币。
7. `writeSave(save)` 落盘；展示结算面板（胜利/失败配色、统计明细、新成就、下一关/重试/地图）。

### 8.3 解锁
- 关卡：区域内顺序解锁；区域首关要求上一区域 3 关普通全通（`verdant → frostforge → ember → dragonpeak → crown → longnight`）。
- 英雄：区域全部普通通关后解锁对应英雄（见 §6；`isHeroUnlocked`），名册实时显示已招募数量与解锁条件。
- 困难难度：该关 `normal.cleared === true` 才可进入（界面锁定 + 逻辑回退双保险）。
- 世界地图读取存档实时刷新：锁定关卡显示锁标，未解锁区域灰化并显示「通关上一章解锁」，困难按钮在未满足条件时显示「🔒 通关普通难度后开放」。

## 9. 科技、成就、图鉴与编年史

- **科技树**：12 项（防御塔分支 5 项、英雄与技能分支 4 项、王国分支 3 项），分支 `tower / hero / kingdom`；`techCost` 给下一级价格，`techLocked` 检查前置；购买时校验等级上限、前置与王国金币，扣款、`tech[id]++`、`applyTech()` 写入当前存档并保存；不涉及战斗内即时生效以外的逻辑（科技只在下一场战斗/下一次读档应用，进入战斗时已应用）。
- **成就**：24 项（V1.3 新增 `a_companions / a_hero_max / a_lore / a_act5 / a_act6 / a_veteran / a_iron`；`a_allstar` 改为 54 星；`a_codex` 收录 18 种）；每项含 `check(save, last?)` 与 `progress`；`evaluateAchievements` 只对尚未解锁项判定，解锁即写入时间戳并加王国金币；结算后与打开成就页时均可触发检查。
- **图鉴**：24 条（18 常规 + 6 首领）；`save.codex` 存敌人 id；`Battle` 在敌人首次生成时加入 `seen`，结算时合并入 `save.codex`；图鉴页展示未解锁剪影与已解锁详情。
- **世界编年史（V1.3）**：30 条 / 4 分类；`loreProgress(save)` 返回 `{ got, total, byCat }`，`unlockedLore(save)` 返回已解锁条目；未解锁条目显示「？？？」与 `how` 线索，解锁显示标题、副标题与分段正文（按 `\n\n` 切段）。打开编年史、通关或招募后实时重算，不需要额外存档字段（完全由 `save` 派生）。
- **章节过场（V1.3）**：`eligibleCutscenes(save)` 按区域通关进度与 `seenStory` 计算「已触发」过场；`pendingCutscene(save)` 返回第一条已触发且未看过的过场（无则 `null`）；`markCutsceneSeen(save, id)` 去重写入 `save.seenStory`；回放入口只对 `isCutsceneUnlocked` 为真的过场开放。

## 10. 教学、引导与「一眼看懂」提示（V1.1 强化）

- **分步教学浮条**：首次进入 l1 且 `save.tutorialDone=false`、`waveIndex < 4` 时，HUD 底部显示教学浮条，按状态推进并对下一步要点的按钮加 `.hint-pulse` 脉冲高亮（`pulse: '' | 'call' | 'heroSkill' | 'guardian'`）：
  1. 无塔（`pulse: ''`）：「点击战场上发光的 **＋ 石台**，在环形菜单里建造第一座防御塔。推荐先建 **弓箭塔**（对飞行敌人 +30% 伤害）。」
  2. 塔 1–2 座（`pulse: ''`）：「再建 1~2 座塔：**剑士兵营**（80 金）会派出士兵阻挡地面敌人，**法师塔**（100 金）克制重甲敌人。」
  3. 准备阶段 / 待开波（`waveIndex < 0`，`pulse: 'call'`）：「防线已就绪！点上方 **「提前开波」** 可立刻召唤敌人，并按剩余倒计时奖励额外金币（最多 +12）。」
  4. 前两波（`waveIndex < 2`，`pulse: 'heroSkill'`）：「点击 **战场地面** 即可指挥英雄亚瑟移动；点左下角 **「圣焰斩」**（Q）造成范围真实伤害并回复生命。」
  5. 之后（`pulse: 'guardian'`）：「左下角两个全局技能：**圣火援军**（W）空投 3 名守卫拦路，**陨星审判**（E）范围伤害 + 眩晕。点击已建的塔可升级、专精（4 级）或出售。」
- **引导石台高亮**：`Game.guideSpotFor(b)` 在 `l1 && !save.tutorialDone && waveIndex < 4 && towers.length < 3` 时，取第一条路径 32% 处最近的空石台索引（否则 `null`），随 `ViewState.guideSpot` 交给渲染器；渲染器在该石台画脉冲金环（半径 `17 + sin(t×5)×2.4`）与上下弹跳箭头，建满 3 座塔或进入第 4 波后消失。
- **空场提示条 `#hint-bar`**：当 `!over && !paused && idle（无菜单选中）&& (waveIndex < 2 || !save.tutorialDone)` 时显示三枚步骤标签「点 **＋ 石台** 建防御塔」「点 **塔** 升级 · 专精 · 出售」「点 **地面** 指挥英雄」；`pointer-events: none`，居中偏右位于英雄卡右缘与技能坞左缘之间，紧凑布局下贴底、教学浮条在其上方。
- **按钮自解释**：HUD 四键为「图标 + 中文标签」（☰ 菜单 / x1 倍速 / ♪ 音效 / ⏸ 暂停）；英雄技能副标题「灼烧回血」；全局技能副标题「召唤守卫」「范围眩晕」，待施放时改为「点击战场施放」；冷却遮罩覆盖整张技能卡。
- **暂停面板按钮图例**：`<details class="pause-legend">` 折叠面板「这一屏的按钮分别是干什么的？」，`buildLegend()` 生成 11 条说明：守备之火（左上）、金币（左上）、波次 / 提前开波、＋ 石台、已建防御塔、英雄卡（左下）、Q 圣焰斩、W 圣火援军、E 陨星审判、右上按钮（☰ / 倍速 / ♪ / ⏸）、底部提示条。位于面板按钮下方，展开不影响「继续战斗」可见。
- **世界地图「▶ 推荐」徽章**：`renderMap` 取第一个「区域已解锁、关卡已解锁、普通未通关」的关卡（`recommended`），在关卡卡片 `.level-flags` 行内追加 `<span class="next-badge">▶ 推荐</span>`（title「推荐下一战：从这里继续」）。
- 「跳过教学」按钮立即设置 `tutorialDone=true` 并保存；完成 l1 后同样自动置位。
- 每关地图简报包含军师提示与敌情预报；操作说明可在主菜单与暂停面板重复查看（帮助弹窗新增「手机游玩」说明）。

## 11. 设置与音频

- 设置项：音乐音量（0–100）、音效音量（0–100）、静音、伤害数字显示、速度（1×/2×/3×，战斗中用倍速按钮或 F 切换）。
- `AudioEngine.setVolumes(music, sfx, muted)` 实时更新 `GainNode`；存档 `settings` 持久化并在启动时应用。
- 音效事件映射：建塔 `build`、升级 `upgrade`、出售 `sell`、金币 `coin`、箭矢 `arrow`、剑击 `sword`、魔法 `magic`、爆炸 `explosion`、死亡 `death`、首领入场 `boss`、波次 `wave`、技能 `heroSkill/meteorFall/meteor/guardian`、治疗 `heal`、升级 `levelup`、漏怪 `leak`、错误 `error`、胜利 `victory`、失败 `defeat`、界面 `click/click2/page/unlock/hit`。
- 音效播放按类型做 50–80ms 节流（`throttled(name, minGap)`），避免同帧大量死亡/金币音效叠加爆音或淹没主音效。

## 12. 错误处理与降级

- 启动失败（如浏览器不支持 Canvas）：`boot()` 捕获异常，`#boot` 显示「点火失败」与刷新提示。
- `localStorage` 不可用（隐私模式/配额满）：`storage()` 回退到内存 Map，游戏仍可运行但刷新不保留。
- 存档损坏：`loadSave` 捕获 JSON 解析错误返回默认存档；字段类型错误被清洗，不会导致启动崩溃。
- 资源缺失：全部资源程序化生成，无 404 风险；`public/` 仅有 favicon 与 OG 图，缺失不影响游戏运行。
- 结算只执行一次（`resultShown` 标志），避免重复加金币/经验。

## 13. 移动端视口、紧凑布局与全屏（V1.1）

### 13.1 视口计算（`Game.computeScale`）
- `vw / vh` 取 `#viewport` 去掉安全区内边距后的可用宽高；`k = min(vw / 960, vh / 540)`；`#stage` 以 `--k: k` 做 CSS 缩放。
- **宽屏延展**：当 `vw / vh > 960 / 540 + 0.01` 时，`viewW = clamp(round(vw / k), 960, 1760)`，`offX = (viewW − 960) / 2`；否则 `viewW = 960`、`offX = 0`。`--vw: viewW` 让 `#stage` 实际宽度变为 `viewW × k`，高度恰好为 `vh`（除非触发 1760 上限）。
- **紧凑标记**：`compact = vh <= 580`；`document.documentElement.classList.toggle('ui-compact', compact)` 与 `toggle('force-rotate', innerHeight > innerWidth)`。
- 触发时机：初始化、`window.resize`、`orientationchange`（延迟 120ms）、`visualViewport.resize`。
- **指针换算**（`toWorld`）：`sx = ((clientX − rect.left) / rect.width) × viewW − offX`，`sy = ((clientY − rect.top) / rect.height) × 540 − 60`；`rect` 为 `#stage` 的包围盒。环形菜单的 `place()` 同样加 `offX`。

### 13.2 各屏幕形态的行为
| 形态 | viewW / offX | compact | 布局要点 |
| --- | --- | --- | --- |
| 桌面 16:9 及更窄（如 1280×720、1366×768、1920×1080） | 960 / 0 | 否（高度 > 580） | 与 V1.0 完全一致 |
| 手机横屏（如 932×430、844×390） | ≈1170 / ≈105 | 是 | 舞台铺满无黑边；HUD 54×52、技能 74×88、环形菜单 70 设计像素、提示条贴底；暂停/结算面板按真实像素显示 |
| 平板横屏（高 > 580） | 按比例（如 1024×768 为 960/0） | 否 | 沿用桌面布局，弹窗按真实像素 |
| 竖屏（宽 < 高） | 任意 | 视高度 | 显示「请横屏游玩」；`force-rotate` 存在时 `updateBattle` 不推进战斗（`blocked`） |

### 13.3 全屏与横屏锁定
- `canAutoImmersive()`：`matchMedia('(pointer: coarse)').matches && !navigator.webdriver`，即真实触屏设备才自动全屏，桌面与自动化测试环境不触发。
- `enterImmersive()`（在 `startLevel` 中调用）：未全屏则 `document.documentElement.requestFullscreen({ navigationUI: 'hide' })`；随后 `screen.orientation.lock('landscape')`。所有 Promise 拒绝与异常均静默忽略。
- `toggleFullscreen()`：已全屏 → `exitFullscreen()`；否则 `requestFullscreen` 成功后再 `lock('landscape')`。通过 `UIApi` 供暂停面板（`pause-fullscreen`）与设置弹窗（`btn-fullscreen`）调用。
- 全屏切换后浏览器会触发 `resize`，布局由 `computeScale()` 自动重算，无需额外处理。
