# 更新日志（CHANGELOG）

本项目遵循语义化版本；存档结构版本记录在 `src/core/save.ts` 的 `CURRENT_VERSION` 中，目前为 `2`。

---

## [2.1.0] — 2027-01-02 · 余烬之外：第十三章、剧情重写、像素徽章与试炼成就

> 存档兼容：`CURRENT_VERSION` 仍为 `2`。只新增关卡（l37–l39）、编年史条目（60 → 66）、成就（48 → 57）与圣物（24 → 27），全部由 `mergeDefaults` / `migrateSave` 自动补齐，不重置任何既有进度。

### 新增 · 第三部「余烬之外」第十三章「余烬泽野」（3 关）
- 新区域 `mire`（余烬泽野，解锁条件：通关「星陨天穹」），3 张新地图 `m37 雾沼浅滩` / `m38 回声泥沼` / `m39 回声之喉`（主题 `swamp`，35 个建塔点，后两关双路）。
- 新关卡 `l37`–`l39`（10 / 11 / 12 波），复用第三部敌人并组成新波次；终局首领 **回响之喉·墨迦 `boss13`** 在 l39 连续两波登场（投影 + 本体）；`BEYOND_HP` 调平倍率 `{ l37: 0.95, l38: 0.9, l39: 0.78 }`，普通/困难平衡矩阵全部通过。
- 章节横幅：`farArt.ts` 新增 `FAR_SCENES[12]` 与 `motif: 'mire'`（枯树、半沉石拱、喉裂余烬光、水线与 `boss13` 小像），沿用程序化像素绘制，不新增图片资源。
- 新编年史 6 条（`ch_mire` / `w_beyond` / `w_echo_mire` / `f_morga` / `s_echo_oath` / `s_thirteenth`，共 66 条）；新圣物 3 件（`r_mire_fang` / `r_mire_flag` / `r_morga_echo`，共 27 件）；新成就 9 项（`a_act13` / `a_mire_boss` / `a_beyond_all` 与 6 项试炼成就，共 57 项）。

### 重写 · 剧情理顺与扩写
- 统一时间线：三百年前借火与十二远火；三十年前欧文补全《熄火弥撒》；二十年前守誓骑士团清洗、九岁艾德蒙加冕、瓦尔莫摄政；三年前圣座密令召回北境军团、旧王庭大火、王室南迁白金王都。修正 `lore.ts` 中「三年/三十年/三百年」与旧王都/白金王都的混用，以及「十二座远火 vs 六座重燃」的数目矛盾（王都母火 + 六座重燃 + 一直亮着的五座 = 十二座）。
- 全部 14 段过场重写、逐段扩写（每段 8–14 行，新增 `cs_act13《余烬之外》`）；`cs_act2` 改由莱拉接引，战死角色不再在第三部开口；新说话人 `墨迦`（回响之喉）配 `enemy:boss13` 像素立绘；`STORY_ART` / `SPEAKER_PORTRAIT` / `CHAPTER_NAMES`（第十三章）同步扩展。
- 结果面板终章横幅分级：l18「第一缕晨光」、l36「远火长明」（`farFinale`）、l39「余烬之外」（`finale`）；主菜单通关状态与「重温终章」按最新进度切换（`cs_finale` → `cs_finale2` → `cs_act13`）。

### 新增 · 像素徽章美术（不再只是一个字）
- 新模块 `src/ui/achArt.ts`：34 个手绘 10×10 像素矩阵图标（火、盾、锤、书、骷髅、星、剑、叶、雪、冠、陨、卫、骑、兵、金、辉、伴、卷、夜、战、潮、阳、晶、云、器 + 余烬、回响、长明、试炼、泽野、星阶、万王、无尽、三重），以 `2D canvas → dataURL` 输出，CSS 用 `image-rendering: pixelated` 保持硬边像素。
- 成就殿堂 `achievementsBody` 由单字 glyph 改为 `<img class="ach-icon">`，未达成灰度、达成后保留彩色并带光晕；新成就带「试炼 / 余烬之外」标签。
- 试炼面板 `trialsBody`：每场试炼新增 64×64 带强调色描边的像素勋章（`bog` / `astral` / `king`），卡片改版为「勋章 + 标题 + 描述 + 记录 + 试炼成就 + 进入按钮」；新增试炼成就总进度条与各试炼专属成就（图标 + 进度/已达成）；`TrialDef` 增加 `emblem` 字段。
- 试炼成就（6 项）：`a_trial_first` 试炼初试、`a_trial_bog` 泽野的回声、`a_trial_astral` 星阶登顶、`a_trial_bossrush` 万王加冕、`a_trial_waves` 无尽行者（任一无尽 12 波）、`a_trial_triple` 三重试炼（3/3）。
- 阈值同步：`a_allstar` 117 星、`a_hard_all` 39 场、`a_codex3` 63 种、`a_lore4` 66 条、`a_relic_all` 27 件。

### 流畅度与交互打磨
- 过场支持键盘：`空格 / Enter / → / PageDown` 下一句、`← / Backspace / PageUp` 上一句、`Esc` 跳过；新增「◂ 上一句」按钮与快捷键提示；当前句 `story-enter` 淡入上移动效。
- 弹窗 / 结果面板 / 径向建造菜单加入轻量入场动画（`overlayIn`、`modalIn`、`radialIn`），`prefers-reduced-motion` 下自动关闭。
- 帮助与制作信息全量更新（13 章 / 39 关 / 66 编年史 / 14 过场 / 27 圣物 / 57 成就 / 3 试炼 / 6 塔 1–6 快捷键）；暂停图例「4 种防御塔」改为「6 种防御塔」。
- 章节条 13 格改为 7 + 6 两排（`.chapter-chips` 7 列），932×430 手机横屏不溢出；主菜单副标题、状态条、地图章节状态与 `.lore-item` 计数同步。

### 测试
- `tests/core.test.ts`：13 区 / 39 关 / 14 过场 / 66 编年史 / 57 成就 / `l39` 两波 `boss13` / `mire` 解锁链。
- `tests/story.test.ts`：13 章 × 3 关、14 段过场顺序与 `cs_act13` 触发、66 条编年史。
- `tests/balance.test.ts`：39 关普通/困难全矩阵通过（无 meta 普通全胜、困难半成长全胜、零 meta 困难 l5 起全败、8 塔容错、mono/heroOnly/passive 约束不变）。
- `tests/v2.test.ts`：新增「每个成就图标与试炼勋章均有像素图稿」「试炼成就按 `save.trials` 解锁」测试（16 项）。
- `e2e/game.spec.ts`：39 关 × 双难度全量通关扫描、57 成就图标为 `<img>`、27 圣物、66 编年史、3 枚试炼勋章、13 章章节条与第 13 章横幅、过场键盘翻页、余烬之外终章重放；全套 22 项通过。
- 截图：`docs/screenshots/v2_1-*.png`（主菜单、余烬泽野地图、试炼面板、成就殿堂、第十三章过场、932×430 小屏）。

---

## [2.0.0] — 2027-01-02 · 余烬之外：内容翻倍与机制纵深

> 存档兼容：`CURRENT_VERSION` 仍为 `2`，旧档直接可用。`SaveData` 只新增 `trials: Record<string, TrialRecord>`（`defaultSave()` 显式置空；`migrateSave` 仅保留 `TRIAL_IDS` 中的合法记录、clamp 数值），不重置任何既有进度。

### 新增 · 第三部「余烬之外」内容
- **防御塔 4 → 6 系，基础形态 16 → 24、专精 8 → 12（共 36 种塔形态）**：
  - **霜语塔 `frost`**（90 金，快捷键 5）：寒霜弹减速（25% → 40%），L3 起溅射；专精 **冰川尖塔 `glacier`**（每第 4 发冻结 1.2 秒并溅射）、**碎冰棱阵 `shard`**（三连发，对已减速目标伤害 ×1.4）。
  - **战鼓塔 `banner`**（110 金，快捷键 6）：不攻击，常驻光环为范围内友方塔提供攻速/伤害加成与周期金币；专精 **龙旗战鼓 `warbanner`**（攻速 +45%、伤害 +25%、击杀赏金 +2、每 6 秒 8 金）、**圣所 `sanctum`**（为友方塔附加灼烧 12/秒与破甲 4）。
  - 塔间协同：战鼓光环（`computeAuras` 取近邻最大值）→ 霜语减速 / 碎冰特攻 / 冻结 → 火炮与灼烧集火；数据全部落在 `src/data/towers.ts` 的 `TowerSpecDef`。
- **敌人 48 → 63（新增 12 常规 + 3 首领）**：泥沼獠牙、雾沼潜影（隐身相位）、泥沼守旗人（守护光环 `ward`）、回响祭司（治疗）、发条卫兵（符文护盾）、熔炉骑士（狂暴）、爆破工虫（死亡分裂）、爆裂余烬、焰灵（飞行+隐身）、圣环斗士、虚空传令使（远程+光环）、余烬领主（护盾回复）；首领 **回响之喉·墨迦 `boss13`**、**熔心机神·奥格姆 `boss14`**、**初火之影·埃忒恩 `boss15`**。引擎接入护盾（先盾后血、可回复）、隐身（近塔/近英雄/被拦截显形，渲染半透明）、守护减伤光环（`wardFactor`）、死亡分裂、破甲（`shred`）等全新机制。
- **余烬试炼（长期内容）**：`src/data/modes.ts` 新增 3 个试炼关卡（索引 100–102）——**回响泽野**（沼泽无尽，24 波，通关 l16–l18 解锁）、**星陨长阶**（星穹无尽，24 波，通关 l34–l36 解锁）、**万王回廊**（15 连战 Boss Rush，boss1–boss15 依次登场，通关 l34–l36 解锁）。主菜单/世界地图新增「⚔ 余烬试炼」入口（`btn-trials` → `trial-card-*` 弹窗），独立记录 `trials[id] = { bestWave, cleared, bestTime, runs }`，结算面板新增试炼横幅（`result-trial`），试炼奖励王国金币与英雄经验但不写入主线关卡记录。
- **渲染**：`src/render/towers.ts` 新增霜语塔 / 战鼓塔 4 级 + 双专精像素精灵；`src/render/actors.ts` 新增 15 个敌人/首领的外观配置；`renderer.ts` 新增隐身半透明、符文护盾条、守护小旗、战鼓光环范围环、霜语环与 `frost` 冰弹特效。
- **音频**：`frost` 冰晶音效（三连下滑音）。
- **UI**：建造径向菜单 6 项（`1–6` 快捷键），塔详情卡展示减速 / 对减速特攻 / 冻结 / 光环 / 产出等新词条，帮助文案同步为「六种防御塔」。

### 测试
- 更新 `tests/core.test.ts`（6 基塔 24 形态、63 敌人、新机制存在性）与 `tests/balance.test.ts`（6 塔 / 24 基础形态 / 12 专精）；新增 `tests/v2.test.ts` 15 项（霜语减速 / 冻结 / 碎冰特攻、战鼓光环 / 产金 / 双专精、护盾 / 护盾回复 / 隐身 / 守护减伤 / 分裂、试炼定义与 Boss Rush 覆盖、真实引擎跑试炼、试炼存档往返与清洗）。
- e2e 图鉴数量断言更新为 63；`npm run typecheck`、`npx vitest run`、`npm run build` 通过。

---

## [1.7.0] — 2027-01-02 · 美术 v2：统一像素骨架、全量重画

> 存档兼容：无结构变化。仅改动美术与渲染层，不新增图片资源。

- 新增 `src/render/rig.ts`（`Pen`、扩展色带、`MET` 五档体型、`drawBiped` 4 帧行走骨架）；48 敌人 / 12 首领 / 6 英雄 / 7 士兵全部按统一骨架重画。
- 24 塔形态改为 34×44 原生像素塔精灵（2× 显示），4 帧动画；单位整体缩小（士兵 / 普通敌人 1.25×、英雄 1.35×、首领 1.5×），贴近《王国保卫战》式战场比例。
- 立绘、章节插画、主视觉与封面保持原版不动。

---

## [1.6.0] — 2027-01-02 · 美术统一：战斗画面像素语言归一

> 存档兼容：`CURRENT_VERSION` 仍为 `2`，无存档结构变化。仅改动渲染层（`src/render/renderer.ts`），无新增图片资源；新增文档 `docs/ART_STYLE_BIBLE.md`（Ember-24 色板、总纲提示词、验收清单）。

### 改动
- **硬边像素阴影与圆环**（`pxDisc` / `pxRing`）：敌人、塔、士兵、英雄的地面接触阴影与所有标记环（选中环、光环、守护者计时环、狂暴环、重生环、教程指引环、射程环、空石台符印）统一改为 2px 网格逐行硬边椭圆，去掉 Canvas 抗锯齿圆弧，与精灵同属一套像素语言。
- **空石台符印**：由平滑圆环改为「暗色石座 + 硬边符环 + 刻痕十字」，悬停/选中时加一圈金色外环；半径与坐标保持原中心点不变。
- **地形主光与暗角**：删除平滑径向渐变暗角，改为 4px 拜耳有序抖动的左上暖光 → 右下冷影 + 阶梯式暗角（暖光取主题 `palette.tint`，暗影 `#0c0816`），让全图共享左上 45° 主光。
- **地表噪点成簇**：每格 4px 杂点由 2–4 个独立散点改为 1–2 簇成对像素簇（`pixel cluster`），去掉「乱撒的彩纸屑」。
- **道路草缘**：沿每条路径两侧边缘以确定性种子绘制草叶 + 接触阴影（`groundAlt` / `foliageB` + 半透明压边），让道路「长」在地表里而不是贴上去。

### 验证
- `tsc --noEmit` 通过；`vitest` 64 项通过；`vite build` 通过；Playwright e2e 全套通过。
- 实机对比截图（l1 绿野 / l7 灰烬 / l16 熄火之夜）确认新光影与阴影在明、暗、冷三类主题下均可读。

---

## [1.5.0] — 2027-01-01 · 远火篇：体量翻倍、零新增资源

> 存档兼容：`CURRENT_VERSION` 仍为 `2`，V1.0–V1.4 旧存档直接可用。V1.5 只新增 `relics: string[]` 字段（`defaultSave()` 显式置空、`migrateSave` 过滤去重），新增关卡 l19–l36 由 `mergeDefaults` 自动补默认记录，不重置任何既有进度。
> 体量约束：`public/art` 仍为 18 张约 2.0 MB（未新增任何图片资源）；JS 约 505 KB（gzip 169 KB）、CSS 约 82.6 KB（gzip 16.9 KB）；离线单文件 3,335,963 字节（约 3.2 MB，内联 18 张美术）。**内容翻倍而资源体量基本不变**。

### 新增 · 第二部「远火篇」六章 18 关（第 7–12 章 / 第 19–36 关）
- 新区域（`src/data/regions.ts`，`REGIONS` 6 → 12，`unlockAfter` 逐章串联）：
  - **第七章 · 潮声与沉钟 · 潮汐海岸**（`tide`，主题 `tide`）：`l19 贝壳滩`、`l20 沉船湾`、`l21 沉钟楼`（首领 **沉钟领主·阿比索** `boss7`）。
  - **第八章 · 赤沙与孤城 · 赤沙荒漠**（`dune`，主题 `dune`）：`l22 沙脊古道`、`l23 孤城残垣`、`l24 沙海王庭`（首领 **沙海法老·赫普图** `boss8`）。
  - **第九章 · 永冻与霜歌 · 永冻冰原**（`glacier`，主题 `glacier`）：`l25 冰河渡口`、`l26 霜牙谷`、`l27 冰穹之下`（首领 **永冬巨像·凛霜** `boss9`）。
  - **第十章 · 晶光与深渊 · 晶簇秘境**（`crystal`，主题 `crystal`）：`l28 晶簇回廊`、`l29 晶核裂谷`、`l30 晶核之座`（首领 **晶核守卫·棱光** `boss10`）。
  - **第十一章 · 云海与断桥 · 浮空群岛**（`sky`，主题 `sky`）：`l31 断桥云渡`、`l32 雷池浮岛`、`l33 云门`（首领 **雷云领主·飓霆** `boss11`）。
  - **第十二章 · 远火与星穹 · 星陨天穹**（`astral`，主题 `astral`）：`l34 星陨回廊`、`l35 群星之墓`、`l36 蚀星之渊`（首领 **蚀星之母·阿丝特拉** `boss12`，终局两波：半血投影 + 本体）。
- `src/data/maps.ts`：新增 m19–m36 共 18 张地图（每关 16–28 个建塔点）；6 张章末双路图（m21 / m24 / m27 / m30 / m33 / m36）补长 `path2` 并接回主路尾段。
- `src/data/waves.ts`：`l19–l36` 各 10–15 波独立编写；`FAR_HP = { l19: 1.15, l20: 1.15, l21: 1.0, l22: 1.12, l23: 1.0, l24: 1.12, l25: 1.15, l26: 1.05, l27: 1.06, l28: 1.18, l29: 1.1, l30: 0.95, l31: 0.9, l32: 0.85, l33: 0.86, l34: 0.85, l35: 0.96, l36: 0.78 }`；`NEW_BOSSES = { boss7..boss12 }` 不叠乘波次倍率（首领直接在 `enemies.ts` 调）；远火篇 `hard: { hpMult: 1.26, dmgMult: 1.14, goldMult: 0.95, speedMult: 1.02 }`；`autoHardExtra` 新增 `tide / dune / glacier / crystal / sky / astral` 六个主题的困难附加小队。
- `src/core/types.ts`：`RegionId` 增 6 个区域 id。

### 新增 · 敌人 24 → 48（36 常规 + 12 首领）
- `src/data/enemies.ts` 新增 18 种常规敌人：`drowned 溺亡水手`、`siren 潮歌海妖`、`crab 礁甲巨蟹`、`sandguard 沙卫木乃伊`、`scorpion 赤沙巨蝎`、`duskpriest 暮沙祭司`、`icehusk 冰壳行尸`、`frostshade 霜影`、`mammoth 冻原长毛象`、`shardling 晶屑虫`、`gemeye 宝石瞳怪`、`crystalwarden 晶甲卫士`、`harpy 逐风鹰身女妖`、`cloudknight 云海骑士`、`stormcaller 唤雷祭司`、`starling 陨星幼体`、`voidpriest 虚空祭司`、`meteorite 陨星巨像`（基础数值已按新章节曲线下调，desc / hint 同步）。
- 新增 6 位首领：`boss7 沉钟领主·阿比索`、`boss8 沙海法老·赫普图`、`boss9 永冬巨像·凛霜`、`boss10 晶核守卫·棱光`、`boss11 雷云领主·飓霆`、`boss12 蚀星之母·阿丝特拉`。
- `src/render/actors.ts`：24 个新敌人绘制器（小画布，多数 18–30 逻辑像素）+ `ENEMY_SIZE` 增补；怪物图鉴 48 条。

### 新增 · 英雄 4 → 6（`src/data/heroes.ts`）
- **弥拉·潮歌祭司**（`mira`，远程 · 潮咏，`unlockRegion: 'tide'`）：水刃溅射（`splash 40`、`flyHit`、`projSpeed 350`）；技能「潮涌」（`skillKind: 'nova'`，半径 114，270% 魔法伤害，眩晕 1.8s，自愈 14%，冷却 23s）。
- **凯尔·云隼骑手**（`kail`，近战 · 疾风，`unlockRegion: 'crystal'`）：攻速 0.62s、移速 112；技能「裂空连斩」（`skillKind: 'slash'`，半径 88，220% 物理伤害，点燃 20/s × 3s，自愈 16%，冷却 18s）。
- `src/game/battle.ts`：`heroShot` 的 style 判定加入 `mira`（`'orb'`）；`src/render/actors.ts` 新增 `drawMira` / `drawKail` 并注册 `heroDrawers`；英雄名册、简报、战斗 HUD、结算面板均支持 6 人（`已招募 n/6`）。

### 新增 · 圣物阁（`src/data/relics.ts`，24 件圣物）
- 18 件关卡 / 首领圣物（每关一件）：`r_tide_shell 潮声贝铃`、`r_tide_bell 沉钟残片`、`r_tide_pearl 鲛人泪珠`、`r_dune_seal 赤沙封泥`、`r_dune_mirror 残阳石镜`、`r_dune_ankh 法老金符`、`r_glacier_lily 霜歌铃兰`、`r_glacier_fang 长毛象獠牙`、`r_glacier_heart 永冬之心`、`r_crystal_shard 棱光碎晶`、`r_crystal_eye 瞳怪之眼`、`r_crystal_core 晶核之心`、`r_sky_feather 逐风羽`、`r_sky_hammer 雷云之锤`、`r_sky_crown 飓霆之冠`、`r_astral_shard 陨星碎片`、`r_astral_tablet 星碑拓片`、`r_astral_ember 远火余烬`。
- 6 件里程碑圣物：`r_farfire 远火灯芯`（36 关全通）、`r_iron 铁血徽记`（困难 18 胜）、`r_perfect 无瑕星徽`（普通 108 星）、`r_oath 同行者之誓`（6 英雄全齐）、`r_bestiary 万怪图录`（图鉴 48）、`r_chronicle 编年史全卷`（编年史 ≥ 45 条）。
- 纯收藏、无数值加成；四档稀有度 `common / rare / epic / legendary`（凡品 / 珍品 / 秘宝 / 传说）；导出 `RELIC_RARITY`、`RELIC_MAP`、`unlockedRelics`、`relicProgress(save)`、`collectRelics(save)`（同步 `save.relics` 并返回新入阁 id）。
- 存档：`SaveData.relics: string[]`；`src/main.ts` 在 `finishBattle` 的 `evaluateAchievements` 之后、`writeSave` 之前调用 `collectRelics(save)`。
- 界面：`ModalKind` 增 `'relics'`、`UIApi.relicSel`；`src/ui/menus.ts` 新增 `relicsBody(api)`（`.relic-tally` / `.relic-cols` / 6 列 `.relic-grid` / `.relic-card r-<rarity>` / `.relic-detail` / `.relic-how`；`data-testid="relic-<id>"`、`relic-detail`、`relic-how`）；地图头部新增「❖ 圣物阁」（`btn-relics`，共 8 个入口）；主菜单新增圣物统计 chip（`chip-relics`）。
- 结算：`ResultInfo.newRelics`、`midFinale`、`finale`；`src/ui/battleHud.ts` 的 `showResult` 追加「圣物入阁：…」（`data-testid="result-relic"`）。

### 新增 · 故事与世界观翻倍
- `src/data/lore.ts`：30 → **60 条**（章节 12 + 世界 16 + 人物 16 + 秘辛 16）；新增远火、十二远火与十二片土地、沉钟湾、孤城的黄昏、霜歌、晶核如何生长、云门与雷契、星陨与蚀星，人物卡珊 / 弥拉 / 凯尔与六位新首领，以及 `s_mira_song` 等 7 篇远火秘辛。
- `src/data/story.ts`：6 → **13 段**过场，新增 `cs_act7 远火`、`cs_act8 赤沙与孤城`、`cs_act9 永冻与霜歌`、`cs_act10 晶光与深渊`、`cs_act11 云海与断桥`、`cs_act12 远火与星穹`、`cs_finale2 远火长明`（每段 ≥6 句，`cs_act8..11` 各补 1 句）；`SPEAKERS` 新增卡珊 / 弥拉 / 凯尔 / 阿比索 / 赫普图 / 凛霜 / 棱光 / 飓霆 / 阿丝特拉。
- 故事线第二重闭环：`l18` 胜利结算改为 `midFinale`（「✦ 长夜已尽 · 火已归还人间 — 迎接『第一缕晨光』，远方的钟声已经响起」）且「下一关」可见（可继续第七章）；`l36` 胜利结算为 `finale`（「✦ 远火长明 · 六座远火尽数重燃 — 返回世界地图，迎接『远火长明』」）；返回地图自动播放《远火长明》；主菜单进入「远火长明」尾声（`menu-cleared` 文案「✦ 远火长明 · 长夜已尽，六火重燃」；重温按钮按 `cs_finale2` / `cs_finale` 切换）；章节条 12 个（CSS 2×6 网格），`chapterDoneText` 对 `longnight` / `astral` 分别显示「长夜已尽」/「远火长明」。
- `src/ui/menus.ts`：`STORY_ART` 扩至 13 段（`cs_act7:6 … cs_act12:11, cs_finale2:11`）；`SPEAKER_PORTRAIT` 新增 `弥拉 → hero:mira`、`凯尔 → hero:kail`、`阿比索 → enemy:boss7` … `阿丝特拉 → enemy:boss12`、`卡珊 → enemy:starling`；过场画像解析支持 `hero:` / `enemy:` 前缀（`spriteDataUrl(pid, 3)` + `.story-portrait.px` 像素化）；`CHAPTER_NAMES` 12 项；帮助页改为按数据动态生成（区域 / 关卡 / 英雄 / 编年史 / 过场 / 圣物数量与中文数字）；制作名单更新为 V1.5 远火篇。

### 新增 · 成就 24 → 48（科技树沿用 12 项）
- `src/data/achievements.ts`：新增 24 项——六章通关（潮声知音、沙海行者、永冬破冰者、晶光破壁、云海过客、远火守望者）、图鉴与编年史（图鉴大成、万怪图录、拾史者·续、编年史家、全卷通读）、圣物（收藏家、宝库主人、圣物阁主、二十四圣物）、星数（星辉渐满、星辉满堂 108 星）与铁血 / 英雄 / 建造 / 财富系列（远土铁血、铁血满贯、百战不殆、远土同行、千军万马、筑城大师、富可敌国、英雄集结）。
- 科技树不改动：`src/data/tech.ts` 仍为 V1.4 的 12 项 / 3 分支（本轮不铺新系统，增量全部落在关卡、敌人、英雄、圣物、故事与成就）。

### 新增 · 美术（小画布像素 + 零新增图片）
- `src/render/palette.ts` / `ThemeId`：新增 6 套主题 `tide / dune / glacier / crystal / sky / astral`（共 19 套）。
- `src/render/sprites.ts`：`propPaint` 新增 21 个远火篇道具分支（shipwreck / anchor / coral / tidebell / shell / cactus / sandpillar / tent / sunmirror / icespire / snowhut / frozenbanner / prism / crystalarch / gemcluster / floatrock / cloudpillar / skytower / starstele / meteorcore / astralring，共 50 种）。
- `src/render/renderer.ts`：宽屏背景 `kinds` 按主题取用（`tide: coral/shell/anchor/tidebell/rock`、`dune: cactus/sandpillar/tent/sunmirror/rock`、`glacier: icespire/snowhut/frozenbanner/pine/rock`、`crystal: prism/crystalarch/gemcluster/obelisk/crystal`、`sky: floatrock/cloudpillar/skytower/banner/ruinedpillar`、`astral: starstele/meteorcore/astralring/obelisk/crystal`）；`coldTheme` 加 `glacier|sky|crystal`，`darkTheme` 加 `tide|astral`；`farFlowers` 按主题给野花配色。
- 新增 `src/ui/farArt.ts`：远火篇 6 张章节横幅（第七章起）在 **320×132 小画布**上运行时逐像素绘制（天空色带 + 抖动接缝、星点 / 极光 / 天体 / 云带、远近山脊、六种地表、地标：沉钟楼 / 孤城残垣 / 冰穹 / 晶簇巨晶 / 云门与天塔 / 星碑与流星、首领站位），再 ×2 最近邻放大为 data URL 缓存；`hasPaintedChapter(i)` 供 `chapterArtUrl(i)` 在「AI 插画（ch1–6）」与「代码绘制（ch7–12）」之间切换。**不新增任何图片资源**。
- `src/ui/menus.ts`：`LEVEL_ART_IDS` 扩到 36（新增 'drowned'…'boss12'）；`levelArt` 缩放按原图尺寸自适应（`>=40 → 1`、`>=22 → 2`、否则 `3`）；`ACH_GLYPH` 增 `wave/sun/gem/cloud/relic`；主菜单徽章改为「原创像素塔防 · V1.5 远火篇」，`menu-tag` 改为六位守火人 / 十二章，lineup 按 `HEROES` 动态渲染（6 人）。

### 变更 · 平衡（`src/data/waves.ts` / `enemies.ts` / `tests/balance.test.ts`）
- 远火篇 18 关独立 `FAR_HP` 与 `hard` 倍率（见上）；新敌人基础数值下调、desc / hint 同步；`l27 / l30 / l33 / l31–l36` 等波次重写并同步 desc。
- 平衡矩阵扩展为 36 关（6 场景）：普通无成长均衡打法 36 关全通；困难半成长 / 满成长 36 关全通；困难零成长后期全败；单塔 / 被动打法不可通关；`tests/balance.test.ts` 11 项全部通过。旧 18 关倍率未改，旧关卡数值不漂移。

### 测试、脚本与文档
- `tests/core.test.ts`：12 区域 / 36 关 / 48 敌人（36 + 12 首领）/ 48 成就 / 60 编年史 / 13 过场 / 24 圣物 / 6 英雄 / 12 科技；`relics` 旧档兼容与 `collectRelics` / `relicProgress` 用例。
- `tests/story.test.ts`：13 段过场顺序与行数、12 章 36 关结构、60 条编年史、新说话人、双终章与 `cs_finale2`。
- `tests/heroes.test.ts`：6 位英雄机制（含弥拉 / 凯尔技能与解锁）。
- `e2e/game.spec.ts`（22 项全量适配）：36 关 × 普通 / 困难全量实战（`wins >= 72`、`hardClears >= 36`、`seenStory >= 13`，`test.setTimeout(5_400_000)`）、12 章节条 / 12 章翻页、`chapter-7` 不锁、V1.5 圣物阁（`btn-relics` / `modal-relics` / 24 件 / `0/24`→`24/24` / `relic-r_astral_ember` 详情含「远火余烬」）、`img.chapter-art` 远火章幅为 `data:image/png;base64,`、远火终章（`menu-cleared` 含「远火长明」、重温 `cs_finale2` 标题「远火长明」、`chapter-6 → 长夜已尽`、`chapter-12 → 远火长明`、`.next-badge` 0）、`l18` 后 `result-next` 可见、`headFit.tabs = 8`、`fit.chips = 12`。
- `scripts/gen-og.mjs`：徽章「原创像素塔防 · V1.5 远火篇」、新 tag 与 chips（36 怪物 · 12 首领 / 12 章节 · 36 关卡 / 6 位英雄 · 24 圣物 / 60 条编年史 · 13 段过场）；重生成 `public/og-image.png`（918,516 字节）。
- `scripts/build-offline.mjs`：产物改名 `emberguard-v1.5-offline.html`（3,335,963 字节，内联 18 张美术）。
- `scripts/layout-audit.mjs`：地图审计改为 `.chapter-nav / .chapter-chips / .chapter-chip / .level-card` 与章节 pane；弹窗新增 `relics`（`btn-relics`）。
- `scripts/screenshots.mjs`：适配 12 章、6 英雄、`V15_SAVE` 全通档；新增 28-relics、29-main-menu-v15、30-chapter-tide、31-chapter-astral、32–35 远火战场（l19/l25/l31/l36）、37-mobile-relics（共 36 张）。
- `scripts/record-demo.mjs`：6 英雄存档、滚轮切章增加 6 → 7（远火篇锁章预览）→ 6 → 5 → 4。
- `index.html` / `package.json`：`version 1.5.0`、description / og:description 改为 V1.5 文案（十二章 36 关、六位守火人、36 敌人 12 首领、60 编年史、13 过场、24 圣物）。
- 文档：README 与 `docs/*` 全面更新到 V1.5；`docs/business/*` 5 份商务文档与 PDF 更新；`_tools/make_pack.py` 产出 `Emberguard_v1.5_publisher_pack(.zip)`。

---

## [1.4.0] — 2027-01-01 · 典藏版：章节翻页地图、六章插画与立绘、适配 2.0、故事线闭环

> 存档兼容：`CURRENT_VERSION` 仍为 `2`，V1.0–V1.3 旧存档直接可用；V1.4 未改动存档结构（只新增 UI 状态与只读数据），无迁移步骤。

### 新增 · 世界地图章节翻页器（V1.4 核心）
- 世界地图由「18 张卡片平铺在一页」改为**一次只看一章**：`.map-main` 由 `.chapter-banner`（章节插画 + 章节名 / 副标题 / 描述 / 星数 / 状态徽章）、`.chapter-nav`（`chapter-prev` / `chapter-next` 箭头 + 6 个 `.chapter-chip`，`data-testid="chapter-1..6"`）、`.chapter-panes`（6 个 `.chapter-pane`，非当前加 `.hidden`，每章 3 张 `.level-card`，`data-testid="level-lX"`）、`.map-wheel` 提示条组成；右侧 `.brief` 固定为所选关卡简报（`.brief-scroll` + `.brief-foot` 英雄条 / 难度 / 开始战斗）。
- 五种切章方式：**鼠标滚轮**（`.map-main` 上 `wheel`，`passive:false`，380ms 节流 `lastChapterWheel`）、`◀` `▶` 箭头、点章节条、键盘 `←` `→` / `PageUp` `PageDown`（仅地图页、无弹窗时）、手机横向 `pointer` 滑动（> 42px）。
- 锁定章节卡片带 `.locked`、点击只播 `click2` 无动作；`▶ 推荐` 徽章与 `已通关` 标记保留；简报始终跟随当前显示章节（`renderMap` 自动同步 `api.mapChapter`）；`setMapChapter(idx)` / `focusMapLevel(levelId)` 为测试钩子。
- 帮助页新增「世界地图与章节」段；简报英雄条、难度、开始战斗在手机 932×430 下仍全部在视口内。

### 新增 · 六章主题插画与十张像素风立绘
- `public/art/chapters/ch1–ch6.webp`（1280 宽）用于地图章节横幅与过场标题；`public/art/portraits/{arthur,lyra,sera,livia,boss1..boss6}.webp`（512×512）用于英雄名册、章节过场说话人头像、图鉴首领页。
- 新增 `src/ui/artUrl.ts`：`artUrl(rel)` 优先读 `window.__EMBER_INLINE_ART__`（离线单文件注入的 data URL 表），否则 `./art/${rel}`；`applyArtVars()` 把 `--art-keyart` 设为 keyart 的 url（`main.ts` 构造时调用，`.rotate-bg` 使用 `var(--art-keyart, none)`）。
- `src/ui/menus.ts`：`PORTRAITS` 改存相对键、`portraitUrl` / `chapterArtUrl` 统一走 `artUrl`；keyart 走 `artUrl('keyart-main.webp')`；制作名单更新为 V1.4 并说明 AI 生成像素风插画用于界面与宣传。

### 新增 · 界面适配 2.0
- 布局：`#app` 使用 `100dvh`；`#modal-root` 为覆盖视口的绝对定位全屏层（位于 `#app` 内，`inset: 0`、z-index 60、`pointer-events:none`，子层 `auto`）；弹窗 `.modal` 统一最大高度与内部滚动，全部可滚动不裁切。
- 主菜单重做：主视觉满铺 + 左侧标题 / 副标题 / 徽章 / 按钮；新增「全屏」按钮（`btn-fullscreen-menu`）；通关后进入尾声状态（`menu-cleared`、徽章「长夜已尽 · 火已归还人间」、`btn-replay-finale`「重温终章」）。
- 手机竖屏改为专门的引导页（`#rotate-hint`：主视觉背景 + 「EMBERGUARD / 请横屏游玩」+ 「⛶ 全屏并锁定横屏」按钮 `rotate-fullscreen` + `.rotate-phone` 示意），不再是单行提示。
- 新增 `scripts/layout-audit.mjs`：7 种分辨率（1920×1080、1440×900、1366×768、1280×720、1024×768、932×430、844×390）逐一打开主菜单、地图、战斗与全部弹窗，统计元素重叠（跳过父子包含）与超出视口；V1.4 实测全部 0、控制台零报错。

### 新增 · 故事线闭环
- 终章（`l18`）胜利结算追加 `ResultInfo.finale`，`battleHud.ts` 渲染 `.result-finale`（`data-testid="result-finale"`）：「✦ 长夜已尽 · 火已归还人间 — 返回世界地图，迎接『第一缕晨光』」，且不再显示「下一关」。
- `finishStory()` 末尾 `if (this.screen !== 'battle') this.rerender();`：终章过场看完后地图第六章横幅变为「长夜已尽」、`▶ 推荐` 徽章消失；主菜单进入尾声状态（`btn-replay-finale`）。
- 终章过场 `cs_finale 第一缕晨光`（标题「第一缕晨光」、章节「终章」、9 句）与 `cs_act2..6` 全链路自动触发、逐句、跳过、回放均打通（`tests/story.test.ts` 覆盖）。

### 变更 · 美术精修与离线打包
- `src/render/renderer.ts` 地形重绘：4px 网格像素化地表；阶梯状 8px 色块 drift（54 个，alpha 0.09–0.18）；手工表面装饰（草丛 / 野花 / 卵石 / 蘑菇 / 萤光点 / 蝴蝶）；4px 格斑块（water / lava 波纹带、sand 沙纹、ice 裂纹、stone / dark 砖缝、forest / moss 树冠、ash 余烬）；道路改为 2px 量化圆刷 `disc()`（5px 步进）+ 路缘石 + 车辙 + 碎石；重绘 `drawPortal`（石柱 / 拱石 / 符文拱心石 / 紫色漩涡 / 余烬眼 / 火盆）与 `drawKeep`（阶梯基座 / 砖缝 / 金边 / 垛口 / 分层像素火焰），`keepSpots` 记录火心并每帧叠加径向火光与上升火星。
- `scripts/build-offline.mjs` 重写：输入为带 `base: './'` 的相对路径构建（`dist-offline/`），遍历 `art/**/*.webp|png`（18 张）生成 `window.__EMBER_INLINE_ART__` 内联脚本注入 `emberguard-v1.4-offline.html`；单文件约 3.0 MB（3,168,451 字节），`file://` 实测无网络请求、无报错。
- `scripts/gen-og.mjs` 与 `public/og-image.png` 重生成（徽章「原创像素塔防 · V1.4 典藏版」、chips「24 怪物 · 6 首领」「6 章节 · 18 关卡」）。
- `src/style.css`：`.rotate-bg` 改用 `var(--art-keyart, none)`；追加 `.result-finale` 与 compact 媒体查询样式；世界地图章节翻页器、立绘头像、全屏按钮、竖屏引导页样式。

### 测试与交付
- 新增 `tests/story.test.ts`（5 项）：6 区域 × 3 关 = 18、6 段过场顺序与 9 行、终章字段、区域通 2 关不触发 / 3 关触发且只触发一次、多区域同时完成按章排队、说话人有 `SPEAKERS` 颜色与 role、文本非空、编年史 30 条四卷、默认存档解锁 2 条。
- `e2e/game.spec.ts`：适配章节翻页（`focusLevel` 先点章节条再点卡片，全部关卡循环与 `startLevel` 均改走 `focusLevel`）；新增 V1.4 4 项（滚轮 ±120 切章与 380ms 节流、箭头 / 章节条 / 键盘 / 锁定章 / `focusMapLevel` / 简报锁定提示；最后一关通关后的「长夜已尽」结算、终章过场 1/9→9/9、`seenStory` 含 `cs_finale`、横幅与推荐徽章；终章后主菜单 `menu-cleared` / 重温终章 / 帮助 / 制作信息；竖屏 430×932 引导页与 932×430 地图触屏滑动切章）→ 共 22 项。
- 截图脚本 `scripts/screenshots.mjs` 适配翻页器（`pickLevel`）并新增 `27-main-menu-finale.png`、`25-chapter-longnight.png`、`26-mobile-map-932x430.png`（部分旧图重拍），共 27 张；`scripts/record-demo.mjs` 新增地图滚轮切章段（6→5→4 章后进入第 10 关），重录 59 秒演示视频。
- 新增 `docs/business/` 5 份商务文档（一页纸、交付清单与验收说明、授权与合作谈判要点、录屏与评级准备清单、**出售与交付指南**）与 `00_START_HERE.txt` / `启动说明.txt`；`_tools/make_pack.py` 更新为 V1.4 发行包（`Emberguard_v1.4_publisher_pack(.zip)`，含 `05_business/pdf/`）。
- 构建产物：JS 约 342 KB（gzip 114 KB）、CSS 约 78 KB（gzip 16 KB）；`public/art` 18 张约 2.0 MB；单文件离线版约 3.0 MB；V1.4 实测：Vitest 59 项通过、Playwright 22 项通过、7 分辨率布局审计零重叠零溢出。

---

## [1.3.0] — 2026-12-31 · 六章史诗、四位守火人与世界编年史

> 存档兼容：`CURRENT_VERSION` 由 `1` 升为 `2`。V1.0 / V1.1 / V1.2 旧存档自动迁移：旧 `hero`（亚瑟等级/经验）迁入 `heroes.arthur` 并保留镜像；新增 `heroes`（四英雄各自等级/经验）、`activeHero`（当前出战英雄）、`seenStory`（已看过场）字段；旧关卡、科技、成就、图鉴、金币全部保留，新关卡由 `mergeDefaults` 自动补默认记录。

### 新增 · 故事与世界观（V1.3 核心）
- **六章 18 关 54 星**：在第 4 章「龙脊天险」之后续写两章——
  - **第五章 · 王冠与阴谋 · 白金王都**（`crown`，主题 `capital / throne`）：`l13 白垩长桥`、`l14 圣焰大教堂`、`l15 王座之间`（首领 **无冕主教·瓦尔莫**）。
  - **第六章 · 黎明之前 · 熄火长夜**（`longnight`，主题 `night`）：`l16 熄火之阵`、`l17 观星高塔`、`l18 初火之座`（首领 **永夜之影·诺克斯**，终局两波）。
  - 故事主线从「守土」推进到「守王」：老执火人欧文的忏悔、被写成暴君的摄政王莫尔葛、白袍圣座与熄火弥撒的阴谋、国王艾德蒙四世的抉择，最终在初火之座迎来黎明。
- **世界编年史（`src/data/lore.ts`，30 条 / 4 分类）**：章节 6 条、世界 8 条、人物 8 条、秘辛 8 条。条目随通关、击败首领、英雄招募、成就等进度解锁；未解锁显示「？？？」与解锁线索，解锁后展示完整正文——把区域、人物、阴谋与结局讲透。地图头部新增「编年史」入口（`btn-lore`），支持分类切换、条目详情与过场回放。
- **章节过场（`src/data/story.ts`，6 段）**：`cs_act2 霜铁之下`、`cs_act3 灰烬里的低语`、`cs_act4 古龙的方向`、`cs_act5 白垩城门`、`cs_act6 王冠之下，长夜之上`、`cs_finale 第一缕晨光`。进入对应新区域时自动播放，逐句推进（`story-next` / 点击舞台）、可跳过（`story-skip`），支持链式连续播放；已看过的过场可在编年史中随时回放。每段附带说话人配色与身份（`SPEAKERS`）、上一句字幕与进度点。

### 新增 · 四位可选英雄
- 英雄名册弹窗（地图头部 `btn-heroes`，或简报面板 `btn-pick-hero`）：4 张英雄卡，展示头像、称号、定位、简介、等级/经验条、五项属性、专属技能与冷却；已解锁可点击「出战」切换当前英雄，未解锁显示锁定剪影与解锁条件。
- **亚瑟·烬火骑士**（近战 · 守誓，初始）：圣焰斩——真实伤害、点燃与自疗。
- **莱拉·风语游侠**（远程 · 射手，通关「翠绿边境」解锁）：穿云箭雨——远程箭矢不阻挡、多段穿透。
- **塞拉·暮星术士**（远程 · 法术，通关「霜铁要塞」解锁）：星陨新星——范围法术溅射。
- **莉薇娅·晨光牧师**（辅助 · 圣光，通关「烬火王庭」解锁）：圣域——群体治疗与光环。
- 每名英雄独立局外等级 / 经验（`save.heroes[id]`，最高 12 级）；战斗结算经验记入当前出战英雄；地图顶部资源条、简报面板、战场 HUD 英雄卡与结算面板均动态显示当前英雄名称、头像与技能。
- 英雄新机制：远程英雄的攻击弹道不阻挡地面单位（`lyra` 箭、`sera` 法球、`livia` 星光），`sera` 命中溅射，`livia` 光环持续治疗附近士兵。

### 新增 · 敌人与成就
- 敌人 17 → **24**：新增 5 种常规敌人（`背誓骑士`、`白袍审判官`、`白袍祭司`、`蚀影`、`暮刃刺客`）与 2 位首领（`boss5 无冕主教·瓦尔莫`、`boss6 永夜之影·诺克斯`）；图鉴同步 24 条。
- 成就 17 → **24**：新增「同行的灯火（集齐 4 英雄）」「火之极致（英雄 12 级）」「拾史者（收录 15 条编年史）」「王都清道夫」「长夜执灯人」「百战之身」「铁血长歌」；「星辉满堂」门槛同步为 54 星。
- 新主题与美术：`capital / throne / night` 三套色板与场景道具池；三位新英雄立绘、7 个新敌人/首领像素造型（`art.ts` 工具链）；主菜单、世界地图、帮助与制作名单文案全面更新到 V1.3。

### 平衡与体验
- 新增章节波次倍率 `LATE_HP = { l13: 1.7, l14: 1.3, l15: 1.4, l16: 1.15, l17: 0.85, l18: 1.0 }`，经自动玩家矩阵多轮迭代调平。
- 18 关 × 双难度模拟结论（`npm run sim` 实测）：普通无局外成长全胜（l1 满血三星，l13 18 命、l14 5 命、l15 18 命、l16 9 命、l17 11 命、l18 8 命）；困难无成长 l3 起全败，半科技 + 英雄 Lv6 全胜（l15 14 命、l16 6 命、l17 6 命、l18 1 命），满科技 + 英雄 Lv12 全胜（l16 23 命、l17 10 命、l18 8 命）；单塔、纯英雄与被动打法均无法通关。
- 简报面板新增当前英雄区块（头像 + 名称/技能 + 「更换英雄」），战前对白沿用说话人配色。
- 帮助页重写为 V1.3（四英雄、新敌人与首领、编年史与过场说明）；制作名单同步为 6 区域 18 关 / 4 英雄 / 24 敌 / 24 成就 / 30 编年史 / 6 过场。
- 地图头部与紧凑布局适配 7 个入口按钮；932×430 实测无溢出。

### 测试
- `tests/core.test.ts`：36 项（新增 v1→v2 迁移、每英雄进度与出战切换、英雄解锁链、6 区域 18 关、24 敌、24 成就、30 编年史、6 过场触发与去重）。
- `tests/heroes.test.ts`（新）：7 项（四英雄生成属性/技能冷却、技能自疗与伤害、远程弹道样式、溅射、光环治疗、四英雄均可通关 l1）。
- `tests/balance.test.ts`：11 项，矩阵扩展至 18 关（`late = l5..l18`），TTK 加入 boss4–boss6。
- `e2e/game.spec.ts`：18 项（新增英雄名册与切换实玩、章节过场自动触发/逐句/跳过/回放、编年史解锁断言；18 关 × 双难度完整通跑；932×430 地图头部 7 键无溢出断言）。
- 构建产物：JS 约 328 KB（gzip 111 KB）、CSS 约 56 KB（gzip 12 KB）。

---

## [1.2.0] — 2026-12-30 · 美术全面重制、第四章「龙脊天险」与体验修复

> 存档兼容：`CURRENT_VERSION` 仍为 `1`，V1.0 / V1.1 旧存档直接可用；新成就与图鉴条目由 `mergeDefaults` 自动补齐。

### 新增 · 美术体系重制
- 新增 `src/render/art.ts`（`Art` 像素画布工具箱 + `finish()` 统一墨线/斜面光）、`src/render/actors.ts`（13 敌人 + 4 首领 + 英雄 + 士兵造型）、`src/render/towers.ts`（24 种塔形态 + 徽章）；`sprites.ts` 重写为门面。
- 全部精灵改为「美术像素」绘制并以 2× 显示：敌人 24×24 起（首领 36–40）、英雄 26×30、塔 30×38、道具 28×32；28 种场景道具逐一手绘。
- 新增 `storm` 主题与对应装饰物池（`pine / icecrystal / rock / brazier`）。

### 新增 · 第四章「龙脊天险」
- 4 区域 12 关：`l10 雷鸣隘口`、`l11 风暴祭坛`、`l12 龙脊之巅`，新地图 `m10–m12`。
- 新首领 `boss4 烬翼古龙·伊格尼斯`：范围砸击（眩晕）、召唤幼龙、狂暴。
- 章节对白 `LevelDef.story`，在简报面板展示；`l1 / l9 / l10 / l11 / l12` 与第四区域 `desc` 均有剧情文本。
- 图鉴 17 条、成就 17 项（`a_act4 屠龙者`，`a_allstar` 改为 36 星）。

### 新增 · 主视觉与发行物料
- 主菜单接入 `public/art/keyart-main.webp` 与渐变遮罩；新增 `public/art/cover.webp`、`public/og-image.png`（`scripts/gen-og.mjs`）。

### 修复
- **塔详情卡残留**：`BattleHud.forceRefresh()` 改哨兵签名、`update()` 增兜底隐藏、点空白 / 地面 / 画布外均立即清除。
- **全局技能键遮挡出口**：`btn-guardian / btn-meteor` 从右下 `.skill-dock` 移入左下 `.hero-console`，`.tower-card` 随之右移。

### 变更 · 授权
- `LICENSE` 由 MIT 改为中文专有许可《保留所有权利》；`package.json` `license: "UNLICENSED"`、`version 1.2.0`；README 重写并增加「发行 / 商业授权须知」。

## [1.1.0] — 2026-12-29 · 手机横屏铺满与「一眼看懂哪里是干什么的」体验优化

> 存档兼容：`CURRENT_VERSION` 仍为 `1`，存档结构无任何变化，V1.0 旧存档直接可用。

### 新增 · 手机横屏铺满（宽屏延展）
- **不再左右留黑边**：当屏幕比 16:9 更宽（如 932×430、844×390 等手机横屏）时，逻辑视口宽度由固定 960 延展为 `viewW = max(960, round(vw / k))`（上限 1760），画布、地形与可点击区域随之加宽；`offX = (viewW − 960) / 2` 让原 960 宽的战场保持居中，战斗逻辑（路径、石台、波次）完全不变。
- **延展区域也是游戏世界**：两侧多出的区域使用当前主题的地面色块与场景道具（枯树/黑曜石/岩石/火盆、松树/冰晶/栅栏、橡树/灌木等）填充，并以柔化暗角（外缘 46% → 中段 10% → 内缘 0）过渡；地形与实体、石台、道路严格对齐（`drawImage(terrain, -offX, 0)`），是真正延伸到屏幕边缘的战场，不是纯色补丁或暗条。
- **桌面 16:9 与更窄比例不受影响**：`viewW` 仍为 960，V1.0 的桌面体验保持不变。
- 指针坐标换算统一按 `viewW / offX` 处理（建塔、选塔、移动英雄、技能瞄准、环形菜单均覆盖）；环形菜单位置随 `offX` 偏移并限制在可视范围内。

### 新增 · 手机紧凑布局与触控尺寸
- **紧凑模式**：视口高度 ≤ 580px（横屏手机）时启用 `html.ui-compact` 与 `@media (max-height: 580px) and (orientation: landscape)`，把 HUD、技能卡、环形菜单、地图与弹窗的字号与按钮整体放大：
  - HUD 四键 54×52（图标 19px + 文字标签）、资源胶囊 42px 高、提前开波按钮 46px 高；
  - 英雄卡 336×100、技能按钮 74×88（圣焰斩 / 圣火援军 / 陨星审判的键位与副标题清晰可读）；
  - 环形菜单按钮 70×70 设计像素（紧凑下约 56–70 CSS 像素）、间距加大，不再「小到点不中」；
  - 教学条 16px、地图卡片 88px 高、主菜单按钮 58px 高 / 23px 字号、难度按钮小字不再换行。
- **触屏宽容命中**：触屏或紧凑模式下，石台命中半径 22→32、已有塔额外容差 12、英雄命中半径 22→30，手指稍偏也能点中；鼠标操作保持原精度。
- **竖屏仍强制提示横屏**：新增 `html.force-rotate` 同步类，竖屏时显示「请横屏游玩」。

### 新增 · 处处看得懂：按钮带文字、面板带说明、引导带高亮
- **HUD 每个按钮都有图标 + 中文标签**（不再只有图标）：`☰ 菜单`、`x1 倍速`、`♪ 音效`、`⏸ 暂停`，倍速为三态（`x1/x2/x3 倍速`）。
- **技能卡加副标题**：英雄技能「圣焰斩 · 灼烧回血」；全局技能「召唤守卫」「范围眩晕」，选中待施放时变为「点击战场施放」；冷却遮罩改为整卡覆盖，数字与按钮名不再互相透出。
- **暂停面板「这一屏的按钮分别是干什么的？」图例**：可折叠的 `<details>` 面板列出 10 条（守备之火、金币、波次/提前开波、＋石台、已建防御塔、英雄卡、Q 圣焰斩、W 圣火援军、E 陨星审判、右上三个按钮），新玩家随时可查；折叠面板在按钮下方，不遮挡「继续战斗」。
- **空场提示条**：未开波或前两波、尚未熟悉操作时，屏幕底部显示三枚步骤标签「① 点 ＋ 石台 建防御塔 → ② 点塔 升级·专精·出售 → ③ 点地面 指挥英雄」，建塔/开打后自动收起。
- **教学引导更醒目**：
  - 第 1 关教学阶段，战场会在推荐建塔的石台画脉冲金环与上下弹跳箭头；
  - 教学文案改写为行动导向，并在对应步骤给「提前开波」「圣焰斩」「圣火援军/陨星审判」按钮加脉冲高亮；提到专精/出售/技能时与界面标签用词一致。
- **地图「▶ 推荐」徽章**：世界地图自动标出推荐下一战（第一个已解锁且未通关的关卡），替代玩家自己找。
- **弹窗按真实屏幕像素显示**：暂停面板与胜负结算面板从 960×540 的缩放舞台迁移到 `#modal-root`，在手机上字体不再被缩小；`#modal-root` 内滚动、`max-height: 100%`，紧凑高度下进一步压缩排版，932×430 下暂停（274px）与结算（379px）无需滚动即可完整显示。

### 新增 · 手机全屏与横屏锁定
- 触屏设备（粗指针、非自动化环境）进入关卡时自动尝试 `requestFullscreen({ navigationUI: 'hide' })` 并 `screen.orientation.lock('landscape')`，失败时静默回退到普通横屏页面。
- 暂停面板与设置弹窗提供「切换全屏 / 全屏游玩」按钮，方便用户手动进入或退出全屏；帮助页新增「手机游玩」说明，主菜单底部与设置页补全手机提示。

### 测试与文档
- `e2e/game.spec.ts` 新增第 15 项用例「手机横屏铺满：932×430 宽屏舞台无黑边、HUD 文字说明、空场提示条与暂停图例」，并更新指针换算、倍速文案等断言；套件共 15 项。
- `scripts/screenshots.mjs` 适配 `viewW/offX` 指针换算，暂停面板截图时展开图例；18 张正式截图在 V1.1 构建上重拍。
- 同步更新 `README.md`、`ARCHITECTURE.md`、`SYSTEM_DESIGN.md`、`GAME_DESIGN.md`、`DEVELOPMENT_PLAN.md`、`ART_DIRECTION.md`、`TEST_REPORT.md`。

### 修复
- **宽屏延展地形错位（严重，发布前自查发现）**：`Renderer.draw()` 把已含 `offX` 内边距的离屏地形画在 `0,0` 而非 `-offX, 0`，导致宽屏下左侧 `offX` 条带（约 84 CSS px）露出清屏色 `#0e0a12`（形似黑边），且地形相对实体/石台整体右移 `offX`。修复为 `drawImage(terrain, -offX, 0)`；同时在 E2E 用例 15 增加画布像素断言（采样左右延展带 36 点，均不得为清屏色）防止回归。并顺带把两侧压暗由 66% 线性渐变改为 46% → 10% → 0 的柔化暗角，让延展地形保持可辨。
- 冷却遮罩只盖住技能卡底部、导致「圣火援军 / 陨星审判」文字从数字背后透出 → 遮罩改为整卡覆盖并保留圆角。
- 手机紧凑模式下空场提示条与英雄技能卡轻微重叠 → 提示条居中偏右，落在英雄卡右缘与技能坞左缘之间。
- 地图「推荐」徽章绝对定位遮住卡片「第 1 战」行 → 改为关卡信息行内的行内徽章。
- 暂停面板展开图例后「继续战斗」按钮被滚出面板 → 图例移至按钮下方。
- 紧凑模式下英雄名「亚瑟 · 烬火骑士 Lv.1」与等级标签略挤 → 紧凑字号 15px→14px。

---

## [1.0.0] — 2026-12-28 · V1.0 正式版（首个公开版本）

### 新增 · 玩法与内容
- **世界与关卡**：3 个区域（翠绿边境 / 霜铁要塞 / 烬火王庭）× 3 关 = 9 张独立地图，30×15 瓦片、多路径 / 多出生点 / 多终点，每关 17–26 个固定建塔点；每关独立编写的 10–15 波脚本，结尾（及部分中段）首领波。
- **防御塔**：4 系（弓箭塔、剑士兵营、法师塔、火炮塔）× 4 级 = 16 基础形态，每系 2 条专精共 8 个专精形态（鹰眼游侠、连弩哨塔、圣殿骑士团、狂战士团、奥术方尖碑、烈焰法师、巨龙火炮、震地迫击炮）。
- **战斗机制**：真实弹道（箭矢 / 弩箭 / 奥术飞弹 / 连锁闪电 / 火焰弹与灼烧 / 抛物线炮弹与溅射 / 眩晕）；兵营真实士兵（2–3 名、阻挡、独立生命、复活）；伤害类型（物理 / 魔法 / 真实）与护甲 / 魔抗；暴击、多段射击、连锁衰减、范围爆炸。
- **敌人**：13 种常规敌人（哥布林、狼骑兵、兽人掠夺者、荒野萨满、雾苔祭司、食人魔、铁甲兽人、掷斧手、暗夜蝠、符文石魔、骸骨卫士、余烬狂徒、幼焰龙）+ 3 位首领（巨魔王·格鲁姆、霜铁督军·瓦尔加、灰烬君王·莫尔葛），含远程、飞行、治疗、重甲、快速、召唤、震地、狂暴等原型。
- **英雄**：亚瑟·烬火骑士——点击移动、自动索敌、圣焰斩（真实伤害 + 点燃 + 回血）、局内 10 级、阵亡 12 秒复活、局外 12 级成长、触屏可操作。
- **全局技能**：圣火援军（3 名守卫 18 秒拦截）、陨星审判（1.1 秒落点、魔法伤害、眩晕、点燃），带瞄准预览与冷却显示。
- **难度**：每关普通 / 困难两档；困难需先通关普通才开放（界面锁定 + 逻辑回退）；困难含生命 / 伤害 / 速度倍率、击杀金币折扣与确定性精英小队。
- **局外成长**：12 项科技（3 分支、前置解锁、费用递增）、16 项成就、16 条怪物图鉴（未遭遇保留悬念 + 线索提示）、王国金币、英雄经验等级、首通与星级奖励。
- **流程**：主菜单、世界地图、关卡简报（军师提示 + 敌情预报）、星级评价、胜利 / 失败结算（统计、新成就、下一关 / 重试 / 地图）、新手教学（l1 前 4 波分步提示、可跳过）、暂停、1×/2×/3× 倍速、重开。

### 新增 · 体验与平台
- **原创像素美术**：100% 程序化绘制（`palette.ts` 9 套主题色板、`sprites.ts` 全部精灵与图标、`renderer.ts` 地形 / 实体 / 粒子 / 震屏）；无任何外部图片、字体或音频素材。
- **界面**：金属铭牌风格 DOM HUD、环形建塔菜单与塔面板（查看 / 升级 / 专精 / 出售）、科技树 / 图鉴 / 成就 / 设置 / 帮助 / 制作名单弹窗。
- **音频**：WebAudio 实时合成 26 种音效 + 4 套循环配乐（菜单 / 地图 / 战斗 / 首领），音乐与音效音量独立、可静音、可关伤害飘字。
- **操作**：鼠标 + 快捷键（空格暂停、`1–4` 建塔、`Q` 圣焰斩、`W`/`E` 技能、`F` 倍速、`Esc` 取消 / 暂停）；手机触屏横屏适配、安全区、按钮 ≥40 逻辑像素、环形菜单自动防出屏、竖屏横屏提示。
- **分辨率**：960×540 逻辑坐标等比缩放；1920×1080 / 1366×768 / 932×430 / 844×390 横屏与 768×1024 / 430×932 竖屏均已验证。
- **存档**：`localStorage['emberguard.save']` 带版本号，自动保存关卡记录、科技、英雄、王国金币、成就、图鉴、统计与设置；刷新不丢档；`migrate → mergeDefaults → sanitize` 管线兼容旧结构与脏数据。
- **工程**：TypeScript 7（strict）+ Vite 8，零运行时依赖；`public/favicon.svg`、`public/og-image.png`（`scripts/gen-og.mjs` 生成）；GitHub Actions 自动部署 GitHub Pages。

### 新增 · 测试与文档
- `tests/core.test.ts`：31 项单元测试（公式、随机数确定性、路径、存档往返 / 迁移 / 清洗、解锁、科技、内容完整性、成就）。
- `tests/balance.test.ts`：11 项平衡模拟测试（数值表、通关矩阵、单塔极限、容错率、确定性）。
- `e2e/game.spec.ts`：Playwright 端到端套件（主菜单与全部弹窗、难度门槛、建造 / 升级 / 出售 / 暂停 / 重开、英雄与技能、真实点击实玩 l1–l3、9 关 × 双难度完整胜负流程写档、失败与重试、刷新存档、4 种横屏分辨率 + 竖屏提示 + 触屏用例）。
- 9 份文档：`GAME_DESIGN`、`WORLD_LORE`、`ART_DIRECTION`、`SYSTEM_DESIGN`、`BALANCE`、`ARCHITECTURE`、`DEVELOPMENT_PLAN`、`TEST_REPORT`、`CHANGELOG`；`README.md`、`LICENSE`、`docs/screenshots/`。

### 修复 · 开发与验证期间发现并解决的问题
- **刷新后关卡通关记录丢失**：`mergeDefaults` 对 `null` 默认槽位（`levels[id] = { normal: null, hard: null }`）错误地返回默认值，导致已保存的关卡记录被丢弃。修复为 `null/undefined` 默认值直接保留原始数据，再由 `sanitizeRecord` 校验；新增回归测试。
- **4 个建塔点被顶部 HUD / 下波预告遮挡**：m2 `[27,13]→[28,10]`、m7 `[29,14]→[28,10]`、m9 `[29,13]→[29,9]`、m9 `[16,0]→[16,1]`；脚本复查 9 张地图全部石台与 HUD、英雄卡片、技能坞、下波预告无重叠。
- **塔信息面板拦截点击**：`.tower-card` 覆盖底部石台 → `pointer-events: none`（卡片内按钮单独启用）。
- **暂停面板音量滑块标签竖排换行**：`.pause-grid .set-row` 布局修正。
- **教学浮条与下波预告重叠**：教学条移至底部并调整样式。
- **「伤害数字」开关无效**：渲染器未读取 `showDamage` 设置 → 文字粒子绘制接入开关。
- **弹窗在 720p 桌面被裁切、手机上字号过小**：科技树（12 项）与成就（16 项）原先渲染在按 `--k` 缩放的 `#stage` 内，1280×720 下底部约 1–2 行被裁切只能滚动查看，932×430 手机上字号缩到约 0.8 倍。现将科技树 / 图鉴 / 成就 / 设置 / 说明等弹窗移至 `#stage` 之外的 `#modal-root`，按真实屏幕像素排版（宽 `min(900px, 100%)`、高 `max-height: 100%`、内部滚动、安全区内边距）：1280×720 与 1920×1080 可完整显示全部内容，932×430 保持原字号并在弹窗内滚动；`#modal-root` 为空时不拦截任何点击。同步更新 `docs/ARCHITECTURE.md` 与 `docs/TEST_REPORT.md`。
- **模拟/交互细节**：锁定态困难按钮改为 `disabled` 后 E2E 用强制点击校验「无反应」；图鉴未遭遇条目不泄露名称（只显示线索）；E2E 断言与真实 UI 行为对齐（建塔后信息卡隐藏、选中塔才显示）。

### 变更 · 相对任务书建议方案的技术调整
- **用自研确定性战斗内核 + Canvas 2D + 原生 DOM/CSS 替代 Phaser 3**：为了在 Node 中无头、可复现地运行整局战斗模拟（平衡测试与 E2E 共用同一套 tick 逻辑），并把生产包压缩到约 199 KB JS（gzip 67 KB）+ 38 KB CSS（gzip 8.5 KB）、零外部素材请求。理由详见 `docs/ARCHITECTURE.md` §1.1。
- **平衡微调（相对任务书初始参考值）**：弓箭塔 70、剑士兵营 80、法师塔 100、火炮塔 125 保持不变；依据模拟将狼骑兵调整为 105 生命 / 11 金币、食人魔 680 / 35、铁甲兽人 420 / 24、萨满 180 / 18；具体每关波次生命、精英 TTK 与通关矩阵见 `docs/BALANCE.md`。

---

## 模板 · 后续版本

```
## [Unreleased]
### Added
### Changed
### Fixed
### Save compatibility
- CURRENT_VERSION: 1（未变更 / 若变更说明迁移步骤）
```
