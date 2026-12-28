# 系统设计（SYSTEM_DESIGN）

> 版本：V1.0　|　实现入口：`src/game/battle.ts`（战斗）、`src/main.ts`（流程）、`src/ui/*`（交互）
> 本文档描述每个系统的状态、规则、数据流与边界条件；与代码一一对应，便于后续维护与扩展。

---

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

- `Game.screen`：`'menu' | 'map' | 'battle'`；`Game.modal`：`'tech' | 'codex' | 'achievements' | 'settings' | 'help' | 'credits' | null`。
- `Battle.phase`：`'prep' | 'wave' | 'victory' | 'defeat'`。
- 进入战斗：`startLevel(levelId, difficulty)` → 校验解锁与**困难难度门槛**（请求 `hard` 但该关普通未通关时自动回退 `normal`）→ 创建 `Battle(level, diff, save)` → 挂载 HUD 与渲染器 → 播放开场提示与（如为 l1 且未完成教学）教学浮条。
- 离开战斗：结算或暂停面板中返回地图；销毁 HUD 与渲染器，保存存档。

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

## 6. 英雄系统

- 局内属性：`maxHp = round((340 + 9×(局外等级−1)) × (1+0.12×不灭意志))`；`dmg = (26 + 1.5×(局外等级−1)) × (1+0.10×圣焰之刃)`。
- 移动：玩家点击地面设置目标点，英雄以 `speed=98` 直线移动（不阻挡敌人，不受地形阻挡）；到点停下。触屏点击同样生效。
- 自动攻击：`range=40` 内**路径进度最靠前**（最接近终点）的地面或空中敌人，每 `0.9s` 造成 `dmg` 物理伤害。
- 经验与升级：对敌造成伤害与击杀获得经验；`xpNext = 60 + 40×(等级−1)`，局内最高 10 级；升级提升生命上限与攻击并回满生命。
- 技能「圣焰斩」（快捷键 Q / 点击头像按钮）：冷却 22 秒；对半径 84 内所有敌人造成 `dmg × 2.6` **真实伤害**并点燃（18/秒 × 3 秒），同时回复 `18%` 最大生命；释放即进入冷却（无需命中目标）。
- 阵亡：生命归零 → `alive=false`、`respawnTimer=12`；12 秒后在出生点后方圣火满血复活（若战斗已结束则不复活）。
- 局外成长：结算按 `heroXpReward(victory, difficulty, levelIndex)` 发放经验到 `save.hero.xp`；`heroXpToNext(lv)=140+(lv−1)×90`，上限 12 级；每级 +9 生命 +1.5 攻击。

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
4. 发放**英雄经验**：胜利 `40 + 关卡序号×12 + 困难 25 + 星级×12`；失败 `8 + min(20, floor(击杀数 / 30))`。
5. 更新 `stats`（kills、goldEarned、soldierKills、heroKills、heroSkillKills、meteorsCast、guardianCasts、bestMeteorHits、bossesSlain 等）与 `codex`（合并本场 `battle.discovered`，敌人首次生成时即被记录）。
6. `evaluateAchievements(save, summary)` 返回本次新解锁成就并发放奖励金币。
7. `writeSave(save)` 落盘；展示结算面板（胜利/失败配色、统计明细、新成就、下一关/重试/地图）。

### 8.3 解锁
- 关卡：区域内顺序解锁；区域首关要求上一区域 3 关普通全通。
- 困难难度：该关 `normal.cleared === true` 才可进入（界面锁定 + 逻辑回退双保险）。
- 世界地图读取存档实时刷新：锁定关卡显示锁标，未解锁区域灰化并显示「通关上一章解锁」，困难按钮在未满足条件时显示「🔒 通关普通难度后开放」。

## 9. 科技、成就与图鉴

- **科技树**：13 项（防御塔分支 5 项、英雄与技能分支 4 项、王国分支 4 项），分支 `tower / hero / kingdom`；`techCost` 给下一级价格，`techLocked` 检查前置；购买时校验等级上限、前置与王国金币，扣款、`tech[id]++`、`applyTech()` 写入当前存档并保存；不涉及战斗内即时生效以外的逻辑（科技只在下一场战斗/下一次读档应用，进入战斗时已应用）。
- **成就**：16 项定义 `check(save, last?)` 与 `progress`；`evaluateAchievements` 只对尚未解锁项判定，解锁即写入时间戳并加王国金币；结算后与打开成就页时均可触发检查。
- **图鉴**：`save.codex` 存敌人 id；`Battle` 在敌人首次生成时加入 `seen`，结算时合并入 `save.codex`；图鉴页展示未解锁剪影与已解锁详情。

## 10. 教学与提示

- 首次进入 l1 且 `save.tutorialDone=false`、当前波次 < 4 时，HUD 底部显示分步教学浮条，按状态推进：
  1. 无塔：点击发光圆形石台建第一座塔（推荐弓箭塔）；
  2. 塔 < 3：再建 1–2 座（弓箭塔克制飞行，兵营可阻挡地面）；
  3. 准备阶段：可点击「提前开波」赚取额外金币（最多 +12）；
  4. 波次 1–2：点地面移动英雄、点「圣焰斩」或按 Q；
  5. 波次 3 起：介绍圣火援军（W）、陨星审判（E）、点塔升级与专精。
- 「跳过教学」按钮立即设置 `tutorialDone=true` 并保存；完成 l1 后同样自动置位。
- 每关地图简报包含军师提示与敌情预报；操作说明可在主菜单与暂停面板重复查看。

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
