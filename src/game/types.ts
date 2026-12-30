export type AppScreen =
  | 'TITLE'
  | 'PLAYING'
  | 'PAUSED'
  | 'GAME_OVER'
  | 'ENDING'
  | 'ACHIEVEMENTS'
  | 'ENDINGS'
  | 'JOURNAL'
  | 'MAP'
  | 'TUTORIAL';

export type CampaignId = 'base' | 'dlc' | 'dlc2';

export type PlayMode = 'OVERWORLD' | 'DIALOGUE' | 'BATTLE' | 'TRANSITION';

export type Direction = 'down' | 'up' | 'left' | 'right';

export type TrackId =
  | 'none'
  | 'title'
  | 'ruins'
  | 'forest'
  | 'salt'
  | 'thorns'
  | 'puzzle'
  | 'clock'
  | 'sanctuary'
  | 'secret'
  | 'boss_mora'
  | 'boss_vesper'
  | 'boss_chronos'
  | 'boss_umbra'
  | 'boss_velora'
  | 'boss_aurelio'
  | 'boss_true'
  | 'boss_final_combo'
  | 'battle_normal'
  | 'ending_pacifist'
  | 'ending_dark'
  | 'dlc_citadel'
  | 'dlc_grove'
  | 'dlc_aqueduct'
  | 'dlc_boss_secret'
  | 'dlc_boss_final'
  | 'enemy_moth'
  | 'enemy_ink_wraith'
  | 'enemy_pendulum'
  | 'enemy_salt_beetle'
  | 'enemy_thorn_stalker'
  | 'enemy_bell_wisp'
  | 'enemy_marble_guard'
  | 'enemy_dawn_moth'
  | 'enemy_silk_drifter'
  | 'enemy_aqueduct_echo'
  | 'enemy_ash_knight'
  | 'boss_cefiro'
  | 'boss_niobe'
  | 'boss_primordial'
  | 'boss_heraldo'
  | 'dlc2_catacombs'
  | 'dlc2_observatory'
  | 'dlc2_library'
  | 'enemy_ink_hound'
  | 'enemy_page_wisp'
  | 'enemy_mirror_shade'
  | 'enemy_quill_knight'
  | 'boss_velox'
  | 'boss_astrea'
  | 'boss_archivista';

export type VoiceId =
  | 'narrator'
  | 'lira'
  | 'scribe'
  | 'tilo'
  | 'nube'
  | 'bruma'
  | 'soren'
  | 'olivia'
  | 'sereno'
  | 'campana'
  | 'kairo'
  | 'echo'
  | 'mora'
  | 'vesper'
  | 'chronos'
  | 'umbra'
  | 'velora'
  | 'aurelio'
  | 'alba'
  | 'corvo'
  | 'nacar'
  | 'iris'
  | 'belen'
  | 'cefiro'
  | 'niobe'
  | 'primordial'
  | 'heraldo'
  | 'vega'
  | 'velox'
  | 'astrea'
  | 'archivista'
  | 'caligrafo'
  | 'musa';

export interface ItemDef {
  id: string;
  name: string;
  shortDesc: string;
  heal: number;
  isRelic?: boolean;
  isKey?: boolean;
  equipSlot?: 'weapon' | 'armor';
  atkBonus?: number;
  defBonus?: number;
  maxHpBonus?: number;
  flavor: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  secret?: boolean;
}

export type EndingId =
  | 'alba_papel'
  | 'latido_eterno'
  | 'equilibrio_ceniza'
  | 'trono_silencio'
  | 'juramento_olvidado'
  | 'dlc_vigilia'
  | 'dlc_amanecer'
  | 'dlc_silencio_eterno'
  | 'dlc2_tinta_libre'
  | 'dlc2_eclipse_eterno'
  | 'dlc2_pagina_cero';

export interface EndingDef {
  id: EndingId;
  roman: string;
  title: string;
  subtitle: string;
  lines: string[];
  track: TrackId;
  secret?: boolean;
}

export interface DialogueChoice {
  label: string;
  nextId?: string;
  effect?: DialogueEffect;
}

export type DialogueEffect =
  | { type: 'SET_FLAG'; flag: string; value?: boolean }
  | { type: 'GIVE_ITEM'; itemId: string }
  | { type: 'HEAL_FULL' }
  | { type: 'UNLOCK_ACHIEVEMENT'; id: string }
  | { type: 'START_BATTLE'; enemyId: string; onWinFlag?: string; onSpareFlag?: string; onKillFlag?: string }
  | { type: 'SAVE_GAME' }
  | { type: 'TRIGGER_ENDING'; endingId: EndingId }
  | { type: 'ADD_MERCY'; amount: number };

export interface DialogueNode {
  id: string;
  speaker?: string;
  voice?: VoiceId;
  text: string;
  choices?: DialogueChoice[];
  nextId?: string;
  effect?: DialogueEffect;
  condition?: (state: PersistentFlags) => boolean;
}

export interface PersistentFlags {
  [key: string]: boolean;
}

export interface PlayerState {
  x: number;
  y: number;
  dir: Direction;
  roomId: string;
  hp: number;
  maxHp: number;
  lv: number;
  xp: number;
  atk: number;
  def: number;
  eco: number; // 0..3 soul vessel orbs (fills on hits & perfect parries!)
  parries: number;
  kills: number;
  spares: number;
  inventory: string[];
  relics: string[];
  keys: string[];
  weapon: string | null;
  armor: string | null;
  visitedRooms: string[];
  journal: string[];
  flags: PersistentFlags;
  playTimeSec: number;
  steps: number;
}

export type SaveData = {
  version: number;
  player: PlayerState;
  savedAt: string;
  roomName: string;
};

export interface MetaProgress {
  achievements: string[];
  endings: EndingId[];
  journal: string[];
  seenTutorial: boolean;
  bestKills: number;
  runsCompleted: number;
  muted: boolean;
}

export type TileKind =
  | 0
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11;

export type ZoneId =
  | 'ruins'
  | 'forest'
  | 'salt'
  | 'clock'
  | 'sanctuary'
  | 'citadel'
  | 'grove'
  | 'aqueduct'
  | 'spire'
  | 'catacombs'
  | 'observatory'
  | 'library';

export interface WorldEntity {
  id: string;
  kind: 'npc' | 'prop' | 'save' | 'enemy' | 'chest' | 'lantern' | 'mirror' | 'door_trigger' | 'puzzle_switch';
  sprite: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  solid?: boolean;
  label?: string;
  dialogueId?: string;
  visibleIf?: (flags: PersistentFlags) => boolean;
  interactOnceFlag?: string;
  enemyId?: string;
  autoTrigger?: boolean;
  toRoom?: string;
  toX?: number;
  toY?: number;
  toDir?: Direction;
  hiddenSecret?: boolean;
  glow?: boolean;
  puzzleId?:
    | 'ruins_cellar'
    | 'forest_weaver'
    | 'salt_bells'
    | 'clock_belfry'
    | 'dlc_puz_citadel'
    | 'dlc_puz_grove'
    | 'dlc_puz_aqueduct'
    | 'dlc_puz_spire'
    | 'dlc2_puz_catacombs'
    | 'dlc2_puz_observatory'
    | 'dlc2_puz_library';
  switchStep?: number;
  litFlag?: string;
}

export interface RoomDoor {
  x: number;
  y: number;
  w: number;
  h: number;
  toRoom: string;
  toX: number;
  toY: number;
  toDir: Direction;
  secret?: boolean;
  visibleIf?: (flags: PersistentFlags) => boolean;
  requiredFlag?: string;
  lockedHint?: string;
}

export type AmbientKind = 'ash' | 'leaves' | 'dust' | 'stars' | 'sparks';

export interface RoomDef {
  id: string;
  name: string;
  act: string;
  zone: ZoneId;
  mapX: number;
  mapY: number;
  track: TrackId;
  ambient: AmbientKind;
  cols: number;
  rows: number;
  tiles: number[][];
  entities: WorldEntity[];
  doors: RoomDoor[];
  introDialogueId?: string;
  introOnceFlag?: string;
  isSecret?: boolean;
  isBossRoom?: boolean;
  hasPuzzle?: boolean;
  floorPattern?: 'ruins' | 'forest' | 'salt' | 'clock' | 'sanctuary' | 'citadel' | 'grove' | 'aqueduct' | 'spire' | 'catacombs' | 'observatory' | 'library';
  lightRadius?: number;
}

// --- UNIQUE SIDE-VIEW DUEL SYSTEM ("Duelo de Aguja y Velo") ---
export type BattlePhase =
  | 'INTRO'
  | 'PLAYER_MENU'
  | 'PLAYER_SUBMENU'
  | 'STRIKE_COMBO'
  | 'STRIKE_ANIM'
  | 'ACTION_TEXT'
  | 'ENEMY_DIALOGUE'
  | 'DUEL_DEFEND'
  | 'VICTORY_TEXT'
  | 'ENDING_TRIGGER';

export type BattleCommand = 'STRIKE' | 'BOND' | 'FOCUS' | 'RELEASE';

export type DuelAttackKind =
  | 'moth_swoop'
  | 'lantern_sweep'
  | 'silk_lunge'
  | 'needle_rain'
  | 'scissor_wave'
  | 'clock_shock'
  | 'gear_toss'
  | 'pendulum_cleave'
  | 'thorn_wave'
  | 'bell_pulse'
  | 'orb_spiral'
  | 'void_slash'
  | 'ash_flurry'
  | 'crown_arc'
  | 'echo_tempest'
  | 'combo_cross'
  | 'combo_storm'
  | 'combo_eclipse'
  | 'sig_moth'
  | 'sig_ink_wraith'
  | 'sig_pendulum'
  | 'sig_salt_beetle'
  | 'sig_thorn_stalker'
  | 'sig_bell_wisp'
  | 'sig_mora'
  | 'sig_vesper'
  | 'sig_chronos'
  | 'sig_umbra'
  | 'sig_velora'
  | 'sig_aurelio'
  | 'sig_marble_guard'
  | 'sig_dawn_moth'
  | 'sig_silk_drifter'
  | 'sig_aqueduct_echo'
  | 'sig_ash_knight'
  | 'sig_cefiro'
  | 'sig_niobe'
  | 'sig_primordial'
  | 'sig_heraldo_silencio'
  | 'sig_ink_hound'
  | 'sig_page_wisp'
  | 'sig_mirror_shade'
  | 'sig_quill_knight'
  | 'sig_velox'
  | 'sig_astrea'
  | 'sig_archivista';

export interface ActOption {
  id: string;
  label: string;
  mercyDelta: number;
  text: string;
  bossReply: string;
  requiresFlag?: string;
  setsFlag?: string;
  unlocksSpareIf?: (mercy: number, flags: PersistentFlags) => boolean;
  healsPlayer?: number;
  weakensAttack?: boolean;
  special?: 'true_phase' | 'crown_refuse' | 'crown_accept';
}

export interface EnemyDef {
  id: string;
  name: string;
  title: string;
  sprite: string;
  isBoss: boolean;
  isSecretBoss?: boolean;
  maxHp: number;
  atk: number;
  def: number;
  xpReward: number;
  track: TrackId;
  voice: VoiceId;
  introLine: string;
  flavorLines: string[];
  spareThreshold: number;
  acts: ActOption[];
  attacks: DuelAttackKind[];
  lowHpLines: string[];
  spareableLine: string;
  killLine: string;
  spareLine: string;
  phase2AtHpRatio?: number;
  phase2Track?: TrackId;
  phase2Line?: string;
  hasTruePhase?: boolean;
  rewardItemId?: string;
  onWinFlag?: string;
  onSpareFlag?: string;
  onKillFlag?: string;
}

export interface BattleUISnapshot {
  enemyName: string;
  enemyTitle: string;
  enemyHp: number;
  enemyMaxHp: number;
  enemyMercy: number;
  enemyMercyMax: number;
  spareable: boolean;
  phase: BattlePhase;
  command: BattleCommand;
  selectedIndex: number;
  text: string;
  textDone: boolean;
  speaker?: string;
  acts: { id: string; label: string; highlight?: boolean }[];
  items: { index: number; id: string; name: string; heal: number }[];
  activeHint?: string;
  eco: number;
  parries: number;
  strikeStep: number;
  isBoss: boolean;
  truePhase: boolean;
  lastCrit: boolean;
  lastParryFlash: boolean;
}

export interface DialogueUISnapshot {
  speaker?: string;
  text: string;
  textDone: boolean;
  choices: { label: string }[];
  selectedChoice: number;
}

export interface ToastNotice {
  id: number;
  title: string;
  subtitle: string;
  kind: 'achievement' | 'secret' | 'save' | 'item';
}

export interface EngineSnapshot {
  appScreen: AppScreen;
  playMode: PlayMode;
  roomId: string;
  roomName: string;
  roomAct: string;
  isSecretRoom: boolean;
  restingOnBench: boolean;
  hp: number;
  maxHp: number;
  lv: number;
  atk: number;
  def: number;
  eco: number;
  kills: number;
  spares: number;
  parries: number;
  weaponName: string;
  armorName: string;
  keys: string[];
  relicCount: number;
  visitedRooms: string[];
  flags: PersistentFlags;
  journalCount: number;
  journalTotal: number;
  defeatedBosses: string[];
  sparedBosses: string[];
  hasSave: boolean;
  hasDlcSave: boolean;
  dlcUnlocked: boolean;
  hasDlc2Save: boolean;
  dlc2Unlocked: boolean;
  campaign: CampaignId;
  muted: boolean;
  dialogue: DialogueUISnapshot | null;
  battle: BattleUISnapshot | null;
  endingId: EndingId | null;
  endingSlide: number;
  meta: MetaProgress;
  playTimeSec: number;
  toasts: ToastNotice[];
}
