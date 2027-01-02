// ============================================================================
// In-battle HUD: top resource bar, wave preview, boss bar, hero card, skill
// dock, radial build / tower menus, tutorial tips, pause & result overlays.
// ============================================================================
import type { Battle } from '../game/battle';
import type { Difficulty, SaveData, TowerId } from '../core/types';
import { TOWER_MAP } from '../data/towers';
import { ENEMY_MAP } from '../data/enemies';
import { h, clear, fmtTime } from './dom';
import { heroSprite, spriteDataUrl } from '../render/sprites';
import type { BattleStats } from '../game/battle';

export interface BattleHost {
  battle: Battle;
  save: SaveData;
  buildSpot: number | null;
  selectedTower: number | null;
  targeting: 'guardian' | 'meteor' | null;
  heroSelected: boolean;
  paused: boolean;
  over: boolean;
  /** logical stage width (>= 960): wide phone screens extend the stage sideways */
  viewW: number;
  /** x offset of the 960-wide playfield inside the stage */
  viewOffX: number;
  /** short-landscape / phone layout */
  compact: boolean;
  toggleFullscreen(): void;
  build(spot: number, tower: TowerId): void;
  upgrade(towerId: number, specId?: string): void;
  sell(towerId: number): void;
  undoSell(): void;
  callWave(): void;
  armSkill(id: 'guardian' | 'meteor'): void;
  castHeroSkill(): void;
  toggleHeroSelect(): void;
  closeRadial(): void;
  togglePause(): void;
  cycleSpeed(): void;
  toggleSound(): void;
  pauseAction(a: 'resume' | 'restart' | 'map'): void;
  resultAction(a: 'retry' | 'next' | 'map'): void;
  skipTutorial(): void;
  applySettings(): void;
  resetSave(): void;
}

export interface ResultInfo {
  victory: boolean;
  stars: number;
  levelName: string;
  subtitle: string;
  difficulty: Difficulty;
  stats: BattleStats;
  lives: number;
  maxLives: number;
  time: number;
  kingdomGold: number;
  heroXp: number;
  /** display name of the hero who earned the xp */
  heroName: string;
  heroLevelBefore: number;
  heroLevelAfter: number;
  newAchievements: { name: string; desc: string; reward: number }[];
  /** V1.5: relics that entered the Reliquary (圣物阁) after this battle */
  newRelics: { name: string; title: string }[];
  nextLevelId: string | null;
  firstClear: boolean;
  /** V1.4 · l18 cleared: the long night ends — show the "first light" ribbon (part 1 of 2) */
  midFinale: boolean;
  /** V1.5 · l36 cleared: the far-fire saga ends — show the "远火长明" ribbon */
  farFinale: boolean;
  /** V2.1 · l39 cleared: the story beyond the embers ends — show the "余烬之外" ribbon */
  finale: boolean;
  /** V2.0 trial runs (endless / boss rush) */
  trial?: { name: string; cleared: boolean; bestWave: number; total: number } | null;
}

const TOWER_ORDER: TowerId[] = ['archer', 'barracks', 'mage', 'artillery', 'frost', 'banner'];

export class BattleHud {
  private layer: HTMLElement;
  private overlayLayer: HTMLElement;
  /** real-pixel root for pause / result dialogs (same layer as menus' modals) */
  private dialogRoot: HTMLElement;
  host!: BattleHost;
  private hud!: HTMLElement;
  private elLives!: HTMLElement;
  private elGold!: HTMLElement;
  private elWave!: HTMLElement;
  private elWaveFill!: HTMLElement;
  private elCall!: HTMLButtonElement;
  private elNext!: HTMLElement;
  private elBoss!: HTMLElement;
  private elHeroCard!: HTMLElement;
  private elHeroHp!: HTMLElement;
  private elHeroHpBar!: HTMLElement;
  private elHeroXpBar!: HTMLElement;
  private elHeroLv!: HTMLElement;
  private elHeroText!: HTMLElement;
  private elHeroSkill!: HTMLButtonElement;
  private elGuardian!: HTMLButtonElement;
  private elMeteor!: HTMLButtonElement;
  private elRadial!: HTMLElement;
  private elTowerCard!: HTMLElement;
  private elTutorial!: HTMLElement;
  private elHint!: HTMLElement;
  private elBanner!: HTMLElement;
  private elToasts!: HTMLElement;
  private elSpeed!: HTMLButtonElement;
  private elSound!: HTMLButtonElement;
  private elPauseBtn!: HTMLButtonElement;
  private elSpeedIco!: HTMLElement;
  private elSoundIco!: HTMLElement;
  private elPauseIco!: HTMLElement;
  private elPauseOverlay: HTMLElement | null = null;
  private elResultOverlay: HTMLElement | null = null;
  private elCallText = '';
  private elNextSig = '';
  private elBossSig = '';
  private radialSig = '';
  private towerCardSig = '';
  private tutorialSig = '';
  private tutorialPulse = '';
  private hintVisible = false;
  private bannerTimer = 0;
  /** tower id whose sell button is waiting for a second tap (anti-misclick double-confirm) */
  private sellConfirmFor: number | null = null;
  private sellConfirmTimer = 0;
  private undoBar: HTMLElement | null = null;
  private undoTimer = 0;
  heroImgUrl = '';
  private mounted = false;

  constructor(layer: HTMLElement, overlayLayer: HTMLElement, dialogRoot?: HTMLElement) {
    this.layer = layer;
    this.overlayLayer = overlayLayer;
    this.dialogRoot = dialogRoot ?? overlayLayer;
    this.heroImgUrl = heroSprite().toDataURL('image/png');
  }

  mount(host: BattleHost): void {
    this.host = host;
    this.mounted = true;
    this.heroImgUrl = heroSprite(host.battle.hero.def.id).toDataURL('image/png');
    this.elRadial?.remove();
    this.elPauseOverlay?.remove();
    this.elResultOverlay?.remove();
    this.elPauseOverlay = null;
    this.elResultOverlay = null;
    clear(this.layer);
    clear(this.overlayLayer);
    this.elCallText = '';
    this.elNextSig = '';
    this.elBossSig = '';
    this.radialSig = '';
    this.towerCardSig = '';
    this.tutorialSig = '';
    this.tutorialPulse = '';
    this.hintVisible = false;
    this.sellConfirmFor = null;
    window.clearTimeout(this.sellConfirmTimer);
    this.hideSellUndo();
    this.buildDom();
    this.forceRefresh();
  }

  unmount(): void {
    this.mounted = false;
    window.clearTimeout(this.sellConfirmTimer);
    this.hideSellUndo();
    this.sellConfirmFor = null;
    this.elPauseOverlay?.remove();
    this.elResultOverlay?.remove();
    clear(this.layer);
    clear(this.overlayLayer);
    if (this.dialogRoot !== this.overlayLayer) clear(this.dialogRoot);
    this.elPauseOverlay = null;
    this.elResultOverlay = null;
  }

  /** small labelled HUD button: icon on top, plain-language caption underneath */
  private mkHudBtn(icon: string, label: string, testid: string, title: string, onClick: () => void): { btn: HTMLButtonElement; ico: HTMLElement } {
    const ico = h('span', { class: 'hb-ico', text: icon });
    const btn = h('button', { class: 'hud-btn', attrs: { title, 'aria-label': title, 'data-testid': testid }, on: { click: onClick } }, [ico, h('span', { class: 'hb-lbl', text: label })]);
    return { btn, ico };
  }

  // ------------------------------------------------------------- build DOM --
  private buildDom(): void {
    const layer = this.layer;
    // ---- top bar
    this.hud = h('div', { class: 'hud', attrs: { 'data-testid': 'hud' } });
    const pauseBtnLeft = this.mkHudBtn('☰', '菜单', 'hud-pause', '暂停菜单 / 图例（空格）', () => this.host.togglePause());
    this.elPauseBtn = pauseBtnLeft.btn;
    this.elPauseIco = pauseBtnLeft.ico;
    const b = this.host.battle;
    const title = h('div', { class: 'hud-title' }, [
      h('div', { class: 'hud-level', text: b.level.name }),
      h('div', { class: 'hud-sub', text: `${b.level.subtitle} · ${b.difficulty === 'hard' ? '困难' : '普通'}` }),
    ]);
    const left = h('div', { class: 'hud-left' }, [this.elPauseBtn, title]);

    this.elLives = h('b', { text: '' });
    const livesPill = h('div', { class: 'pill lives', attrs: { 'data-testid': 'hud-lives', title: '守备之火（生命）' } }, [h('i', { class: 'ico ico-fire' }), this.elLives]);
    this.elGold = h('b', { text: '' });
    const goldPill = h('div', { class: 'pill gold', attrs: { 'data-testid': 'hud-gold', title: '金币' } }, [h('i', { class: 'ico ico-coin' }), this.elGold]);
    this.elWave = h('b', { text: '' });
    this.elWaveFill = h('i');
    const waveBox = h('div', { class: 'wave-box' }, [h('div', { class: 'wave-label' }, [h('span', { text: '波次' }), this.elWave]), h('div', { class: 'wave-bar' }, [this.elWaveFill])]);
    this.elCall = h('button', { class: 'btn btn-primary call-btn', text: '提前开波', attrs: { 'data-testid': 'hud-call' }, on: { click: () => this.host.callWave() } });
    const mid = h('div', { class: 'hud-mid' }, [livesPill, goldPill, waveBox, this.elCall]);

    const speedBtn = this.mkHudBtn('x1', '倍速', 'hud-speed', '切换倍速 x1 / x2 / x3（F）', () => this.host.cycleSpeed());
    this.elSpeed = speedBtn.btn;
    this.elSpeedIco = speedBtn.ico;
    const soundBtn = this.mkHudBtn('♪', '音效', 'hud-sound', '音效开关（静音 / 取消静音）', () => this.host.toggleSound());
    this.elSound = soundBtn.btn;
    this.elSoundIco = soundBtn.ico;
    const pauseBtn = this.mkHudBtn('⏸', '暂停', 'hud-pause2', '暂停（空格）', () => this.host.togglePause());
    const right = h('div', { class: 'hud-right' }, [this.elSpeed, this.elSound, pauseBtn.btn]);
    this.hud.append(left, mid, right);
    layer.append(this.hud);

    // ---- next wave preview
    this.elNext = h('div', { class: 'next-wave', attrs: { 'data-testid': 'next-wave' } });
    layer.append(this.elNext);
    // ---- boss bar
    this.elBoss = h('div', { class: 'boss-bar hidden', attrs: { 'data-testid': 'boss-bar' } });
    layer.append(this.elBoss);

    // ---- hero card
    const hd = b.hero.def;
    const port = h('div', { class: 'hero-portrait' });
    const img = h('img', { attrs: { alt: hd.name, draggable: 'false' } });
    img.src = this.heroImgUrl;
    port.append(img);
    this.elHeroLv = h('span', { class: 'hero-lv', text: 'Lv.1' });
    this.elHeroText = h('span', { text: '' });
    this.elHeroHp = h('span', { text: '' });
    this.elHeroHpBar = h('i', { attrs: { style: 'width:100%' } });
    this.elHeroXpBar = h('i', { attrs: { style: 'width:0%' } });
    const info = h('div', { class: 'hero-info' }, [
      h('div', { class: 'hero-name', attrs: { 'data-testid': 'hero-name' } }, [hd.name, this.elHeroLv]),
      h('div', { class: 'bar hp' }, [this.elHeroHpBar]),
      h('div', { class: 'hero-hp-text' }, [this.elHeroText, this.elHeroHp]),
      h('div', { class: 'bar xp' }, [this.elHeroXpBar]),
    ]);
    this.elHeroSkill = h('button', { class: 'skill-btn', attrs: { title: `${hd.skillName}（Q）— ${hd.skillDesc}`, 'data-testid': 'btn-hero-skill' }, on: { click: () => this.host.castHeroSkill() } });
    this.elHeroCard = h('div', { class: 'hero-card', attrs: { 'data-testid': 'hero-card' } }, [port, info, this.elHeroSkill]);
    this.elHeroCard.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('.skill-btn')) return;
      this.host.toggleHeroSelect();
    });

    // ---- global skills: kept in the bottom-left hero console so they never cover the
    // battlefield or the exit keep on the right side of the map.
    const mkSkill = (id: 'guardian' | 'meteor', glyph: string, name: string, sub: string, key: string) => {
      const btn = h('button', { class: `gskill ${id}`, attrs: { title: `${name}（${key}）— ${sub}，点击后再点战场施放`, 'data-testid': `btn-${id}` }, on: { click: () => this.host.armSkill(id) } });
      btn.append(
        h('span', { class: 'gsk-key', text: key }),
        h('span', { class: 'gsk-icon', text: glyph }),
        h('span', { class: 'gsk-name', text: name }),
        h('span', { class: 'gsk-sub', text: sub }),
      );
      return btn;
    };
    this.elGuardian = mkSkill('guardian', '卫', '圣火援军', '召唤守卫', 'W');
    this.elMeteor = mkSkill('meteor', '陨', '陨星审判', '范围眩晕', 'E');
    const console_ = h('div', { class: 'hero-console', attrs: { 'data-testid': 'hero-console' } }, [this.elHeroCard, this.elGuardian, this.elMeteor]);
    layer.append(console_);

    // ---- tower info card (sits to the right of the hero console)
    this.elTowerCard = h('div', { class: 'tower-card hidden', attrs: { 'data-testid': 'tower-card' } });
    layer.append(this.elTowerCard);

    // ---- radial + banner + toasts + tutorial + idle helper strip
    this.elRadial = h('div', { class: 'radial', attrs: { 'data-testid': 'radial' } });
    layer.append(this.elRadial);
    this.elBanner = h('div', { class: 'banner hidden' });
    layer.append(this.elBanner);
    this.elToasts = h('div', { class: 'toasts' });
    layer.append(this.elToasts);
    this.elTutorial = h('div', { class: 'tutorial hidden', attrs: { 'data-testid': 'tutorial' } });
    layer.append(this.elTutorial);
    // idle helper strip: always tells a new player which part does what (hidden while a menu is open)
    this.elHint = h('div', { class: 'hint-bar hidden', attrs: { 'data-testid': 'hint-bar' } }, [
      h('span', { class: 'hint-chip' }, [h('b', { text: '点＋石台' }), '建防御塔']),
      h('span', { class: 'hint-chip' }, [h('b', { text: '点塔' }), '升级 · 专精 · 出售']),
      h('span', { class: 'hint-chip' }, [h('b', { text: '点地面' }), '指挥英雄']),
    ]);
    layer.append(this.elHint);
  }

  // --------------------------------------------------------------- helpers --
  private setText(el: HTMLElement, text: string): void {
    if (el.textContent !== text) el.textContent = text;
  }

  forceRefresh(): void {
    // sentinel values: guarantee the next update() re-renders the radial & tower card even when
    // the selection became empty (an empty signature would otherwise compare equal and leave
    // a stale card on screen).
    this.radialSig = '\u0000force';
    this.towerCardSig = '\u0000force';
    this.elNextSig = '';
    this.elBossSig = '';
    this.elCallText = '';
  }

  // ---------------------------------------------------------------- update --
  update(): void {
    if (!this.mounted || !this.host) return;
    const host = this.host;
    const b = host.battle;
    const save = host.save;
    const now = performance.now();

    // lives / gold / wave
    this.setText(this.elLives, `${b.lives}/${b.maxLives}`);
    this.elLives.parentElement?.classList.toggle('low', b.lives <= Math.max(2, b.maxLives * 0.25));
    this.setText(this.elGold, `${Math.floor(b.gold)}`);
    const total = b.totalWaves;
    this.setText(this.elWave, `${Math.max(0, b.waveIndex + 1)}/${total}`);
    const frac = b.phase === 'prep' ? (b.waveIndex + 1) / total : b.phase === 'wave' ? (b.waveIndex + 0.55) / total : b.phase === 'victory' ? 1 : 0;
    const wf = `${Math.round(Math.max(0, Math.min(1, frac)) * 100)}%`;
    if (this.elWaveFill.style.width !== wf) this.elWaveFill.style.width = wf;

    // call-wave button
    const can = b.canCallNext();
    const bonus = can ? b.earlyBonus() : 0;
    let callText: string;
    if (b.phase === 'victory' || b.phase === 'defeat') callText = '战斗结束';
    else if (can) callText = bonus > 0 ? `提前开波 +${bonus}` : `第 ${b.waveIndex + 2} 波`;
    else if (b.waveIndex + 1 >= total) callText = '最终波进行中';
    else callText = `第 ${b.waveIndex + 1} 波进行中`;
    if (callText !== this.elCallText) {
      this.elCallText = callText;
      this.elCall.textContent = callText;
    }
    const dis = !can || host.over;
    if (this.elCall.disabled !== dis) this.elCall.disabled = dis;

    // next wave preview
    const nwi = b.nextWaveInfo;
    const nextSig = nwi ? `${nwi.index}:${nwi.groups.map((g) => g.type + g.count).join(',')}` : 'none';
    if (nextSig !== this.elNextSig) {
      this.elNextSig = nextSig;
      clear(this.elNext);
      if (nwi) {
        this.elNext.append(h('b', { text: '下一波' }));
        for (const g of nwi.groups) {
          const def = ENEMY_MAP[g.type];
          const chip = h('span', { class: `next-chip${def?.boss ? ' boss' : ''}`, attrs: { title: def?.name ?? g.type } });
          const img = h('img', { attrs: { alt: def?.name ?? '' } });
          img.src = spriteDataUrl(`enemy:${g.type}`, 1);
          chip.append(img, `${def?.boss ? def.name : def?.name ?? g.type}×${g.count}`);
          this.elNext.append(chip);
        }
      } else if (b.phase !== 'victory' && b.phase !== 'defeat') {
        this.elNext.append(h('b', { text: '最终波 · 倾尽全力！' }));
      }
    }

    // boss bar
    const boss = b.enemies.find((e) => e.alive && e.boss);
    const bossSig = boss ? `${boss.id}:${Math.round((boss.hp / boss.maxHp) * 100)}:${boss.def.id}` : '';
    if (bossSig !== this.elBossSig) {
      this.elBossSig = bossSig;
      if (boss) {
        this.elBoss.classList.remove('hidden');
        const pct = Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100));
        this.elBoss.innerHTML = '';
        this.elBoss.append(
          h('div', { class: 'bb-name' }, [h('span', { text: boss.def.name }), h('span', { text: `${Math.ceil(boss.hp)} / ${boss.maxHp}` })]),
          h('div', { class: 'bb-track' }, [h('div', { class: 'bb-fill', attrs: { style: `width:${pct}%` } })]),
        );
      } else this.elBoss.classList.add('hidden');
    }

    // hero card
    const hero = b.hero;
    this.setText(this.elHeroLv, `Lv.${hero.level}`);
    const hpPct = Math.max(0, Math.min(1, hero.hp / hero.maxHp));
    this.elHeroHpBar.style.width = `${Math.round(hpPct * 100)}%`;
    this.elHeroHpBar.parentElement?.classList.toggle('low', hpPct < 0.4);
    this.setText(this.elHeroText, hero.alive ? `生命 ${Math.ceil(hero.hp)}/${hero.maxHp}` : `阵亡 · ${Math.ceil(hero.respawnTimer)}s 后复活`);
    this.setText(this.elHeroHp, hero.alive ? `攻 ${Math.round(hero.dmg)}` : '');
    this.elHeroXpBar.style.width = `${Math.round(Math.max(0, Math.min(1, hero.xp / hero.xpNext)) * 100)}%`;
    this.elHeroCard.classList.toggle('dead', !hero.alive);
    this.elHeroCard.classList.toggle('selected', host.heroSelected);

    // hero skill button
    {
      const btn = this.elHeroSkill;
      const cd = hero.alive ? hero.skillCd : 0;
      let sig = `${hero.alive}:${hero.skillCd > 0 ? Math.ceil(hero.skillCd) : 0}:${hero.respawnTimer > 0 && !hero.alive ? Math.ceil(hero.respawnTimer) : 0}:${hero.def.skillName}`;
      if (btn.dataset.sig !== sig) {
        btn.dataset.sig = sig;
        clear(btn);
        const SKILL_GLYPH: Record<string, [string, string]> = {
          arthur: ['斩', '灼烧回血'],
          lyra: ['箭', '箭雨眩晕'],
          sera: ['星', '星陨灼烧'],
          livia: ['灯', '圣域群疗'],
        };
        const [glyph, sub] = SKILL_GLYPH[hero.def.id] ?? ['技', '英雄技能'];
        btn.append(h('span', { class: 'sk-key', text: 'Q' }), h('span', { class: 'sk-glyph', text: glyph }), h('span', { class: 'sk-name', text: hero.def.skillName }), h('span', { class: 'sk-sub', text: sub }));
        if (!hero.alive) {
          btn.append(h('div', { class: 'cd-mask', text: `${Math.ceil(hero.respawnTimer)}s` }));
        } else if (cd > 0) {
          btn.append(h('div', { class: 'cd-mask', text: `${Math.ceil(cd)}` }));
        }
        btn.classList.toggle('ready', hero.alive && cd <= 0 && !host.over);
        btn.disabled = !hero.alive || cd > 0 || host.over;
      }
      void sig;
    }

    // global skill buttons
    const updSkill = (btn: HTMLButtonElement, cd: number, armed: boolean, glyph: string, name: string, sub: string, key: string) => {
      const root = btn;
      const sig = `${cd > 0 ? Math.ceil(cd) : 0}:${armed}:${host.over}`;
      if (root.dataset.sig !== sig) {
        root.dataset.sig = sig;
        clear(root);
        root.append(
          h('span', { class: 'gsk-key', text: key }),
          h('span', { class: 'gsk-icon', text: glyph }),
          h('span', { class: 'gsk-name', text: name }),
          h('span', { class: 'gsk-sub', text: armed ? '点击战场施放' : sub }),
        );
        if (cd > 0) root.append(h('div', { class: 'cd-mask', text: `${Math.ceil(cd)}` }));
        root.classList.toggle('ready', cd <= 0 && !host.over);
        root.classList.toggle('armed', armed);
        root.disabled = cd > 0 || host.over;
      }
    };
    updSkill(this.elGuardian, b.guardianCd, host.targeting === 'guardian', '卫', '圣火援军', '召唤守卫', 'W');
    updSkill(this.elMeteor, b.meteorCd, host.targeting === 'meteor', '陨', '陨星审判', '范围眩晕', 'E');

    // speed / sound / pause buttons (icon + caption)
    this.setText(this.elSpeedIco, `x${b.speed}`);
    this.setText(this.elSoundIco, save.settings.muted ? '✕' : '♪');
    this.setText(this.elPauseIco, host.paused ? '▶' : '☰');

    // idle helper strip: tells a new player what is what while nothing is selected
    {
      const idle = host.buildSpot == null && host.selectedTower == null && !host.targeting && !host.heroSelected;
      const showHint = !host.over && !host.paused && idle && (b.waveIndex < 2 || !save.tutorialDone) && b.phase !== 'victory' && b.phase !== 'defeat';
      if (showHint !== this.hintVisible) {
        this.hintVisible = showHint;
        this.elHint.classList.toggle('hidden', !showHint);
      }
    }

    // radial menu
    const rsig = `${host.buildSpot ?? '-'}|${host.selectedTower ?? '-'}|${Math.floor(b.gold)}|${b.towers.map((t) => `${t.id}:${t.level}:${t.spec ?? ''}`).join(',')}|${host.targeting ?? ''}|${host.over}|${this.sellConfirmFor ?? '-'}`;
    if (rsig !== this.radialSig) {
      this.radialSig = rsig;
      this.renderRadial();
    }

    // tower card
    const tcsig = host.selectedTower != null ? `${host.selectedTower}:${Math.floor(b.gold)}` : '';
    if (tcsig !== this.towerCardSig || (tcsig === '' && !this.elTowerCard.classList.contains('hidden'))) {
      this.towerCardSig = tcsig;
      this.renderTowerCard();
    }

    // tutorial
    this.updateTutorial(now);
  }

  // ----------------------------------------------------------- radial menu --
  private renderRadial(): void {
    const host = this.host;
    const b = host.battle;
    const radial = this.elRadial;
    clear(radial);
    if (host.over) return;
    // a pending sell confirmation only makes sense while the same tower stays selected
    if (this.sellConfirmFor != null && host.selectedTower !== this.sellConfirmFor) {
      this.sellConfirmFor = null;
      window.clearTimeout(this.sellConfirmTimer);
    }

    // compact (phone) layout: bigger touch circles further from the spot; wide stages need the
    // horizontal offset of the playfield so items still land on their stone spot.
    const compact = host.compact;
    const offX = host.viewOffX;
    const half = compact ? 40 : 32;
    const minX = compact ? 44 : 40;
    const maxX = Math.min(920, 960 + offX - half);
    const minY = compact ? 106 : 90;
    const maxY = compact ? 486 : 500;
    const place = (center: { x: number; y: number }, count: number, radius: number) => {
      const pts: { x: number; y: number }[] = [];
      for (let i = 0; i < count; i++) {
        const ang = -Math.PI / 2 + (i * Math.PI * 2) / count;
        let px = center.x + Math.cos(ang) * radius;
        let py = center.y + Math.sin(ang) * radius;
        px = Math.max(minX, Math.min(maxX, px));
        py = Math.max(minY, Math.min(maxY, py));
        pts.push({ x: px + offX, y: py });
      }
      return pts;
    };

    if (host.buildSpot != null) {
      const spot = b.spots[host.buildSpot];
      if (!spot || spot.towerId != null) return;
      const center = { x: spot.x, y: spot.y + 60 };
      const pts = place(center, TOWER_ORDER.length, compact ? 112 : 80);
      TOWER_ORDER.forEach((tid, i) => {
        const def = TOWER_MAP[tid];
        const cost = b.buildCost(tid);
        const afford = b.gold >= cost;
        const item = h('button', {
          class: `radial-item${afford ? '' : ' disabled'}`,
          attrs: { style: `left:${pts[i].x}px;top:${pts[i].y}px`, 'data-testid': `build-${tid}`, title: `${def.name}：${def.desc}` },
          on: { click: (e) => { e.stopPropagation(); if (afford) host.build(host.buildSpot!, tid); } },
        });
        const btn = h('div', { class: 'radial-btn' });
        const img = h('img', { attrs: { alt: def.name, draggable: 'false' } });
        img.src = spriteDataUrl(`tower:${tid}:1:null`, 1.5);
        const tag = h('div', { class: `radial-tag${afford ? '' : ' short'}` }, [h('i', { class: 'ico ico-coin' }), `${cost}`]);
        btn.append(img, tag);
        item.append(btn, h('div', { class: 'radial-label', text: def.name }));
        radial.append(item);
      });
      return;
    }

    if (host.selectedTower != null) {
      const tw = b.getTower(host.selectedTower);
      if (!tw) return;
      const def = TOWER_MAP[tw.towerId];
      const center = { x: tw.x, y: tw.y + 60 - 16 };
      type Item = { cls: string; glyph?: string; img?: string; label: string; tag: string; short?: boolean; enabled: boolean; onClick: () => void; testid: string };
      const items: Item[] = [];
      if (!tw.spec && tw.level < 4) {
        const cost = b.upgradeCost(tw) ?? 0;
        items.push({ cls: 'upgrade', glyph: '▲', label: `升级 Lv.${tw.level + 1}`, tag: `${cost}`, short: b.gold < cost, enabled: b.gold >= cost, onClick: () => host.upgrade(tw.id), testid: 'tower-upgrade' });
      }
      if (!tw.spec && tw.level >= 4) {
        for (const sp of def.specs) {
          const cost = b.upgradeCost(tw, sp.id) ?? 0;
          items.push({ cls: 'spec', img: spriteDataUrl(`tower:${tw.towerId}:4:${sp.id}`, 1.35), label: sp.name, tag: `${cost}`, short: b.gold < cost, enabled: b.gold >= cost, onClick: () => host.upgrade(tw.id, sp.id), testid: `tower-spec-${sp.id}` });
        }
      }
      const confirming = this.sellConfirmFor === tw.id;
      items.push({
        cls: `sell${confirming ? ' confirm' : ''}`,
        glyph: '售',
        label: confirming ? '确认出售' : '出售',
        tag: `+${b.sellValue(tw)}`,
        enabled: true,
        onClick: () => this.onSellClick(tw.id),
        testid: 'tower-sell',
      });
      items.push({ cls: 'close', glyph: '✕', label: '关闭', tag: '', enabled: true, onClick: () => host.closeRadial(), testid: 'tower-close' });
      const radius = items.length >= 4 ? (compact ? 90 : 62) : compact ? 84 : 58;
      const pts = place(center, items.length, radius);
      items.forEach((it, i) => {
        const el = h('button', {
          class: `radial-item ${it.cls}${it.enabled ? '' : ' disabled'}`,
          attrs: { style: `left:${pts[i].x}px;top:${pts[i].y}px`, 'data-testid': it.testid, title: it.label },
          on: { click: (e) => { e.stopPropagation(); if (it.enabled) it.onClick(); } },
        });
        const btn = h('div', { class: 'radial-btn' });
        if (it.img) {
          const img = h('img', { attrs: { alt: it.label, draggable: 'false' } });
          img.src = it.img;
          img.style.maxWidth = '40px';
          img.style.maxHeight = '38px';
          btn.append(img);
        } else btn.append(h('span', { class: 'rb-glyph', text: it.glyph ?? '' }));
        if (it.tag) {
          const tag = h('div', { class: `radial-tag${it.short ? ' short' : ''}` }, it.cls === 'sell' ? [h('i', { class: 'ico ico-coin' }), it.tag] : it.cls === 'close' ? [it.tag] : [h('i', { class: 'ico ico-coin' }), it.tag]);
          btn.append(tag);
        }
        el.append(btn, h('div', { class: 'radial-label', text: it.label }));
        radial.append(el);
      });
    }
  }

  /** Two-step sell: the first tap arms a confirm state for 3s, a second tap within it sells. */
  private onSellClick(towerId: number): void {
    if (this.sellConfirmFor === towerId) {
      this.sellConfirmFor = null;
      window.clearTimeout(this.sellConfirmTimer);
      this.host.sell(towerId);
      return;
    }
    this.sellConfirmFor = towerId;
    window.clearTimeout(this.sellConfirmTimer);
    this.sellConfirmTimer = window.setTimeout(() => {
      if (this.sellConfirmFor !== towerId) return;
      this.sellConfirmFor = null;
      this.forceRefresh();
    }, 3000);
    this.forceRefresh();
  }

  private renderTowerCard(): void {
    const host = this.host;
    const b = host.battle;
    const card = this.elTowerCard;
    clear(card);
    const tw = host.selectedTower != null ? b.getTower(host.selectedTower) : undefined;
    if (!tw) {
      card.classList.add('hidden');
      return;
    }
    card.classList.remove('hidden');
    const def = TOWER_MAP[tw.towerId];
    const st = b.statsOf(tw);
    const spec = tw.spec ? def.specs.find((s) => s.id === tw.spec) : null;
    const name = spec ? `${def.name} · ${spec.name}` : `${def.name} Lv.${tw.level}`;
    card.append(h('h4', {}, [name, h('small', { text: spec ? spec.title : def.title })]));
    if (st.auraRadius > 0 && st.dmg === 0) {
      // support tower (war-drum): show its aura instead of DPS
      const parts = [
        h('span', {}, ['光环半径 ', h('b', { text: `${Math.round(st.auraRadius * b.bonus.rangeMult)}` })]),
        h('span', {}, ['攻速 ', h('b', { text: `+${Math.round(st.auraRate * 100)}%` })]),
        h('span', {}, ['伤害 ', h('b', { text: `+${Math.round(st.auraDmg * 100)}%` })]),
      ];
      if (st.auraShred > 0) parts.push(h('span', {}, ['破甲 ', h('b', { text: `${st.auraShred}` })]));
      if (st.auraBounty > 0) parts.push(h('span', {}, ['赏金 ', h('b', { text: `+${st.auraBounty}` })]));
      if (st.auraBurnDps > 0) parts.push(h('span', {}, ['灼烧 ', h('b', { text: `${st.auraBurnDps}/s` })]));
      if (st.income > 0) parts.push(h('span', {}, ['产出 ', h('b', { text: `${st.income} 金 / ${st.incomeInterval}s` })]));
      card.append(h('div', { class: 'tc-stats' }, parts));
      card.append(h('div', { class: 'tc-desc', text: spec ? spec.desc : def.desc }));
    } else if (st.soldiers) {
      const sd = st.soldiers;
      card.append(h('div', { class: 'tc-stats' }, [
        h('span', {}, ['士兵 ', h('b', { text: `${sd.count} 名 · ${sd.label}` })]),
        h('span', {}, ['生命 ', h('b', { text: `${Math.round(sd.hp)}` })]),
        h('span', {}, ['攻击 ', h('b', { text: `${sd.dmg.toFixed(1)} / ${sd.attackInterval}s` })]),
        h('span', {}, ['护甲 ', h('b', { text: `${sd.armor}` })]),
      ]));
      card.append(h('div', { class: 'tc-desc', text: spec ? spec.desc : def.desc }));
    } else {
      const dps = st.dmg * st.rate * (st.multiShot ? st.multiShot : 1);
      const typeTxt = st.damageType === 'magic' ? '魔法' : st.damageType === 'true' ? '真实' : '物理';
      card.append(h('div', { class: 'tc-stats' }, [
        h('span', {}, ['伤害 ', h('b', { text: st.dmg.toFixed(0) })]),
        h('span', {}, ['攻速 ', h('b', { text: `${st.rate.toFixed(2)}/s` })]),
        h('span', {}, ['射程 ', h('b', { text: `${Math.round(st.range)}` })]),
        h('span', {}, ['DPS ', h('b', { text: `${dps.toFixed(0)}` })]),
        h('span', {}, [h('b', { text: typeTxt })]),
        ...(st.slowPct > 0 ? [h('span', {}, ['减速 ', h('b', { text: `${Math.round(st.slowPct * 100)}% / ${st.slowDur}s` })])] : []),
        ...(st.bonusVsSlowed > 0 ? [h('span', {}, ['对减速 ', h('b', { text: `+${Math.round((st.bonusVsSlowed - 1) * 100)}%` })])] : []),
        ...(st.freezeEvery > 0 ? [h('span', {}, ['冻结 ', h('b', { text: `每 ${st.freezeEvery} 发 · ${st.freezeDur}s` })])] : []),
      ]));
      card.append(h('div', { class: 'tc-desc', text: spec ? spec.desc : def.desc }));
    }
    if (!tw.spec && tw.level < 4) {
      card.append(h('div', { class: 'tc-next', text: `下一级：${def.levels[tw.level].upgradeText}` }));
    } else if (!tw.spec && tw.level >= 4) {
      card.append(h('div', { class: 'tc-next', text: `已达 4 级 · 可选择专精：${def.specs[0].name} 或 ${def.specs[1].name}` }));
    }
  }

  // -------------------------------------------------------------- tutorial --
  private updateTutorial(_now: number): void {
    const host = this.host;
    const b = host.battle;
    const save = host.save;
    let text = '';
    let pulse: '' | 'call' | 'heroSkill' | 'guardian' = '';
    if (b.level.id === 'l1' && !save.tutorialDone && !host.over && b.waveIndex < 4) {
      if (b.towers.length === 0) text = '点击战场上发光的<b>＋ 石台</b>，在环形菜单里建造第一座防御塔。推荐先建<b>弓箭塔</b>（对飞行敌人 +30% 伤害）。';
      else if (b.towers.length < 3) text = '很好！再建 1~2 座塔：<b>剑士兵营</b>（80 金）会派出士兵阻挡地面敌人，<b>法师塔</b>（100 金）克制重甲敌人。';
      else if (b.waveIndex < 0) { text = '防线已就绪！点上方<b>「提前开波」</b>可立刻召唤敌人，并按剩余倒计时奖励额外金币（最多 +12）。'; pulse = 'call'; }
      else if (b.waveIndex < 2) { text = `点击<b>战场地面</b>即可指挥英雄移动；点左下角<b>「${b.hero.def.skillName}」</b>（Q）释放英雄技能。`; pulse = 'heroSkill'; }
      else { text = '右下角两个全局技能：<b>圣火援军</b>（W）空投 3 名守卫拦路，<b>陨星审判</b>（E）范围伤害 + 眩晕。点击已建的塔可升级、专精（4 级）或出售。'; pulse = 'guardian'; }
    }
    const sig = text;
    if (sig !== this.tutorialSig) {
      this.tutorialSig = sig;
      if (!text) {
        this.elTutorial.classList.add('hidden');
        clear(this.elTutorial);
      } else {
        this.elTutorial.classList.remove('hidden');
        clear(this.elTutorial);
        this.elTutorial.append(
          h('div', { class: 'tut-icon', text: '?' }),
          h('div', { class: 'tut-text', html: text }),
          h('button', { class: 'btn btn-ghost', text: '跳过教学', attrs: { 'data-testid': 'tutorial-skip' }, on: { click: () => host.skipTutorial() } }),
        );
      }
    }
    // pulse the control the current tutorial line is talking about
    if (pulse !== this.tutorialPulse) {
      this.tutorialPulse = pulse;
      this.elCall.classList.toggle('hint-pulse', pulse === 'call');
      this.elHeroSkill.classList.toggle('hint-pulse', pulse === 'heroSkill');
      this.elGuardian.classList.toggle('hint-pulse', pulse === 'guardian');
    }
  }

  // ------------------------------------------------------- banners & toasts --
  banner(main: string, sub: string, cls = ''): void {
    if (!this.mounted) return;
    const el = this.elBanner;
    el.className = `banner ${cls}`;
    el.innerHTML = '';
    el.append(h('div', { class: 'bn-main', text: main }));
    if (sub) el.append(h('div', { class: 'bn-sub', text: sub }));
    // restart CSS animation
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = '';
    window.clearTimeout(this.bannerTimer);
    this.bannerTimer = window.setTimeout(() => {
      if (!this.mounted) return;
      el.className = 'banner hidden';
    }, 2300);
  }

  toast(text: string, cls = ''): void {
    if (!this.mounted) return;
    const t = h('div', { class: `toast ${cls}`, text });
    this.elToasts.append(t);
    window.setTimeout(() => t.remove(), 3200);
  }

  /** Action toast with an undo button, shown after a tower sale for 5 seconds. */
  showSellUndo(refund: number): void {
    if (!this.mounted) return;
    this.hideSellUndo();
    const btn = h('button', { class: 'undo-btn', text: '撤销', attrs: { 'data-testid': 'sell-undo-btn', title: '撤销刚才的出售' }, on: { click: () => this.host.undoSell() } });
    const bar = h('div', { class: 'toast undo', attrs: { 'data-testid': 'sell-undo' } }, [h('span', { text: `已出售 +${refund} 金币` }), btn]);
    this.elToasts.append(bar);
    this.undoBar = bar;
    this.undoTimer = window.setTimeout(() => this.hideSellUndo(), 5000);
  }

  hideSellUndo(): void {
    window.clearTimeout(this.undoTimer);
    this.undoBar?.remove();
    this.undoBar = null;
  }

  // ------------------------------------------------------------- pause UI ---
  showPause(): void {
    if (!this.mounted) return;
    this.hidePause();
    const host = this.host;
    const b = host.battle;
    const save = host.save;
    const overlay = h('div', { class: 'overlay', attrs: { 'data-testid': 'pause-overlay' } });
    const panel = h('div', { class: 'pause-panel' });
    panel.append(
      h('h2', { text: '暂 停' }),
      h('div', { class: 'pp-sub', text: `${b.level.name} · ${b.difficulty === 'hard' ? '困难模式' : '普通模式'} · 波次 ${Math.max(0, b.waveIndex + 1)}/${b.totalWaves}` }),
    );
    const grid = h('div', { class: 'pause-grid' });
    const mkSlider = (label: string, key: 'music' | 'sfx') => {
      const val = h('span', { class: 'set-val', text: `${Math.round(save.settings[key] * 100)}%` });
      const input = h('input', { attrs: { type: 'range', min: '0', max: '100', value: String(Math.round(save.settings[key] * 100)) }, on: { input: (e) => { const v = Number((e.target as HTMLInputElement).value) / 100; save.settings[key] = v; val.textContent = `${Math.round(v * 100)}%`; host.applySettings(); } } });
      return h('div', { class: 'set-row', attrs: { style: 'padding:4px 2px' } }, [h('label', { text: label }), input, val]);
    };
    grid.append(mkSlider('音乐音量', 'music'), mkSlider('音效音量', 'sfx'));
    const swRow = (label: string, on: boolean, fn: () => void, testid: string) => {
      const sw = h('button', { class: `switch${on ? ' on' : ''}`, attrs: { 'data-testid': testid, 'aria-pressed': on ? 'true' : 'false' }, on: { click: () => { fn(); sw.classList.toggle('on'); sw.setAttribute('aria-pressed', sw.classList.contains('on') ? 'true' : 'false'); } } }, [h('i')]);
      return h('div', { class: 'set-row', attrs: { style: 'padding:4px 2px;border-bottom:none' } }, [h('label', { text: label }), sw]);
    };
    grid.append(
      swRow('静音', save.settings.muted, () => { save.settings.muted = !save.settings.muted; host.applySettings(); }, 'pause-mute'),
      swRow('伤害飘字', save.settings.showDamage !== false, () => { save.settings.showDamage = !(save.settings.showDamage !== false); host.applySettings(); }, 'pause-damage'),
    );
    panel.append(grid);
    panel.append(h('div', { class: 'pp-sub hotkeys', attrs: { style: 'margin:2px 0 10px;font-size:12px' }, text: '快捷键：空格 暂停 / 继续 · F 切换倍速 · W 圣火援军 · E 陨星审判 · Q 英雄技能 · 1-6 选择塔 · Esc 取消' }));
    panel.append(
      h('div', { class: 'pause-actions' }, [
        h('button', { class: 'btn btn-primary btn-lg', text: '继续战斗', attrs: { 'data-testid': 'pause-resume' }, on: { click: () => host.pauseAction('resume') } }),
        h('button', { class: 'btn', text: '重新开始', attrs: { 'data-testid': 'pause-restart' }, on: { click: () => host.pauseAction('restart') } }),
        h('button', { class: 'btn btn-ghost', text: '返回地图', attrs: { 'data-testid': 'pause-map' }, on: { click: () => host.pauseAction('map') } }),
        h('button', { class: 'btn btn-ghost', text: '全屏切换', attrs: { 'data-testid': 'pause-fullscreen' }, on: { click: () => host.toggleFullscreen() } }),
      ]),
    );
    // cheat-sheet sits below the buttons so "继续战斗" never scrolls out of reach when it is expanded
    panel.append(this.buildLegend());
    overlay.append(panel);
    this.dialogRoot.append(overlay);
    this.elPauseOverlay = overlay;
  }

  /** collapsible cheat-sheet explaining every control on the battle screen */
  private buildLegend(): HTMLElement {
    const legend = h('details', { class: 'pause-legend', attrs: { 'data-testid': 'pause-legend' } });
    legend.append(h('summary', { text: '这一屏的按钮分别是干什么的？' }));
    const items: [string, string][] = [
      ['守备之火（左上）', '敌人走到终点会扣生命，归零即战败'],
      ['金币（左上）', '建塔、升级、专精都要花金币；击杀与提前开波获得'],
      ['波次 / 提前开波', '点「提前开波」立刻召唤下一波，额外奖励金币'],
      ['＋ 石台', '点击空石台 → 环形菜单选择 6 种防御塔'],
      ['已建防御塔', '点击 → 升级（4 级）→ 二选一专精 / 出售返还 70%（需二次确认，5 秒内可撤销）'],
      ['英雄卡（左下）', '点卡片再点地面移动英雄；直接点地面也能指挥'],
      ['Q 英雄技能', '当前英雄的范围技能（Q）：伤害、控制与回血'],
      ['W 圣火援军', '先点按钮，再点战场：空投 3 名守卫拦路'],
      ['E 陨星审判', '先点按钮，再点敌人密集处：范围魔法伤害 + 眩晕'],
      ['右上按钮', '☰ 菜单（打开本页）· x1 倍速 · ♪ 音效 · ⏸ 暂停'],
      ['底部提示条', '空场时显示三步要点：点石台建塔 → 点塔升级 · 点地面指挥英雄'],
    ];
    const lgrid = h('div', { class: 'legend-grid' });
    for (const [k, v] of items) lgrid.append(h('div', { class: 'legend-item' }, [h('b', { text: k }), h('span', { text: v })]));
    legend.append(lgrid);
    return legend;
  }

  hidePause(): void {
    this.elPauseOverlay?.remove();
    this.elPauseOverlay = null;
  }

  // ------------------------------------------------------------ result UI ---
  showResult(info: ResultInfo, onNext: () => void, onRetry: () => void, onMap: () => void): void {
    if (!this.mounted) return;
    this.hidePause();
    this.elResultOverlay?.remove();
    const overlay = h('div', { class: 'overlay', attrs: { 'data-testid': 'result-overlay' } });
    const panel = h('div', { class: `result-panel${info.victory ? '' : ' defeat'}` });
    panel.append(
      h('h2', { text: info.victory ? '胜 利' : '败 北', attrs: { 'data-testid': 'result-title' } }),
      h('div', { class: 'rs-sub', text: info.victory ? `${info.levelName} · ${info.subtitle}` : `${info.levelName} 的守备之火熄灭了…` }),
    );
    const stars = h('div', { class: 'result-stars' });
    for (let i = 0; i < 3; i++) {
      const s = h('i', { class: `star big${info.victory && i < info.stars ? ' on' : ''}` });
      if (info.victory && i < info.stars) s.style.animationDelay = `${0.15 + i * 0.22}s`;
      stars.append(s);
    }
    panel.append(stars);

    const grid = h('div', { class: 'result-grid' });
    const st = info.stats;
    const cell = (v: string, l: string) => h('div', { class: 'rg-cell' }, [h('b', { text: v }), h('span', { text: l })]);
    grid.append(
      cell(`${st.kills}`, '击杀敌人'),
      cell(`${st.goldEarned}`, '战斗金币'),
      cell(`${info.lives}/${info.maxLives}`, '守备之火'),
      cell(`${fmtTime(info.time)}`, '战斗用时'),
      cell(`${st.towersBuilt}`, '建造防御塔'),
      cell(`${st.specCount}`, '专精形态'),
      cell(`${st.heroKills + st.heroSkillKills}`, '英雄击杀'),
      cell(`${st.bossKills}`, '首领击杀'),
    );
    panel.append(grid);

    const rewards = h('div', { class: 'reward-line' });
    if (info.victory) {
      rewards.append(
        h('span', { class: 'reward-pill gold' }, [h('i', { class: 'ico ico-coin' }), `王国金币 +${info.kingdomGold}`]),
        h('span', { class: 'reward-pill xp', attrs: { 'data-testid': 'reward-xp' } }, [`${info.heroName} 经验 +${info.heroXp}`]),
      );
      if (info.heroLevelAfter > info.heroLevelBefore) rewards.append(h('span', { class: 'reward-pill up', text: `${info.heroName} 升级 Lv.${info.heroLevelBefore} → Lv.${info.heroLevelAfter}` }));
      if (info.firstClear) rewards.append(h('span', { class: 'reward-pill gold', text: '首次通关加成！' }));
    } else {
      rewards.append(
        h('span', { class: 'reward-pill xp', attrs: { 'data-testid': 'reward-xp' } }, [`${info.heroName} 经验 +${info.heroXp}`]),
        h('span', { class: 'reward-pill', text: '调整建塔与技能时机，再试一次！' }),
      );
    }
    panel.append(rewards);

    if (info.newAchievements.length) {
      const ach = h('div', { class: 'result-ach' });
      for (const a of info.newAchievements) ach.append(h('div', { class: 'ra-item', text: `成就达成：${a.name} — ${a.desc}（王国金币 +${a.reward}）` }));
      panel.append(ach);
    }

    if (info.newRelics.length) {
      const rel = h('div', { class: 'result-ach result-relic' });
      for (const r of info.newRelics) rel.append(h('div', { class: 'ra-item', attrs: { 'data-testid': 'result-relic' }, text: `圣物入阁：${r.name} — ${r.title}` }));
      panel.append(rel);
    }

    if (info.trial) {
      panel.append(h('div', { class: 'result-finale', attrs: { 'data-testid': 'result-trial' }, text: info.victory
        ? `⚔ 试炼通过 · ${info.trial.name} — 最佳 ${info.trial.bestWave}/${info.trial.total} 波`
        : `⚔ 试炼止步 · ${info.trial.name} — 已到 ${info.trial.bestWave}/${info.trial.total} 波，再战一次？` }));
    }
    if (info.victory && info.finale) {
      panel.append(h('div', { class: 'result-finale', attrs: { 'data-testid': 'result-finale' }, text: '✦ 余烬之外 · 十三簇火尽数点亮 — 返回世界地图，迎接「余烬之外」' }));
    } else if (info.victory && info.farFinale) {
      panel.append(h('div', { class: 'result-finale', attrs: { 'data-testid': 'result-finale' }, text: '✦ 远火长明 · 六座远火尽数重燃 — 返回世界地图，迎接「远火长明」' }));
    } else if (info.victory && info.midFinale) {
      panel.append(h('div', { class: 'result-finale', attrs: { 'data-testid': 'result-finale' }, text: '✦ 长夜已尽 · 火已归还人间 — 迎接「第一缕晨光」，远方的钟声已经响起' }));
    }

    const actions = h('div', { class: 'result-actions' });
    actions.append(h('button', { class: 'btn', text: '再次挑战', attrs: { 'data-testid': 'result-retry' }, on: { click: onRetry } }));
    if (info.victory && info.nextLevelId) actions.append(h('button', { class: 'btn btn-primary', text: '下一关', attrs: { 'data-testid': 'result-next' }, on: { click: onNext } }));
    actions.append(h('button', { class: 'btn btn-primary', text: '返回世界地图', attrs: { 'data-testid': 'result-map' }, on: { click: onMap } }));
    panel.append(actions);
    overlay.append(panel);
    this.dialogRoot.append(overlay);
    this.elResultOverlay = overlay;
  }

  /** hide any pause overlay (called when resuming) */
  clearOverlays(): void {
    this.hidePause();
  }
}

