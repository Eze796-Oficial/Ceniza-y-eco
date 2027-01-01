import { sound } from './audio';
import { renderEndingScene } from './endingScenes';
import { ENEMIES } from './enemies';
import {
  drawBattleEnemy,
  drawBench,
  drawCrackedMaskIcon,
  drawDuelKnight,
  drawPlayer,
  drawTile,
  drawWorldSprite,
  DuelPose,
} from './sprites';
import {
  hasSavedGame,
  hasSavedGameFor,
  loadMeta,
  loadSave,
  loadSaveFor,
  persistSave,
  persistSaveFor,
  recordEndingInMeta,
  saveMeta,
  unlockAchievementInMeta,
  unlockJournalInMeta,
} from './storage';
import { JOURNAL_ENTRIES, JOURNAL_MAP } from './journal';
import { ACHIEVEMENTS, DIALOGUES, ENDINGS, ITEMS, pickTiloDialogue } from './story';
import {
  AppScreen,
  BattleCommand,
  BattlePhase,
  BattleUISnapshot,
  DialogueEffect,
  DialogueNode,
  Direction,
  DuelAttackKind,
  EndingId,
  EnemyDef,
  EngineSnapshot,
  MetaProgress,
  PlayerState,
  PlayMode,
  RoomDef,
  ToastNotice,
  WorldEntity,
} from './types';
import { CampaignId } from './types';
import { DLC_ROOMS } from './dlcWorld';
import { DLC2_ROOMS } from './dlc2World';
import { ROOMS } from './world';

const VW = 640;
const VH = 360;
const TILE = 32;
const FLOOR_Y = 228;
const KNIGHT_HOME_X = 166;
const BOSS_HOME_X = 472;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  alpha: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  life: number;
  maxLife: number;
  big?: boolean;
}

interface ShockRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
}

interface DuelHazard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  kind: 'orb' | 'wave' | 'needle' | 'gear' | 'crescent' | 'shock';
  damage: number;
  life: number;
  maxLife: number;
  gravity?: number;
  bounceY?: number;
  angle?: number;
  spin?: number;
  parried?: boolean;
  parryable: boolean;
}

interface SlashEffect {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  crit: boolean;
}

function createInitialPlayer(): PlayerState {
  return {
    x: 7.5,
    y: 7.2,
    dir: 'up',
    roomId: 'ruins_start',
    hp: 40,
    maxHp: 40,
    lv: 1,
    xp: 0,
    atk: 14,
    def: 2,
    eco: 1, // Start with 1 Eco orb so player can experiment with Focus/heal early!
    parries: 0,
    kills: 0,
    spares: 0,
    inventory: ['venda', 'venda'],
    relics: [],
    keys: [],
    weapon: null,
    armor: null,
    visitedRooms: ['ruins_start'],
    journal: [],
    flags: {},
    playTimeSec: 0,
    steps: 0,
  };
}

function createInitialDlcPlayer(): PlayerState {
  return {
    x: 7.5,
    y: 7.6,
    dir: 'up',
    roomId: 'dlc_citadel_gate',
    hp: 48,
    maxHp: 48,
    lv: 2,
    xp: 0,
    atk: 17,
    def: 2,
    eco: 1,
    parries: 0,
    kills: 0,
    spares: 0,
    inventory: ['pan_marmol', 'pan_marmol'],
    relics: [],
    keys: [],
    weapon: null,
    armor: null,
    visitedRooms: ['dlc_citadel_gate'],
    journal: [],
    flags: {},
    playTimeSec: 0,
    steps: 0,
  };
}

function createInitialDlc2Player(): PlayerState {
  return {
    x: 7.5,
    y: 7.5,
    dir: 'up',
    roomId: 'dlc2_ink_gate',
    hp: 56,
    maxHp: 56,
    lv: 3,
    xp: 0,
    atk: 19,
    def: 3,
    eco: 2,
    parries: 0,
    kills: 0,
    spares: 0,
    inventory: ['tinta_dulce', 'tinta_dulce'],
    relics: [],
    keys: [],
    weapon: 'pluma_inicial',
    armor: null,
    visitedRooms: ['dlc2_ink_gate'],
    journal: [],
    flags: {},
    playTimeSec: 0,
    steps: 0,
  };
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onSnapshot: (snap: EngineSnapshot) => void;

  private rafId: number | null = null;
  private lastTs = 0;
  private time = 0;
  private hitstop = 0;
  private shake = 0;
  private flashAlpha = 0;
  private fadeAlpha = 0;
  private fadePhase: 'none' | 'out' | 'in' = 'none';
  private pendingTransition: { toRoom: string; toX: number; toY: number; toDir: Direction } | null = null;

  private appScreen: AppScreen = 'TITLE';
  private modalReturnScreen: AppScreen = 'TITLE';
  private playMode: PlayMode = 'OVERWORLD';
  private campaign: CampaignId = 'base';
  private player: PlayerState = createInitialPlayer();
  private meta: MetaProgress = loadMeta();
  private battleSourceEntityId: string | null = null;
  private prevRoomId: string | null = null;
  private inputSuspended = false;

  // Overworld state
  private held = new Set<string>();
  private walkAnimTimer = 0;
  private walkFrame = 0;
  private footstepTimer = 0;
  private doorCooldown = 0;
  private encounterCooldown = 0;
  private restingBenchPos: { x: number; y: number } | null = null;

  // Ambient & FX pools
  private ambientParticles: Particle[] = [];
  private fxParticles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private shockRings: ShockRing[] = [];
  private slashes: SlashEffect[] = [];

  // Dialogue state
  private activeDialogue: DialogueNode | null = null;
  private dialogueReveal = 0;
  private dialogueChoiceIdx = 0;
  private activeEntityFlag?: string;

  // Duel Battle state
  private battleEnemy: EnemyDef | null = null;
  private battleEnemyHp = 0;
  private battleEnemyMercy = 0;
  private battleEnemyAtkMod = 1;
  private battlePhase: BattlePhase = 'INTRO';
  private battleCmd: BattleCommand = 'STRIKE';
  private battleCmdIdx = 0;
  private battleSubIdx = 0;
  private battleText = '';
  private battleReplyText = '';
  private battleTextReveal = 0;
  private battleSpeaker = '';
  private battleTurn = 0;
  private battleHitFlash = 0;
  private battleEnemyShake = 0;
  private battleDissolve = 0;
  private battleSpareGlow = 0;
  private battlePhase2Done = false;
  private battleTruePhase = false;
  private battleLastCrit = false;
  private battleLastParryFlash = false;
  private battleVictoryOutcome: 'kill' | 'spare' | null = null;
  private battlePendingEnd = false;
  private battleEndTrigger: EndingId | null = null;
  private battleHint = '';

  // Duel Stage Actors
  private knightX = KNIGHT_HOME_X;
  private knightY = FLOOR_Y;
  private knightVx = 0;
  private knightVy = 0;
  private knightGrounded = true;
  private knightPose: DuelPose = 'idle';
  private knightInvuln = 0;
  private dashTimer = 0;
  private dashCooldown = 0;
  private parryTimer = 0;
  private parryCooldown = 0;
  private focusAnimTimer = 0;

  private bossX = BOSS_HOME_X;
  private bossY = FLOOR_Y;
  private bossTelegraph = false;

  // Strike 2-hit rhythm combo
  private strikeStep = 0; // 0 idle, 1 dash-in, 2 waiting ring press, 3 finish
  private strikeTimer = 0;
  private comboRing = 1; // shrinks 1 -> 0; sweet spot around 0.22..0.44
  private comboResult: 'pending' | 'crit' | 'hit' | 'miss' = 'pending';

  // Active Defense turn
  private hazards: DuelHazard[] = [];
  private attackKind: DuelAttackKind = 'moth_swoop';
  private lastAttackKind: DuelAttackKind | null = null;
  private attackTimer = 0;
  private attackDuration = 5;
  private attackSpawnAccum = 0;
  private comboSubAccum = 0;
  private lungeState: 'none' | 'telegraph' | 'rush' | 'return' = 'none';
  private lungeTimer = 0;
  private lungeHitDone = false;
  private puzzleProgress: Record<string, number> = {};
  private lockedToastCooldown = 0;
  private pendingIntroTimer: number | null = null;

  // Ending screen state
  private endingId: EndingId | null = null;
  private endingSlide = 0;
  private endingTimer = 0;

  // Toasts
  private toasts: ToastNotice[] = [];
  private nextToastId = 1;
  private toastTimers: number[] = [];

  // Snapshot throttling
  private lastEmitTs = 0;
  private dirtySnap = true;
  private nearbyEntity: WorldEntity | null = null;

  constructor(canvas: HTMLCanvasElement, onSnapshot: (snap: EngineSnapshot) => void) {
    this.canvas = canvas;
    this.canvas.width = VW;
    this.canvas.height = VH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D no disponible');
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;
    this.onSnapshot = onSnapshot;

    sound.setMuted(this.meta.muted);
    this.seedAmbientParticles('ash');
    this.attachEvents();
    this.emitSnapshot(true);
    this.startLoop();
  }

  public destroy(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.clearPendingIntro();
    this.toastTimers.forEach((id) => window.clearTimeout(id));
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    sound.stop();
  }

  private clearPendingIntro(): void {
    if (this.pendingIntroTimer !== null) {
      window.clearTimeout(this.pendingIntroTimer);
      this.pendingIntroTimer = null;
    }
  }

  private scheduleIntroDialogue(dialogueId: string, delayMs: number): void {
    this.clearPendingIntro();
    this.pendingIntroTimer = window.setTimeout(() => {
      this.pendingIntroTimer = null;
      if (this.appScreen === 'PLAYING' && this.playMode === 'OVERWORLD' && !this.activeDialogue) {
        this.startDialogue(dialogueId);
      }
    }, delayMs);
  }

  private clearTransientRunState(): void {
    this.clearPendingIntro();
    this.battleSourceEntityId = null;
    this.prevRoomId = null;
    this.activeEntityFlag = undefined;
    this.encounterCooldown = 0;
    this.puzzleProgress = {};
  }

  private attachEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
  }

  private handleBlur = (): void => {
    this.held.clear();
  };

  public setInputSuspended(suspended: boolean): void {
    this.inputSuspended = suspended;
    if (suspended) this.held.clear();
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (this.inputSuspended) return;
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
      e.preventDefault();
    }
    sound.unlock();

    if (e.repeat && ['enter', ' ', 'z', 'x', 'escape', 'm', 'shift', 'k'].includes(k)) return;
    this.held.add(k);

    if (k === 'v') {
      this.toggleMute();
      return;
    }

    if (this.appScreen === 'TITLE') {
      if (k === 'enter' || k === ' ' || k === 'z') {
        if (hasSavedGame()) this.continueGame();
        else this.startNewGame();
      }
      return;
    }

    if (
      this.appScreen === 'ACHIEVEMENTS' ||
      this.appScreen === 'ENDINGS' ||
      this.appScreen === 'JOURNAL' ||
      this.appScreen === 'TUTORIAL' ||
      this.appScreen === 'MAP'
    ) {
      if (k === 'escape' || k === 'x' || k === 'j' || k === 'h' || k === 'm' || k === 'tab') {
        e.preventDefault();
        sound.sfxBack();
        this.closeModal();
      }
      return;
    }

    if (this.appScreen === 'PAUSED') {
      if (k === 'escape' || k === 'x') this.resumeGame();
      else if (k === 'j') this.openModal('JOURNAL');
      else if (k === 'm' || k === 'tab') { e.preventDefault(); this.openModal('MAP'); }
      else if (k === 'h') this.openModal('TUTORIAL');
      return;
    }

    if (this.appScreen === 'GAME_OVER') {
      if (k === 'enter' || k === ' ' || k === 'z') this.retryFromSave();
      return;
    }

    if (this.appScreen === 'ENDING') {
      if (k === 'enter' || k === ' ' || k === 'z') this.advanceEnding();
      return;
    }

    if (this.appScreen !== 'PLAYING') return;

    if (k === 'escape') {
      this.pauseGame();
      return;
    }

    if ((k === 'm' || k === 'tab') && this.playMode !== 'BATTLE') {
      e.preventDefault();
      this.openModal('MAP');
      return;
    }

    if (k === 'j' && this.playMode !== 'BATTLE') {
      this.openModal('JOURNAL');
      return;
    }

    if (k === 'h' && this.playMode !== 'BATTLE') {
      this.openModal('TUTORIAL');
      return;
    }

    const confirm = k === 'z' || k === 'enter' || k === ' ';
    const cancel = k === 'x';

    if (this.playMode === 'OVERWORLD') {
      if (confirm) this.interactNearby();
      return;
    }

    if (this.playMode === 'DIALOGUE') {
      if (k === 'arrowup' || k === 'w') this.moveDialogueChoice(-1);
      else if (k === 'arrowdown' || k === 's') this.moveDialogueChoice(1);
      else if (confirm) this.advanceDialogue();
      else if (cancel) this.skipDialogueText();
      return;
    }

    if (this.playMode === 'BATTLE') {
      this.handleBattleKey(k, confirm, cancel);
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.held.delete(e.key.toLowerCase());
  };

  // --- PUBLIC UI ACTIONS ---
  public startNewGame(): void {
    sound.unlock();
    sound.sfxSelect();
    this.clearTransientRunState();
    this.campaign = 'base';
    this.player = createInitialPlayer();
    this.appScreen = 'PLAYING';
    this.playMode = 'OVERWORLD';
    this.restingBenchPos = null;
    this.battleEnemy = null;
    this.activeDialogue = null;
    this.fxParticles = [];
    this.floatingTexts = [];
    this.shockRings = [];
    this.fadeAlpha = 1;
    this.fadePhase = 'in';
    const room = this.currentRoom();
    this.seedAmbientParticles(room.ambient);
    sound.playTrack(room.track);
    if (!this.meta.seenTutorial) {
      this.modalReturnScreen = 'PLAYING';
      this.appScreen = 'TUTORIAL';
      this.meta.seenTutorial = true;
      saveMeta(this.meta);
    } else if (room.introDialogueId && !this.player.flags[room.introOnceFlag ?? '']) {
      if (room.introOnceFlag) this.player.flags[room.introOnceFlag] = true;
      this.scheduleIntroDialogue(room.introDialogueId, 260);
    }
    this.dirtySnap = true;
  }

  public startDlcNewGame(): void {
    sound.unlock();
    if (this.meta.endings.length < 1) {
      sound.sfxBack();
      this.pushToast('DLC bloqueado', 'Consigue al menos 1 final primero', 'save');
      return;
    }
    sound.sfxSecret();
    this.clearTransientRunState();
    this.campaign = 'dlc';
    this.player = createInitialDlcPlayer();
    this.appScreen = 'PLAYING';
    this.playMode = 'OVERWORLD';
    this.restingBenchPos = null;
    this.battleEnemy = null;
    this.activeDialogue = null;
    this.fxParticles = [];
    this.floatingTexts = [];
    this.shockRings = [];
    this.fadeAlpha = 1;
    this.fadePhase = 'in';
    this.unlockAchievement('dlc_cronicas');
    const room = this.currentRoom();
    this.seedAmbientParticles(room.ambient);
    sound.playTrack(room.track);
    if (room.introDialogueId && !this.player.flags[room.introOnceFlag ?? '']) {
      if (room.introOnceFlag) this.player.flags[room.introOnceFlag] = true;
      this.scheduleIntroDialogue(room.introDialogueId, 260);
    }
    this.dirtySnap = true;
  }

  public startDlc2NewGame(): void {
    sound.unlock();
    if (this.meta.endings.length < 2) {
      sound.sfxBack();
      this.pushToast('DLC II bloqueado', 'Consigue al menos 2 finales primero', 'save');
      return;
    }
    sound.sfxSecret();
    this.clearTransientRunState();
    this.campaign = 'dlc2';
    this.player = createInitialDlc2Player();
    this.appScreen = 'PLAYING';
    this.playMode = 'OVERWORLD';
    this.restingBenchPos = null;
    this.battleEnemy = null;
    this.activeDialogue = null;
    this.fxParticles = [];
    this.floatingTexts = [];
    this.shockRings = [];
    this.fadeAlpha = 1;
    this.fadePhase = 'in';
    this.unlockAchievement('dlc2_archivo');
    const room = this.currentRoom();
    this.seedAmbientParticles(room.ambient);
    sound.playTrack(room.track);
    if (room.introDialogueId && !this.player.flags[room.introOnceFlag ?? '']) {
      if (room.introOnceFlag) this.player.flags[room.introOnceFlag] = true;
      this.scheduleIntroDialogue(room.introDialogueId, 260);
    }
    this.dirtySnap = true;
  }

  public continueGame(): void {
    sound.unlock();
    this.campaign = 'base';
    const save = loadSaveFor('base');
    if (!save) {
      this.startNewGame();
      return;
    }
    sound.sfxSelect();
    this.clearTransientRunState();
    this.player = {
      ...createInitialPlayer(),
      ...save.player,
      eco: typeof save.player.eco === 'number' ? save.player.eco : 1,
      parries: typeof save.player.parries === 'number' ? save.player.parries : 0,
      keys: Array.isArray(save.player.keys) ? save.player.keys : [],
      weapon: save.player.weapon ?? null,
      armor: save.player.armor ?? null,
      visitedRooms: Array.isArray(save.player.visitedRooms) && save.player.visitedRooms.length > 0
        ? save.player.visitedRooms
        : [save.player.roomId],
      journal: Array.isArray(save.player.journal) ? save.player.journal : [],
    };
    this.appScreen = 'PLAYING';
    this.playMode = 'OVERWORLD';
    this.restingBenchPos = null;
    this.battleEnemy = null;
    this.activeDialogue = null;
    this.fadeAlpha = 1;
    this.fadePhase = 'in';
    const room = this.currentRoom();
    this.seedAmbientParticles(room.ambient);
    sound.playTrack(room.track);
    this.dirtySnap = true;
  }

  public continueDlcGame(): void {
    sound.unlock();
    if (this.meta.endings.length < 1) {
      sound.sfxBack();
      this.pushToast('DLC bloqueado', 'Consigue al menos 1 final primero', 'save');
      return;
    }
    this.campaign = 'dlc';
    const save = loadSaveFor('dlc');
    if (!save) {
      this.startDlcNewGame();
      return;
    }
    sound.sfxSelect();
    this.clearTransientRunState();
    this.player = {
      ...createInitialDlcPlayer(),
      ...save.player,
      eco: typeof save.player.eco === 'number' ? save.player.eco : 1,
      parries: typeof save.player.parries === 'number' ? save.player.parries : 0,
      keys: Array.isArray(save.player.keys) ? save.player.keys : [],
      weapon: save.player.weapon ?? null,
      armor: save.player.armor ?? null,
      visitedRooms: Array.isArray(save.player.visitedRooms) && save.player.visitedRooms.length > 0
        ? save.player.visitedRooms
        : [save.player.roomId],
      journal: Array.isArray(save.player.journal) ? save.player.journal : [],
    };
    this.appScreen = 'PLAYING';
    this.playMode = 'OVERWORLD';
    this.restingBenchPos = null;
    this.battleEnemy = null;
    this.activeDialogue = null;
    this.fadeAlpha = 1;
    this.fadePhase = 'in';
    const room = this.currentRoom();
    this.seedAmbientParticles(room.ambient);
    sound.playTrack(room.track);
    this.dirtySnap = true;
  }

  public continueDlc2Game(): void {
    sound.unlock();
    if (this.meta.endings.length < 2) {
      sound.sfxBack();
      this.pushToast('DLC II bloqueado', 'Consigue al menos 2 finales primero', 'save');
      return;
    }
    this.campaign = 'dlc2';
    const save = loadSaveFor('dlc2');
    if (!save) {
      this.startDlc2NewGame();
      return;
    }
    sound.sfxSelect();
    this.clearTransientRunState();
    this.player = {
      ...createInitialDlc2Player(),
      ...save.player,
      eco: typeof save.player.eco === 'number' ? save.player.eco : 2,
      parries: typeof save.player.parries === 'number' ? save.player.parries : 0,
      keys: Array.isArray(save.player.keys) ? save.player.keys : [],
      weapon: save.player.weapon ?? 'pluma_inicial',
      armor: save.player.armor ?? null,
      visitedRooms: Array.isArray(save.player.visitedRooms) && save.player.visitedRooms.length > 0
        ? save.player.visitedRooms
        : [save.player.roomId],
      journal: Array.isArray(save.player.journal) ? save.player.journal : [],
    };
    this.appScreen = 'PLAYING';
    this.playMode = 'OVERWORLD';
    this.restingBenchPos = null;
    this.battleEnemy = null;
    this.activeDialogue = null;
    this.fadeAlpha = 1;
    this.fadePhase = 'in';
    const room = this.currentRoom();
    this.seedAmbientParticles(room.ambient);
    sound.playTrack(room.track);
    this.dirtySnap = true;
  }

  public retryFromSave(): void {
    sound.unlock();
    sound.sfxSelect();
    this.clearTransientRunState();
    const baseInit =
      this.campaign === 'dlc2'
        ? createInitialDlc2Player()
        : this.campaign === 'dlc'
          ? createInitialDlcPlayer()
          : createInitialPlayer();
    const save = loadSaveFor(this.campaign);
    if (save) {
      this.player = {
        ...baseInit,
        ...save.player,
        hp: save.player.maxHp,
        eco: Math.max(1, save.player.eco ?? 1),
        parries: typeof save.player.parries === 'number' ? save.player.parries : 0,
        keys: Array.isArray(save.player.keys) ? save.player.keys : [],
        weapon: save.player.weapon ?? baseInit.weapon,
        armor: save.player.armor ?? null,
        visitedRooms: Array.isArray(save.player.visitedRooms) && save.player.visitedRooms.length > 0
          ? save.player.visitedRooms
          : [save.player.roomId],
        journal: Array.isArray(save.player.journal) ? save.player.journal : [],
      };
    } else {
      this.player = baseInit;
    }
    this.appScreen = 'PLAYING';
    this.playMode = 'OVERWORLD';
    this.restingBenchPos = null;
    this.battleEnemy = null;
    this.hazards = [];
    this.fadeAlpha = 1;
    this.fadePhase = 'in';
    const room = this.currentRoom();
    this.seedAmbientParticles(room.ambient);
    sound.playTrack(room.track);
    this.dirtySnap = true;
  }

  public openScreen(screen: AppScreen): void {
    sound.unlock();
    sound.sfxSelect();
    this.clearPendingIntro();
    this.appScreen = screen;
    if (screen === 'TITLE') sound.playTrack('title');
    this.dirtySnap = true;
  }

  public openModal(screen: 'JOURNAL' | 'TUTORIAL' | 'ACHIEVEMENTS' | 'ENDINGS' | 'MAP'): void {
    sound.unlock();
    sound.sfxSelect();
    if (
      this.appScreen !== 'JOURNAL' &&
      this.appScreen !== 'TUTORIAL' &&
      this.appScreen !== 'ACHIEVEMENTS' &&
      this.appScreen !== 'ENDINGS' &&
      this.appScreen !== 'MAP'
    ) {
      this.modalReturnScreen = this.appScreen;
    }
    this.clearPendingIntro();
    this.held.clear();
    this.appScreen = screen;
    this.dirtySnap = true;
  }

  public closeModal(): void {
    sound.unlock();
    sound.sfxBack();
    const ret = this.modalReturnScreen || 'TITLE';
    this.appScreen = ret;
    if (ret === 'PLAYING') {
      const room = this.currentRoom();
      if (room.introDialogueId && !this.player.flags[room.introOnceFlag ?? ''] && this.playMode === 'OVERWORLD') {
        if (room.introOnceFlag) this.player.flags[room.introOnceFlag] = true;
        this.scheduleIntroDialogue(room.introDialogueId, 160);
      }
    }
    this.dirtySnap = true;
  }

  public pauseGame(): void {
    if (this.appScreen !== 'PLAYING') return;
    sound.sfxBack();
    this.clearPendingIntro();
    this.held.clear();
    this.appScreen = 'PAUSED';
    this.dirtySnap = true;
  }

  public resumeGame(): void {
    if (this.appScreen !== 'PAUSED') return;
    sound.sfxSelect();
    this.appScreen = 'PLAYING';
    this.dirtySnap = true;
  }

  public toggleMute(): void {
    sound.unlock();
    const next = !sound.isMuted();
    sound.setMuted(next);
    this.meta.muted = next;
    saveMeta(this.meta);
    this.dirtySnap = true;
  }

  public saveGameNow(): void {
    sound.unlock();
    sound.sfxBench();
    const room = this.currentRoom();
    persistSaveFor(this.campaign, {
      version: 2,
      player: JSON.parse(JSON.stringify(this.player)) as PlayerState,
      savedAt: new Date().toLocaleDateString('es-ES'),
      roomName: room.name,
    });
    this.pushToast('Descanso guardado', room.name, 'save');
    this.dirtySnap = true;
  }

  public setTouchKey(key: string, down: boolean): void {
    sound.unlock();
    if (down) this.held.add(key);
    else this.held.delete(key);
  }

  public touchInteract(): void {
    sound.unlock();
    if (this.appScreen !== 'PLAYING') return;
    if (this.playMode === 'OVERWORLD') this.interactNearby();
    else if (this.playMode === 'DIALOGUE') this.advanceDialogue();
    else if (this.playMode === 'BATTLE') this.handleBattleKey('z', true, false);
  }

  public touchDash(): void {
    sound.unlock();
    if (this.playMode === 'BATTLE' && this.battlePhase === 'DUEL_DEFEND') {
      this.tryDash();
    }
  }

  public touchJump(): void {
    sound.unlock();
    if (this.playMode === 'BATTLE' && this.battlePhase === 'DUEL_DEFEND') {
      this.tryJump();
    }
  }

  public touchCancel(): void {
    sound.unlock();
    if (this.playMode === 'BATTLE') this.handleBattleKey('x', false, true);
    else if (this.playMode === 'DIALOGUE') this.skipDialogueText();
  }

  public selectDialogueChoice(idx: number): void {
    if (this.playMode !== 'DIALOGUE' || !this.activeDialogue) return;
    this.dialogueChoiceIdx = idx;
    this.advanceDialogue();
  }

  public advanceDialogue(): void {
    if (this.playMode !== 'DIALOGUE' || !this.activeDialogue) return;
    const node = this.activeDialogue;
    if (this.dialogueReveal < node.text.length) {
      this.dialogueReveal = node.text.length;
      this.dirtySnap = true;
      return;
    }

    if (node.choices && node.choices.length > 0) {
      const choice = node.choices[this.dialogueChoiceIdx] ?? node.choices[0];
      sound.sfxSelect();
      if (choice.effect) {
        const stop = this.applyEffect(choice.effect, `${node.id}_c${this.dialogueChoiceIdx}`);
        if (stop) return;
      }
      if (choice.nextId) this.startDialogue(choice.nextId);
      else this.endDialogue();
      return;
    }

    sound.sfxMove();
    if (node.effect) {
      const stop = this.applyEffect(node.effect, node.id);
      if (stop) return;
    }

    if (node.nextId) this.startDialogue(node.nextId);
    else this.endDialogue();
  }

  public clickBattleCommand(cmd: BattleCommand): void {
    sound.unlock();
    if (this.playMode !== 'BATTLE') return;
    if (this.battlePhase === 'PLAYER_MENU') {
      const cmds: BattleCommand[] = ['STRIKE', 'BOND', 'FOCUS', 'RELEASE'];
      this.battleCmdIdx = cmds.indexOf(cmd);
      this.battleCmd = cmd;
      this.confirmBattleCommand();
    } else if (this.battlePhase === 'STRIKE_COMBO') {
      this.tryStrikeCombo();
    } else if (this.battlePhase === 'DUEL_DEFEND') {
      this.tryParry();
    }
  }

  public clickBattleSubitem(index: number): void {
    sound.unlock();
    if (this.playMode !== 'BATTLE' || this.battlePhase !== 'PLAYER_SUBMENU') return;
    this.battleSubIdx = index;
    this.confirmBattleSubmenu();
  }

  public clickBattleAdvance(): void {
    sound.unlock();
    if (this.playMode !== 'BATTLE') return;
    if (this.battlePhase === 'STRIKE_COMBO') {
      this.tryStrikeCombo();
      return;
    }
    if (this.battlePhase === 'DUEL_DEFEND') {
      this.tryParry();
      return;
    }
    this.handleBattleKey('z', true, false);
  }

  public advanceEnding(): void {
    if (this.appScreen !== 'ENDING' || !this.endingId) return;
    const def = ENDINGS[this.endingId];
    if (this.endingSlide < def.lines.length) {
      sound.sfxMove();
      this.endingSlide++;
      this.dirtySnap = true;
    } else {
      sound.sfxSelect();
      this.appScreen = 'TITLE';
      this.endingId = null;
      this.endingSlide = 0;
      this.endingTimer = 0;
      sound.playTrack('title');
      this.dirtySnap = true;
    }
  }

  // --- HELPERS ---
  private currentRoom(): RoomDef {
    if (this.campaign === 'dlc2') {
      return DLC2_ROOMS[this.player.roomId] ?? DLC2_ROOMS.dlc2_ink_gate;
    }
    if (this.campaign === 'dlc') {
      return DLC_ROOMS[this.player.roomId] ?? DLC_ROOMS.dlc_citadel_gate;
    }
    return ROOMS[this.player.roomId] ?? ROOMS.ruins_start;
  }

  private heroVariant(): 'knight' | 'hornet' | 'shade' {
    if (this.campaign === 'dlc2') return 'shade';
    return this.campaign === 'dlc' ? 'hornet' : 'knight';
  }

  private pushToast(title: string, subtitle: string, kind: ToastNotice['kind']): void {
    const id = this.nextToastId++;
    this.toasts = [...this.toasts.slice(-2), { id, title, subtitle, kind }];
    this.dirtySnap = true;
    const timer = window.setTimeout(() => {
      this.toasts = this.toasts.filter((t) => t.id !== id);
      this.dirtySnap = true;
    }, 3600);
    this.toastTimers.push(timer);
  }

  private unlockAchievement(id: string): void {
    if (unlockAchievementInMeta(this.meta, id)) {
      const def = ACHIEVEMENTS.find((a) => a.id === id);
      if (def) {
        sound.sfxSecret();
        this.pushToast('Logro desbloqueado', def.title, 'achievement');
      }
      this.dirtySnap = true;
    }
  }

  private discoverJournal(id: string): void {
    const entry = JOURNAL_MAP[id];
    if (!entry) return;
    if (!this.player.journal.includes(id)) this.player.journal.push(id);
    if (unlockJournalInMeta(this.meta, id)) {
      this.pushToast('Diario actualizado', entry.name, 'item');
      this.dirtySnap = true;
    }
  }

  private hasAllRelics(): boolean {
    return (
      this.player.relics.includes('broche_papel') &&
      this.player.relics.includes('pluma_tinta') &&
      this.player.relics.includes('llave_cuerda')
    );
  }

  private seedAmbientParticles(kind: RoomDef['ambient']): void {
    this.ambientParticles = [];
    const count = kind === 'stars' ? 42 : 34;
    for (let i = 0; i < count; i++) {
      this.ambientParticles.push({
        x: Math.random() * VW,
        y: Math.random() * VH,
        vx: kind === 'leaves' ? -14 - Math.random() * 14 : (Math.random() - 0.5) * 10,
        vy: kind === 'stars' ? (Math.random() - 0.5) * 4 : 10 + Math.random() * 18,
        size: Math.random() > 0.72 ? 3 : 2,
        life: Math.random() * 10,
        maxLife: 10,
        alpha: 0.25 + Math.random() * 0.55,
      });
    }
  }

  private spawnBurst(x: number, y: number, count: number, speed = 85): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.35 + Math.random() * 0.75) * speed;
      this.fxParticles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        size: Math.random() > 0.6 ? 3 : 2,
        life: 0,
        maxLife: 0.32 + Math.random() * 0.35,
        alpha: 1,
      });
    }
  }

  private spawnRing(x: number, y: number, maxR = 46): void {
    this.shockRings.push({ x, y, r: 6, maxR, life: 0, maxLife: 0.28 });
  }

  private spawnFloatText(x: number, y: number, text: string, big = false): void {
    this.floatingTexts.push({ x, y, vy: -34, text, life: 0, maxLife: 0.95, big });
  }

  // --- DIALOGUE ---
  private startDialogue(id: string, entityFlag?: string): void {
    const node = DIALOGUES[id];
    if (!node) return;
    const isFresh = this.activeDialogue === null;
    this.activeDialogue = node;
    this.activeEntityFlag = isFresh ? entityFlag : (entityFlag ?? this.activeEntityFlag);
    this.dialogueReveal = 0;
    this.dialogueChoiceIdx = 0;
    this.playMode = 'DIALOGUE';
    this.dirtySnap = true;
  }

  private skipDialogueText(): void {
    if (!this.activeDialogue) return;
    this.dialogueReveal = this.activeDialogue.text.length;
    this.dirtySnap = true;
  }

  private moveDialogueChoice(delta: number): void {
    if (!this.activeDialogue?.choices?.length) return;
    sound.sfxMove();
    const len = this.activeDialogue.choices.length;
    this.dialogueChoiceIdx = (this.dialogueChoiceIdx + delta + len) % len;
    this.dirtySnap = true;
  }

  private endDialogue(): void {
    if (this.activeEntityFlag) {
      this.player.flags[this.activeEntityFlag] = true;
      this.activeEntityFlag = undefined;
    }
    this.restingBenchPos = null;
    this.activeDialogue = null;
    this.playMode = 'OVERWORLD';
    this.dirtySnap = true;
  }

  private applyEffect(effect: DialogueEffect, sourceKey?: string): boolean {
    switch (effect.type) {
      case 'SET_FLAG':
        this.player.flags[effect.flag] = effect.value ?? true;
        return false;
      case 'GIVE_ITEM': {
        if (sourceKey) {
          const guardFlag = `gave_${sourceKey}_${effect.itemId}`;
          if (this.player.flags[guardFlag]) return false;
          this.player.flags[guardFlag] = true;
        }
        this.giveItem(effect.itemId);
        return false;
      }
      case 'HEAL_FULL':
        this.player.hp = this.player.maxHp;
        sound.sfxHeal();
        return false;
      case 'UNLOCK_ACHIEVEMENT':
        this.unlockAchievement(effect.id);
        return false;
      case 'SAVE_GAME':
        this.player.hp = this.player.maxHp;
        this.player.eco = Math.max(this.player.eco, 1);
        this.saveGameNow();
        return false;
      case 'START_BATTLE': {
        const flags = this.activeEntityFlag;
        this.activeDialogue = null;
        this.activeEntityFlag = undefined;
        this.restingBenchPos = null;
        if (flags) this.player.flags[flags] = true;
        this.startBattle(effect.enemyId, effect.onWinFlag, effect.onSpareFlag, effect.onKillFlag);
        return true;
      }
      case 'TRIGGER_ENDING':
        this.triggerEnding(effect.endingId);
        return true;
      default:
        return false;
    }
  }

  private giveItem(itemId: string): void {
    const def = ITEMS[itemId];
    if (!def) return;
    if (def.isRelic) {
      if (!this.player.relics.includes(def.id)) {
        this.player.relics.push(def.id);
        this.player.flags[`has_${def.id}`] = true;
        if (this.hasAllRelics()) this.player.flags.has_all_relics = true;
        sound.sfxSecret();
        this.pushToast('Reliquia obtenida', def.name, 'secret');
      }
      return;
    }
    if (def.isKey) {
      if (!this.player.keys.includes(def.id)) {
        this.player.keys.push(def.id);
        this.player.flags[`has_${def.id}`] = true;
        sound.sfxSecret();
        this.pushToast('Llave obtenida', def.name, 'secret');
      }
      return;
    }
    if (def.equipSlot === 'weapon') {
      const prevBonus = this.player.weapon ? (ITEMS[this.player.weapon]?.atkBonus ?? 0) : 0;
      const nextBonus = def.atkBonus ?? 0;
      if (nextBonus >= prevBonus) {
        this.player.atk = this.player.atk - prevBonus + nextBonus;
        this.player.weapon = def.id;
        sound.sfxSecret();
        this.pushToast('Arma equipada', `${def.name} (${def.shortDesc})`, 'secret');
      } else {
        this.pushToast('Arma hallada', `${def.name} (ya llevas una mejor)`, 'item');
      }
      this.dirtySnap = true;
      return;
    }
    if (def.equipSlot === 'armor') {
      const prevDef = this.player.armor ? (ITEMS[this.player.armor]?.defBonus ?? 0) : 0;
      const prevHp = this.player.armor ? (ITEMS[this.player.armor]?.maxHpBonus ?? 0) : 0;
      const nextDef = def.defBonus ?? 0;
      const nextHp = def.maxHpBonus ?? 0;
      const nextScore = nextHp + nextDef * 6;
      const prevScore = prevHp + prevDef * 6;
      if (nextScore >= prevScore) {
        this.player.def = this.player.def - prevDef + nextDef;
        this.player.maxHp = Math.max(1, this.player.maxHp - prevHp + nextHp);
        this.player.hp = Math.min(this.player.maxHp, Math.max(1, this.player.hp + (nextHp - prevHp)));
        this.player.armor = def.id;
        sound.sfxSecret();
        this.pushToast('Armadura equipada', `${def.name} (${def.shortDesc})`, 'secret');
      } else {
        this.pushToast('Armadura hallada', `${def.name} (ya llevas una mejor)`, 'item');
      }
      this.dirtySnap = true;
      return;
    }
    if (this.player.inventory.length < 8) {
      this.player.inventory.push(def.id);
      sound.sfxHeal();
      this.pushToast('Objeto hallado', def.name, 'item');
    } else {
      const healAmt = Math.max(0, def.heal);
      if (healAmt > 0 && this.player.hp < this.player.maxHp) {
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + healAmt);
        sound.sfxHeal();
        this.pushToast('Bolsa llena · Usado', `${def.name} (+${healAmt} HP)`, 'item');
      } else {
        sound.sfxBack();
        this.pushToast('Bolsa llena', `No cupo ${def.name} (máx. 8 objetos)`, 'save');
      }
    }
  }

  private handlePuzzleSwitch(ent: WorldEntity): void {
    const pid = ent.puzzleId;
    const step = ent.switchStep ?? 1;
    if (!pid) return;

    const doneFlag =
      pid === 'ruins_cellar'
        ? 'puzzle_ruins_done'
        : pid === 'forest_weaver'
          ? 'puzzle_forest_done'
          : pid === 'salt_bells'
            ? 'puzzle_salt_done'
            : pid === 'clock_belfry'
              ? 'puzzle_belfry_done'
              : `${pid}_solved`;

    if (this.player.flags[doneFlag]) {
      sound.sfxSelect();
      this.pushToast('Enigma resuelto', 'La melodía sigue resonando', 'save');
      return;
    }

    const prefix =
      pid === 'ruins_cellar'
        ? 'sw_ruins_'
        : pid === 'forest_weaver'
          ? 'sw_fw_'
          : pid === 'salt_bells'
            ? 'sw_salt_'
            : pid === 'clock_belfry'
              ? 'sw_bf_'
              : pid === 'dlc_puz_citadel'
                ? 'puz_dc_'
                : pid === 'dlc_puz_grove'
                  ? 'puz_dg_'
                  : pid === 'dlc_puz_aqueduct'
                    ? 'puz_da_'
                    : pid === 'dlc_puz_spire'
                      ? 'puz_ds_'
                      : pid === 'dlc2_puz_catacombs'
                        ? 'puz_d2c_'
                        : pid === 'dlc2_puz_observatory'
                          ? 'puz_d2o_'
                          : 'puz_d2l_';

    const total = pid === 'ruins_cellar' ? 2 : 3;
    let litCount = 0;
    for (let i = 1; i <= total; i++) {
      if (this.player.flags[`${prefix}${i}`]) litCount = i;
      else break;
    }
    this.puzzleProgress[pid] = litCount;
    const expected = litCount + 1;

    if (step === expected) {
      this.puzzleProgress[pid] = step;
      if (ent.litFlag) this.player.flags[ent.litFlag] = true;
      sound.sfxParry();
      this.spawnRing(ent.x * TILE, ent.y * TILE, 40);
      this.spawnBurst(ent.x * TILE, ent.y * TILE, 10, 70);

      if (step >= total) {
        this.player.flags[doneFlag] = true;
        this.flashAlpha = 0.65;
        this.shake = 7;
        sound.sfxSecret();
        this.unlockAchievement(
          this.campaign === 'dlc2'
            ? 'dlc2_enigma'
            : this.campaign === 'dlc'
              ? 'dlc_enigma'
              : 'maestro_enigmas'
        );
        if (pid === 'ruins_cellar') {
          this.giveItem('llave_hierro');
        } else if (pid === 'forest_weaver') {
          this.pushToast('Sello roto', 'Cripta de Umbra abierta (Senda de Espinas)', 'secret');
        } else if (pid === 'salt_bells') {
          this.giveItem('llave_espina');
        } else if (pid === 'clock_belfry') {
          this.giveItem('agujon_ceniza');
        } else if (pid === 'dlc_puz_citadel') {
          this.giveItem('llave_nacar');
        } else if (pid === 'dlc_puz_grove') {
          this.pushToast('Puerta abierta', 'El paso al Acueducto está despejado', 'secret');
        } else if (pid === 'dlc_puz_aqueduct') {
          this.giveItem('llave_marmol');
        } else if (pid === 'dlc_puz_spire') {
          this.pushToast('Abismo abierto', 'Desciende hacia la Sombra Primordial', 'secret');
        } else if (pid === 'dlc2_puz_catacombs') {
          this.giveItem('llave_tinta');
        } else if (pid === 'dlc2_puz_observatory') {
          this.giveItem('sello_archivo');
        } else if (pid === 'dlc2_puz_library') {
          this.giveItem('llave_eclipse');
        }
      } else {
        this.pushToast('Runa encendida', `${step} / ${total}`, 'item');
      }
      this.dirtySnap = true;
    } else {
      // Wrong order: gently reset puzzle switches so the player can retry cleanly
      this.puzzleProgress[pid] = 0;
      for (let i = 1; i <= total; i++) this.player.flags[`${prefix}${i}`] = false;
      sound.sfxBack();
      this.shake = 4;
      this.pushToast('Orden incorrecto', 'Las runas se apagan. Lee la pista.', 'save');
      this.dirtySnap = true;
    }
  }

  private triggerEnding(endingId: EndingId): void {
    this.clearTransientRunState();
    this.endingId = endingId;
    this.endingSlide = 0;
    this.endingTimer = 0;
    this.appScreen = 'ENDING';
    this.playMode = 'OVERWORLD';
    this.battleEnemy = null;
    this.activeDialogue = null;
    this.fadeAlpha = 1;
    this.fadePhase = 'in';
    recordEndingInMeta(this.meta, endingId, this.player.kills);
    if (endingId === 'latido_eterno' || endingId === 'juramento_olvidado') {
      this.unlockAchievement('alma_inquebrantable');
    }
    sound.playTrack(ENDINGS[endingId].track);
    this.dirtySnap = true;
  }

  // --- OVERWORLD ---
  private isTileSolid(room: RoomDef, tx: number, ty: number): boolean {
    if (tx < 0 || ty < 0 || tx >= room.cols || ty >= room.rows) return true;
    const tile = room.tiles[ty][tx];
    return tile === 1 || tile === 2 || tile === 4 || tile === 10 || tile === 11;
  }

  private isEntityVisible(ent: WorldEntity): boolean {
    if (ent.kind === 'chest' && ent.interactOnceFlag && this.player.flags[ent.interactOnceFlag]) {
      return false;
    }
    return !ent.visibleIf || ent.visibleIf(this.player.flags);
  }

  private getBlockingDlcEnemy(room: RoomDef): WorldEntity | null {
    if (this.campaign !== 'dlc' && this.campaign !== 'dlc2') return null;
    for (const ent of room.entities) {
      if (ent.kind === 'enemy' && ent.enemyId && this.isEntityVisible(ent)) {
        return ent;
      }
    }
    return null;
  }

  private collidesAt(room: RoomDef, nx: number, ny: number): boolean {
    const r = 0.28;
    const pts = [
      [nx - r, ny - r * 0.4],
      [nx + r, ny - r * 0.4],
      [nx - r, ny + r],
      [nx + r, ny + r],
    ];
    for (const [px, py] of pts) {
      if (this.isTileSolid(room, Math.floor(px), Math.floor(py))) return true;
    }
    for (const ent of room.entities) {
      if (!ent.solid || !this.isEntityVisible(ent)) continue;
      if (Math.abs(nx - ent.x) < 0.62 && Math.abs(ny - ent.y) < 0.56) return true;
    }
    return false;
  }

  private interactNearby(): void {
    const ent = this.nearbyEntity;
    if (!ent) return;
    if (ent.kind === 'puzzle_switch') {
      this.handlePuzzleSwitch(ent);
      return;
    }
    if (ent.kind === 'enemy' && ent.enemyId) {
      this.battleSourceEntityId = ent.id;
      if (ent.dialogueId) this.startDialogue(ent.dialogueId);
      else this.startBattle(ent.enemyId);
      return;
    }
    if (ent.kind === 'save') {
      this.restingBenchPos = { x: ent.x, y: ent.y };
      this.player.x = ent.x;
      this.player.y = ent.y;
      this.player.dir = 'down';
      this.spawnBurst(ent.x * TILE, ent.y * TILE - 12, 12, 42);
      sound.sfxBench();
      this.startDialogue(ent.dialogueId ?? 'save_altar');
      return;
    }
    if (ent.dialogueId) {
      let dlgId = ent.dialogueId;
      if (ent.id === 'lira_npc') {
        this.discoverJournal('lira');
        if (this.player.flags.met_lira) dlgId = 'lira_after';
        this.player.flags.met_lira = true;
      } else if (ent.id === 'scribe_npc') {
        this.discoverJournal('scribe');
      } else if (ent.id === 'tilo_npc') {
        this.discoverJournal('tilo');
        dlgId = pickTiloDialogue(this.player.flags);
      } else if (ent.id === 'nube_npc') {
        this.discoverJournal('nube');
        if (this.player.flags.pet_nube || this.player.flags.gave_nube_pet_caramelo_eco) {
          dlgId = 'nube_after';
        }
      } else if (ent.id === 'campana_npc') {
        this.discoverJournal('campana');
      } else if (ent.id === 'kairo_npc') {
        this.discoverJournal('kairo');
        if (this.player.flags.gave_kairo_meet_c1_elixir_lunar || this.player.flags.gave_kairo_story_pan_sombra) {
          dlgId = 'kairo_after';
        }
      } else if (ent.id === 'bruma_npc') {
        this.discoverJournal('bruma');
        if (this.player.flags.met_bruma || this.player.flags.gave_bruma_meet_2_flor_ceniza) {
          dlgId = 'bruma_after';
        }
        this.player.flags.met_bruma = true;
      } else if (ent.id === 'soren_npc') {
        this.discoverJournal('soren');
      } else if (ent.id === 'olivia_npc') {
        this.discoverJournal('olivia');
      } else if (ent.id === 'sereno_npc') {
        this.discoverJournal('sereno');
      } else if (ent.id === 'echo_npc') {
        this.discoverJournal('echo');
      } else if (ent.id === 'reina_alba_npc') {
        this.discoverJournal('reina_alba');
        if (this.player.flags.met_reina_alba || this.player.flags.gave_dlc_reina_2_elixir_alba) {
          dlgId = 'dlc_reina_after';
        }
        this.player.flags.met_reina_alba = true;
      } else if (ent.id === 'corvo_npc') {
        this.discoverJournal('corvo');
      } else if (ent.id === 'nacar_npc') {
        this.discoverJournal('nacar');
      } else if (ent.id === 'iris_npc') {
        this.discoverJournal('iris');
        if (this.player.flags.met_iris || this.player.flags.gave_dlc_iris_2_aguja_alba) {
          dlgId = 'dlc_iris_after';
        }
        this.player.flags.met_iris = true;
      } else if (ent.id === 'belen_npc') {
        this.discoverJournal('belen');
      } else if (ent.id === 'vega_npc') {
        this.discoverJournal('vega');
        if (this.player.flags.met_vega) dlgId = 'dlc2_vega_after';
      } else if (ent.id === 'bardo_tinta_npc') {
        this.discoverJournal('bardo_tinta');
      } else if (ent.id === 'oraculo_lira_npc') {
        this.discoverJournal('oraculo_lira');
      } else if (ent.id === 'escriba_ciego_npc') {
        this.discoverJournal('escriba_ciego');
      } else if (ent.id === 'caligrafo_npc') {
        this.discoverJournal('caligrafo');
        if (this.player.flags.met_caligrafo) dlgId = 'dlc2_caligrafo_after';
        else this.player.flags.met_caligrafo = true;
      } else if (ent.id === 'musa_papel_npc') {
        this.discoverJournal('musa_papel');
        if (this.player.flags.met_musa_papel) dlgId = 'dlc2_musa_after';
        else this.player.flags.met_musa_papel = true;
      } else if (ent.id === 'garden_memorial') {
        const anyKilled = this.player.flags.mora_killed || this.player.flags.vesper_killed || this.player.flags.chronos_killed;
        dlgId = anyKilled ? 'lore_garden_memorial_dark' : 'lore_garden_memorial_kind';
      }
      sound.sfxSelect();
      this.startDialogue(dlgId, ent.interactOnceFlag);
    }
  }

  private beginRoomTransition(toRoom: string, toX: number, toY: number, toDir: Direction): void {
    if (this.fadePhase !== 'none') return;
    this.pendingTransition = { toRoom, toX, toY, toDir };
    this.fadePhase = 'out';
    this.playMode = 'TRANSITION';
  }

  // --- SIDE-VIEW DUEL BATTLE SYSTEM ---
  private startBattle(enemyId: string, onWinFlag?: string, onSpareFlag?: string, onKillFlag?: string): void {
    const base = ENEMIES[enemyId];
    if (!base) return;
    this.discoverJournal(enemyId);
    sound.sfxBattleStart();
    this.battleEnemy = {
      ...base,
      onWinFlag: onWinFlag ?? base.onWinFlag,
      onSpareFlag: onSpareFlag ?? base.onSpareFlag,
      onKillFlag: onKillFlag ?? base.onKillFlag,
    };
    this.battleEnemyHp = base.maxHp;
    this.battleEnemyMercy = 0;
    this.battleEnemyAtkMod = 1;
    this.battlePhase = 'INTRO';
    this.battleCmd = 'STRIKE';
    this.battleCmdIdx = 0;
    this.battleSubIdx = 0;
    this.battleText = base.introLine;
    this.battleReplyText = '';
    this.battleTextReveal = 0;
    this.battleSpeaker = '';
    this.battleTurn = 0;
    this.battleHitFlash = 0;
    this.battleEnemyShake = 0;
    this.battleDissolve = 0;
    this.battleSpareGlow = 0;
    this.battlePhase2Done = false;
    this.battleTruePhase = false;
    this.battleLastCrit = false;
    this.battleLastParryFlash = false;
    this.battleVictoryOutcome = null;
    this.battlePendingEnd = false;
    this.battleEndTrigger = null;
    this.battleHint = '';
    this.hazards = [];
    this.slashes = [];
    this.shockRings = [];

    this.knightX = KNIGHT_HOME_X;
    this.knightY = FLOOR_Y;
    this.knightVx = 0;
    this.knightVy = 0;
    this.knightGrounded = true;
    this.knightPose = 'idle';
    this.knightInvuln = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.parryTimer = 0;
    this.parryCooldown = 0;
    this.focusAnimTimer = 0;
    this.bossX = BOSS_HOME_X;
    this.bossY = FLOOR_Y;
    this.bossTelegraph = false;
    this.lungeState = 'none';
    this.strikeStep = 0;
    this.lastAttackKind = null;

    this.flashAlpha = 0.72;
    this.playMode = 'BATTLE';
    sound.playTrack(base.track);
    this.dirtySnap = true;
  }

  private getAvailableActs(): { id: string; label: string; highlight?: boolean }[] {
    if (!this.battleEnemy) return [];
    const hasAll = this.hasAllRelics();
    return this.battleEnemy.acts
      .filter((a) => !a.requiresFlag || (a.requiresFlag === 'has_all_relics' ? hasAll : !!this.player.flags[a.requiresFlag]))
      .map((a) => ({ id: a.id, label: a.label, highlight: a.special === 'true_phase' }));
  }

  private getBattleItems(): { index: number; id: string; name: string; heal: number }[] {
    return this.player.inventory.map((id, index) => ({
      index,
      id,
      name: ITEMS[id]?.name ?? id,
      heal: ITEMS[id]?.heal ?? 12,
    }));
  }

  private handleBattleKey(k: string, confirm: boolean, cancel: boolean): void {
    if (!this.battleEnemy) return;

    if (this.battlePhase === 'INTRO') {
      if (confirm) {
        if (this.battleTextReveal < this.battleText.length) {
          this.battleTextReveal = this.battleText.length;
        } else {
          this.enterPlayerMenu();
        }
        this.dirtySnap = true;
      }
      return;
    }

    if (this.battlePhase === 'PLAYER_MENU') {
      const cmds: BattleCommand[] = ['STRIKE', 'BOND', 'FOCUS', 'RELEASE'];
      if (k === 'arrowleft' || k === 'a') {
        sound.sfxMove();
        this.battleCmdIdx = (this.battleCmdIdx + 3) % 4;
        this.battleCmd = cmds[this.battleCmdIdx];
        this.dirtySnap = true;
      } else if (k === 'arrowright' || k === 'd') {
        sound.sfxMove();
        this.battleCmdIdx = (this.battleCmdIdx + 1) % 4;
        this.battleCmd = cmds[this.battleCmdIdx];
        this.dirtySnap = true;
      } else if (confirm) {
        this.confirmBattleCommand();
      }
      return;
    }

    if (this.battlePhase === 'PLAYER_SUBMENU') {
      const count =
        this.battleCmd === 'BOND'
          ? this.getAvailableActs().length
          : this.battleCmd === 'FOCUS'
            ? (this.player.eco > 0 ? 1 : 0) + this.getBattleItems().length
            : this.battleEnemy.isBoss
              ? 1
              : 2;
      if (cancel) {
        sound.sfxBack();
        this.battlePhase = 'PLAYER_MENU';
        this.dirtySnap = true;
        return;
      }
      if (count === 0) {
        if (confirm) {
          sound.sfxBack();
          this.battlePhase = 'PLAYER_MENU';
          this.dirtySnap = true;
        }
        return;
      }
      if (k === 'arrowup' || k === 'w') {
        sound.sfxMove();
        this.battleSubIdx = (this.battleSubIdx - 1 + count) % count;
        this.dirtySnap = true;
      } else if (k === 'arrowdown' || k === 's') {
        sound.sfxMove();
        this.battleSubIdx = (this.battleSubIdx + 1) % count;
        this.dirtySnap = true;
      } else if (confirm) {
        this.confirmBattleSubmenu();
      }
      return;
    }

    if (this.battlePhase === 'STRIKE_COMBO') {
      if (confirm) this.tryStrikeCombo();
      return;
    }

    if (this.battlePhase === 'DUEL_DEFEND') {
      if (k === 'shift' || k === 'k') this.tryDash();
      else if (k === 'arrowup' || k === 'w' || k === ' ') this.tryJump();
      else if (k === 'z' || k === 'enter' || k === 'j') this.tryParry();
      return;
    }

    if (this.battlePhase === 'ACTION_TEXT') {
      if (confirm) {
        if (this.battleTextReveal < this.battleText.length) {
          this.battleTextReveal = this.battleText.length;
        } else if (this.battlePendingEnd) {
          this.beginVictorySequence();
        } else if (this.battleSpeaker && this.battleReplyText) {
          this.battlePhase = 'ENEMY_DIALOGUE';
          this.battleText = `"${this.battleReplyText}"`;
          this.battleReplyText = '';
          this.battleTextReveal = 0;
        } else {
          this.startDuelDefend();
        }
        this.dirtySnap = true;
      }
      return;
    }

    if (this.battlePhase === 'ENEMY_DIALOGUE') {
      if (confirm) {
        if (this.battleTextReveal < this.battleText.length) {
          this.battleTextReveal = this.battleText.length;
        } else if (this.battlePendingEnd) {
          this.beginVictorySequence();
        } else {
          this.startDuelDefend();
        }
        this.dirtySnap = true;
      }
      return;
    }

    if (this.battlePhase === 'VICTORY_TEXT') {
      if (confirm) {
        if (this.battleTextReveal < this.battleText.length) {
          this.battleTextReveal = this.battleText.length;
          this.dirtySnap = true;
        } else {
          this.finishBattle();
        }
      }
    }
  }

  private enterPlayerMenu(): void {
    if (!this.battleEnemy) return;
    // Guarantee knight always lands cleanly on ground when returning to menu
    this.knightY = FLOOR_Y;
    this.knightVy = 0;
    this.knightGrounded = true;
    this.battlePhase = 'PLAYER_MENU';
    this.battleSpeaker = '';
    this.bossTelegraph = false;
    this.battleHint = '';
    this.knightPose = 'idle';
    const ratio = this.battleEnemyHp / this.battleEnemy.maxHp;
    if (this.battleEnemyMercy >= this.battleEnemy.spareThreshold) {
      this.battleText = this.battleEnemy.spareableLine;
    } else if (ratio < 0.35 && this.battleEnemy.lowHpLines.length > 0) {
      this.battleText = this.battleEnemy.lowHpLines[0];
    } else {
      const f = this.battleEnemy.flavorLines;
      this.battleText = f[this.battleTurn % f.length];
    }
    this.battleTextReveal = this.battleText.length;
    this.dirtySnap = true;
  }

  private confirmBattleCommand(): void {
    sound.sfxSelect();
    this.battleSubIdx = 0;
    if (this.battleCmd === 'STRIKE') {
      this.battlePhase = 'STRIKE_COMBO';
      this.strikeStep = 1;
      this.strikeTimer = 0.24;
      this.comboRing = 1;
      this.comboResult = 'pending';
      this.knightPose = 'dash';
      sound.sfxDash();
      this.dirtySnap = true;
      return;
    }
    this.battlePhase = 'PLAYER_SUBMENU';
    this.dirtySnap = true;
  }

  private tryStrikeCombo(): void {
    if (this.strikeStep !== 2 || this.comboResult !== 'pending') return;
    // Sweet spot when closing ring reaches inner target circle (0.14..0.46)
    const isCrit = this.comboRing >= 0.14 && this.comboRing <= 0.48;
    this.comboResult = isCrit ? 'crit' : 'hit';
    this.resolveSecondHit(isCrit);
  }

  private dealStrikeDamage(dmg: number, crit: boolean): void {
    if (!this.battleEnemy) return;
    this.battleEnemyHp = Math.max(0, this.battleEnemyHp - dmg);
    this.battleHitFlash = 0.2;
    this.battleEnemyShake = crit ? 14 : 7;
    this.shake = crit ? 11 : 4.5;
    this.hitstop = crit ? 0.068 : 0.032;
    this.battleLastCrit = crit;
    sound.sfxSlash(crit);
    window.setTimeout(() => sound.sfxHitEnemy(), 55);
    this.slashes.push({ x: this.bossX - 18, y: this.bossY - 38, life: 0, maxLife: 0.26, crit });
    this.spawnBurst(this.bossX - 10, this.bossY - 38, crit ? 22 : 10, crit ? 140 : 85);
    if (crit) this.spawnRing(this.bossX - 10, this.bossY - 38, 62);
    this.spawnFloatText(this.bossX - 10, this.bossY - 92, crit ? `¡CORTE ${dmg}!` : `${dmg}`, crit);
  }

  private resolveSecondHit(crit: boolean): void {
    if (!this.battleEnemy) return;
    const base = this.player.atk + this.player.lv * 3 - this.battleEnemy.def;
    const dmg = Math.max(6, Math.round(base * (crit ? 1.45 : 0.55)));
    this.knightPose = 'slash';
    this.dealStrikeDamage(dmg, crit);
    if (crit) {
      this.player.eco = Math.min(3, this.player.eco + 1);
      this.unlockAchievement('golpe_perfecto');
      this.spawnFloatText(this.knightX, this.knightY - 56, '+1 ECO');
    }
    this.strikeStep = 3;
    this.strikeTimer = 0.48;
    this.dirtySnap = true;
  }

  private confirmBattleSubmenu(): void {
    if (!this.battleEnemy) return;
    sound.sfxSelect();

    if (this.battleCmd === 'BOND') {
      const avail = this.getAvailableActs();
      const chosen = avail[this.battleSubIdx];
      if (!chosen) return;
      const act = this.battleEnemy.acts.find((a) => a.id === chosen.id);
      if (!act) return;

      if (act.special === 'true_phase' && !this.battleTruePhase) {
        this.battleTruePhase = true;
        this.battleEnemyMercy = this.battleEnemy.spareThreshold;
        sound.sfxPhaseShift();
        this.flashAlpha = 0.95;
        this.shake = 12;
        sound.playTrack('boss_true');
        this.battleText = act.text;
        this.battleReplyText = act.bossReply;
        this.battleSpeaker = this.battleEnemy.name;
        this.battlePhase = 'ACTION_TEXT';
        this.battleTextReveal = 0;
        this.dirtySnap = true;
        return;
      }

      this.battleEnemyMercy = Math.min(this.battleEnemy.spareThreshold, this.battleEnemyMercy + act.mercyDelta);
      if (act.weakensAttack) this.battleEnemyAtkMod = Math.max(0.7, this.battleEnemyAtkMod - 0.2);
      if (act.setsFlag) this.player.flags[act.setsFlag] = true;
      this.battleText = act.text;
      this.battleReplyText = act.bossReply;
      this.battleSpeaker = this.battleEnemy.name;
      this.battlePhase = 'ACTION_TEXT';
      this.battleTextReveal = 0;
      this.dirtySnap = true;
      return;
    }

    if (this.battleCmd === 'FOCUS') {
      const canFocus = this.player.eco > 0;
      if (canFocus && this.battleSubIdx === 0) {
        this.player.eco -= 1;
        const healAmt = 16;
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + healAmt);
        this.knightPose = 'focus';
        this.focusAnimTimer = 0.8;
        sound.sfxFocus();
        this.spawnRing(this.knightX, this.knightY - 22, 56);
        this.spawnBurst(this.knightX, this.knightY - 22, 14, 72);
        this.spawnFloatText(this.knightX, this.knightY - 58, `+${healAmt} HP`, true);
        this.battleText = `Enfocas tu Eco interior. Tu máscara recupera ${healAmt} HP.`;
        this.battleSpeaker = '';
        this.battlePhase = 'ACTION_TEXT';
        this.battleTextReveal = 0;
        this.dirtySnap = true;
        return;
      }

      const itemIdx = canFocus ? this.battleSubIdx - 1 : this.battleSubIdx;
      const items = this.getBattleItems();
      const picked = items[itemIdx];
      if (!picked) {
        this.battlePhase = 'PLAYER_MENU';
        this.dirtySnap = true;
        return;
      }
      this.player.inventory.splice(picked.index, 1);
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + picked.heal);
      sound.sfxHeal();
      this.spawnFloatText(this.knightX, this.knightY - 58, `+${picked.heal} HP`, true);
      this.battleText = `Usas ${picked.name}. Las grietas de tu máscara sanan (+${picked.heal} HP).`;
      this.battleSpeaker = '';
      this.battlePhase = 'ACTION_TEXT';
      this.battleTextReveal = 0;
      this.dirtySnap = true;
      return;
    }

    if (this.battleCmd === 'RELEASE') {
      if (this.battleSubIdx === 1 && !this.battleEnemy.isBoss) {
        sound.sfxDash();
        this.battleEnemy = null;
        this.battleSourceEntityId = null;
        this.encounterCooldown = 1.1;
        this.playMode = 'OVERWORLD';
        sound.playTrack(this.currentRoom().track);
        this.pushToast('Retirada', 'Dejaste atrás el duelo', 'secret');
        this.dirtySnap = true;
        return;
      }

      if (this.battleEnemyMercy >= this.battleEnemy.spareThreshold) {
        sound.sfxSpare();
        this.battleVictoryOutcome = 'spare';
        this.battlePendingEnd = true;
        this.battleSpareGlow = 1;
        this.battleText = this.battleEnemy.spareLine;
        this.battleSpeaker = '';
        this.battlePhase = 'ACTION_TEXT';
        this.battleTextReveal = 0;
        this.dirtySnap = true;
      } else {
        this.battleText = `Intentas calmar a ${this.battleEnemy.name}, pero su espíritu sigue en guardia.`;
        this.battleSpeaker = '';
        this.battlePhase = 'ACTION_TEXT';
        this.battleTextReveal = 0;
        this.dirtySnap = true;
      }
    }
  }

  private beginVictorySequence(): void {
    if (!this.battleEnemy) return;
    this.battlePendingEnd = false;
    this.battlePhase = 'VICTORY_TEXT';
    if (this.battleVictoryOutcome === 'kill') {
      this.player.kills += 1;
      this.player.xp += this.battleEnemy.xpReward;
      if (this.battleEnemy.isBoss) this.unlockAchievement('cazador_sombras');
      if (this.player.xp >= this.player.lv * 35) {
        this.player.lv += 1;
        this.player.maxHp += 8;
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 8);
        this.player.atk += 3;
      }
      if (this.battleEnemy.onKillFlag) this.player.flags[this.battleEnemy.onKillFlag] = true;
      this.battleText = `Has derrotado a ${this.battleEnemy.name}. (+${this.battleEnemy.xpReward} XP · Nivel ${this.player.lv})`;
    } else {
      this.player.spares += 1;
      if (this.battleEnemy.id === 'mora') this.unlockAchievement('corazon_papel');
      if (this.battleEnemy.id === 'vesper') this.unlockAchievement('hilo_intacto');
      if (this.battleEnemy.id === 'chronos') this.unlockAchievement('tiempo_detenido');
      if (this.battleEnemy.onSpareFlag) this.player.flags[this.battleEnemy.onSpareFlag] = true;
      this.battleText = `Has liberado a ${this.battleEnemy.name}. El silencio suena menos frío.`;
    }
    if (this.battleEnemy.id === 'umbra') this.unlockAchievement('sombra_vencida');
    if (this.battleEnemy.id === 'velora') this.unlockAchievement('dama_sal');
    if (this.battleEnemy.id === 'cefiro') this.unlockAchievement('dlc_cefiro');
    if (this.battleEnemy.id === 'niobe') this.unlockAchievement('dlc_niobe');
    if (this.battleEnemy.id === 'primordial') this.unlockAchievement('dlc_primordial');
    if (this.battleEnemy.id === 'velox') this.unlockAchievement('dlc2_velox');
    if (this.battleEnemy.id === 'astrea') this.unlockAchievement('dlc2_astrea');
    if (this.battleEnemy.rewardItemId) {
      this.giveItem(this.battleEnemy.rewardItemId);
    }

    this.unlockAchievement('primer_susurro');
    if (this.battleEnemy.onWinFlag) this.player.flags[this.battleEnemy.onWinFlag] = true;
    if (this.battleSourceEntityId && this.battleSourceEntityId.startsWith('dlc_en_')) {
      const doneFlag = this.battleSourceEntityId.replace(/^dlc_en_([a-z]+)_(\d+)$/, 'dlc_$1$2_done');
      this.player.flags[doneFlag] = true;
    } else if (this.battleSourceEntityId && this.battleSourceEntityId.startsWith('dlc2_en_')) {
      const doneFlag = this.battleSourceEntityId.replace(/^dlc2_en_([a-z]+)_(\d+)$/, 'dlc2_$1$2_done');
      this.player.flags[doneFlag] = true;
    }
    this.battleSourceEntityId = null;
    if (this.battleEnemy.id === 'moth') this.player.flags.moth_defeated = true;
    if (this.battleEnemy.id === 'ink_wraith') this.player.flags.ink_defeated = true;
    if (this.battleEnemy.id === 'pendulum') this.player.flags.pendulum_defeated = true;
    if (this.battleEnemy.id === 'salt_beetle') this.player.flags.beetle_defeated = true;
    if (this.battleEnemy.id === 'thorn_stalker') this.player.flags.thorn_defeated = true;
    if (this.battleEnemy.id === 'bell_wisp') this.player.flags.wisp_defeated = true;

    if (this.battleEnemy.id === 'aurelio') {
      if (this.battleVictoryOutcome === 'kill') {
        if (this.player.flags.mora_killed && this.player.flags.vesper_killed && this.player.flags.chronos_killed) {
          this.battleEndTrigger = 'trono_silencio';
        } else {
          this.battleEndTrigger = 'equilibrio_ceniza';
        }
      } else {
        const allSpared =
          !this.player.flags.mora_killed &&
          !this.player.flags.vesper_killed &&
          !this.player.flags.chronos_killed;
        if (this.battleTruePhase || (allSpared && this.hasAllRelics())) {
          this.battleEndTrigger = 'latido_eterno';
        } else if (allSpared) {
          this.battleEndTrigger = 'alba_papel';
        } else {
          this.battleEndTrigger = 'equilibrio_ceniza';
        }
      }
    }

    if (this.battleEnemy.id === 'heraldo_silencio') {
      if (this.battleVictoryOutcome === 'kill') {
        this.battleEndTrigger = 'dlc_silencio_eterno';
      } else if (this.player.flags.has_corazon_seda) {
        this.unlockAchievement('dlc_final_verdadero');
        this.battleEndTrigger = 'dlc_amanecer';
      } else {
        this.battleEndTrigger = 'dlc_vigilia';
      }
    }

    if (this.battleEnemy.id === 'archivista') {
      if (this.battleVictoryOutcome === 'kill') {
        this.battleEndTrigger = 'dlc2_eclipse_eterno';
      } else if (this.player.flags.has_sello_archivo) {
        this.unlockAchievement('dlc2_final_verdadero');
        this.battleEndTrigger = 'dlc2_pagina_cero';
      } else {
        this.battleEndTrigger = 'dlc2_tinta_libre';
      }
    }

    this.battleTextReveal = 0;
    this.dirtySnap = true;
  }

  private finishBattle(): void {
    if (this.battleEndTrigger) {
      const endId = this.battleEndTrigger;
      this.battleEndTrigger = null;
      this.triggerEnding(endId);
      return;
    }
    this.battleEnemy = null;
    this.battleSourceEntityId = null;
    this.hazards = [];
    this.playMode = 'OVERWORLD';
    sound.playTrack(this.currentRoom().track);
    this.dirtySnap = true;
  }

  // --- ACTIVE DUEL DEFENSE ACTIONS ---
  private pickRandomAttack(pool: DuelAttackKind[]): DuelAttackKind {
    if (pool.length === 0) return 'moth_swoop';
    if (pool.length === 1) return pool[0];
    const candidates = pool.filter((a) => a !== this.lastAttackKind);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? pool[0];
    this.lastAttackKind = chosen;
    return chosen;
  }

  private startDuelDefend(): void {
    if (!this.battleEnemy) return;
    this.battleTurn += 1;
    // Aurelio combines EVERY attack across the entire game + simultaneous combo patterns!
    let pool: DuelAttackKind[] = this.battleEnemy.attacks;
    if ((this.battleEnemy.id === 'aurelio' || this.battleEnemy.id === 'heraldo_silencio' || this.battleEnemy.id === 'archivista') && (this.battlePhase2Done || this.battleTruePhase)) {
      pool = [
        'combo_cross',
        'combo_storm',
        'combo_eclipse',
        'echo_tempest',
        'void_slash',
        'bell_pulse',
        'thorn_wave',
        'orb_spiral',
        'silk_lunge',
        'pendulum_cleave',
        'clock_shock',
        'gear_toss',
        'scissor_wave',
        'needle_rain',
      ];
    } else if (this.battleTruePhase) {
      pool = ['combo_cross', 'combo_storm', 'combo_eclipse', 'echo_tempest'];
    }
    this.attackKind = this.battleTurn === 1 ? (pool[0] ?? this.pickRandomAttack(pool)) : this.pickRandomAttack(pool);
    this.lastAttackKind = this.attackKind;

    this.battlePhase = 'DUEL_DEFEND';
    this.hazards = [];
    this.attackTimer = 0;
    this.attackSpawnAccum = 0;
    this.comboSubAccum = 0;
    this.attackDuration = this.battleEnemy.isBoss ? 5.8 : 4.2;
    this.bossTelegraph = false;
    this.lungeState = 'none';
    this.knightX = KNIGHT_HOME_X;
    this.knightY = FLOOR_Y;
    this.knightVy = 0;
    this.knightGrounded = true;
    this.knightPose = 'idle';
    this.battleHint = 'A/D Mover · W/Espacio Saltar · Shift Esquivar · Z/Clic PARRY';
    this.dirtySnap = true;
  }

  private tryJump(): void {
    if (!this.knightGrounded) return;
    this.knightVy = -355;
    this.knightGrounded = false;
    this.knightPose = 'jump';
    sound.sfxJump();
  }

  private tryDash(): void {
    if (this.dashCooldown > 0) return;
    this.dashTimer = 0.22;
    this.dashCooldown = 0.58;
    this.knightInvuln = Math.max(this.knightInvuln, 0.26);
    this.knightPose = 'dash';
    sound.sfxDash();
    this.spawnBurst(this.knightX, this.knightY - 18, 6, 65);
  }

  private tryParry(): void {
    if (this.parryCooldown > 0) return;
    this.parryTimer = 0.24;
    this.parryCooldown = 0.44;
    this.knightPose = 'parry';
    sound.sfxMove();
  }

  private triggerParrySuccess(x: number, y: number): void {
    if (!this.battleEnemy) return;
    this.player.parries += 1;
    this.player.eco = Math.min(3, this.player.eco + 1);
    this.battleEnemyMercy = Math.min(this.battleEnemy.spareThreshold, this.battleEnemyMercy + 12);
    this.battleLastParryFlash = true;
    this.hitstop = 0.072;
    this.shake = 9;
    this.flashAlpha = 0.42;
    sound.sfxParry();
    this.spawnRing(x, y, 58);
    this.spawnBurst(x, y, 18, 155);
    this.spawnFloatText(x, y - 34, '¡PARRY! +ECO', true);
    this.unlockAchievement('parada_maestra');
    this.knightInvuln = Math.max(this.knightInvuln, 0.35);
    this.parryTimer = 0;
    this.parryCooldown = 0.14; // allow stylish multi-parries!
    this.dirtySnap = true;
  }

  private damageKnight(dmg: number): void {
    if (this.knightInvuln > 0) return;
    // Armor DEF mitigates incoming damage smoothly
    const reduced = Math.max(3, dmg - Math.floor(Math.max(0, this.player.def - 2) * 1.1));
    this.player.hp = Math.max(0, this.player.hp - reduced);
    this.knightInvuln = 0.85;
    this.knightPose = 'hurt';
    this.shake = 9;
    this.hitstop = 0.045;
    this.flashAlpha = 0.32;
    sound.sfxHurtPlayer();
    this.spawnBurst(this.knightX, this.knightY - 20, 12, 110);
    this.spawnFloatText(this.knightX, this.knightY - 48, `-${reduced}`);
    this.dirtySnap = true;
    if (this.player.hp <= 0) {
      this.appScreen = 'GAME_OVER';
      sound.playTrack('ending_dark');
      this.dirtySnap = true;
    }
  }

  private spawnDuelAttack(dt: number): void {
    if (!this.battleEnemy) return;
    this.attackSpawnAccum += dt;
    const dmg = Math.max(5, Math.round((this.battleEnemy.atk * 3.8 + 2) * this.battleEnemyAtkMod));

    // Boss lunge special
    if (this.attackKind === 'silk_lunge' || this.attackKind === 'pendulum_cleave') {
      if (this.lungeState === 'none' && this.attackSpawnAccum > 0.7) {
        this.lungeState = 'telegraph';
        this.lungeTimer = 0.55;
        this.bossTelegraph = true;
        this.lungeHitDone = false;
        this.attackSpawnAccum = 0;
      } else if (this.lungeState === 'telegraph') {
        this.lungeTimer -= dt;
        if (this.lungeTimer <= 0) {
          this.lungeState = 'rush';
          this.bossTelegraph = false;
          sound.sfxDash();
        }
      } else if (this.lungeState === 'rush') {
        this.bossX -= 460 * dt;
        if (!this.lungeHitDone && Math.abs(this.bossX - this.knightX) < 42 && this.knightY > FLOOR_Y - 42) {
          this.lungeHitDone = true;
          if (this.parryTimer > 0) {
            this.triggerParrySuccess(this.knightX + 20, this.knightY - 22);
            this.lungeState = 'return';
          } else {
            this.damageKnight(dmg);
          }
        }
        if (this.bossX < 105) {
          this.lungeState = 'return';
        }
      } else if (this.lungeState === 'return') {
        this.bossX += (BOSS_HOME_X - this.bossX) * Math.min(1, dt * 8);
        if (Math.abs(this.bossX - BOSS_HOME_X) < 6) {
          this.bossX = BOSS_HOME_X;
          this.lungeState = 'none';
        }
      }
      return;
    }

    switch (this.attackKind) {
      case 'moth_swoop':
        this.bossTelegraph = this.attackSpawnAccum > 0.5;
        if (this.attackSpawnAccum >= 0.75) {
          this.attackSpawnAccum = 0;
          this.bossTelegraph = false;
          const high = Math.random() > 0.55;
          this.hazards.push({
            x: this.bossX - 24,
            y: high ? FLOOR_Y - 56 : FLOOR_Y - 22,
            vx: -235 - Math.random() * 55,
            vy: high ? 28 : 0,
            w: 18,
            h: 18,
            kind: 'orb',
            damage: dmg,
            life: 0,
            maxLife: 3.5,
            parryable: true,
          });
        }
        break;

      case 'lantern_sweep':
        this.bossTelegraph = this.attackSpawnAccum > 0.68;
        if (this.attackSpawnAccum >= 0.96) {
          this.attackSpawnAccum = 0;
          this.bossTelegraph = false;
          this.hazards.push({
            x: this.bossX - 22,
            y: FLOOR_Y - 12,
            vx: -275,
            vy: 0,
            w: 28,
            h: 24,
            kind: 'wave',
            damage: dmg,
            life: 0,
            maxLife: 3.2,
            parryable: true,
          });
        }
        break;

      case 'needle_rain':
        if (this.attackSpawnAccum >= 0.42) {
          this.attackSpawnAccum = 0;
          const targetX = 80 + Math.random() * 340;
          this.hazards.push({
            x: targetX + 70,
            y: 12,
            vx: -110,
            vy: 265,
            w: 10,
            h: 26,
            kind: 'needle',
            damage: dmg,
            life: 0,
            maxLife: 2.5,
            parryable: true,
          });
        }
        break;

      case 'scissor_wave':
        this.bossTelegraph = this.attackSpawnAccum > 0.58;
        if (this.attackSpawnAccum >= 0.88) {
          this.attackSpawnAccum = 0;
          this.bossTelegraph = false;
          const isLow = Math.floor(this.attackTimer / 0.88) % 2 === 0;
          this.hazards.push({
            x: this.bossX - 28,
            y: isLow ? FLOOR_Y - 16 : FLOOR_Y - 58,
            vx: -290,
            vy: 0,
            w: 26,
            h: 22,
            kind: 'crescent',
            damage: dmg,
            life: 0,
            maxLife: 3,
            parryable: true,
          });
        }
        break;

      case 'clock_shock':
        this.bossTelegraph = this.attackSpawnAccum > 0.72;
        if (this.attackSpawnAccum >= 1.0) {
          this.attackSpawnAccum = 0;
          this.bossTelegraph = false;
          this.shake = 5;
          this.spawnRing(this.bossX, FLOOR_Y, 44);
          this.hazards.push({
            x: this.bossX - 20,
            y: FLOOR_Y - 16,
            vx: -285,
            vy: 0,
            w: 24,
            h: 34,
            kind: 'shock',
            damage: dmg,
            life: 0,
            maxLife: 3,
            parryable: true,
          });
        }
        break;

      case 'gear_toss':
        if (this.attackSpawnAccum >= 0.82) {
          this.attackSpawnAccum = 0;
          this.hazards.push({
            x: this.bossX - 24,
            y: FLOOR_Y - 46,
            vx: -210 - Math.random() * 65,
            vy: -135,
            w: 22,
            h: 22,
            kind: 'gear',
            damage: dmg,
            life: 0,
            maxLife: 3.8,
            gravity: 540,
            bounceY: FLOOR_Y - 11,
            spin: -9,
            angle: 0,
            parryable: true,
          });
        }
        break;

      case 'thorn_wave':
        this.bossTelegraph = this.attackSpawnAccum > 0.56;
        if (this.attackSpawnAccum >= 0.82) {
          this.attackSpawnAccum = 0;
          this.bossTelegraph = false;
          this.shake = 4;
          for (let i = 0; i < 2; i++) {
            this.hazards.push({
              x: this.bossX - 18 - i * 32,
              y: FLOOR_Y - 14,
              vx: -265 - i * 25,
              vy: 0,
              w: 22,
              h: 30,
              kind: 'shock',
              damage: dmg,
              life: 0,
              maxLife: 3.1,
              parryable: true,
            });
          }
        }
        break;

      case 'bell_pulse':
        this.bossTelegraph = this.attackSpawnAccum > 0.62;
        if (this.attackSpawnAccum >= 0.9) {
          this.attackSpawnAccum = 0;
          this.bossTelegraph = false;
          this.spawnRing(this.bossX - 12, FLOOR_Y - 38, 48);
          this.hazards.push({
            x: this.bossX - 24,
            y: FLOOR_Y - 56,
            vx: -245,
            vy: 0,
            w: 22,
            h: 22,
            kind: 'orb',
            damage: dmg,
            life: 0,
            maxLife: 3.4,
            parryable: true,
          });
          this.hazards.push({
            x: this.bossX - 24,
            y: FLOOR_Y - 18,
            vx: -245,
            vy: 0,
            w: 22,
            h: 22,
            kind: 'orb',
            damage: dmg,
            life: 0,
            maxLife: 3.4,
            parryable: true,
          });
        }
        break;

      case 'orb_spiral':
        if (this.attackSpawnAccum >= 0.48) {
          this.attackSpawnAccum = 0;
          const waveY = FLOOR_Y - 34 + Math.sin(this.attackTimer * 5.2) * 28;
          this.hazards.push({
            x: this.bossX - 22,
            y: waveY,
            vx: -255,
            vy: Math.cos(this.attackTimer * 5.2) * 42,
            w: 16,
            h: 16,
            kind: 'orb',
            damage: dmg,
            life: 0,
            maxLife: 3.4,
            parryable: true,
          });
        }
        break;

      case 'void_slash':
        this.bossTelegraph = this.attackSpawnAccum > 0.42;
        if (this.attackSpawnAccum >= 0.64) {
          this.attackSpawnAccum = 0;
          this.bossTelegraph = false;
          const low = Math.random() > 0.45;
          this.hazards.push({
            x: this.bossX - 26,
            y: low ? FLOOR_Y - 18 : FLOOR_Y - 58,
            vx: -345,
            vy: 0,
            w: 30,
            h: 24,
            kind: 'crescent',
            damage: dmg,
            life: 0,
            maxLife: 2.8,
            parryable: true,
          });
        }
        break;

      case 'combo_cross':
        // Simultaneous shockwave + falling needle rain!
        this.comboSubAccum += dt;
        if (this.attackSpawnAccum >= 1.05) {
          this.attackSpawnAccum = 0;
          this.shake = 5;
          this.hazards.push({
            x: this.bossX - 20,
            y: FLOOR_Y - 15,
            vx: -275,
            vy: 0,
            w: 24,
            h: 32,
            kind: 'shock',
            damage: dmg,
            life: 0,
            maxLife: 3,
            parryable: true,
          });
        }
        if (this.comboSubAccum >= 0.65) {
          this.comboSubAccum = 0;
          this.hazards.push({
            x: 110 + Math.random() * 290,
            y: 12,
            vx: -95,
            vy: 270,
            w: 10,
            h: 26,
            kind: 'needle',
            damage: dmg,
            life: 0,
            maxLife: 2.5,
            parryable: true,
          });
        }
        break;

      case 'combo_storm':
        // Simultaneous spinning gear toss + high/low crescent slashes!
        this.comboSubAccum += dt;
        if (this.attackSpawnAccum >= 0.95) {
          this.attackSpawnAccum = 0;
          this.hazards.push({
            x: this.bossX - 24,
            y: FLOOR_Y - 46,
            vx: -215 - Math.random() * 55,
            vy: -135,
            w: 22,
            h: 22,
            kind: 'gear',
            damage: dmg,
            life: 0,
            maxLife: 3.6,
            gravity: 540,
            bounceY: FLOOR_Y - 11,
            spin: -9,
            angle: 0,
            parryable: true,
          });
        }
        if (this.comboSubAccum >= 1.05) {
          this.comboSubAccum = 0;
          this.hazards.push({
            x: this.bossX - 24,
            y: Math.random() > 0.5 ? FLOOR_Y - 58 : FLOOR_Y - 20,
            vx: -305,
            vy: 0,
            w: 26,
            h: 22,
            kind: 'crescent',
            damage: dmg,
            life: 0,
            maxLife: 2.9,
            parryable: true,
          });
        }
        break;

      case 'combo_eclipse':
        // Simultaneous thorn waves + bell pulse spiral orbs!
        this.comboSubAccum += dt;
        if (this.attackSpawnAccum >= 1.15) {
          this.attackSpawnAccum = 0;
          this.hazards.push({
            x: this.bossX - 18,
            y: FLOOR_Y - 14,
            vx: -260,
            vy: 0,
            w: 22,
            h: 28,
            kind: 'shock',
            damage: dmg,
            life: 0,
            maxLife: 3.0,
            parryable: true,
          });
        }
        if (this.comboSubAccum >= 0.72) {
          this.comboSubAccum = 0;
          const waveY = FLOOR_Y - 38 + Math.sin(this.attackTimer * 4.6) * 24;
          this.hazards.push({
            x: this.bossX - 22,
            y: waveY,
            vx: -265,
            vy: 0,
            w: 18,
            h: 18,
            kind: 'orb',
            damage: dmg,
            life: 0,
            maxLife: 3.3,
            parryable: true,
          });
        }
        break;

      case 'ash_flurry':
      case 'crown_arc':
      case 'echo_tempest':
        this.bossTelegraph = this.attackSpawnAccum > 0.45;
        if (this.attackSpawnAccum >= 0.62) {
          this.attackSpawnAccum = 0;
          this.bossTelegraph = false;
          const r = Math.random();
          if (r < 0.4) {
            this.hazards.push({
              x: this.bossX - 26,
              y: FLOOR_Y - 14,
              vx: -295,
              vy: 0,
              w: 26,
              h: 28,
              kind: 'shock',
              damage: dmg,
              life: 0,
              maxLife: 3,
              parryable: true,
            });
          } else if (r < 0.72) {
            this.hazards.push({
              x: this.bossX - 26,
              y: FLOOR_Y - 26 - Math.random() * 38,
              vx: -265,
              vy: (Math.random() - 0.5) * 40,
              w: 22,
              h: 22,
              kind: 'crescent',
              damage: dmg,
              life: 0,
              maxLife: 3.2,
              parryable: true,
            });
          } else {
            this.hazards.push({
              x: 90 + Math.random() * 290,
              y: 12,
              vx: -85,
              vy: 280,
              w: 10,
              h: 26,
              kind: 'needle',
              damage: dmg,
              life: 0,
              maxLife: 2.5,
              parryable: true,
            });
          }
        }
        break;

      // === 28 UNIQUE SIGNATURE ATTACKS (1 per enemy/boss) ===
      case 'sig_moth':
        if (this.attackSpawnAccum >= 0.68) {
          this.attackSpawnAccum = 0;
          this.hazards.push(
            { x: this.bossX - 20, y: FLOOR_Y - 62, vx: -220, vy: 52, w: 15, h: 15, kind: 'orb', damage: dmg, life: 0, maxLife: 3.4, parryable: true },
            { x: this.bossX - 38, y: FLOOR_Y - 26, vx: -255, vy: -22, w: 15, h: 15, kind: 'orb', damage: dmg, life: 0, maxLife: 3.4, parryable: true }
          );
        }
        break;

      case 'sig_ink_wraith':
        this.comboSubAccum += dt;
        if (this.attackSpawnAccum >= 0.56) {
          this.attackSpawnAccum = 0;
          this.hazards.push({ x: 95 + Math.random() * 280, y: 12, vx: -40, vy: 280, w: 9, h: 28, kind: 'needle', damage: dmg, life: 0, maxLife: 2.5, parryable: true });
        }
        if (this.comboSubAccum >= 1.15) {
          this.comboSubAccum = 0;
          this.hazards.push({ x: this.bossX - 22, y: FLOOR_Y - 18, vx: -290, vy: 0, w: 28, h: 18, kind: 'wave', damage: dmg, life: 0, maxLife: 3.0, parryable: true });
        }
        break;

      case 'sig_pendulum':
        if (this.attackSpawnAccum >= 0.62) {
          this.attackSpawnAccum = 0;
          const step = Math.floor(this.attackTimer / 0.62) % 2;
          this.hazards.push({
            x: this.bossX - 20,
            y: step === 0 ? FLOOR_Y - 58 : FLOOR_Y - 18,
            vx: -265,
            vy: step === 0 ? 18 : -10,
            w: 22,
            h: 22,
            kind: 'gear',
            damage: dmg,
            life: 0,
            maxLife: 3.2,
            parryable: true,
          });
        }
        break;

      case 'sig_salt_beetle':
        if (this.attackSpawnAccum >= 0.88) {
          this.attackSpawnAccum = 0;
          this.hazards.push(
            { x: this.bossX - 18, y: FLOOR_Y - 14, vx: -240, vy: -90, w: 20, h: 20, kind: 'gear', damage: dmg, life: 0, maxLife: 3.1, parryable: true },
            { x: this.bossX - 46, y: FLOOR_Y - 12, vx: -280, vy: 0, w: 20, h: 18, kind: 'shock', damage: dmg, life: 0, maxLife: 3.0, parryable: true }
          );
        }
        break;

      case 'sig_thorn_stalker':
        if (this.attackSpawnAccum >= 0.52) {
          this.attackSpawnAccum = 0;
          const beat = Math.floor(this.attackTimer * 2) % 3;
          this.hazards.push({
            x: this.bossX - 20,
            y: FLOOR_Y - 12,
            vx: -250 - beat * 45,
            vy: 0,
            w: 20 + beat * 4,
            h: 24 + beat * 5,
            kind: 'shock',
            damage: dmg,
            life: 0,
            maxLife: 3.0,
            parryable: beat !== 1,
          });
        }
        break;

      case 'sig_bell_wisp':
        if (this.attackSpawnAccum >= 0.92) {
          this.attackSpawnAccum = 0;
          [-45, 0, 45].forEach((vy) => {
            this.hazards.push({ x: this.bossX - 24, y: FLOOR_Y - 40, vx: -245, vy, w: 17, h: 17, kind: 'orb', damage: dmg, life: 0, maxLife: 3.4, parryable: true });
          });
        }
        break;

      case 'sig_mora':
        this.comboSubAccum += dt;
        if (this.attackSpawnAccum >= 0.85) {
          this.attackSpawnAccum = 0;
          this.hazards.push({ x: this.bossX - 24, y: FLOOR_Y - 30, vx: -285, vy: 0, w: 28, h: 26, kind: 'crescent', damage: dmg, life: 0, maxLife: 3.2, parryable: true });
        }
        if (this.comboSubAccum >= 0.7) {
          this.comboSubAccum = 0;
          this.hazards.push({ x: this.bossX - 30 - Math.random() * 60, y: 26, vx: -155, vy: 185, w: 15, h: 15, kind: 'orb', damage: dmg, life: 0, maxLife: 3.2, parryable: true });
        }
        break;

      case 'sig_vesper':
        this.comboSubAccum += dt;
        if (this.attackSpawnAccum >= 0.9) {
          this.attackSpawnAccum = 0;
          this.hazards.push(
            { x: this.bossX - 22, y: FLOOR_Y - 58, vx: -315, vy: 0, w: 24, h: 18, kind: 'crescent', damage: dmg, life: 0, maxLife: 2.9, parryable: true },
            { x: this.bossX - 22, y: FLOOR_Y - 18, vx: -295, vy: 0, w: 24, h: 18, kind: 'wave', damage: dmg, life: 0, maxLife: 2.9, parryable: true }
          );
        }
        if (this.comboSubAccum >= 0.8) {
          this.comboSubAccum = 0;
          this.hazards.push({ x: this.knightX + 40, y: 10, vx: -30, vy: 300, w: 9, h: 26, kind: 'needle', damage: dmg, life: 0, maxLife: 2.3, parryable: true });
        }
        break;

      case 'sig_chronos':
        this.comboSubAccum += dt;
        if (this.attackSpawnAccum >= 1.05) {
          this.attackSpawnAccum = 0;
          this.hazards.push(
            { x: this.bossX - 18, y: FLOOR_Y - 14, vx: -280, vy: 0, w: 26, h: 28, kind: 'shock', damage: dmg, life: 0, maxLife: 3.0, parryable: true },
            { x: this.bossX - 64, y: FLOOR_Y - 14, vx: -280, vy: 0, w: 22, h: 22, kind: 'shock', damage: dmg, life: 0, maxLife: 3.0, parryable: true }
          );
        }
        if (this.comboSubAccum >= 0.78) {
          this.comboSubAccum = 0;
          this.hazards.push({ x: this.bossX - 22, y: FLOOR_Y - 46, vx: -300, vy: 26, w: 22, h: 22, kind: 'gear', damage: dmg, life: 0, maxLife: 3.0, parryable: true });
        }
        break;

      case 'sig_umbra':
        if (this.attackSpawnAccum >= 0.64) {
          this.attackSpawnAccum = 0;
          this.hazards.push(
            { x: this.bossX - 22, y: FLOOR_Y - 64, vx: -325, vy: 62, w: 24, h: 22, kind: 'crescent', damage: dmg, life: 0, maxLife: 2.9, parryable: true },
            { x: this.bossX - 22, y: FLOOR_Y - 22, vx: -325, vy: -36, w: 18, h: 18, kind: 'orb', damage: dmg, life: 0, maxLife: 2.9, parryable: true }
          );
        }
        break;

      case 'sig_velora':
        this.comboSubAccum += dt;
        if (this.attackSpawnAccum >= 0.5) {
          this.attackSpawnAccum = 0;
          this.hazards.push({ x: 80 + Math.random() * 320, y: 12, vx: -95, vy: 275, w: 11, h: 24, kind: 'needle', damage: dmg, life: 0, maxLife: 2.4, parryable: true });
        }
        if (this.comboSubAccum >= 1.1) {
          this.comboSubAccum = 0;
          this.hazards.push({ x: this.bossX - 20, y: FLOOR_Y - 12, vx: -270, vy: 0, w: 28, h: 28, kind: 'shock', damage: dmg, life: 0, maxLife: 3.0, parryable: true });
        }
        break;

      case 'sig_aurelio':
        this.comboSubAccum += dt;
        if (this.attackSpawnAccum >= 0.92) {
          this.attackSpawnAccum = 0;
          this.hazards.push(
            { x: this.bossX - 22, y: FLOOR_Y - 14, vx: -290, vy: 0, w: 26, h: 28, kind: 'shock', damage: dmg, life: 0, maxLife: 3.0, parryable: true },
            { x: this.bossX - 24, y: FLOOR_Y - 62, vx: -320, vy: 0, w: 24, h: 22, kind: 'crescent', damage: dmg, life: 0, maxLife: 3.0, parryable: true },
            { x: this.bossX - 54, y: FLOOR_Y - 26, vx: -300, vy: 0, w: 22, h: 20, kind: 'crescent', damage: dmg, life: 0, maxLife: 3.0, parryable: true }
          );
        }
        if (this.comboSubAccum >= 0.65) {
          this.comboSubAccum = 0;
          this.hazards.push({ x: 110 + Math.random() * 280, y: 12, vx: -75, vy: 295, w: 10, h: 28, kind: 'needle', damage: dmg, life: 0, maxLife: 2.4, parryable: true });
        }
        break;

      case 'sig_marble_guard':
        if (this.attackSpawnAccum >= 0.86) {
          this.attackSpawnAccum = 0;
          this.hazards.push(
            { x: this.bossX - 24, y: FLOOR_Y - 16, vx: -255, vy: 0, w: 30, h: 26, kind: 'wave', damage: dmg, life: 0, maxLife: 3.1, parryable: true },
            { x: this.bossX - 40, y: FLOOR_Y - 46, vx: -285, vy: 45, w: 18, h: 18, kind: 'gear', damage: dmg, life: 0, maxLife: 3.1, parryable: true }
          );
        }
        break;

      case 'sig_dawn_moth':
        if (this.attackSpawnAccum >= 0.36) {
          this.attackSpawnAccum = 0;
          const sy = FLOOR_Y - 42 + Math.sin(this.attackTimer * 5.2) * 26;
          this.hazards.push({ x: this.bossX - 20, y: sy, vx: -245, vy: -18, w: 15, h: 15, kind: 'orb', damage: dmg, life: 0, maxLife: 3.4, parryable: true });
        }
        break;

      case 'sig_silk_drifter':
        if (this.attackSpawnAccum >= 0.44) {
          this.attackSpawnAccum = 0;
          const tier = Math.floor(this.attackTimer * 2.5) % 3;
          const ys = [FLOOR_Y - 62, FLOOR_Y - 38, FLOOR_Y - 16];
          this.hazards.push({ x: this.bossX - 22, y: ys[tier], vx: -285, vy: 0, w: 16, h: 16, kind: 'orb', damage: dmg, life: 0, maxLife: 3.2, parryable: true });
        }
        break;

      case 'sig_aqueduct_echo':
        this.comboSubAccum += dt;
        if (this.attackSpawnAccum >= 0.96) {
          this.attackSpawnAccum = 0;
          this.hazards.push(
            { x: this.bossX - 18, y: FLOOR_Y - 12, vx: -245, vy: 0, w: 22, h: 24, kind: 'shock', damage: dmg, life: 0, maxLife: 3.2, parryable: true },
            { x: this.bossX - 58, y: FLOOR_Y - 12, vx: -245, vy: 0, w: 22, h: 24, kind: 'shock', damage: dmg, life: 0, maxLife: 3.2, parryable: true }
          );
        }
        if (this.comboSubAccum >= 0.72) {
          this.comboSubAccum = 0;
          this.hazards.push({ x: this.bossX - 20, y: FLOOR_Y - 66, vx: -250, vy: 90, w: 16, h: 16, kind: 'orb', damage: dmg, life: 0, maxLife: 3.0, parryable: true });
        }
        break;

      case 'sig_ash_knight':
        if (this.attackSpawnAccum >= 0.84) {
          this.attackSpawnAccum = 0;
          this.hazards.push(
            { x: this.bossX - 22, y: FLOOR_Y - 38, vx: -305, vy: 0, w: 24, h: 22, kind: 'crescent', damage: dmg, life: 0, maxLife: 3.0, parryable: true },
            { x: this.bossX - 48, y: FLOOR_Y - 14, vx: -290, vy: 0, w: 24, h: 20, kind: 'wave', damage: dmg, life: 0, maxLife: 3.0, parryable: true },
            { x: this.knightX + 55, y: 12, vx: -60, vy: 295, w: 10, h: 26, kind: 'needle', damage: dmg, life: 0, maxLife: 2.3, parryable: true }
          );
        }
        break;

      case 'sig_cefiro':
        this.comboSubAccum += dt;
        if (this.attackSpawnAccum >= 0.34) {
          this.attackSpawnAccum = 0;
          this.hazards.push({ x: this.bossX - 18, y: 18 + Math.random() * 55, vx: -345, vy: 115, w: 10, h: 24, kind: 'needle', damage: dmg, life: 0, maxLife: 2.6, parryable: true });
        }
        if (this.comboSubAccum >= 1.0) {
          this.comboSubAccum = 0;
          this.hazards.push({ x: this.bossX - 24, y: FLOOR_Y - 16, vx: -335, vy: 0, w: 28, h: 24, kind: 'shock', damage: dmg, life: 0, maxLife: 2.9, parryable: true });
        }
        break;

      case 'sig_niobe':
        this.comboSubAccum += dt;
        if (this.attackSpawnAccum >= 0.45) {
          this.attackSpawnAccum = 0;
          this.hazards.push({ x: 85 + Math.random() * 320, y: 10, vx: -45, vy: 255, w: 11, h: 28, kind: 'needle', damage: dmg, life: 0, maxLife: 2.6, parryable: true });
        }
        if (this.comboSubAccum >= 0.65) {
          this.comboSubAccum = 0;
          const wy = FLOOR_Y - 40 + Math.cos(this.attackTimer * 4.2) * 24;
          this.hazards.push({ x: this.bossX - 24, y: wy, vx: -255, vy: 0, w: 18, h: 18, kind: 'orb', damage: dmg, life: 0, maxLife: 3.3, parryable: true });
        }
        break;

      case 'sig_primordial':
        this.comboSubAccum += dt;
        if (this.attackSpawnAccum >= 0.72) {
          this.attackSpawnAccum = 0;
          const high = Math.floor(this.attackTimer / 0.72) % 2 === 0;
          this.hazards.push({ x: this.bossX - 24, y: high ? FLOOR_Y - 60 : FLOOR_Y - 22, vx: -315, vy: 0, w: 28, h: 24, kind: 'crescent', damage: dmg, life: 0, maxLife: 3.0, parryable: true });
        }
        if (this.comboSubAccum >= 1.12) {
          this.comboSubAccum = 0;
          this.hazards.push({ x: this.bossX - 20, y: FLOOR_Y - 12, vx: -275, vy: 0, w: 34, h: 30, kind: 'shock', damage: dmg, life: 0, maxLife: 3.0, parryable: true });
        }
        break;

      case 'sig_heraldo_silencio':
        this.comboSubAccum += dt;
        if (this.attackSpawnAccum >= 0.88) {
          this.attackSpawnAccum = 0;
          this.hazards.push(
            { x: this.bossX - 22, y: FLOOR_Y - 14, vx: -295, vy: 0, w: 28, h: 28, kind: 'shock', damage: dmg, life: 0, maxLife: 3.0, parryable: true },
            { x: this.bossX - 22, y: FLOOR_Y - 66, vx: -325, vy: 48, w: 24, h: 22, kind: 'crescent', damage: dmg, life: 0, maxLife: 3.0, parryable: true },
            { x: this.bossX - 22, y: FLOOR_Y - 20, vx: -325, vy: -42, w: 24, h: 22, kind: 'crescent', damage: dmg, life: 0, maxLife: 3.0, parryable: true }
          );
        }
        if (this.comboSubAccum >= 0.56) {
          this.comboSubAccum = 0;
          this.hazards.push({ x: this.bossX - 24, y: FLOOR_Y - 40, vx: -285, vy: (Math.random() - 0.5) * 70, w: 17, h: 17, kind: 'orb', damage: dmg, life: 0, maxLife: 3.2, parryable: true });
        }
        break;

      case 'sig_ink_hound':
        if (this.attackSpawnAccum >= 0.72) {
          this.attackSpawnAccum = 0;
          this.hazards.push(
            { x: this.bossX - 18, y: FLOOR_Y - 22, vx: -320, vy: -55, w: 18, h: 18, kind: 'orb', damage: dmg, life: 0, maxLife: 2.9, parryable: true },
            { x: this.bossX - 52, y: FLOOR_Y - 18, vx: -320, vy: 0, w: 18, h: 16, kind: 'wave', damage: dmg, life: 0, maxLife: 2.9, parryable: true }
          );
        }
        break;

      case 'sig_page_wisp':
        if (this.attackSpawnAccum >= 0.86) {
          this.attackSpawnAccum = 0;
          [0, 1, 2].forEach((i) => {
            this.hazards.push({
              x: this.bossX - 20 - i * 26,
              y: FLOOR_Y - 58 + i * 20,
              vx: -235 - i * 18,
              vy: Math.sin(this.attackTimer + i) * 32,
              w: 16,
              h: 16,
              kind: 'orb',
              damage: dmg,
              life: 0,
              maxLife: 3.4,
              parryable: true,
            });
          });
        }
        break;

      case 'sig_mirror_shade':
        if (this.attackSpawnAccum >= 0.78) {
          this.attackSpawnAccum = 0;
          this.hazards.push(
            { x: this.bossX - 24, y: FLOOR_Y - 72, vx: -275, vy: 60, w: 17, h: 17, kind: 'orb', damage: dmg, life: 0, maxLife: 3.1, parryable: true },
            { x: this.bossX - 24, y: FLOOR_Y - 12, vx: -275, vy: -52, w: 17, h: 17, kind: 'orb', damage: dmg, life: 0, maxLife: 3.1, parryable: true }
          );
        }
        break;

      case 'sig_quill_knight':
        this.comboSubAccum += dt;
        if (this.attackSpawnAccum >= 0.8) {
          this.attackSpawnAccum = 0;
          this.hazards.push({ x: this.bossX - 24, y: FLOOR_Y - 26, vx: -315, vy: 0, w: 28, h: 24, kind: 'crescent', damage: dmg, life: 0, maxLife: 3.0, parryable: true });
        }
        if (this.comboSubAccum >= 0.62) {
          this.comboSubAccum = 0;
          this.hazards.push({ x: this.knightX + 65, y: 12, vx: -85, vy: 300, w: 10, h: 28, kind: 'needle', damage: dmg, life: 0, maxLife: 2.3, parryable: true });
        }
        break;

      case 'sig_velox':
        if (this.attackSpawnAccum >= 0.36) {
          this.attackSpawnAccum = 0;
          const hi = Math.floor(this.attackTimer * 3) % 2 === 0;
          this.hazards.push({
            x: this.bossX - 22,
            y: hi ? FLOOR_Y - 58 : FLOOR_Y - 18,
            vx: -365,
            vy: 0,
            w: 22,
            h: 16,
            kind: 'crescent',
            damage: dmg,
            life: 0,
            maxLife: 2.7,
            parryable: true,
          });
        }
        break;

      case 'sig_astrea':
        this.comboSubAccum += dt;
        if (this.attackSpawnAccum >= 0.38) {
          this.attackSpawnAccum = 0;
          const sy = FLOOR_Y - 40 + Math.cos(this.attackTimer * 4.8) * 28;
          this.hazards.push({ x: this.bossX - 22, y: sy, vx: -265, vy: 0, w: 16, h: 16, kind: 'orb', damage: dmg, life: 0, maxLife: 3.4, parryable: true });
        }
        if (this.comboSubAccum >= 1.15) {
          this.comboSubAccum = 0;
          this.hazards.push({ x: this.bossX - 20, y: FLOOR_Y - 12, vx: -275, vy: 0, w: 26, h: 26, kind: 'shock', damage: dmg, life: 0, maxLife: 3.1, parryable: true });
        }
        break;

      case 'sig_archivista':
        this.comboSubAccum += dt;
        if (this.attackSpawnAccum >= 0.85) {
          this.attackSpawnAccum = 0;
          this.hazards.push(
            { x: this.bossX - 24, y: FLOOR_Y - 62, vx: -315, vy: 0, w: 26, h: 22, kind: 'crescent', damage: dmg, life: 0, maxLife: 3.0, parryable: true },
            { x: this.bossX - 24, y: FLOOR_Y - 16, vx: -285, vy: 0, w: 28, h: 26, kind: 'shock', damage: dmg, life: 0, maxLife: 3.0, parryable: true }
          );
        }
        if (this.comboSubAccum >= 0.42) {
          this.comboSubAccum = 0;
          this.hazards.push({ x: 95 + Math.random() * 310, y: 12, vx: -95, vy: 285, w: 10, h: 26, kind: 'needle', damage: dmg, life: 0, maxLife: 2.5, parryable: true });
        }
        break;
    }
  }

  // --- MAIN 60FPS LOOP ---
  private startLoop(): void {
    this.lastTs = performance.now();
    const step = (ts: number) => {
      const rawDt = (ts - this.lastTs) / 1000;
      this.lastTs = ts;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      this.update(dt);
      this.render();

      if (this.dirtySnap && ts - this.lastEmitTs > 42) {
        this.emitSnapshot();
        this.lastEmitTs = ts;
      }
      this.rafId = requestAnimationFrame(step);
    };
    this.rafId = requestAnimationFrame(step);
  }

  private update(dt: number): void {
    this.time += dt;
    if (this.appScreen === 'ENDING') {
      this.endingTimer += dt;
    }
    if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.8);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 26);

    if (this.hitstop > 0) {
      this.hitstop = Math.max(0, this.hitstop - dt);
      return;
    }

    for (const p of this.ambientParticles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y > VH + 6) { p.y = -6; p.x = Math.random() * VW; }
      if (p.y < -6) p.y = VH + 6;
      if (p.x < -6) p.x = VW + 6;
      if (p.x > VW + 6) p.x = -6;
    }

    this.fxParticles = this.fxParticles.filter((p) => {
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.93;
      p.vy *= 0.93;
      return p.life < p.maxLife;
    });

    this.shockRings = this.shockRings.filter((sr) => {
      sr.life += dt;
      sr.r = sr.maxR * (sr.life / sr.maxLife);
      return sr.life < sr.maxLife;
    });

    this.floatingTexts = this.floatingTexts.filter((ft) => {
      ft.life += dt;
      ft.y += ft.vy * dt;
      ft.vy *= 0.92;
      return ft.life < ft.maxLife;
    });

    this.slashes = this.slashes.filter((s) => {
      s.life += dt;
      return s.life < s.maxLife;
    });

    if (this.fadePhase === 'out') {
      this.fadeAlpha = Math.min(1, this.fadeAlpha + dt * 3.8);
      if (this.fadeAlpha >= 1 && this.pendingTransition) {
        const tr = this.pendingTransition;
        this.pendingTransition = null;
        this.prevRoomId = this.player.roomId;
        this.player.roomId = tr.toRoom;
        if (!this.player.visitedRooms.includes(tr.toRoom)) {
          this.player.visitedRooms.push(tr.toRoom);
        }
        this.player.x = tr.toX;
        this.player.y = tr.toY;
        this.player.dir = tr.toDir;
        this.restingBenchPos = null;
        this.doorCooldown = 0.55;
        const room = this.currentRoom();
        this.seedAmbientParticles(room.ambient);
        sound.playTrack(room.track);
        if (room.isSecret) {
          sound.sfxSecret();
          this.pushToast('Secreto descubierto', room.name, 'secret');
        }
        this.fadePhase = 'in';
        this.dirtySnap = true;
      }
    } else if (this.fadePhase === 'in') {
      this.fadeAlpha = Math.max(0, this.fadeAlpha - dt * 3.2);
      if (this.fadeAlpha <= 0) {
        this.fadePhase = 'none';
        if (this.playMode === 'TRANSITION') {
          this.playMode = 'OVERWORLD';
          const room = this.currentRoom();
          if (room.introDialogueId && !this.player.flags[room.introOnceFlag ?? '']) {
            if (room.introOnceFlag) this.player.flags[room.introOnceFlag] = true;
            this.startDialogue(room.introDialogueId);
          }
        }
      }
    }

    if (this.appScreen !== 'PLAYING') return;
    this.player.playTimeSec += dt;

    if (this.playMode === 'OVERWORLD') this.updateOverworld(dt);
    else if (this.playMode === 'DIALOGUE') this.updateDialogue(dt);
    else if (this.playMode === 'BATTLE') this.updateBattle(dt);
  }

  private updateOverworld(dt: number): void {
    if (this.doorCooldown > 0) this.doorCooldown = Math.max(0, this.doorCooldown - dt);
    if (this.encounterCooldown > 0) this.encounterCooldown = Math.max(0, this.encounterCooldown - dt);
    const room = this.currentRoom();
    let dx = 0;
    let dy = 0;
    if (this.held.has('arrowleft') || this.held.has('a')) dx -= 1;
    if (this.held.has('arrowright') || this.held.has('d')) dx += 1;
    if (this.held.has('arrowup') || this.held.has('w')) dy -= 1;
    if (this.held.has('arrowdown') || this.held.has('s')) dy += 1;

    if (dx !== 0 || dy !== 0) {
      this.restingBenchPos = null;
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      if (Math.abs(dx) > Math.abs(dy)) this.player.dir = dx > 0 ? 'right' : 'left';
      else this.player.dir = dy > 0 ? 'down' : 'up';

      const speed = 4.6;
      const nx = this.player.x + dx * speed * dt;
      const ny = this.player.y + dy * speed * dt;
      let moved = false;
      if (!this.collidesAt(room, nx, this.player.y)) { this.player.x = nx; moved = true; }
      if (!this.collidesAt(room, this.player.x, ny)) { this.player.y = ny; moved = true; }

      if (moved) {
        this.walkAnimTimer += dt;
        this.footstepTimer += dt;
        if (this.walkAnimTimer > 0.14) {
          this.walkAnimTimer = 0;
          this.walkFrame = (this.walkFrame + 1) % 4;
        }
        if (this.footstepTimer > 0.3) {
          this.footstepTimer = 0;
          sound.sfxFootstep();
        }
      }
    } else {
      this.walkFrame = 0;
      this.walkAnimTimer = 0;
    }

    if (this.lockedToastCooldown > 0) this.lockedToastCooldown = Math.max(0, this.lockedToastCooldown - dt);
    if (this.doorCooldown <= 0) {
      for (const door of room.doors) {
        if (door.visibleIf && !door.visibleIf(this.player.flags)) continue;
        if (
          this.player.x >= door.x - 0.1 &&
          this.player.x <= door.x + door.w + 0.1 &&
          this.player.y >= door.y - 0.1 &&
          this.player.y <= door.y + door.h + 0.1
        ) {
          const blockingEnemy = this.getBlockingDlcEnemy(room);
          const isBacktrackDoor =
            (this.prevRoomId !== null && door.toRoom === this.prevRoomId) ||
            (this.prevRoomId === null && this.player.visitedRooms.includes(door.toRoom));
          if (blockingEnemy && !isBacktrackDoor) {
            if (this.lockedToastCooldown <= 0) {
              this.lockedToastCooldown = 1.6;
              sound.sfxBack();
              this.pushToast(
                'Sala sellada',
                `Derrota o libera a ${blockingEnemy.label ?? 'el enemigo'} para avanzar`,
                'save'
              );
            }
            continue;
          }
          if (door.requiredFlag && !this.player.flags[door.requiredFlag]) {
            if (this.lockedToastCooldown <= 0) {
              this.lockedToastCooldown = 1.6;
              sound.sfxBack();
              this.pushToast('Puerta sellada', door.lockedHint ?? 'Necesitas una llave o resolver un puzle', 'save');
            }
            continue;
          }
          this.beginRoomTransition(door.toRoom, door.toX, door.toY, door.toDir);
          return;
        }
      }
    }

    if (this.encounterCooldown <= 0) {
      for (const ent of room.entities) {
        if (!this.isEntityVisible(ent)) continue;
        if (ent.kind === 'enemy' && !ent.solid && ent.enemyId) {
          if (Math.hypot(this.player.x - ent.x, this.player.y - ent.y) < 0.7) {
            this.battleSourceEntityId = ent.id;
            this.startBattle(ent.enemyId);
            return;
          }
        }
      }
    }

    let best: WorldEntity | null = null;
    let bestDist = 1.45;
    for (const ent of room.entities) {
      if (!this.isEntityVisible(ent)) continue;
      if (!ent.dialogueId && ent.kind !== 'enemy' && ent.kind !== 'puzzle_switch') continue;
      const d = Math.hypot(this.player.x - ent.x, this.player.y - ent.y);
      if (d < bestDist) {
        bestDist = d;
        best = ent;
      }
    }
    this.nearbyEntity = best;
  }

  private updateDialogue(dt: number): void {
    if (!this.activeDialogue) return;
    const prev = Math.floor(this.dialogueReveal);
    this.dialogueReveal = Math.min(this.activeDialogue.text.length, this.dialogueReveal + dt * 42);
    const curr = Math.floor(this.dialogueReveal);
    if (curr > prev) {
      const ch = this.activeDialogue.text[curr - 1];
      if (ch && ch !== ' ') sound.playVoice(this.activeDialogue.voice ?? 'narrator');
      this.dirtySnap = true;
    }
  }

  private updateBattle(dt: number): void {
    if (!this.battleEnemy) return;

    if (this.battleHitFlash > 0) this.battleHitFlash = Math.max(0, this.battleHitFlash - dt);
    if (this.battleEnemyShake > 0) this.battleEnemyShake = Math.max(0, this.battleEnemyShake - dt * 28);
    if (this.knightInvuln > 0) this.knightInvuln = Math.max(0, this.knightInvuln - dt);
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.parryCooldown > 0) this.parryCooldown = Math.max(0, this.parryCooldown - dt);
    if (this.focusAnimTimer > 0) {
      this.focusAnimTimer = Math.max(0, this.focusAnimTimer - dt);
      if (this.focusAnimTimer === 0 && this.knightPose === 'focus') this.knightPose = 'idle';
    }

    const targetGlow = this.battleEnemyMercy >= this.battleEnemy.spareThreshold ? 1 : 0;
    this.battleSpareGlow += (targetGlow - this.battleSpareGlow) * Math.min(1, dt * 4);

    if (this.battleVictoryOutcome === 'kill' && (this.battlePhase === 'ACTION_TEXT' || this.battlePhase === 'VICTORY_TEXT')) {
      this.battleDissolve = Math.min(1, this.battleDissolve + dt * 0.9);
    }

    if (
      this.battlePhase === 'INTRO' ||
      this.battlePhase === 'ACTION_TEXT' ||
      this.battlePhase === 'ENEMY_DIALOGUE' ||
      this.battlePhase === 'VICTORY_TEXT'
    ) {
      if (this.battleTextReveal < this.battleText.length) {
        const prev = Math.floor(this.battleTextReveal);
        this.battleTextReveal = Math.min(this.battleText.length, this.battleTextReveal + dt * 44);
        if (Math.floor(this.battleTextReveal) > prev) {
          sound.playVoice(this.battlePhase === 'ENEMY_DIALOGUE' ? this.battleEnemy.voice : 'narrator');
          this.dirtySnap = true;
        }
      }
      return;
    }

    // 2-Hit Agujón Combo Phase
    if (this.battlePhase === 'STRIKE_COMBO') {
      if (this.strikeStep === 1) {
        this.knightX += (this.bossX - 78 - this.knightX) * Math.min(1, dt * 16);
        this.strikeTimer -= dt;
        if (this.strikeTimer <= 0) {
          this.knightPose = 'slash';
          const firstDmg = Math.max(5, Math.round((this.player.atk + this.player.lv * 2 - this.battleEnemy.def) * 0.72));
          this.dealStrikeDamage(firstDmg, false);
          this.strikeStep = 2;
          this.comboRing = 1.0;
          this.dirtySnap = true;
        }
      } else if (this.strikeStep === 2) {
        this.comboRing -= dt * 1.48;
        if (this.comboRing <= 0.04) {
          this.comboResult = 'miss';
          this.resolveSecondHit(false);
        }
      } else if (this.strikeStep === 3) {
        this.strikeTimer -= dt;
        this.knightX += (KNIGHT_HOME_X - this.knightX) * Math.min(1, dt * 8);
        if (this.strikeTimer <= 0) {
          this.knightX = KNIGHT_HOME_X;
          this.knightPose = 'idle';
          this.strikeStep = 0;
          if (this.battleEnemyHp <= 0) {
            this.battleVictoryOutcome = 'kill';
            this.battlePendingEnd = true;
            this.battleText = this.battleEnemy.killLine;
            this.battleSpeaker = '';
            this.battlePhase = 'ACTION_TEXT';
            this.battleTextReveal = 0;
          } else if (
            this.battleEnemy.phase2AtHpRatio &&
            !this.battlePhase2Done &&
            this.battleEnemyHp / this.battleEnemy.maxHp <= this.battleEnemy.phase2AtHpRatio
          ) {
            this.battlePhase2Done = true;
            sound.sfxPhaseShift();
            this.flashAlpha = 0.85;
            this.shake = 10;
            if (this.battleEnemy.phase2Track) sound.playTrack(this.battleEnemy.phase2Track);
            this.battleText = this.battleEnemy.phase2Line ?? '¡El guardián desata su fuerza!';
            this.battleSpeaker = this.battleEnemy.name;
            this.battlePhase = 'ACTION_TEXT';
            this.battleTextReveal = 0;
          } else {
            this.startDuelDefend();
          }
          this.dirtySnap = true;
        }
      }
      return;
    }

    // Active Side-View Defense Phase ("GUARDIA")
    if (this.battlePhase === 'DUEL_DEFEND') {
      this.attackTimer += dt;
      if (this.parryTimer > 0) this.parryTimer = Math.max(0, this.parryTimer - dt);

      if (this.dashTimer > 0) {
        this.dashTimer = Math.max(0, this.dashTimer - dt);
        this.knightVx = 310;
        const dir = this.held.has('arrowleft') || this.held.has('a') ? -1 : 1;
        this.knightX += dir * this.knightVx * dt;
        this.knightPose = 'dash';
      } else {
        let mx = 0;
        if (this.held.has('arrowleft') || this.held.has('a')) mx -= 1;
        if (this.held.has('arrowright') || this.held.has('d')) mx += 1;
        this.knightX += mx * 192 * dt;

        if (this.parryTimer > 0) this.knightPose = 'parry';
        else if (!this.knightGrounded) this.knightPose = 'jump';
        else if (this.knightInvuln > 0.55) this.knightPose = 'hurt';
        else if (mx !== 0) this.knightPose = 'run';
        else this.knightPose = 'idle';
      }

      // Gravity & jump
      if (!this.knightGrounded || this.knightVy !== 0) {
        this.knightVy += 880 * dt;
        this.knightY += this.knightVy * dt;
        if (this.knightY >= FLOOR_Y) {
          this.knightY = FLOOR_Y;
          this.knightVy = 0;
          this.knightGrounded = true;
        }
      }

      this.knightX = Math.max(66, Math.min(372, this.knightX));

      this.spawnDuelAttack(dt);

      const nextHazards: DuelHazard[] = [];
      for (const h of this.hazards) {
        h.life += dt;
        if (h.gravity) h.vy += h.gravity * dt;
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        if (h.bounceY && h.y > h.bounceY) {
          h.y = h.bounceY;
          h.vy = -Math.abs(h.vy) * 0.8;
        }
        if (h.spin) h.angle = (h.angle ?? 0) + h.spin * dt;
        if (h.life >= h.maxLife || h.x < -50 || h.x > VW + 50 || h.y > VH + 50) continue;

        // Check collision with Knight hitbox
        const hitX = Math.abs(h.x - this.knightX) < h.w * 0.45 + 12;
        const hitY = Math.abs(h.y - (this.knightY - 20)) < h.h * 0.45 + 16;
        if (hitX && hitY && !h.parried) {
          if (this.parryTimer > 0 && h.parryable) {
            h.parried = true;
            h.vx = Math.abs(h.vx) * 1.35 + 120;
            h.vy = -70;
            this.triggerParrySuccess(h.x, h.y);
          } else {
            this.damageKnight(h.damage);
          }
        }
        nextHazards.push(h);
      }
      this.hazards = nextHazards;

      if (this.attackTimer >= this.attackDuration && this.lungeState === 'none') {
        this.hazards = [];
        this.bossX = BOSS_HOME_X;
        this.bossTelegraph = false;
        // Teleport/snap knight cleanly down onto the floor if airborne when enemy turn ends!
        if (this.knightY < FLOOR_Y || !this.knightGrounded) {
          this.spawnBurst(this.knightX, this.knightY - 12, 6, 45);
          this.spawnBurst(this.knightX, FLOOR_Y - 2, 8, 55);
          this.knightY = FLOOR_Y;
          this.knightVy = 0;
          this.knightGrounded = true;
        }
        this.enterPlayerMenu();
      }
    }
  }

  // --- RENDER ---
  private render(): void {
    const ctx = this.ctx;
    ctx.save();

    if (this.shake > 0.2) {
      ctx.translate((Math.random() * 2 - 1) * this.shake, (Math.random() * 2 - 1) * this.shake);
    }

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, VW, VH);

    if (
      this.appScreen === 'TITLE' ||
      this.appScreen === 'ACHIEVEMENTS' ||
      this.appScreen === 'ENDINGS' ||
      this.appScreen === 'JOURNAL' ||
      this.appScreen === 'MAP' ||
      this.appScreen === 'TUTORIAL'
    ) {
      this.renderTitleBackdrop(ctx);
    } else if (this.appScreen === 'ENDING') {
      this.renderEndingBackdrop(ctx);
    } else if (this.appScreen === 'GAME_OVER') {
      this.renderGameOverBackdrop(ctx);
    } else if (this.playMode === 'BATTLE' && this.battleEnemy) {
      this.renderDuelStage(ctx);
    } else {
      this.renderOverworld(ctx);
    }

    // Expanding shock rings (Parry / Crit / Focus)
    for (const sr of this.shockRings) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - sr.life / sr.maxLife);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3 - (sr.life / sr.maxLife) * 2;
      ctx.beginPath();
      ctx.arc(sr.x, sr.y, sr.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Slash smears
    for (const s of this.slashes) {
      const p = s.life / s.maxLife;
      ctx.save();
      ctx.globalAlpha = 1 - p;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = s.crit ? 6 - p * 3 : 3.5 - p * 2;
      ctx.beginPath();
      ctx.moveTo(s.x - 42 + p * 12, s.y - 42 + p * 12);
      ctx.lineTo(s.x + 42 - p * 8, s.y + 42 - p * 8);
      ctx.stroke();
      if (s.crit) {
        ctx.beginPath();
        ctx.moveTo(s.x + 38, s.y - 38);
        ctx.lineTo(s.x - 38, s.y + 38);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const p of this.fxParticles) {
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';
    for (const ft of this.floatingTexts) {
      ctx.globalAlpha = Math.max(0, 1 - ft.life / ft.maxLife);
      ctx.font = ft.big ? '12px "Press Start 2P", monospace' : '16px "VT323", monospace';
      ctx.fillStyle = '#000000';
      ctx.fillText(ft.text, Math.floor(ft.x) + 1, Math.floor(ft.y) + 1);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(ft.text, Math.floor(ft.x), Math.floor(ft.y));
    }
    ctx.globalAlpha = 1;

    if (this.flashAlpha > 0.01) {
      ctx.fillStyle = `rgba(255,255,255,${this.flashAlpha})`;
      ctx.fillRect(0, 0, VW, VH);
    }

    if (this.fadeAlpha > 0.01) {
      ctx.fillStyle = `rgba(0,0,0,${this.fadeAlpha})`;
      ctx.fillRect(0, 0, VW, VH);
    }

    ctx.restore();
  }

  private renderTitleBackdrop(ctx: CanvasRenderingContext2D): void {
    const pan = Math.sin(this.time * 0.22) * 18;
    ctx.fillStyle = '#0B0B0B';
    ctx.fillRect(0, 238, VW, VH - 238);

    const glow = ctx.createRadialGradient(VW * 0.5, 118, 8, VW * 0.5, 118, 175);
    glow.addColorStop(0, 'rgba(255,255,255,0.16)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(VW * 0.5, 118, 175, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 6; i++) {
      const px = i * 124 - 18 + pan * 0.5;
      if (i === 2 || i === 3) continue;
      ctx.fillStyle = '#181818';
      ctx.fillRect(Math.floor(px), 48, 34, 195);
      ctx.fillStyle = '#2B2B2B';
      ctx.fillRect(Math.floor(px - 4), 48, 42, 10);
      ctx.fillRect(Math.floor(px - 4), 232, 42, 10);
    }

    ctx.fillStyle = '#303030';
    ctx.fillRect(0, 238, VW, 2);
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#141414' : '#0E0E0E';
      ctx.fillRect(i * 44 - ((pan * 0.4) % 44), 240, 42, 120);
    }

    // Little horned Knight sitting peacefully on the right bench — clear of centered Title links ("Finales")!
    drawBench(ctx, VW - 102, 250, this.time);
    drawPlayer(ctx, VW - 104, 251, 'down', 0, 2.3, true);

    for (const p of this.ambientParticles) {
      ctx.fillStyle = `rgba(255,255,255,${p.alpha})`;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    }
  }

  private renderEndingBackdrop(ctx: CanvasRenderingContext2D): void {
    if (this.endingId) {
      renderEndingScene(ctx, this.endingId, this.endingTimer, this.endingSlide, VW, VH);
    }
  }

  private renderGameOverBackdrop(ctx: CanvasRenderingContext2D): void {
    drawCrackedMaskIcon(ctx, VW / 2, VH / 2 - 42, 6);
    for (const p of this.ambientParticles) {
      ctx.fillStyle = `rgba(255,255,255,${p.alpha * 0.25})`;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    }
  }

  private renderOverworld(ctx: CanvasRenderingContext2D): void {
    const room = this.currentRoom();
    const mapW = room.cols * TILE;
    const mapH = room.rows * TILE;
    const camX = mapW <= VW ? Math.floor((mapW - VW) / 2) : Math.max(0, Math.min(mapW - VW, this.player.x * TILE - VW / 2));
    const camY = mapH <= VH ? Math.floor((mapH - VH) / 2) : Math.max(0, Math.min(mapH - VH, this.player.y * TILE - VH / 2));

    ctx.save();
    ctx.translate(-Math.floor(camX), -Math.floor(camY));

    const theme = room.floorPattern ?? 'ruins';
    for (let y = 0; y < room.rows; y++) {
      for (let x = 0; x < room.cols; x++) {
        drawTile(ctx, room.tiles[y][x], x * TILE, y * TILE, TILE, x, y, theme, this.time);
      }
    }

    const enemyLocked = this.getBlockingDlcEnemy(room) !== null;
    for (const door of room.doors) {
      const hidden = door.visibleIf && !door.visibleIf(this.player.flags);
      const isBacktrackDoor =
        (this.prevRoomId !== null && door.toRoom === this.prevRoomId) ||
        (this.prevRoomId === null && this.player.visitedRooms.includes(door.toRoom));
      const locked = (enemyLocked && !isBacktrackDoor) || (door.requiredFlag && !this.player.flags[door.requiredFlag]);
      if (hidden || locked) {
        const dx = door.x * TILE;
        const dy = door.y * TILE;
        ctx.save();
        ctx.strokeStyle = locked ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.65)';
        ctx.lineWidth = locked ? 3 : 2;
        if (!locked) ctx.setLineDash([6, 4]);
        ctx.beginPath();
        if (door.w >= door.h) {
          ctx.moveTo(dx + 2, dy + TILE / 2);
          ctx.lineTo(dx + door.w * TILE - 2, dy + TILE / 2);
        } else {
          ctx.moveTo(dx + TILE / 2, dy + 2);
          ctx.lineTo(dx + TILE / 2, dy + door.h * TILE - 2);
        }
        ctx.stroke();
        if (locked) {
          // Small pixel lock diamond
          ctx.fillStyle = '#000000';
          ctx.fillRect(dx + (door.w * TILE) / 2 - 5, dy + (door.h * TILE) / 2 - 5, 10, 10);
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2;
          ctx.strokeRect(dx + (door.w * TILE) / 2 - 5, dy + (door.h * TILE) / 2 - 5, 10, 10);
        }
        ctx.restore();
      }
    }

    const drawList: { y: number; draw: () => void }[] = [];
    for (const ent of room.entities) {
      if (!this.isEntityVisible(ent)) continue;
      const ex = ent.x * TILE;
      const ey = ent.y * TILE;
      drawList.push({
        y: ey,
        draw: () => {
          if (ent.kind === 'save') drawBench(ctx, ex, ey, this.time);
          else if (ent.kind === 'puzzle_switch') {
            const lit = !!(ent.litFlag && this.player.flags[ent.litFlag]);
            drawWorldSprite(ctx, lit ? 'rune_on' : 'rune_off', ex, ey, this.time, 2, lit || ent.glow);
          } else drawWorldSprite(ctx, ent.sprite, ex, ey, this.time, 2, ent.glow);
        },
      });
    }
    const sitting = this.restingBenchPos !== null;
    drawList.push({
      y: this.player.y * TILE + (sitting ? 1 : 0),
      draw: () => drawPlayer(ctx, this.player.x * TILE, this.player.y * TILE, this.player.dir, this.walkFrame, 2, sitting, this.heroVariant()),
    });
    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) item.draw();

    if (this.nearbyEntity && this.playMode === 'OVERWORLD') {
      const ix = this.nearbyEntity.x * TILE;
      const iy = this.nearbyEntity.y * TILE - 32 + Math.sin(this.time * 5) * 2;
      ctx.font = '13px "VT323", monospace';
      ctx.textAlign = 'center';
      const label = `[Z] ${this.nearbyEntity.label ?? 'Ver'}`;
      const tw = ctx.measureText(label).width + 10;
      ctx.fillStyle = '#000000';
      ctx.fillRect(Math.floor(ix - tw / 2), Math.floor(iy - 11), Math.ceil(tw), 14);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1;
      ctx.strokeRect(Math.floor(ix - tw / 2) + 0.5, Math.floor(iy - 11) + 0.5, Math.ceil(tw) - 1, 13);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(label, Math.floor(ix), Math.floor(iy - 1));
    }

    const px = this.player.x * TILE;
    const py = this.player.y * TILE;
    const lr = room.lightRadius ?? 220;
    const vgrad = ctx.createRadialGradient(px, py, lr * 0.25, px, py, lr * 1.4);
    vgrad.addColorStop(0, 'rgba(0,0,0,0)');
    vgrad.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = vgrad;
    ctx.fillRect(camX, camY, VW, VH);

    ctx.restore();

    for (const p of this.ambientParticles) {
      ctx.fillStyle = `rgba(255,255,255,${p.alpha * 0.7})`;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    }
  }

  // ============================================================
  // UNIQUE SIDE-VIEW 2D DUEL STAGE (No white Undertale box!)
  // ============================================================
  private renderDuelStage(ctx: CanvasRenderingContext2D): void {
    if (!this.battleEnemy) return;

    // Dramatic monochrome cathedral arches in background
    const glow = ctx.createRadialGradient(VW / 2, 136, 16, VW / 2, 136, 260);
    glow.addColorStop(0, 'rgba(255,255,255,0.12)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, VW, VH);

    for (let i = 0; i < 5; i++) {
      const ax = 80 + i * 120;
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ax, 128, 42, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ax - 42, 128);
      ctx.lineTo(ax - 42, FLOOR_Y);
      ctx.moveTo(ax + 42, 128);
      ctx.lineTo(ax + 42, FLOOR_Y);
      ctx.stroke();
    }

    // Solid stone bridge floor
    ctx.fillStyle = '#181818';
    ctx.fillRect(0, FLOOR_Y, VW, VH - FLOOR_Y);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(36, FLOOR_Y, VW - 72, 3);
    ctx.fillStyle = '#4E4E4E';
    for (let i = 0; i < 18; i++) {
      ctx.fillRect(42 + i * 32, FLOOR_Y + 9, 26, 2);
    }

    // Boss HP & Title elegantly centered at top with crisp 8-bit pixel font
    const bw = 232;
    const bx = VW / 2 - bw / 2;
    ctx.font = '10px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(this.battleEnemy.name, VW / 2, 26);
    ctx.fillStyle = '#000000';
    ctx.fillRect(bx - 1, 34, bw + 2, 8);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx - 0.5, 34.5, bw + 1, 7);
    const fill = Math.max(0, (this.battleEnemyHp / this.battleEnemy.maxHp) * bw);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(bx, 35, fill, 6);
    // Boss segmented pixel ticks
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    for (let i = 1; i < 6; i++) {
      ctx.fillRect(Math.floor(bx + (bw / 6) * i), 35, 2, 6);
    }

    // Lunge attack ground telegraph line
    if (this.lungeState === 'telegraph') {
      ctx.save();
      ctx.strokeStyle = Math.floor(this.time * 24) % 2 === 0 ? '#FFFFFF' : 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(64, FLOOR_Y - 22);
      ctx.lineTo(this.bossX, FLOOR_Y - 22);
      ctx.stroke();
      ctx.restore();
    }

    // Draw Boss / Guardian standing right side of arena
    drawBattleEnemy(ctx, this.bossX, this.bossY, {
      id: this.battleEnemy.sprite,
      time: this.time,
      hitFlash: this.battleHitFlash > 0,
      shake: this.battleEnemyShake,
      spareGlow: this.battleSpareGlow,
      dissolve: this.battleDissolve,
      truePhase: this.battleTruePhase,
      telegraph: this.bossTelegraph,
    });

    // Rhythm closing ring on Boss during 2-hit Agujón Combo!
    if (this.battlePhase === 'STRIKE_COMBO' && this.strikeStep === 2) {
      const cx = this.bossX - 18;
      const cy = this.bossY - 40;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const inSweet = this.comboRing >= 0.14 && this.comboRing <= 0.48;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = inSweet ? 4 : 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 12 + this.comboRing * 68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw Hero Knight standing left side of arena
    drawDuelKnight(ctx, this.knightX, this.knightY, this.knightPose, this.time, this.knightInvuln > 0, this.heroVariant());

    // Draw Incoming Duel Hazards
    for (const h of this.hazards) {
      ctx.save();
      ctx.translate(h.x, h.y);
      if (h.angle) ctx.rotate(h.angle);
      ctx.fillStyle = '#FFFFFF';
      if (h.kind === 'orb') {
        ctx.beginPath();
        ctx.arc(0, 0, h.w / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, h.w / 2 + 4, 0, Math.PI * 2);
        ctx.stroke();
      } else if (h.kind === 'wave' || h.kind === 'shock') {
        ctx.beginPath();
        ctx.moveTo(-h.w / 2, h.h / 2);
        ctx.lineTo(0, -h.h / 2);
        ctx.lineTo(h.w / 2, h.h / 2);
        ctx.closePath();
        ctx.fill();
      } else if (h.kind === 'needle') {
        ctx.fillRect(-3, -h.h / 2, 6, h.h);
      } else if (h.kind === 'crescent') {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(4, 0, h.h / 2, Math.PI * 0.6, Math.PI * 1.4);
        ctx.stroke();
      } else if (h.kind === 'gear') {
        ctx.fillRect(-h.w / 2, -h.h / 2, h.w, h.h);
        ctx.fillStyle = '#000000';
        ctx.fillRect(-4, -4, 8, 8);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-h.w / 2 - 3, -2, h.w + 6, 4);
        ctx.fillRect(-2, -h.h / 2 - 3, 4, h.h + 6);
      }
      ctx.restore();
    }

    // Subtle ash snow drifting across duel
    for (const p of this.ambientParticles) {
      ctx.fillStyle = `rgba(255,255,255,${p.alpha * 0.3})`;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    }

    // Defense controls hint strip below floor
    if (this.battleHint && this.battlePhase === 'DUEL_DEFEND') {
      ctx.font = '14px "VT323", monospace';
      ctx.fillStyle = '#D8D8D8';
      ctx.textAlign = 'center';
      ctx.fillText(this.battleHint, VW / 2, FLOOR_Y + 26);
    }
  }

  private emitSnapshot(force = false): void {
    this.dirtySnap = false;
    const room = this.currentRoom();
    let battleSnap: BattleUISnapshot | null = null;
    if (this.playMode === 'BATTLE' && this.battleEnemy) {
      const items = this.getBattleItems();
      battleSnap = {
        enemyName: this.battleEnemy.name,
        enemyTitle: this.battleEnemy.title,
        enemyHp: this.battleEnemyHp,
        enemyMaxHp: this.battleEnemy.maxHp,
        enemyMercy: this.battleEnemyMercy,
        enemyMercyMax: this.battleEnemy.spareThreshold,
        spareable: this.battleEnemyMercy >= this.battleEnemy.spareThreshold,
        phase: this.battlePhase,
        command: this.battleCmd,
        selectedIndex: this.battleSubIdx,
        text: this.battleText.slice(0, Math.floor(this.battleTextReveal)),
        textDone: this.battleTextReveal >= this.battleText.length,
        speaker: this.battleSpeaker || undefined,
        acts: this.getAvailableActs(),
        items,
        activeHint: this.battleHint || undefined,
        eco: this.player.eco,
        parries: this.player.parries,
        strikeStep: this.strikeStep,
        isBoss: this.battleEnemy.isBoss,
        truePhase: this.battleTruePhase,
        lastCrit: this.battleLastCrit,
        lastParryFlash: this.battleLastParryFlash,
      };
    }

    const snap: EngineSnapshot = {
      appScreen: this.appScreen,
      playMode: this.playMode,
      roomId: room.id,
      roomName: room.name,
      roomAct: room.act,
      isSecretRoom: !!room.isSecret,
      restingOnBench: this.restingBenchPos !== null,
      hp: this.player.hp,
      maxHp: this.player.maxHp,
      lv: this.player.lv,
      atk: this.player.atk,
      def: this.player.def,
      eco: this.player.eco,
      kills: this.player.kills,
      spares: this.player.spares,
      parries: this.player.parries,
      weaponName: this.player.weapon ? (ITEMS[this.player.weapon]?.name ?? 'Agujón') : 'Agujón Gastado',
      armorName: this.player.armor ? (ITEMS[this.player.armor]?.name ?? 'Capa') : 'Capa Raída',
      keys: [...this.player.keys],
      relicCount: this.player.relics.length,
      visitedRooms: [...this.player.visitedRooms],
      flags: { ...this.player.flags },
      journalCount: this.meta.journal.length,
      journalTotal: JOURNAL_ENTRIES.length,
      defeatedBosses: ['mora', 'vesper', 'chronos', 'umbra', 'velora', 'aurelio', 'cefiro', 'niobe', 'primordial', 'heraldo_silencio', 'velox', 'astrea', 'archivista'].filter((b) => this.player.flags[`${b}_killed`]),
      sparedBosses: ['mora', 'vesper', 'chronos', 'umbra', 'velora', 'aurelio', 'cefiro', 'niobe', 'primordial', 'heraldo_silencio', 'velox', 'astrea', 'archivista'].filter((b) => this.player.flags[`${b}_spared`]),
      hasSave: hasSavedGame(),
      hasDlcSave: hasSavedGameFor('dlc'),
      dlcUnlocked: this.meta.endings.length >= 1,
      hasDlc2Save: hasSavedGameFor('dlc2'),
      dlc2Unlocked: this.meta.endings.length >= 2,
      campaign: this.campaign,
      muted: sound.isMuted(),
      dialogue:
        this.playMode === 'DIALOGUE' && this.activeDialogue
          ? {
              speaker: this.activeDialogue.speaker || undefined,
              text: this.activeDialogue.text.slice(0, Math.floor(this.dialogueReveal)),
              textDone: this.dialogueReveal >= this.activeDialogue.text.length,
              choices: (this.activeDialogue.choices ?? []).map((c) => ({ label: c.label })),
              selectedChoice: this.dialogueChoiceIdx,
            }
          : null,
      battle: battleSnap,
      endingId: this.endingId,
      endingSlide: this.endingSlide,
      meta: { ...this.meta, achievements: [...this.meta.achievements], endings: [...this.meta.endings] },
      playTimeSec: Math.floor(this.player.playTimeSec),
      toasts: [...this.toasts],
    };

    if (force || true) this.onSnapshot(snap);
  }
}
