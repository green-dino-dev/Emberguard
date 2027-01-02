# 美术风格圣经（ART_STYLE_BIBLE）

> 版本：v1（2027-01-02）　|　适用：Emberguard 战斗像素精灵（代码绘制）、章节横幅、AI 概念参考图、宣传素材
> 配套实现：`src/render/palette.ts`、`src/render/art.ts`（`Art` 工具箱 + `C` 调色板）、`src/render/actors.ts`、`src/render/towers.ts`、`src/render/sprites.ts`、`src/ui/farArt.ts`

---

## 0. 一句话总纲

**同一个像素密度、同一套 24 色、同一个左上 45° 光、同一条 1px 墨线、同一个 2:1 俯视角——先保证剪影读得出来，再谈细节。**

现在的问题不是素材不好，而是三种语言并存：
- 代码像素（`Art` 工具箱，1px 墨线 + 左上受光斜面）
- AI 章节插画（1280 宽、渐变、柔和笔触）
- AI 立绘（512 半写实）

三者像素密度、色阶逻辑、轮廓语言都不同 → 观感「不统一」。这份圣经是给三者的共同约束：**密度、色阶、光向、轮廓**。

---

## 1. 十个关键词（10 个决定「像像素画」而不是「像像素风的插画」的词）

| 关键词 | 意思 | 在本游戏里怎么用 |
| --- | --- | --- |
| `pixel density / pixel-perfect grid` | 所有像素一样大、对齐 1:1 网格；禁止 mixel（大小不一的像素块） | 所有代码精灵保持「美术像素」×2 最近邻显示；AI 图必须先缩到原生分辨率再整数倍放大 |
| `limited palette / hue-shifted ramp` | 受限色板 + 每级色阶在色相上偏移（暗偏紫、亮偏暖） | 全游戏锁定 Ember-24（见 §2）；一个精灵最多用 3 条色阶 |
| `value ramp`（4–5 阶明度梯） | 用 4–5 个明度台阶塑造体积，而不是渐变 | 每块材质先定好 4–5 个色，按阶梯上色 |
| `sel-out`（selective outline，选择性描边） | 外轮廓用 1px 墨线，内部结构用该材质自己的暗色分开 | 外轮廓 `#140d19`；内部接缝用 `stoneDeep` / `woodDeep`，不要到处画黑线 |
| `pixel cluster` / `no orphan pixels` | 颜色成簇出现（2–4px 连片），不留孤立杂点、不画锯齿 | 做明暗时成簇铺，禁止单像素撒胡椒面 |
| `silhouette readability`（1-bit 剪影测试） | 缩到纯黑剪影还能认出是谁，才算合格 | 每个新精灵先过「缩到 16px 高、涂黑还能认出」 |
| `dithering discipline` | 抖动只当材质纹理（灰烬、石缝、锈），绝不用来做平滑渐变 | `farArt.ts` 的天空接缝可用；角色身体上不要出现 |
| `2:1 dimetric / top-down 3/4` | 2:1 等距或俯视四分之三视角，带同一个 45° 左上主光 | 地图、塔、道具统一用左上光；余烬/火光作为局部暖色点缀，不改变主光向 |
| `specular micro-budget` | 每个精灵只给 1 个焦点细节 + 1px 高光 | 高光只用色阶最亮那 1 阶、点到为止，不描边 |
| `contrast hierarchy` | 明度对比排序：角色 > 塔 > 道具 > 地面 | 地面压暗降饱和 1 档，让角色/塔跳出来 |

---

## 2. Ember-24 调色板（全游戏唯一取色源）

| 色阶 | 色 | hex | 用途 |
| --- | --- | --- | --- |
| 墨线与暗部 | 4 | `#140d19` `#241a26` `#33273a` `#4a3d4e` | 外轮廓墨线、深影、内部分隔 |
| 石与钢 | 4 | `#5b5f70` `#8f93a2` `#c6cad6` `#f6f1e6` | 塔身、盔甲、石基、骨白高光 |
| 木与革 | 4 | `#3a2516` `#5e3d24` `#9a6a3e` `#c89358` | 木材、皮具、弓臂、栅栏 |
| 余烬与火 | 5 | `#5c1f24` `#9a2e22` `#c33a36` `#f08a2e` `#ffd76a` | 火盆、旗帜、披风、酋长装饰 |
| 金 | 3 | `#a8782a` `#f2c24b` `#ffe9a0` | 鎏金饰件、UI 金边、稀有强调 |
| 苔与叶 | 4 | `#2f4a33` `#456d32` `#6fa64a` `#96c96a` | 植被、兽人系敌人、毒素 |
| 法术强调 | 2 | `#6fe0e8` `#6c4bb8` | 奥术、传送门、法阵、学徒/法师系 |

**取色规则**：色板已涵盖现有 `src/render/art.ts` 的 `C` 常量族（可保留别名）。新增精灵只准从这张表取色；主题地形色（19 套 `ThemePalette`）可保留其地表专用色，但角色/塔/道具必须落在 Ember-24 内。

**明度对比**：`#140d19` 为最深，`#f6f1e6` 为最亮，中间 22 色铺满明度阶梯。

---

## 3. 总纲提示词（Master Prompt，图像模型用，英文直接复制）

```
Emberguard style bible — 32-bit era dark-fantasy tactical pixel art, authentic
sprite art on a strict 1:1 pixel grid at one uniform pixel density — every
pixel the same size, hard edges, zero anti-aliasing, no sub-pixel detail, no
mixels. Limited 24-colour hue-shifted palette (Emberguard Ember-24): ink
#140d19, plum shadows #241a26 #33273a #4a3d4e, cold stone ramp #5b5f70 #8f93a2
#c6cad6 #f6f1e6, warm wood ramp #3a2516 #5e3d24 #9a6a3e #c89358, ember ramp
#5c1f24 #9a2e22 #c33a36 #f08a2e #ffd76a, gold #a8782a #f2c24b #ffe9a0, moss
ramp #2f4a33 #456d32 #6fa64a #96c96a, arcane accents #6fe0e8 #6c4bb8.
Shadows lean cool plum, highlights lean warm amber; no pure black, no pure
white. Single 45° key light from top-left; form built from 4–5 step value
ramps, not gradients; shade in tight 2–4 pixel clusters, no orphan pixels, no
jaggies, no pillow shading. Selective outline (sel-out): 1px ink #140d19 on
the outer silhouette only, inner separation from the ramp's own dark tone.
Ordered or hand-placed dithering only as material texture (ash, stone
chipping, rust), never as a smooth gradient. Three-quarter top-down 2:1
dimetric view, consistent scale (soldier ≈ 22 px tall, tower ≈ 38 px tall,
boss ≈ 44 px tall). Readable 1-bit silhouette first — the shape must still
read as a solid black blob at 16 px; ornament second; one focal detail and a
single-pixel specular per sprite. Fire and embers are 3-layer pixel clusters:
#ffe9a0 core, #f08a2e mid, #c33a36 rim; no glow bloom. Clean transparent
background, no baked ground shadow, single subject.

--no anti-aliasing, blur, soft gradient, airbrush, glow bloom, sub-pixel
rendering, mixed pixel sizes, mixels, inconsistent grid, 3D render, vector
art, painterly, photorealism, watercolour, brush texture, noise, jpeg
artifacts, oversaturated neon, thin 1px wispy detail, pillow shading, text,
letters, watermark, signature, frame, UI, multiple poses
```

### 子体后缀（接在总纲后面，一次只用一条）

- **塔**：`+ [archer watchtower / cannon bastion / mage spire / barracks] upgrade level [1–4], 30×38 art pixels, stone plinth, oak and iron, ember-lit brazier, ember rim light on the right side only, transparent background`
- **敌人**：`+ [orc brute / skeleton archer / wraith / boss], 26×30 art pixels, three-quarter front view, heavy iron pauldrons, one readable weapon silhouette, crimson ember accent`
- **英雄**：`+ [hero name], 26×30 art pixels, standing three-quarter, distinct cloak shape and one signature prop, ember accent`
- **道具**：`+ [prop], 28×32 art pixels, ground prop seen from 3/4 top-down, strong silhouette, no ground shadow`
- **章节横幅**：`+ 16:9 chapter banner, 320×132 art pixels (display crop band), ordered-dithered sky bands, two mountain ridges, one landmark, boss silhouette at right third`

**注意**：图像模型只能当**参考图**用。真正进游戏的资产仍由代码绘制（`Art` 工具箱）——总纲里的色板、尺寸、光向、墨线规则同时是代码实现的验收标准。

---

## 4. 代码侧硬约束（写 `Art` 代码时必须遵守）

1. **尺寸**：英雄 26×30、敌人 18–44、塔 30×38、道具 28×32、地图元素≤64；一律「美术像素」绘制，显示时 ×2 最近邻（`imageSmoothingEnabled = false`）。
2. **色**：只用 `C` 别名（映射 Ember-24）取色；新增颜色先问「属于哪条 ramp」。
3. **描边**：`finish()` 统一 `INK = #140d19` 1px 外轮廓，受光 ×1.13 / 背光 ×0.8 保留；内部接缝用 ramp 暗端。
4. **光**：左上受光。火盆/火焰类特效作为局部暖点，不反转主光向。
5. **剪影**：新精灵必须过「16px 黑剪影」自测；两米外看它和旁边单位分得开。
6. **宽度一致**：同一阵营的敌人头身比一致；同一座塔 4 级升级外轮廓逐步加宽加高，不换视角。
7. **禁止**：纯黑 `#000`、纯白 `#fff`、平滑渐变（`createLinearGradient` 仅允许用于 UI 与天空带）、抗锯齿圆角、孤立单像素装饰。

---

## 5. 验收清单（新美术合入前逐条打勾）

- [ ] 颜色全部落在 Ember-24（或既有主题地表色）+ 最多 2 个法术强调
- [ ] 16px 纯黑剪影仍能分辨角色 / 建筑 / 道具
- [ ] 无抗锯齿、无渐变、无 mixel
- [ ] 主光左上 45°；暗部偏紫、亮部偏暖
- [ ] 外轮廓 1px 墨线连续闭合，无断口
- [ ] 一个精灵只有一个焦点细节 + 一处 1px 高光
- [ ] 与同屏其它精灵并排看，像素密度一致、头身比一致

---

## 6. v2 角色与塔（2027-01-02，借鉴《王国保卫战》的体型与剪影参数）

- **像素骨架（`src/render/rig.ts`）**：所有类人单位共用一套比例模板 `MET`（sm / md / lg / hero / boss），头身比约 1:3（Q 版比例，头大、手大、武器大、腿短），4 帧行走循环（左右脚交替抬起 + 1px 呼吸起伏 + 手臂反向摆动），飞行单位 4 帧扇翼。
- **体型层级（屏幕逻辑像素）**：士兵≈36、普通敌人≈33–46、精英（lg）≈46、英雄≈50、Boss≈67、塔 88（34×44 原生×2）。单位以 1.25×（Boss 1.5×、英雄 1.35×）绘制，始终明显小于塔 —— 参考王国保卫战「塔是地标、单位是小兵」的视觉层级，尺寸越小瑕疵越不可见。
- **24 个塔形态（`towers.ts`，34×44 原生）**：每系 L1→L4 结构逐级加高加宽（木哨→石基→石堡→皇家尖塔），加入金边、旗帜、侧塔、符文等「高等级信号」，专精（L5）换整套造型与配色，5 阶色带 `RAMP` 统一取色。
- **色带系统（`art.ts`）**：`RAMP` 提供 ink/stone/iron/steel/wood/leather/ember/fire/gold/moss/green/bone/arcane/teal/ice/skin/crimson/violet/night，`rig.ts` 追加 sand/rust/wolf/storm/crystal/magma/voidr/ash/wraith/lapis/jade/bronze/rose/sea。新精灵只用 ramp 五阶 + `block/blob/spire` 原语。
- **不动的部分**：英雄立绘（`public/art/portraits/*.webp`）、章节插画（`chapters/*.webp`）、主视觉 `keyart-main.webp`、`cover.webp` 一律保持原版。
