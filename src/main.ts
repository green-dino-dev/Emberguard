// ============================================================================
// Emberguard: The Last Kingdom — application controller
// Boots the renderer, audio engine and UI layers, runs the requestAnimationFrame
// loop, wires pointer / keyboard input and persists progress to LocalStorage.
// ============================================================================
import './style.css';
import { HUD_H, VIEW_H, VIEW_W, WORLD_H } from './core/constants';
import { addHeroXp, loadSave, resetSave, setActiveHero, writeSave } from './core/save';
import type { Difficulty, LoreCategory, SaveData, TowerId } from './core/types';
import { Battle, type FxEvent } from './game/battle';
import { LEVELS, LEVEL_MAP } from './data/waves';
import { TRIAL_LEVEL_MAP, TRIAL_MAP } from './data/modes';
import { REGIONS } from './data/regions';
import { ENEMY_MAP } from './data/enemies';
import { HERO_MAP, isHeroUnlocked } from './data/heroes';
import { CUTSCENE_MAP, markCutsceneSeen, pendingCutscene } from './data/story';
import { kingdomGoldReward, isLevelUnlocked, isRegionUnlocked } from './data/regions';
import { TECH_MAP, techCost, techLocked } from './data/tech';
import { ACHIEVEMENT_MAP, evaluateAchievements, type BattleSummary } from './data/achievements';
import { RELIC_MAP, collectRelics } from './data/relics';
import { Renderer, type ViewState } from './render/renderer';
import { BattleHud, type BattleHost, type ResultInfo } from './ui/battleHud';
import { renderMenu, renderMap, renderModal, clearedNormalSet } from './ui/menus';
import { audio } from './audio/audio';
import { demand, clear } from './ui/dom';
import type { ModalKind, ScreenName, UIApi } from './ui/api';
import { applyArtVars } from './ui/artUrl';
import { h } from './ui/dom';
import { AutoPlayer } from './sim/autoPlayer';
import { balancedPlan } from './sim/plans';

const TOWER_ORDER: TowerId[] = ['archer', 'barracks', 'mage', 'artillery', 'frost', 'banner'];
const SPEEDS = [1, 2, 3];

class Game implements BattleHost, UIApi {
  // --- UIApi state
  save: SaveData;
  screen: ScreenName = 'menu';
  mapLevel: string | null = null;
  mapDiff: Difficulty = 'normal';
  mapRegion = null as UIApi['mapRegion'];
  mapChapter = 0;
  codexSel: string | null = null;
  loreSel: string | null = null;
  loreCat: LoreCategory = 'chapter';
  heroSel: string | null = null;
  relicSel: string | null = null;
  storyId: string | null = null;
  storyLine = 0;

  // --- BattleHost state
  battle!: Battle;
  buildSpot: number | null = null;
  selectedTower: number | null = null;
  targeting: 'guardian' | 'meteor' | null = null;
  heroSelected = false;
  paused = false;
  over = false;
  /** logical stage width (>= 960): wide viewports extend sideways instead of letterboxing */
  viewW: number = VIEW_W;
  /** x of the 960-wide playfield inside the stage */
  viewOffX = 0;
  /** short-landscape / phone layout (mirrors the CSS @media max-height:580px rules) */
  compact = false;

  // --- internal
  private viewport: HTMLElement;
  private stage: HTMLElement;
  private canvas: HTMLCanvasElement;
  private screenLayer: HTMLElement;
  private battleLayer: HTMLElement;
  private overlayLayer: HTMLElement;
  private modalRoot: HTMLElement;
  private hud: BattleHud;
  private renderer: Renderer;
  private modal: ModalKind = null;
  private hoverSpot: number | null = null;
  private pointerWorld: { x: number; y: number } | null = null;
  private lastFrame = 0;
  private resultShown = false;
  private resultInfo: ResultInfo | null = null;
  private activeLevelId: string | null = null;
  private activeDiff: Difficulty = 'normal';
  /** true when the current cutscene was auto-triggered by story progress (chains into the next pending one) */
  private storyAuto = false;
  private saveDirty = false;
  private lastAutoSave = 0;

  constructor() {
    this.save = loadSave();
    applyArtVars(); // painted art resolves through ./art/* online and through inlined data URLs offline
    this.viewport = demand('#viewport');
    this.stage = demand('#stage');
    this.canvas = demand('#game');
    this.screenLayer = h('div', { class: 'layer', attrs: { id: 'layer-screens' } });
    this.battleLayer = h('div', { class: 'layer', attrs: { id: 'layer-battle' } });
    this.overlayLayer = h('div', { class: 'layer', attrs: { id: 'layer-overlays' } });
    const ui = demand('#ui');
    ui.append(this.screenLayer, this.battleLayer, this.overlayLayer);
    // menus / tech / codex / achievements dialogs render into an unscaled layer so they use real
    // screen pixels (crisp text on phones, the whole tech tree fits on a 720p desktop).
    this.modalRoot = demand('#modal-root');
    this.renderer = new Renderer(this.canvas);
    this.hud = new BattleHud(this.battleLayer, this.overlayLayer, this.modalRoot);
    // pause / result dialogs live in #modal-root (real screen pixels) — clear them on screen changes
    this.computeScale();
    window.addEventListener('resize', () => this.computeScale());
    window.addEventListener('orientationchange', () => setTimeout(() => this.computeScale(), 120));
    window.addEventListener('fullscreenchange', () => setTimeout(() => this.computeScale(), 60));
    window.addEventListener('webkitfullscreenchange', () => setTimeout(() => this.computeScale(), 60));
    window.visualViewport?.addEventListener('resize', () => this.computeScale());
    this.stage.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    window.addEventListener('pointermove', (e) => this.onPointerMove(e));
    window.addEventListener('keydown', (e) => this.onKeyDown(e));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.persist();
        if (this.screen === 'battle' && this.battle && !this.paused && !this.over && this.battle.phase !== 'victory' && this.battle.phase !== 'defeat') this.togglePause();
      }
    });
    window.addEventListener('beforeunload', () => this.persist());

    audio.setVolumes(this.save.settings.music, this.save.settings.sfx, this.save.settings.muted);
    audio.startMusic('menu');
    this.renderScreen();
    // first user gesture unlocks WebAudio
    const unlock = () => {
      audio.unlock();
      audio.setMusicTheme(this.screen === 'battle' ? 'battle' : this.screen === 'map' ? 'map' : 'menu');
      audio.startMusic(this.screen === 'battle' ? 'battle' : this.screen === 'map' ? 'map' : 'menu');
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);

    const boot = document.getElementById('boot');
    if (boot) {
      setTimeout(() => boot.classList.add('done'), 250);
      setTimeout(() => boot.remove(), 900);
    }
    document.getElementById('rotate-fullscreen')?.addEventListener('click', () => this.toggleFullscreen());
    (window as unknown as { __EMBER__?: Game }).__EMBER__ = this;
    this.lastFrame = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  // ---------------------------------------------------------------- layout --
  private computeScale(): void {
    const cs = getComputedStyle(this.viewport);
    const padX = parseFloat(cs.paddingLeft || '0') + parseFloat(cs.paddingRight || '0');
    const padY = parseFloat(cs.paddingTop || '0') + parseFloat(cs.paddingBottom || '0');
    const vw = Math.max(100, this.viewport.clientWidth - padX);
    const vh = Math.max(100, this.viewport.clientHeight - padY);
    const k = Math.min(vw / VIEW_W, vh / VIEW_H);
    // Wide landscape screens (almost every phone held sideways, plus ultrawide monitors):
    // keep fitting by height, and extend the logical stage sideways so the painted
    // battlefield fills the whole screen instead of leaving empty bars on the left and right.
    let viewW = VIEW_W;
    if (vw / vh > VIEW_W / VIEW_H + 0.01) viewW = Math.max(VIEW_W, Math.min(1760, Math.round(vw / k)));
    this.viewW = viewW;
    this.viewOffX = (viewW - VIEW_W) / 2;
    this.compact = vh <= 580;
    this.stage.style.setProperty('--k', String(k));
    this.stage.style.setProperty('--vw', String(viewW));
    this.renderer.setViewport(viewW);
    document.documentElement.classList.toggle('force-rotate', window.innerHeight > window.innerWidth);
    document.documentElement.classList.toggle('ui-compact', this.compact);
  }

  // ------------------------------------------------------------ fullscreen --
  private canAutoImmersive(): boolean {
    if (typeof navigator !== 'undefined' && (navigator as unknown as { webdriver?: boolean }).webdriver) return false;
    try {
      return window.matchMedia('(pointer: coarse)').matches;
    } catch {
      return false;
    }
  }

  /** On phones: enter fullscreen + lock landscape on the first real tap so the battle fills the display. */
  private enterImmersive(): void {
    if (!this.canAutoImmersive()) return;
    try {
      if (!this.fsElement()) {
        const p = this.requestFs();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
      const so = screen.orientation as (ScreenOrientation & { lock?: (o: string) => Promise<void> }) | undefined;
      if (so && typeof so.lock === 'function') {
        const lp = so.lock('landscape');
        if (lp && typeof lp.catch === 'function') lp.catch(() => {});
      }
    } catch {
      /* fullscreen not permitted — the game still fills the viewport */
    }
  }

  private fsElement(): Element | null {
    const d = document as Document & { webkitFullscreenElement?: Element | null };
    return document.fullscreenElement ?? d.webkitFullscreenElement ?? null;
  }

  /** request fullscreen on the whole app (with the webkit prefix for older iOS / Safari). */
  private requestFs(): Promise<void> | void {
    const el = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
    try {
      if (typeof el.requestFullscreen === 'function') return el.requestFullscreen({ navigationUI: 'hide' } as FullscreenOptions);
      if (typeof el.webkitRequestFullscreen === 'function') return el.webkitRequestFullscreen();
    } catch {
      /* ignore */
    }
  }

  toggleFullscreen(): void {
    try {
      if (this.fsElement()) {
        const d = document as Document & { webkitExitFullscreen?: () => Promise<void> | void };
        void (document.exitFullscreen?.() ?? d.webkitExitFullscreen?.());
        setTimeout(() => this.computeScale(), 120);
      } else {
        const p = this.requestFs();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            const so = screen.orientation as (ScreenOrientation & { lock?: (o: string) => Promise<void> }) | undefined;
            if (so && typeof so.lock === 'function') void so.lock('landscape').catch(() => {});
            setTimeout(() => this.computeScale(), 80);
          }).catch(() => {});
        }
      }
    } catch {
      /* ignore */
    }
    audio.play('click2');
  }

  // ------------------------------------------------------------- persistence --
  private persist(): void {
    if (this.saveDirty) {
      writeSave(this.save);
      this.saveDirty = false;
    }
  }
  private markDirty(): void {
    this.saveDirty = true;
    this.persist();
  }

  // ------------------------------------------------------------- UIApi impl --
  play(name: 'click' | 'click2' | 'page' | 'unlock'): void {
    audio.play(name);
  }

  goScreen(s: ScreenName): void {
    audio.unlock();
    if (this.screen === 'battle' && s !== 'battle') {
      this.hud.unmount();
      this.battle = undefined as unknown as Battle;
      this.over = false;
      this.paused = false;
    }
    this.screen = s;
    this.modal = null;
    this.storyId = null;
    this.storyLine = 0;
    this.storyAuto = false;
    this.clearOverlays();
    this.targeting = null;
    this.buildSpot = null;
    this.selectedTower = null;
    this.heroSelected = false;
    this.hoverSpot = null;
    audio.setMusicTheme(s === 'map' ? 'map' : s === 'battle' ? 'battle' : 'menu');
    audio.startMusic(s === 'map' ? 'map' : s === 'battle' ? 'battle' : 'menu');
    this.renderScreen();
    // chapter-transition cutscenes fire the first time the map is entered after a region is cleared
    if (s === 'map') this.maybePlayPendingStory();
  }

  // ------------------------------------------------------ map chapter pager --
  setMapChapter(idx: number): void {
    if (this.screen !== 'map') return;
    const next = Math.max(0, Math.min(REGIONS.length - 1, Math.round(idx)));
    if (next === this.mapChapter) {
      audio.play('click2');
      return;
    }
    this.mapChapter = next;
    const reg = REGIONS[next];
    const cleared = clearedNormalSet(this.save);
    const open = isRegionUnlocked(reg.id, cleared);
    const lvls = LEVELS.filter((l) => l.region === reg.id);
    const pick = (open ? lvls.find((l) => isLevelUnlocked(l.id, cleared) && !this.save.levels[l.id]?.normal?.cleared) : null) ?? lvls[0];
    if (pick) {
      this.mapLevel = pick.id;
      this.mapRegion = pick.region;
      if (this.mapDiff === 'hard' && !this.save.levels[pick.id]?.normal?.cleared) this.mapDiff = 'normal';
    }
    audio.play('page');
    this.rerender();
  }

  focusMapLevel(levelId: string): void {
    const lv = LEVEL_MAP[levelId];
    if (!lv) return;
    this.mapLevel = levelId;
    this.mapRegion = lv.region;
    const ci = REGIONS.findIndex((r) => r.id === lv.region);
    if (ci >= 0) this.mapChapter = ci;
    if (this.mapDiff === 'hard' && !this.save.levels[levelId]?.normal?.cleared) this.mapDiff = 'normal';
    if (this.screen === 'map') this.rerender();
  }

  rerender(): void {
    if (this.screen !== 'battle') {
      this.renderScreen();
      this.renderModal();
    }
  }

  private renderScreen(): void {
    clear(this.screenLayer);
    if (this.screen === 'menu') renderMenu(this.screenLayer, this);
    else if (this.screen === 'map') renderMap(this.screenLayer, this);
  }

  openModal(kind: ModalKind): void {
    if (this.screen === 'battle') return;
    this.modal = kind;
    this.renderModal();
  }

  closeModal(): void {
    // closing a cutscene by ✕ / backdrop / Esc counts as skipping it
    if (this.modal === 'story') {
      this.skipStory();
      return;
    }
    this.modal = null;
    this.clearOverlays();
  }

  // --------------------------------------------------------- heroes & story --
  selectHero(id: string): void {
    if (!HERO_MAP[id] || !isHeroUnlocked(this.save, id)) {
      audio.play('click2');
      return;
    }
    if (this.save.activeHero === id) {
      audio.play('click2');
      return;
    }
    if (!setActiveHero(this.save, id)) {
      audio.play('click2');
      return;
    }
    this.heroSel = id;
    audio.play('click');
    this.markDirty();
    this.rerender();
  }

  watchStory(id: string): void {
    const c = CUTSCENE_MAP[id];
    if (!c) return;
    this.storyId = id;
    this.storyLine = 0;
    this.storyAuto = false;
    this.modal = 'story';
    this.renderModal();
  }

  advanceStory(): void {
    const c = this.storyId ? CUTSCENE_MAP[this.storyId] : null;
    if (!c) {
      this.closeModal();
      return;
    }
    if (this.storyLine < c.lines.length - 1) {
      this.storyLine += 1;
      audio.play('page');
      this.renderModal();
    } else {
      audio.play('unlock');
      this.finishStory();
    }
  }

  retreatStory(): void {
    const c = this.storyId ? CUTSCENE_MAP[this.storyId] : null;
    if (!c || this.storyLine <= 0) return;
    this.storyLine -= 1;
    audio.play('page');
    this.renderModal();
  }

  skipStory(): void {
    if (!this.storyId) {
      this.modal = null;
      this.clearOverlays();
      return;
    }
    audio.play('click2');
    this.finishStory();
  }

  private finishStory(): void {
    const wasAuto = this.storyAuto;
    if (this.storyId) {
      markCutsceneSeen(this.save, this.storyId);
      this.markDirty();
    }
    this.storyId = null;
    this.storyLine = 0;
    this.storyAuto = false;
    if (wasAuto) {
      const next = pendingCutscene(this.save);
      if (next && this.screen !== 'battle') {
        this.storyId = next.id;
        this.storyLine = 0;
        this.storyAuto = true;
        this.modal = 'story';
        this.renderModal();
        return;
      }
    }
    this.modal = null;
    this.clearOverlays();
    // the map / menu may look different once a cutscene is marked as seen (e.g. 长夜已尽 on the
    // chapter-6 banner after the finale, or the 重温终章 button on the main menu)
    if (this.screen !== 'battle') this.rerender();
  }

  private maybePlayPendingStory(): void {
    if (this.screen !== 'map' || this.modal) return;
    const next = pendingCutscene(this.save);
    if (!next) return;
    this.storyId = next.id;
    this.storyLine = 0;
    this.storyAuto = true;
    this.modal = 'story';
    this.renderModal();
    audio.play('page');
  }

  private renderModal(): void {
    if (!this.modal || this.screen === 'battle') return;
    clear(this.overlayLayer);
    clear(this.modalRoot);
    renderModal(this.modalRoot, this, this.modal);
  }

  private clearOverlays(): void {
    if (this.overlayLayer) clear(this.overlayLayer);
    if (this.modalRoot) clear(this.modalRoot);
  }

  buyTech(id: string): void {
    const def = TECH_MAP[id];
    if (!def) return;
    const lv = this.save.tech[id] ?? 0;
    if (lv >= def.maxLevel || techLocked(id, this.save.tech)) {
      audio.play('error');
      return;
    }
    const cost = techCost(id, lv);
    if (cost == null || this.save.kingdomGold < cost) {
      audio.play('error');
      return;
    }
    this.save.kingdomGold -= cost;
    this.save.tech[id] = lv + 1;
    audio.play('unlock');
    this.markDirty();
    this.rerender();
  }

  applySettings(): void {
    audio.setVolumes(this.save.settings.music, this.save.settings.sfx, this.save.settings.muted);
    this.markDirty();
  }

  resetSave(): void {
    this.save = resetSave();
    audio.setVolumes(this.save.settings.music, this.save.settings.sfx, this.save.settings.muted);
    audio.play('click');
    this.modal = null;
    this.mapLevel = null;
    this.mapChapter = 0;
    this.loreSel = null;
    this.loreCat = 'chapter';
    this.heroSel = null;
    this.storyId = null;
    this.storyLine = 0;
    this.storyAuto = false;
    this.screen = 'menu';
    this.clearOverlays();
    audio.setMusicTheme('menu');
    audio.startMusic('menu');
    this.renderScreen();
  }

  // ----------------------------------------------------------- start battle --
  startLevel(levelId: string, requested: Difficulty): void {
    const level = LEVEL_MAP[levelId] ?? TRIAL_LEVEL_MAP[levelId];
    if (!level) return;
    const isTrial = !LEVEL_MAP[levelId];
    // Hard mode opens only after the level's normal mode has been cleared (trials are normal-only).
    const difficulty: Difficulty = isTrial ? 'normal' : requested === 'hard' && !this.save.levels[levelId]?.normal?.cleared ? 'normal' : requested;
    audio.unlock();
    this.enterImmersive();
    this.screen = 'battle';
    this.modal = null;
    this.clearOverlays();
    this.activeLevelId = levelId;
    this.activeDiff = difficulty;
    this.buildSpot = null;
    this.selectedTower = null;
    this.targeting = null;
    this.heroSelected = false;
    this.hoverSpot = null;
    this.pointerWorld = null;
    this.paused = false;
    this.over = false;
    this.resultShown = false;
    this.resultInfo = null;
    const speed = SPEEDS.includes(this.save.settings.speed) ? this.save.settings.speed : 1;
    const heroId = HERO_MAP[this.save.activeHero] ? this.save.activeHero : 'arthur';
    const heroProg = this.save.heroes[heroId] ?? this.save.hero;
    this.battle = new Battle({
      level,
      difficulty,
      tech: { ...this.save.tech },
      heroId,
      heroMeta: { level: heroProg.level, xp: heroProg.xp },
    });
    this.battle.speed = speed;
    clear(this.screenLayer);
    this.renderer.resetLevel();
    this.renderer.setLevel(this.battle);
    this.hud.mount(this);
    audio.setMusicTheme('battle');
    audio.startMusic('battle');
    window.setTimeout(() => {
      if (this.screen === 'battle' && this.battle) this.hud.banner(level.name, level.subtitle, '');
    }, 60);
  }

  // ------------------------------------------------------------ BattleHost ---
  build(spot: number, tower: TowerId): void {
    if (this.over || this.paused) return;
    if (this.battle.buildTower(spot, tower)) {
      audio.play('build');
      this.buildSpot = null;
      this.hud.forceRefresh();
    } else {
      audio.play('error');
    }
  }

  upgrade(towerId: number, specId?: string): void {
    if (this.over || this.paused) return;
    if (this.battle.upgradeTower(towerId, specId)) {
      audio.play('upgrade');
      this.hud.forceRefresh();
    } else audio.play('error');
  }

  sell(towerId: number): void {
    if (this.over || this.paused) return;
    const refund = this.battle.sellTower(towerId);
    if (refund > 0) {
      audio.play('sell');
      this.selectedTower = null;
      this.hud.forceRefresh();
      this.hud.showSellUndo(refund);
    }
  }

  /** Undo the most recent tower sale within the 5s undo window. */
  undoSell(): void {
    if (this.over || this.paused) return;
    if (this.battle.undoSell()) {
      audio.play('build');
      this.hud.hideSellUndo();
      this.hud.toast('已撤销出售');
      this.hud.forceRefresh();
    } else {
      audio.play('error');
      this.hud.toast('无法撤销：石台已被占用或金币不足');
    }
  }

  callWave(): void {
    if (this.over || this.paused) return;
    if (this.battle.canCallNext()) {
      this.battle.callNextWave();
      this.closeRadial();
    }
  }

  armSkill(id: 'guardian' | 'meteor'): void {
    if (this.over || this.paused) return;
    const cd = id === 'guardian' ? this.battle.guardianCd : this.battle.meteorCd;
    if (cd > 0) {
      audio.play('error');
      return;
    }
    this.targeting = this.targeting === id ? null : id;
    this.closeRadial();
    audio.play(this.targeting ? 'click' : 'click2');
  }

  private doCast(x: number, y: number): void {
    const id = this.targeting;
    if (!id) return;
    const ok = id === 'guardian' ? this.battle.castGuardian(x, y) : this.battle.castMeteor(x, y);
    if (ok) {
      if (id === 'guardian') audio.play('guardian');
      else audio.play('meteorFall');
    } else audio.play('error');
    this.targeting = null;
  }

  castHeroSkill(): void {
    if (this.over || this.paused) return;
    const hero = this.battle.hero;
    if (!hero.alive || hero.skillCd > 0) {
      audio.play('error');
      return;
    }
    if (this.battle.castHeroSkill()) audio.play('heroSkill');
  }

  toggleHeroSelect(): void {
    if (this.over || this.paused) return;
    this.heroSelected = !this.heroSelected;
    this.buildSpot = null;
    this.selectedTower = null;
    audio.play('click2');
    this.hud.forceRefresh();
  }

  closeRadial(): void {
    this.buildSpot = null;
    this.selectedTower = null;
    this.hud.forceRefresh();
  }

  togglePause(): void {
    if (this.over || !this.battle) return;
    this.paused = !this.paused;
    this.battle.paused = this.paused;
    audio.play('click');
    if (this.paused) this.hud.showPause();
    else this.hud.hidePause();
  }

  cycleSpeed(): void {
    if (!this.battle || this.over) return;
    const idx = SPEEDS.indexOf(this.battle.speed);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    this.battle.speed = next;
    this.save.settings.speed = next;
    audio.play('click2');
    this.markDirty();
  }

  toggleSound(): void {
    this.save.settings.muted = !this.save.settings.muted;
    this.applySettings();
    audio.play('click2');
    this.hud.toast(this.save.settings.muted ? '已静音' : '声音已开启');
  }

  pauseAction(a: 'resume' | 'restart' | 'map'): void {
    audio.play('click');
    if (a === 'resume') {
      this.paused = false;
      if (this.battle) this.battle.paused = false;
      this.hud.hidePause();
    } else if (a === 'restart') {
      this.hud.hidePause();
      if (this.activeLevelId) this.startLevel(this.activeLevelId, this.activeDiff);
    } else {
      this.hud.hidePause();
      this.goScreen('map');
    }
  }

  skipTutorial(): void {
    this.save.tutorialDone = true;
    this.markDirty();
    this.hud.forceRefresh();
    audio.play('click2');
  }

  resultAction(a: 'retry' | 'next' | 'map'): void {
    audio.play('click');
    if (a === 'retry') {
      if (this.activeLevelId) this.startLevel(this.activeLevelId, this.activeDiff);
    } else if (a === 'next') {
      const next = this.resultInfo?.nextLevelId;
      if (next) this.startLevel(next, this.activeDiff);
      else this.goScreen('map');
    } else {
      this.mapLevel = this.activeLevelId;
      this.mapDiff = this.activeDiff;
      this.goScreen('map');
    }
  }

  // -------------------------------------------------------------- input -----
  private toWorld(clientX: number, clientY: number): { x: number; y: number } | null {
    const rect = this.stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const sx = ((clientX - rect.left) / rect.width) * this.viewW - this.viewOffX;
    const sy = ((clientY - rect.top) / rect.height) * VIEW_H;
    return { x: sx, y: sy - HUD_H };
  }

  private nearestEmptySpot(x: number, y: number, r: number): { index: number } | null {
    if (!this.battle) return null;
    let best: { index: number; d: number } | null = null;
    for (const s of this.battle.spots) {
      if (s.towerId != null) continue;
      const d = Math.hypot(s.x - x, s.y - y);
      if (d <= r && (!best || d < best.d)) best = { index: s.index, d };
    }
    return best;
  }

  private nearestTower(x: number, y: number, pad = 0): { id: number } | null {
    if (!this.battle) return null;
    let best: { id: number; d: number } | null = null;
    for (const t of this.battle.towers) {
      const dx = Math.abs(x - t.x);
      const dy = y - t.y;
      if (dx <= 20 + pad && dy >= -40 - pad && dy <= 14 + pad) {
        const d = Math.hypot(dx, dy + 12);
        if (!best || d < best.d) best = { id: t.id, d };
      }
    }
    return best;
  }

  private onPointerMove(e: PointerEvent): void {
    if (this.screen !== 'battle' || !this.battle) {
      this.pointerWorld = null;
      return;
    }
    const p = this.toWorld(e.clientX, e.clientY);
    if (!p) return;
    this.pointerWorld = p.x >= 0 && p.x <= VIEW_W && p.y >= 0 && p.y <= WORLD_H ? p : null;
    // hover highlight only for mouse (touch has no hover)
    if (e.pointerType === 'mouse' && this.pointerWorld && !this.targeting) {
      const s = this.nearestEmptySpot(p.x, p.y, 20);
      this.hoverSpot = s ? s.index : null;
    } else this.hoverSpot = null;
  }

  private onPointerDown(e: PointerEvent): void {
    audio.unlock();
    if (this.screen !== 'battle' || !this.battle) return;
    if (e.target !== this.canvas) {
      // Clicking any non-control overlay (tower info card, HUD blank area, hint text, ...) must
      // dismiss the tower detail card and radial menu right away instead of leaving them stale.
      const t = e.target as HTMLElement | null;
      const onControl = !!t?.closest('button, .radial-item, .overlay, #modal-root, .hero-card');
      if (!onControl && !this.over && !this.paused && (this.buildSpot != null || this.selectedTower != null)) {
        this.closeRadial();
      }
      return;
    }
    if (this.over || this.paused) return;
    const p = this.toWorld(e.clientX, e.clientY);
    if (!p || p.y < 0 || p.y > WORLD_H || p.x < 0 || p.x > VIEW_W) {
      // Clicking outside the battlefield (HUD strip, pill, title, empty edge) also dismisses
      // the tower detail card / build radial immediately.
      if (!this.over && !this.paused && (this.buildSpot != null || this.selectedTower != null)) {
        this.closeRadial();
        audio.play('click2');
      }
      return;
    }
    const b = this.battle;
    if (this.targeting) {
      this.doCast(p.x, p.y);
      return;
    }
    // Touch / phone layouts use forgiving hit boxes so a finger never misses a stone spot or soldier.
    const finger = e.pointerType !== 'mouse' || this.compact;
    const spotR = finger ? 32 : 22;
    const towerPad = finger ? 12 : 0;
    const heroR = finger ? 30 : 22;
    const spot = this.nearestEmptySpot(p.x, p.y, spotR);
    if (spot) {
      if (this.buildSpot === spot.index) this.closeRadial();
      else {
        this.buildSpot = spot.index;
        this.selectedTower = null;
        this.heroSelected = false;
        audio.play('click2');
        this.hud.forceRefresh();
      }
      return;
    }
    const tw = this.nearestTower(p.x, p.y, towerPad);
    if (tw) {
      if (this.selectedTower === tw.id) this.closeRadial();
      else {
        this.selectedTower = tw.id;
        this.buildSpot = null;
        this.heroSelected = false;
        audio.play('click2');
        this.hud.forceRefresh();
      }
      return;
    }
    const hero = b.hero;
    if (hero.alive && Math.hypot(p.x - hero.x, p.y - (hero.y - 6)) <= heroR) {
      this.toggleHeroSelect();
      return;
    }
    // click on open ground → move hero (and dismiss menus + tower card immediately)
    const hadPanel = this.buildSpot != null || this.selectedTower != null;
    if (hadPanel) {
      this.buildSpot = null;
      this.selectedTower = null;
    }
    this.heroSelected = false;
    this.targeting = null;
    if (hadPanel) this.hud.forceRefresh();
    b.moveHero(p.x, p.y);
    this.renderer.sparksAt(p.x, p.y, '#ffe08a', 3);
    audio.play('click2');
  }

  private onKeyDown(e: KeyboardEvent): void {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    // V2.1: visual-novel keyboard controls for cutscenes (space / enter / arrows)
    if (this.modal === 'story') {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight' || e.code === 'PageDown') {
        this.advanceStory();
        e.preventDefault();
        return;
      }
      if (e.code === 'ArrowLeft' || e.code === 'Backspace' || e.code === 'PageUp') {
        this.retreatStory();
        e.preventDefault();
        return;
      }
      if (e.code === 'Escape') {
        this.skipStory();
        e.preventDefault();
        return;
      }
      return;
    }
    if (e.code === 'Escape') {
      if (this.modal) {
        this.closeModal();
        e.preventDefault();
        return;
      }
      if (this.screen === 'battle' && this.battle) {
        if (this.targeting) this.targeting = null;
        else if (this.buildSpot != null || this.selectedTower != null) this.closeRadial();
        else if (!this.over) this.togglePause();
        e.preventDefault();
      }
      return;
    }
    if (this.screen === 'map' && !this.modal) {
      if (e.code === 'ArrowLeft' || e.code === 'PageUp') {
        this.setMapChapter(this.mapChapter - 1);
        e.preventDefault();
        return;
      }
      if (e.code === 'ArrowRight' || e.code === 'PageDown') {
        this.setMapChapter(this.mapChapter + 1);
        e.preventDefault();
        return;
      }
    }
    if (this.screen !== 'battle' || !this.battle || this.over) return;
    if (this.modal) return;
    if (e.code === 'Space') {
      e.preventDefault();
      this.togglePause();
      return;
    }
    if (this.paused) return;
    switch (e.code) {
      case 'KeyF':
        this.cycleSpeed();
        break;
      case 'KeyQ':
        this.castHeroSkill();
        break;
      case 'KeyW':
        this.armSkill('guardian');
        e.preventDefault();
        break;
      case 'KeyE':
        this.armSkill('meteor');
        e.preventDefault();
        break;
      case 'Digit1':
      case 'Digit2':
      case 'Digit3':
      case 'Digit4':
      case 'Digit5':
      case 'Digit6': {
        const idx = Number(e.code.slice(5)) - 1;
        if (this.buildSpot != null && TOWER_ORDER[idx]) this.build(this.buildSpot, TOWER_ORDER[idx]);
        break;
      }
      default:
        break;
    }
  }

  // --------------------------------------------------------- frame loop -----
  private loop(now: number): void {
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    if (this.screen === 'battle' && this.battle) this.updateBattle(dt);
    requestAnimationFrame((t) => this.loop(t));
  }

  private updateBattle(dt: number): void {
    const b = this.battle;
    const blocked = document.documentElement.classList.contains('force-rotate');
    const running = !this.paused && !this.over && !blocked;
    if (running) {
      b.update(dt);
      const fx = b.drainFx();
      if (fx.length) this.consumeFx(fx);
      // auto-save periodically for stats safety
      if (b.realTime - this.lastAutoSave > 20) {
        this.lastAutoSave = b.realTime;
        this.persist();
      }
      // trigger result when finished
      if (!this.resultShown && (b.phase === 'victory' || b.phase === 'defeat')) {
        this.finishBattle();
      }
    } else {
      // drain fx while paused so queued events don't pile up
      const fx = b.drainFx();
      if (fx.length) this.consumeFx(fx);
    }
    const view: ViewState = {
      battle: b,
      time: performance.now() / 1000,
      buildSpot: this.buildSpot,
      selectedTower: this.selectedTower,
      hoverSpot: this.hoverSpot,
      targeting: this.targeting,
      pointer: this.pointerWorld,
      showDamage: this.save.settings.showDamage !== false,
      heroSelected: this.heroSelected,
      guideSpot: this.guideSpotFor(b),
    };
    this.renderer.draw(view, dt);
    this.hud.update();
  }

  /** Stone spot the first-time tutorial points at (nearest to the first road), or null. */
  private guideSpotFor(b: Battle): number | null {
    if (this.over) return null;
    const tut = b.level.id === 'l1' && !this.save.tutorialDone && b.waveIndex < 4;
    if (!tut || b.towers.length >= 3) return null;
    const path = b.paths[0];
    if (!path) return null;
    let target = path.pts[0];
    const want = path.length * 0.32;
    let acc = 0;
    for (const s of path.segs) {
      if (want <= acc + s.len) {
        const t = s.len > 0 ? (want - acc) / s.len : 0;
        target = { x: s.x1 + (s.x2 - s.x1) * t, y: s.y1 + (s.y2 - s.y1) * t };
        break;
      }
      acc += s.len;
    }
    let best: { i: number; d: number } | null = null;
    for (const sp of b.spots) {
      if (sp.towerId != null) continue;
      const d = Math.hypot(sp.x - target.x, sp.y - target.y);
      if (!best || d < best.d) best = { i: sp.index, d };
    }
    return best ? best.i : null;
  }

  private consumeFx(fx: FxEvent[]): void {
    this.renderer.handleFx(fx);
    const hud = this.hud;
    for (const e of fx) {
      switch (e.type) {
        case 'shoot':
          if (e.tower === 'archer') audio.play('arrow');
          else if (e.tower === 'mage') audio.play('magic');
          else if (e.tower === 'frost') audio.play('frost');
          else if (e.tower === 'artillery') audio.play('explosion');
          break;
        case 'hit':
          if (e.kind === 'soldier' || e.kind === 'hero' || e.kind === 'enemy') audio.play('sword');
          break;
        case 'explosion':
          audio.play('explosion');
          break;
        case 'death':
          audio.play('death');
          break;
        case 'leak':
          audio.play('leak');
          break;
        case 'coin':
          audio.play('coin');
          break;
        case 'waveStart':
          if (!e.boss) {
            hud.banner(`第 ${e.wave + 1} 波`, '敌军来袭', '');
            audio.play('wave');
          }
          break;
        case 'waveClear':
          hud.banner(`第 ${e.wave + 1} 波 已肃清`, e.gold > 0 ? `波次奖励 +${e.gold} 金币` : '', '');
          audio.play('coin');
          break;
        case 'bossEnter': {
          const def = ENEMY_MAP[e.enemy];
          hud.banner(def?.name ?? '首领降临', `${def?.title ?? ''} · 首领来袭！`, 'boss');
          audio.play('boss');
          break;
        }
        case 'heroSkill':
          audio.play('heroSkill');
          break;
        case 'heroLevelUp':
          audio.play('levelup');
          break;
        case 'heroDown':
          hud.toast(`${this.battle?.hero.def.name ?? '英雄'}倒下了！稍后将在出发点重新集结`);
          break;
        case 'heroRevive':
          hud.toast(`${this.battle?.hero.def.name ?? '英雄'}重新投入战斗！`);
          break;
        case 'guardian':
          audio.play('guardian');
          break;
        case 'meteorWarn':
          audio.play('meteorFall');
          break;
        case 'meteorImpact':
          audio.play('meteor');
          break;
        case 'heal':
          audio.play('heal');
          break;
        default:
          break;
      }
    }
  }

  // -------------------------------------------------------- battle finish ---
  private finishBattle(): void {
    const b = this.battle;
    this.resultShown = true;
    this.over = true;
    b.paused = true;
    this.targeting = null;
    this.buildSpot = null;
    this.selectedTower = null;
    const victory = b.phase === 'victory';
    const lv = b.level;
    const diff = b.difficulty;
    const stars = victory ? b.stars : 0;
    const save = this.save;
    const isTrial = !!TRIAL_MAP[lv.id];
    const rec = isTrial ? { normal: null, hard: null } : (save.levels[lv.id] ?? { normal: null, hard: null });
    if (!isTrial) save.levels[lv.id] = rec;
    const prev = rec[diff];
    const firstClear = victory && !prev?.cleared;
    // trial run record
    let trialInfo: ResultInfo['trial'] = null;
    if (isTrial) {
      const tr = save.trials[lv.id] ?? { bestWave: 0, cleared: false, bestTime: 0, runs: 0 };
      const firstTrialClear = victory && !tr.cleared;
      tr.runs += 1;
      tr.bestWave = Math.max(tr.bestWave, victory ? b.totalWaves : Math.max(0, b.waveIndex + 1));
      if (victory) {
        tr.cleared = true;
        tr.bestTime = tr.bestTime > 0 ? Math.min(tr.bestTime, b.time) : b.time;
      }
      save.trials[lv.id] = tr;
      trialInfo = { name: lv.name, cleared: tr.cleared, bestWave: tr.bestWave, total: b.totalWaves };
      void firstTrialClear;
    }

    // ---- stats
    const st = save.stats;
    st.kills += b.stats.kills;
    st.towersBuilt += b.stats.towersBuilt;
    st.goldEarned += b.stats.goldEarned;
    st.soldierKills += b.stats.soldierKills;
    st.heroKills += b.stats.heroKills + b.stats.heroSkillKills;
    st.heroSkillKills += b.stats.heroSkillKills;
    st.meteorsCast += b.stats.meteorsCast;
    st.bestMeteorHits = Math.max(st.bestMeteorHits, b.stats.bestMeteorHits);
    st.guardianCasts += b.stats.guardianCasts;
    st.specsBuilt += b.stats.specCount;
    st.heroSkillCasts += b.stats.heroSkillCasts;
    st.playTime += b.realTime;
    if (victory) {
      st.wins += 1;
      if (diff === 'hard') st.hardClears += 1;
      if (b.lives >= b.maxLives) st.perfectClears += 1;
    }
    for (const id of b.bossesSlain) if (!st.bossesSlain.includes(id)) st.bossesSlain.push(id);

    // ---- level record (main campaign only; trials are tracked above)
    if (victory && !isTrial) {
      rec[diff] = {
        stars: Math.max(prev?.stars ?? 0, stars),
        bestLives: Math.max(prev?.bestLives ?? 0, b.lives),
        cleared: true,
      };
    }

    // ---- codex
    for (const id of b.discovered) if (!save.codex.includes(id)) save.codex.push(id);

    // ---- rewards
    let kingdomGold = 0;
    if (victory) {
      if (isTrial) {
        const base = lv.id === 'trial_bossrush' ? 260 : lv.id === 'trial_astral' ? 140 : 100;
        kingdomGold = Math.round(base * (0.6 + stars * 0.2) * (firstClear ? 1.5 : 1));
      } else {
        kingdomGold = kingdomGoldReward(lv.index, diff, stars, firstClear);
      }
    }
    save.kingdomGold += kingdomGold;
    const heroXp = victory
      ? (isTrial ? 70 + stars * 15 : 40 + lv.index * 12 + (diff === 'hard' ? 25 : 0) + stars * 12)
      : 8 + Math.min(20, Math.floor(b.stats.kills / 30));
    const heroId = b.hero.def.id;
    const heroDef = HERO_MAP[heroId] ?? HERO_MAP.arthur;
    const heroBefore = save.heroes[heroId] ?? { level: 1, xp: 0 };
    const heroLevelBefore = heroBefore.level;
    addHeroXp(save, heroXp, heroId);
    const heroLevelAfter = (save.heroes[heroId] ?? heroBefore).level;

    // ---- achievements
    const summary: BattleSummary = {
      levelId: lv.id, difficulty: diff, victory, stars, lives: b.lives, maxLives: b.maxLives,
      specCount: b.stats.specCount, kills: b.stats.kills, goldEarned: b.stats.goldEarned, towersBuilt: b.stats.towersBuilt,
      soldierKills: b.stats.soldierKills, heroKills: b.stats.heroKills, heroSkillKills: b.stats.heroSkillKills,
      meteorsCast: b.stats.meteorsCast, bestMeteorHits: b.stats.bestMeteorHits, guardianCasts: b.stats.guardianCasts,
      bossesSlain: [...b.bossesSlain], bossKills: b.stats.bossKills,
    };
    const newAch = evaluateAchievements(save, summary);

    // ---- relics (圣物阁, V1.5): sync collectibles with the new progress before saving
    const newRelics = collectRelics(save);

    // ---- next level
    const nextLv = LEVELS[lv.index + 1] ?? null;
    let nextLevelId: string | null = null;
    if (victory && !isTrial && nextLv && isLevelUnlocked(nextLv.id, clearedNormalSet(save))) nextLevelId = nextLv.id;

    writeSave(save);
    this.saveDirty = false;

    const info: ResultInfo = {
      victory, stars, levelName: lv.name, subtitle: lv.subtitle, difficulty: diff, stats: b.stats,
      lives: b.lives, maxLives: b.maxLives, time: b.time, kingdomGold, heroXp, heroName: heroDef.name, heroLevelBefore, heroLevelAfter,
      newAchievements: newAch.map((id) => ({ name: ACHIEVEMENT_MAP[id].name, desc: ACHIEVEMENT_MAP[id].desc, reward: ACHIEVEMENT_MAP[id].reward })),
      newRelics: newRelics.map((id) => ({ name: RELIC_MAP[id].name, title: RELIC_MAP[id].title })),
      nextLevelId, firstClear, midFinale: !isTrial && victory && lv.id === 'l18', farFinale: !isTrial && victory && lv.id === 'l36', finale: !isTrial && victory && lv.id === 'l39',
      trial: trialInfo,
    };
    this.resultInfo = info;
    audio.play(victory ? 'victory' : 'defeat');
    this.hud.showResult(
      info,
      () => this.resultAction('next'),
      () => this.resultAction('retry'),
      () => this.resultAction('map'),
    );
  }

  /**
   * Test hook: let the scripted "competent player" (same brain as the balance
   * simulations) finish the CURRENT battle on the real Battle instance that the
   * UI created. Used by the e2e suite to verify every level's win / loss flow
   * through the real result screen and save pipeline.
   */
  autoFinish(maxSeconds = 2400, planName: 'balanced' | 'none' = 'balanced'): { victory: boolean; lives: number; phase: string; timedOut: boolean } {
    const b = this.battle;
    if (!b) return { victory: false, lives: 0, phase: 'none', timedOut: true };
    if (this.over || this.resultShown) {
      return { victory: b.phase === 'victory', lives: b.lives, phase: b.phase, timedOut: false };
    }
    const plan = planName === 'none' ? { name: 'none', steps: [], useSkills: false, useHero: false } : balancedPlan(b.level, 10);
    const player = new AutoPlayer(b, plan);
    const dt = 1 / 30;
    let sim = 0;
    while (sim < maxSeconds && (b.phase as string) !== 'victory' && (b.phase as string) !== 'defeat') {
      player.step(dt);
      b.tick(dt);
      const fx = b.drainFx();
      if (fx.length) this.consumeFx(fx);
      sim += dt;
    }
    if (!this.resultShown && (b.phase === 'victory' || b.phase === 'defeat')) this.finishBattle();
    const out = { victory: b.phase === 'victory', lives: b.lives, phase: b.phase, timedOut: (b.phase as string) !== 'victory' && (b.phase as string) !== 'defeat' };
    // make sure the freshly rendered HUD / result overlay is committed before returning
    this.hud.update();
    return out;
  }

  /**
   * Test hook (used by the automated Playwright suite): advance the deterministic
   * battle clock by `seconds` of simulated time without waiting wall-clock time.
   * It runs the exact same tick / fx / finish pipeline as the real-time loop.
   */
  fastForward(seconds: number): void {
    const b = this.battle;
    if (!b || this.paused || this.over) return;
    const steps = Math.min(24000, Math.max(1, Math.round(seconds / 0.05)));
    for (let i = 0; i < steps; i++) {
      if (this.over || (b.phase as string) === 'victory' || (b.phase as string) === 'defeat') break;
      b.update(0.05);
      const fx = b.drainFx();
      if (fx.length) this.consumeFx(fx);
    }
    if (!this.resultShown && (b.phase === 'victory' || b.phase === 'defeat')) this.finishBattle();
  }

  // ------------------------------------------------------------- debug ------ // (used by automated e2e tests / console tinkering)
  debugInfo(): Record<string, unknown> {
    const b = this.battle;
    return {
      result: this.resultInfo ? { victory: this.resultInfo.victory, stars: this.resultInfo.stars, kingdomGold: this.resultInfo.kingdomGold, heroXp: this.resultInfo.heroXp } : null,
      screen: this.screen,
      modal: this.modal,
      save: this.save,
      levelId: this.activeLevelId,
      difficulty: this.activeDiff,
      phase: b?.phase,
      wave: b ? b.waveIndex + 1 : 0,
      waves: b?.totalWaves,
      lives: b?.lives,
      gold: b ? Math.floor(b.gold) : 0,
      towers: b?.towers.length ?? 0,
      enemies: b?.enemies.filter((e) => e.alive).length ?? 0,
      hero: b ? { id: b.hero.def.id, x: b.hero.x, y: b.hero.y, hp: b.hero.hp, alive: b.hero.alive, level: b.hero.level } : null,
      activeHero: this.save.activeHero,
      storyId: this.storyId,
      storyLine: this.storyLine,
      paused: this.paused,
      over: this.over,
    };
  }
}

function boot(): void {
  try {
    new Game();
  } catch (err) {
    console.error('[Emberguard] boot failed', err);
    const bootEl = document.getElementById('boot');
    if (bootEl) {
      bootEl.classList.remove('done');
      bootEl.innerHTML = '<div class="boot-title">点火失败</div><div class="boot-sub">请刷新页面重试，或更换现代浏览器。</div>';
    }
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
