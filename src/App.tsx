import { useEffect, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Pause,
  Swords,
  MessageSquare,
  Sparkles,
  Feather,
  BookOpen,
  HelpCircle,
  Lock,
  ChevronDown,
  ChevronUp,
  Music,
  Map as MapIcon,
} from 'lucide-react';
import { MusicPlayerModal } from './components/MusicPlayerModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { WorldMapModal } from './components/WorldMapModal';
import { DLC_ROOMS } from './game/dlcWorld';
import { DLC2_ROOMS } from './game/dlc2World';
import { GameEngine } from './game/engine';
import { JOURNAL_ENTRIES, JournalEntry } from './game/journal';
import { drawBattleEnemy, drawWorldSprite } from './game/sprites';
import { ACHIEVEMENTS, ENDINGS } from './game/story';
import { BattleCommand, EndingId, EngineSnapshot } from './game/types';
import { ROOMS } from './game/world';

const BASE_TOTAL_ROOMS = Object.keys(ROOMS).length;
const DLC_TOTAL_ROOMS = Object.keys(DLC_ROOMS).length;
const DLC2_TOTAL_ROOMS = Object.keys(DLC2_ROOMS).length;

const ENDING_ORDER: EndingId[] = [
  'alba_papel',
  'latido_eterno',
  'equilibrio_ceniza',
  'trono_silencio',
  'juramento_olvidado',
  'dlc_vigilia',
  'dlc_amanecer',
  'dlc_silencio_eterno',
  'dlc2_tinta_libre',
  'dlc2_eclipse_eterno',
  'dlc2_pagina_cero',
];

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** Unique pixel-beveled segmented health bar with delayed damage trail */
function VitalityBar({
  hp,
  maxHp,
  widthClass = 'w-32 sm:w-44',
  compact = false,
}: {
  hp: number;
  maxHp: number;
  widthClass?: string;
  compact?: boolean;
}) {
  const [ghostPct, setGhostPct] = useState(100);
  const pct = Math.max(0, Math.min(100, (hp / Math.max(1, maxHp)) * 100));

  useEffect(() => {
    const t = window.setTimeout(() => setGhostPct(pct), 280);
    return () => window.clearTimeout(t);
  }, [pct]);

  const low = pct <= 30;

  return (
    <div className="flex items-center gap-2 shrink-0">
      {/* Stepped pixel diamond crest */}
      <svg viewBox="0 0 14 14" className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} shrink-0 ${low ? 'pixel-blink' : ''}`} aria-hidden="true">
        <rect x="6" y="0" width="2" height="2" fill="#FFFFFF" />
        <rect x="4" y="2" width="6" height="2" fill="#FFFFFF" />
        <rect x="2" y="4" width="10" height="6" fill="#FFFFFF" />
        <rect x="4" y="10" width="6" height="2" fill="#FFFFFF" />
        <rect x="6" y="12" width="2" height="2" fill="#FFFFFF" />
        <rect x="6" y="5" width="2" height="4" fill={low ? '#000000' : '#404040'} />
      </svg>

      <div className={`pixel-hp-frame ${widthClass} ${compact ? 'h-3.5' : 'h-4'}`}>
        <div className="relative w-full h-full bg-[#121212] overflow-hidden">
          {/* Delayed damage ghost fill */}
          <div
            className="absolute inset-y-0 left-0 bg-white/40 transition-all duration-300"
            style={{ width: `${Math.max(pct, ghostPct)}%` }}
          />
          {/* Crisp active vitality fill */}
          <div
            className="absolute inset-y-0 left-0 bg-white"
            style={{ width: `${pct}%` }}
          />
          {/* Subtle highlight pixel ridge along top of bar */}
          <div
            className="absolute top-0 left-0 h-[2px] bg-white"
            style={{ width: `${pct}%` }}
          />
          {/* Segmented pixel notch dividers */}
          <div className="pixel-hp-ticks absolute inset-0 pointer-events-none" />
        </div>
      </div>

      <span className={`font-pixel-body ${compact ? 'text-lg' : 'text-xl'} text-white tabular-nums leading-none whitespace-nowrap`}>
        {hp}/{maxHp}
      </span>
    </div>
  );
}

function EcoOrb({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 12 12" className="w-3 h-3 shrink-0" aria-hidden="true">
      <rect x="4" y="0" width="4" height="2" fill={filled ? '#FFFFFF' : '#000000'} stroke="#FFFFFF" strokeWidth="1" />
      <rect x="0" y="4" width="12" height="4" fill={filled ? '#FFFFFF' : '#000000'} stroke="#FFFFFF" strokeWidth="1" />
      <rect x="4" y="10" width="4" height="2" fill={filled ? '#FFFFFF' : '#000000'} stroke="#FFFFFF" strokeWidth="1" />
      {filled && <rect x="4" y="4" width="4" height="4" fill="#FFFFFF" />}
    </svg>
  );
}

/** Crisp pixel sprite portrait renderer inside Diario cards */
function JournalPortrait({ entry, unlocked }: { entry: JournalEntry; unlocked: boolean }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#0c0c0c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (!unlocked) {
      ctx.fillStyle = '#4a4a4a';
      ctx.font = '18px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', canvas.width / 2, canvas.height / 2 + 1);
      return;
    }

    if (entry.kind === 'enemy') {
      drawBattleEnemy(ctx, canvas.width / 2, canvas.height - 6, {
        id: entry.sprite,
        time: 0.4,
        hitFlash: false,
        shake: 0,
        spareGlow: 0,
        dissolve: 0,
        scale: entry.isBoss ? 0.56 : 0.65,
      });
    } else {
      drawWorldSprite(ctx, entry.sprite, canvas.width / 2, canvas.height - 14, 0.2, 3, false);
    }
  }, [entry, unlocked]);

  return (
    <canvas
      ref={ref}
      width={68}
      height={68}
      className="pixel-canvas border-2 border-white/70 shrink-0 w-[68px] h-[68px]"
    />
  );
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [snap, setSnap] = useState<EngineSnapshot | null>(null);
  const [journalTab, setJournalTab] = useState<'friend' | 'enemy'>('friend');
  const [tutorialStep, setTutorialStep] = useState(0);
  const [dlcTableOpen, setDlcTableOpen] = useState(false);
  const [musicOpen, setMusicOpen] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    const update = () => {
      if (mq.matches) setIsTouchDevice(true);
    };
    update();
    mq.addEventListener('change', update);
    const onFirstTouch = (e: PointerEvent) => {
      if (e.pointerType === 'touch') setIsTouchDevice(true);
    };
    window.addEventListener('pointerdown', onFirstTouch, { passive: true });
    return () => {
      mq.removeEventListener('change', update);
      window.removeEventListener('pointerdown', onFirstTouch);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new GameEngine(canvas, (next) => {
      setSnap(next);
    });
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setInputSuspended(musicOpen);
  }, [musicOpen]);

  const eng = engineRef.current;
  const appScreen = snap?.appScreen ?? 'TITLE';
  const totalRooms =
    snap?.campaign === 'dlc2'
      ? DLC2_TOTAL_ROOMS
      : snap?.campaign === 'dlc'
        ? DLC_TOTAL_ROOMS
        : BASE_TOTAL_ROOMS;
  const isPlaying = appScreen === 'PLAYING';
  const isBattle = isPlaying && snap?.playMode === 'BATTLE' && snap.battle;
  const isDialogue = isPlaying && snap?.playMode === 'DIALOGUE' && snap.dialogue;

  const filteredJournal = JOURNAL_ENTRIES.filter((e) => e.kind === journalTab);
  const unlockedSet = new Set(snap?.meta.journal ?? []);

  const tutorialSlides = [
    {
      kicker: 'GUÍA 1 / 3',
      title: 'Explorar, Mapa y Puzles',
      body: 'Recorre caminos sinuosos buscando llaves, puzles de runas, jefes secretos y paredes agrietadas.',
      rows: [
        { keys: 'WASD / Flechas', desc: 'Caminar por el valle' },
        { keys: 'Z / Enter', desc: 'Hablar, activar runas, abrir arcones o Bancos' },
        { keys: 'M / Tab · J · H · V', desc: 'Mapa · Diario · Guía · Audio' },
      ],
    },
    {
      kicker: 'GUÍA 2 / 3',
      title: 'Duelo de Agujón',
      body: 'Al combatir puedes luchar o escuchar. Cada comando cambia el rumbo de la historia.',
      rows: [
        { keys: 'AGUJÓN', desc: 'Combo doble: pulsa Z/Clic dentro del anillo' },
        { keys: 'VÍNCULO', desc: 'Habla y sube la Sintonía para Liberar al rival' },
        { keys: 'ENFOCAR', desc: 'Gasta 1 Eco ◆ (+16 HP) o usa objetos' },
      ],
    },
    {
      kicker: 'GUÍA 3 / 3',
      title: 'Esquivar y Parry',
      body: 'En el turno enemigo te defiendes en tiempo real sobre el puente. ¡El Parry carga tu Eco!',
      rows: [
        { keys: 'A / D · W / Espacio', desc: 'Moverte y saltar ondas bajas' },
        { keys: 'Shift / K', desc: 'Dash rápido con estela invulnerable' },
        { keys: 'Z / Clic', desc: 'PARRY: bloquea ataques, gana +1 Eco y Sintonía' },
      ],
    },
  ];

  const curSlide = tutorialSlides[tutorialStep] ?? tutorialSlides[0];

  return (
    <div className="relative w-screen h-screen bg-black text-white overflow-hidden flex items-center justify-center">
      {/* Isolated full-viewport crisp 16:9 monochrome pixel canvas */}
      <div className="relative w-full h-full flex items-center justify-center">
        <canvas
          ref={canvasRef}
          className="pixel-canvas w-full h-full max-w-[177.78vh] max-h-[56.25vw] block"
          onClick={() => {
            if (isBattle) {
              const ph = snap?.battle?.phase;
              if (
                ph === 'STRIKE_COMBO' ||
                ph === 'DUEL_DEFEND' ||
                ph === 'ACTION_TEXT' ||
                ph === 'ENEMY_DIALOGUE' ||
                ph === 'INTRO' ||
                ph === 'VICTORY_TEXT'
              ) {
                eng?.clickBattleAdvance();
              }
            }
          }}
        />
        <div className="scanline-overlay absolute inset-0 pointer-events-none" />
      </div>

      {/* Achievement, Secret & Diary unlock toast stack */}
      {snap && snap.toasts.length > 0 && (
        <div className="pointer-events-none fixed top-4 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 items-center">
          {snap.toasts.map((t) => (
            <div key={t.id} className="toast-enter pixel-box px-4 py-2 text-center whitespace-nowrap">
              <div className="font-pixel-title text-[9px] text-white/75">{t.title}</div>
              <div className="font-pixel-body text-xl leading-tight text-white">{t.subtitle}</div>
            </div>
          ))}
        </div>
      )}

      {/* Minimal perimeter HUD while playing */}
      {snap && isPlaying && (
        <div className="pointer-events-none fixed top-3 left-4 right-4 z-20 flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="font-pixel-title text-[10px] sm:text-[11px] leading-tight flex items-center gap-2 text-white/95 drop-shadow-[2px_2px_0_#000]">
              <span>{snap.roomName}</span>
              {snap.isSecretRoom && <span className="text-white/70">· SECRETO</span>}
              {snap.restingOnBench && <span className="text-white/75">· BANCO</span>}
            </div>
            {!isBattle && (
              <div className="flex items-center gap-3">
                <VitalityBar hp={snap.hp} maxHp={snap.maxHp} compact widthClass="w-28 sm:w-36" />
                <span className="text-white/35">·</span>
                <div className="flex items-center gap-1" title="Eco">
                  <span className="font-pixel-title text-[8px] text-white/75 mr-0.5">ECO</span>
                  {Array.from({ length: 3 }).map((_, i) => (
                    <EcoOrb key={i} filled={i < snap.eco} />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => eng?.openModal('MAP')}
              aria-label="Mapa"
              title="Mapa (M / Tab)"
              className="pixel-btn h-9 px-2.5 flex items-center gap-1.5 cursor-pointer"
            >
              <MapIcon className="w-4 h-4" />
              <span className="hidden sm:inline font-pixel-title text-[9px] tabular-nums">
                {snap.visitedRooms.length}/{totalRooms}
              </span>
            </button>
            <button
              type="button"
              onClick={() => eng?.openModal('JOURNAL')}
              aria-label="Diario"
              title="Diario (J)"
              className="pixel-btn h-9 px-2.5 flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span className="hidden sm:inline font-pixel-title text-[9px] tabular-nums">
                {snap.journalCount}/{snap.journalTotal}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTutorialStep(0);
                eng?.openModal('TUTORIAL');
              }}
              aria-label="Guía"
              title="Guía (H)"
              className="pixel-btn w-9 h-9 flex items-center justify-center cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setMusicOpen(true)}
              aria-label="Música"
              title="Música del juego"
              className="pixel-btn w-9 h-9 flex items-center justify-center cursor-pointer"
            >
              <Music className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => eng?.toggleMute()}
              aria-label={snap.muted ? 'Activar audio' : 'Silenciar audio'}
              title="Audio (V)"
              className="pixel-btn w-9 h-9 flex items-center justify-center cursor-pointer"
            >
              {snap.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => eng?.pauseGame()}
              aria-label="Pausa"
              title="Pausa (Esc)"
              className="pixel-btn w-9 h-9 flex items-center justify-center cursor-pointer"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ===== TITLE SCREEN ===== */}
      {appScreen === 'TITLE' && snap && (
        <div className="fixed inset-0 z-30 flex flex-col items-center justify-between py-10 px-6 pointer-events-none">
          <div className="flex w-full justify-end gap-2 pointer-events-auto">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => {
                setTutorialStep(0);
                eng?.openModal('TUTORIAL');
              }}
              aria-label="Guía"
              className="pixel-btn w-10 h-10 flex items-center justify-center cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setMusicOpen(true)}
              aria-label="Música"
              title="Música del juego"
              className="pixel-btn w-10 h-10 flex items-center justify-center cursor-pointer"
            >
              <Music className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => eng?.toggleMute()}
              aria-label={snap.muted ? 'Activar audio' : 'Silenciar audio'}
              className="pixel-btn w-10 h-10 flex items-center justify-center cursor-pointer"
            >
              {snap.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          <div className="flex flex-col items-center gap-6 -mt-8 pointer-events-auto">
            <div className="float-slow">
              <svg
                viewBox="0 0 560 132"
                className="w-[310px] sm:w-[460px] md:w-[540px] h-auto"
                role="img"
                aria-label="Ceniza y Eco"
              >
                {/* Crisp stepped pixel-art horned mask emblem */}
                <g fill="#FFFFFF" shapeRendering="crispEdges">
                  {/* Horns */}
                  <rect x="264" y="0" width="4" height="4" />
                  <rect x="292" y="0" width="4" height="4" />
                  <rect x="260" y="4" width="8" height="4" />
                  <rect x="292" y="4" width="8" height="4" />
                  <rect x="260" y="8" width="8" height="4" />
                  <rect x="276" y="8" width="8" height="4" />
                  <rect x="292" y="8" width="8" height="4" />
                  {/* Mask crown & face */}
                  <rect x="264" y="12" width="32" height="4" />
                  <rect x="264" y="16" width="32" height="4" />
                  {/* Eyes row 1 */}
                  <rect x="264" y="20" width="4" height="4" />
                  <rect x="276" y="20" width="8" height="4" />
                  <rect x="292" y="20" width="4" height="4" />
                  {/* Eyes row 2 */}
                  <rect x="264" y="24" width="4" height="4" />
                  <rect x="276" y="24" width="8" height="4" />
                  <rect x="292" y="24" width="4" height="4" />
                  {/* Chin */}
                  <rect x="264" y="28" width="32" height="4" />
                  <rect x="268" y="32" width="24" height="4" />
                  <rect x="272" y="36" width="16" height="4" />
                </g>
                {/* Subtle forehead crack pixel accent */}
                <rect x="284" y="12" width="4" height="4" fill="#8E8E8E" shapeRendering="crispEdges" />
                <rect x="288" y="16" width="4" height="4" fill="#4A4A4A" shapeRendering="crispEdges" />
                <rect x="64" y="22" width="184" height="4" fill="#FFFFFF" opacity="0.55" shapeRendering="crispEdges" />
                <rect x="312" y="22" width="184" height="4" fill="#FFFFFF" opacity="0.55" shapeRendering="crispEdges" />
                <text
                  x="280"
                  y="94"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontFamily="'Press Start 2P', monospace"
                  fontSize="36"
                  letterSpacing="2"
                >
                  CENIZA Y ECO
                </text>
                <rect x="132" y="114" width="296" height="3" fill="#FFFFFF" opacity="0.7" />
              </svg>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 mt-1">
              {snap.hasSave && (
                <button
                  type="button"
                  onClick={() => eng?.continueGame()}
                  className="pixel-btn font-pixel-title text-[11px] px-7 py-3 cursor-pointer whitespace-nowrap"
                  data-active="true"
                >
                  Continuar
                </button>
              )}
              <button
                type="button"
                onClick={() => eng?.startNewGame()}
                className="pixel-btn font-pixel-title text-[11px] px-7 py-3 cursor-pointer whitespace-nowrap"
                data-active={!snap.hasSave ? 'true' : undefined}
              >
                {snap.hasSave ? 'Nueva partida' : 'Iniciar'}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-5 font-pixel-body text-xl text-white/85">
              <button
                type="button"
                onClick={() => eng?.openModal('JOURNAL')}
                className="hover:text-white underline-offset-4 hover:underline cursor-pointer whitespace-nowrap"
              >
                Diario {snap.journalCount}/{snap.journalTotal}
              </button>
              <span className="text-white/30">·</span>
              <button
                type="button"
                onClick={() => eng?.openModal('ACHIEVEMENTS')}
                className="hover:text-white underline-offset-4 hover:underline cursor-pointer whitespace-nowrap"
              >
                Logros {snap.meta.achievements.length}/{ACHIEVEMENTS.length}
              </button>
              <span className="text-white/30">·</span>
              <button
                type="button"
                onClick={() => eng?.openModal('ENDINGS')}
                className="hover:text-white underline-offset-4 hover:underline cursor-pointer whitespace-nowrap"
              >
                Finales {snap.meta.endings.length}/{ENDING_ORDER.length}
              </button>
            </div>

            {/* Collapsible DLC Dropdown Table */}
            <div className="mt-1 w-full max-w-[680px] flex flex-col items-center">
              <button
                type="button"
                onClick={() => setDlcTableOpen((prev) => !prev)}
                aria-expanded={dlcTableOpen}
                className="pixel-btn font-pixel-title text-[9px] px-4 py-2 flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>
                  DLCs · {(snap.dlcUnlocked ? 1 : 0) + (snap.dlc2Unlocked ? 1 : 0)}/2
                </span>
                {dlcTableOpen ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>

              {dlcTableOpen && (
                <div className="mt-2 w-full border-2 border-white/55 bg-black/90 overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b-2 border-white/30 bg-white/5 font-pixel-title text-[7px] sm:text-[8px] text-white/70">
                        <th className="py-2 px-3">DLC</th>
                        <th className="py-2 px-3">Héroe / Estado</th>
                        <th className="py-2 px-2 text-center">Salas</th>
                        <th className="py-2 px-3 text-right">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="font-pixel-body text-base sm:text-lg">
                      <tr className="border-b border-white/20">
                        <td className="py-2 px-3 text-white whitespace-nowrap">
                          <div className="font-pixel-title text-[8px] flex items-center gap-1.5">
                            {!snap.dlcUnlocked && <Lock className="w-3 h-3 text-white/60 shrink-0" />}
                            <span>DLC I · Crónicas del Alba</span>
                          </div>
                        </td>
                        <td className="py-2 px-3 text-white/75 leading-tight">
                          {snap.dlcUnlocked
                            ? 'Aurelio joven · Reino Antiguo'
                            : `Consigue 1 final (${snap.meta.endings.length}/1)`}
                        </td>
                        <td className="py-2 px-2 text-center text-white/80 tabular-nums">
                          {DLC_TOTAL_ROOMS}
                        </td>
                        <td className="py-2 px-3 text-right whitespace-nowrap">
                          {snap.dlcUnlocked ? (
                            <div className="inline-flex items-center gap-1.5">
                              {snap.hasDlcSave && (
                                <button
                                  type="button"
                                  onClick={() => eng?.continueDlcGame()}
                                  className="pixel-btn font-pixel-title text-[7px] sm:text-[8px] px-2.5 py-1 cursor-pointer"
                                >
                                  Cont.
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => eng?.startDlcNewGame()}
                                className="pixel-btn font-pixel-title text-[7px] sm:text-[8px] px-2.5 py-1 cursor-pointer"
                              >
                                {snap.hasDlcSave ? 'Nueva' : 'Jugar'}
                              </button>
                            </div>
                          ) : (
                            <span className="font-pixel-title text-[7px] text-white/50 border border-white/25 px-2 py-0.5">
                              BLOQ
                            </span>
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 text-white whitespace-nowrap">
                          <div className="font-pixel-title text-[8px] flex items-center gap-1.5">
                            {!snap.dlc2Unlocked && <Lock className="w-3 h-3 text-white/60 shrink-0" />}
                            <span>DLC II · Archivo de Sombras</span>
                          </div>
                        </td>
                        <td className="py-2 px-3 text-white/75 leading-tight">
                          {snap.dlc2Unlocked
                            ? 'Escriba de Sombra · Códice Cero'
                            : `Consigue 2 finales (${snap.meta.endings.length}/2)`}
                        </td>
                        <td className="py-2 px-2 text-center text-white/80 tabular-nums">
                          {DLC2_TOTAL_ROOMS}
                        </td>
                        <td className="py-2 px-3 text-right whitespace-nowrap">
                          {snap.dlc2Unlocked ? (
                            <div className="inline-flex items-center gap-1.5">
                              {snap.hasDlc2Save && (
                                <button
                                  type="button"
                                  onClick={() => eng?.continueDlc2Game()}
                                  className="pixel-btn font-pixel-title text-[7px] sm:text-[8px] px-2.5 py-1 cursor-pointer"
                                >
                                  Cont.
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => eng?.startDlc2NewGame()}
                                className="pixel-btn font-pixel-title text-[7px] sm:text-[8px] px-2.5 py-1 cursor-pointer"
                              >
                                {snap.hasDlc2Save ? 'Nueva' : 'Jugar'}
                              </button>
                            </div>
                          ) : (
                            <span className="font-pixel-title text-[7px] text-white/50 border border-white/25 px-2 py-0.5">
                              BLOQ
                            </span>
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="font-pixel-body text-base sm:text-lg text-white/65 tracking-wide text-center">
            WASD/Flechas Mover · Z/Enter Interactuar y Parry · M/Tab Mapa · J Diario · H Guía · V Audio
          </div>
        </div>
      )}

      {/* ===== OVERWORLD DIALOGUE BOX ===== */}
      {isDialogue && snap?.dialogue && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-[94%] max-w-[760px]">
          <div
            className="pixel-box px-5 py-4 cursor-pointer"
            onClick={() => {
              if (!snap.dialogue?.choices.length || !snap.dialogue?.textDone) {
                eng?.advanceDialogue();
              }
            }}
          >
            {snap.dialogue.speaker && (
              <div className="font-pixel-title text-[10px] text-white/80 mb-2 tracking-wide">
                {snap.dialogue.speaker}
              </div>
            )}
            <div className="font-pixel-body text-2xl sm:text-[26px] leading-snug text-white min-h-[58px]">
              {snap.dialogue.text}
            </div>

            {snap.dialogue.textDone && snap.dialogue.choices.length > 0 && (
              <div className="mt-3 pt-2 border-t-2 border-white/25 flex flex-col gap-1.5">
                {snap.dialogue.choices.map((c, idx) => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      eng?.selectDialogueChoice(idx);
                    }}
                    className={`text-left font-pixel-body text-xl px-3 py-1 cursor-pointer ${
                      snap.dialogue?.selectedChoice === idx
                        ? 'bg-white text-black'
                        : 'text-white/90 hover:bg-white/15'
                    }`}
                  >
                    {snap.dialogue?.selectedChoice === idx ? '▸ ' : '  '}
                    {c.label}
                  </button>
                ))}
              </div>
            )}

            {snap.dialogue.textDone && snap.dialogue.choices.length === 0 && (
              <div className="text-right font-pixel-title text-[8px] text-white/70 pixel-blink mt-1">
                ▼ Z / ENTER
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===== DUEL HUD & COMMANDS ===== */}
      {isBattle && snap?.battle && (
        <div className="pointer-events-none fixed bottom-2.5 left-1/2 -translate-x-1/2 z-30 w-[94%] max-w-[780px] flex flex-col gap-2">
          {snap.battle.phase === 'STRIKE_COMBO' && snap.battle.strikeStep === 2 && (
            <div className="text-center font-pixel-title text-[10px] text-white pixel-blink mb-1">
              PULSA Z / ESPACIO / CLIC EN EL ANILLO
            </div>
          )}

          {(snap.battle.phase === 'INTRO' ||
            snap.battle.phase === 'PLAYER_MENU' ||
            snap.battle.phase === 'PLAYER_SUBMENU' ||
            snap.battle.phase === 'ACTION_TEXT' ||
            snap.battle.phase === 'ENEMY_DIALOGUE' ||
            snap.battle.phase === 'VICTORY_TEXT') && (
            <div
              className="pointer-events-auto pixel-box px-4 py-3 mb-1 cursor-pointer min-h-[96px] flex flex-col justify-between"
              onClick={() => {
                if (snap.battle?.phase !== 'PLAYER_MENU' && snap.battle?.phase !== 'PLAYER_SUBMENU') {
                  eng?.clickBattleAdvance();
                }
              }}
            >
              {snap.battle.phase === 'PLAYER_SUBMENU' ? (
                <div className="flex flex-col gap-1">
                  <div className="font-pixel-title text-[9px] text-white/65 mb-1 flex justify-between">
                    <span>
                      {snap.battle.command === 'BOND' && `VÍNCULO · ${snap.battle.enemyName}`}
                      {snap.battle.command === 'FOCUS' && 'ENFOCAR ECO Y OBJETOS'}
                      {snap.battle.command === 'RELEASE' && 'LIBERAR'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        eng?.touchCancel();
                      }}
                      className="hover:text-white cursor-pointer"
                    >
                      [X] Volver
                    </button>
                  </div>

                  {snap.battle.command === 'BOND' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                      {snap.battle.acts.map((act, idx) => (
                        <button
                          key={act.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            eng?.clickBattleSubitem(idx);
                          }}
                          className={`text-left font-pixel-body text-xl px-2.5 py-1 cursor-pointer ${
                            snap.battle?.selectedIndex === idx
                              ? 'bg-white text-black'
                              : act.highlight
                                ? 'text-white border-2 border-dashed border-white'
                                : 'text-white/90 hover:bg-white/15'
                          }`}
                        >
                          {snap.battle?.selectedIndex === idx ? '▸ ' : '  '}
                          {act.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {snap.battle.command === 'FOCUS' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                      {snap.battle.eco > 0 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            eng?.clickBattleSubitem(0);
                          }}
                          className={`text-left font-pixel-body text-xl px-2.5 py-1 cursor-pointer flex justify-between border-2 border-dashed border-white/60 ${
                            snap.battle?.selectedIndex === 0
                              ? 'bg-white text-black'
                              : 'text-white hover:bg-white/15'
                          }`}
                        >
                          <span>
                            {snap.battle?.selectedIndex === 0 ? '▸ ' : '  '}
                            Enfocar Eco (1 ◆)
                          </span>
                          <span>+16 HP</span>
                        </button>
                      )}
                      {snap.battle.items.map((it, idx) => {
                        const rowIdx = snap.battle!.eco > 0 ? idx + 1 : idx;
                        return (
                          <button
                            key={`${it.id}-${idx}`}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              eng?.clickBattleSubitem(rowIdx);
                            }}
                            className={`text-left font-pixel-body text-xl px-2.5 py-1 cursor-pointer flex justify-between ${
                              snap.battle?.selectedIndex === rowIdx
                                ? 'bg-white text-black'
                                : 'text-white/90 hover:bg-white/15'
                            }`}
                          >
                            <span>
                              {snap.battle?.selectedIndex === rowIdx ? '▸ ' : '  '}
                              {it.name}
                            </span>
                            <span className="opacity-70">+{it.heal}</span>
                          </button>
                        );
                      })}
                      {snap.battle.eco === 0 && snap.battle.items.length === 0 && (
                        <div className="font-pixel-body text-xl text-white/60 px-2">
                          Sin Eco ni objetos. Haz Parry para cargar Eco.
                        </div>
                      )}
                    </div>
                  )}

                  {snap.battle.command === 'RELEASE' && (
                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          eng?.clickBattleSubitem(0);
                        }}
                        className={`text-left font-pixel-body text-xl px-2.5 py-1 cursor-pointer flex items-center justify-between ${
                          snap.battle?.selectedIndex === 0
                            ? 'bg-white text-black'
                            : 'text-white/90 hover:bg-white/15'
                        }`}
                      >
                        <span>
                          {snap.battle?.selectedIndex === 0 ? '▸ ' : '  '}
                          {snap.battle.spareable ? 'Liberar ★ (En calma)' : 'Calmar espíritu'}
                        </span>
                        <span className="opacity-70 tabular-nums">
                          {Math.round((snap.battle.enemyMercy / snap.battle.enemyMercyMax) * 100)}%
                        </span>
                      </button>
                      {!snap.battle.isBoss && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            eng?.clickBattleSubitem(1);
                          }}
                          className={`text-left font-pixel-body text-xl px-2.5 py-1 cursor-pointer ${
                            snap.battle?.selectedIndex === 1
                              ? 'bg-white text-black'
                              : 'text-white/90 hover:bg-white/15'
                          }`}
                        >
                          {snap.battle?.selectedIndex === 1 ? '▸ ' : '  '}Retirarse
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {snap.battle.phase === 'ENEMY_DIALOGUE' && snap.battle.speaker && (
                    <div className="font-pixel-title text-[9px] text-white/75 mb-1">
                      {snap.battle.speaker}
                    </div>
                  )}
                  <div className="font-pixel-body text-2xl sm:text-[24px] leading-snug text-white">
                    {snap.battle.text}
                  </div>
                  {snap.battle.phase !== 'PLAYER_MENU' && snap.battle.textDone && (
                    <div className="text-right font-pixel-title text-[8px] text-white/70 pixel-blink">
                      ▼ Z / ENTER
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Unique segmented Vitality bar · Eco orbs · Sintonía */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-white drop-shadow-[2px_2px_0_#000]">
            <div className="flex items-center gap-3">
              <VitalityBar hp={snap.hp} maxHp={snap.maxHp} widthClass="w-32 sm:w-44" />
              <div className="flex items-center gap-1" title="Eco">
                <span className="font-pixel-title text-[8px] text-white/70 mr-0.5">ECO</span>
                {Array.from({ length: 3 }).map((_, i) => (
                  <EcoOrb key={i} filled={i < snap.eco} />
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2 font-pixel-title text-[9px] text-white/90 tabular-nums">
              <span>PARRY {snap.parries}</span>
              <span className="text-white/35">·</span>
              <span>
                {snap.battle.spareable
                  ? 'SINTONÍA ★'
                  : `SINT ${Math.round((snap.battle.enemyMercy / snap.battle.enemyMercyMax) * 100)}%`}
              </span>
            </div>
          </div>

          {/* Four original Duel commands */}
          <div className="pointer-events-auto grid grid-cols-4 gap-2 sm:gap-3">
            {(
              [
                { id: 'STRIKE', label: 'AGUJÓN', Icon: Swords },
                { id: 'BOND', label: 'VÍNCULO', Icon: MessageSquare },
                { id: 'FOCUS', label: 'ENFOCAR', Icon: Sparkles },
                { id: 'RELEASE', label: snap.battle.spareable ? 'LIBERAR ★' : 'LIBERAR', Icon: Feather },
              ] as { id: BattleCommand; label: string; Icon: typeof Swords }[]
            ).map(({ id, label, Icon }) => {
              const active =
                snap.battle?.phase === 'PLAYER_MENU' && snap.battle.command === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => eng?.clickBattleCommand(id)}
                  data-active={active ? 'true' : undefined}
                  disabled={
                    snap.battle?.phase !== 'PLAYER_MENU' &&
                    !(snap.battle?.phase === 'STRIKE_COMBO' && id === 'STRIKE') &&
                    !(snap.battle?.phase === 'DUEL_DEFEND' && id === 'STRIKE')
                  }
                  className="pixel-btn font-pixel-title text-[9px] sm:text-[10px] py-2.5 px-2 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{snap.battle?.phase === 'DUEL_DEFEND' && id === 'STRIKE' ? 'PARRY' : label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ===== MOBILE TOUCH CONTROLS (phones & tablets, portrait or landscape) ===== */}
      {isTouchDevice && isPlaying && !isDialogue && (!isBattle || snap?.battle?.phase === 'DUEL_DEFEND' || snap?.battle?.phase === 'STRIKE_COMBO') && (
        <div className="fixed bottom-24 left-3 right-3 z-20 flex justify-between items-end pointer-events-none select-none">
          {(!isBattle || snap?.battle?.phase === 'DUEL_DEFEND') ? (
            <div className="grid grid-cols-3 gap-1 pointer-events-auto opacity-75">
              <div />
              <button
                type="button"
                aria-label="Arriba"
                onPointerDown={(e) => { e.preventDefault(); eng?.setTouchKey('arrowup', true); }}
                onPointerUp={() => eng?.setTouchKey('arrowup', false)}
                onPointerLeave={() => eng?.setTouchKey('arrowup', false)}
                onPointerCancel={() => eng?.setTouchKey('arrowup', false)}
                className="pixel-btn w-11 h-11 font-pixel-title text-[10px] touch-none select-none"
              >
                ▲
              </button>
              <div />
              <button
                type="button"
                aria-label="Izquierda"
                onPointerDown={(e) => { e.preventDefault(); eng?.setTouchKey('arrowleft', true); }}
                onPointerUp={() => eng?.setTouchKey('arrowleft', false)}
                onPointerLeave={() => eng?.setTouchKey('arrowleft', false)}
                onPointerCancel={() => eng?.setTouchKey('arrowleft', false)}
                className="pixel-btn w-11 h-11 font-pixel-title text-[10px] touch-none select-none"
              >
                ◄
              </button>
              <button
                type="button"
                aria-label="Abajo"
                onPointerDown={(e) => { e.preventDefault(); eng?.setTouchKey('arrowdown', true); }}
                onPointerUp={() => eng?.setTouchKey('arrowdown', false)}
                onPointerLeave={() => eng?.setTouchKey('arrowdown', false)}
                onPointerCancel={() => eng?.setTouchKey('arrowdown', false)}
                className="pixel-btn w-11 h-11 font-pixel-title text-[10px] touch-none select-none"
              >
                ▼
              </button>
              <button
                type="button"
                aria-label="Derecha"
                onPointerDown={(e) => { e.preventDefault(); eng?.setTouchKey('arrowright', true); }}
                onPointerUp={() => eng?.setTouchKey('arrowright', false)}
                onPointerLeave={() => eng?.setTouchKey('arrowright', false)}
                onPointerCancel={() => eng?.setTouchKey('arrowright', false)}
                className="pixel-btn w-11 h-11 font-pixel-title text-[10px] touch-none select-none"
              >
                ►
              </button>
            </div>
          ) : (
            <div />
          )}
          {!isBattle ? (
            <button
              type="button"
              aria-label="Interactuar"
              onPointerDown={(e) => { e.preventDefault(); eng?.touchInteract(); }}
              className="pixel-btn w-14 h-14 font-pixel-title text-[11px] pointer-events-auto opacity-80 touch-none select-none"
            >
              Z
            </button>
          ) : snap?.battle?.phase === 'STRIKE_COMBO' ? (
            <button
              type="button"
              aria-label="Golpear"
              onPointerDown={(e) => { e.preventDefault(); eng?.touchInteract(); }}
              className="pixel-btn px-4 h-14 font-pixel-title text-[10px] pointer-events-auto opacity-85 touch-none select-none"
            >
              GOLPE
            </button>
          ) : (
            snap?.battle?.phase === 'DUEL_DEFEND' && (
              <div className="flex gap-2 pointer-events-auto opacity-85">
                <button
                  type="button"
                  onPointerDown={(e) => { e.preventDefault(); eng?.touchDash(); }}
                  className="pixel-btn px-3 h-12 font-pixel-title text-[8px] touch-none select-none"
                >
                  DASH
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => { e.preventDefault(); eng?.touchJump(); }}
                  className="pixel-btn px-3 h-12 font-pixel-title text-[8px] touch-none select-none"
                >
                  SALTO
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => { e.preventDefault(); eng?.touchInteract(); }}
                  className="pixel-btn px-3 h-12 font-pixel-title text-[8px] touch-none select-none"
                >
                  PARRY
                </button>
              </div>
            )
          )}
        </div>
      )}

      {/* ===== PAUSE MENU ===== */}
      {appScreen === 'PAUSED' && snap && (
        <div className="fixed inset-0 z-40 bg-black/82 flex items-center justify-center p-6">
          <div className="pixel-box w-full max-w-md p-6 flex flex-col gap-5">
            <div>
              <div className="font-pixel-title text-base text-white">
                {snap.campaign === 'dlc2'
                  ? 'PAUSA · ARCHIVO DE SOMBRAS'
                  : snap.campaign === 'dlc'
                    ? 'PAUSA · CRÓNICAS DEL ALBA'
                    : 'PAUSA'}
              </div>
              <div className="font-pixel-body text-lg text-white/70 mt-1 tabular-nums">
                {snap.roomAct} · {formatTime(snap.playTimeSec)}
              </div>
            </div>

            <div className="border-t-2 border-b-2 border-white/25 py-3 grid grid-cols-2 gap-y-1.5 font-pixel-body text-xl tabular-nums">
              <span className="text-white/70">Nivel · ATK/DEF</span>
              <span className="text-right">LV {snap.lv} · {snap.atk}/{snap.def}</span>
              <span className="text-white/70">Vigilia / HP</span>
              <span className="text-right">{snap.hp}/{snap.maxHp}</span>
              <span className="text-white/70">Arma</span>
              <span className="text-right truncate">{snap.weaponName}</span>
              <span className="text-white/70">Coraza</span>
              <span className="text-right truncate">{snap.armorName}</span>
              <span className="text-white/70">Llaves · Reliquias</span>
              <span className="text-right">{snap.keys.length} · {snap.relicCount}/{snap.campaign === 'base' ? 3 : 1}</span>
              <span className="text-white/70">Mapa · Diario</span>
              <span className="text-right">{snap.visitedRooms.length}/{totalRooms} · {snap.journalCount}/{snap.journalTotal}</span>
              <span className="text-white/70">Parries · Logros</span>
              <span className="text-right">{snap.parries} · {snap.meta.achievements.length}/{ACHIEVEMENTS.length}</span>
            </div>

            <div className="flex flex-col gap-2">
              <button type="button" onClick={() => eng?.resumeGame()} className="pixel-btn font-pixel-title text-[10px] py-2.5 cursor-pointer" data-active="true">
                Reanudar
              </button>
              <button type="button" onClick={() => eng?.openModal('MAP')} className="pixel-btn font-pixel-title text-[10px] py-2.5 cursor-pointer">
                Mapa del Reino ({snap.visitedRooms.length}/{totalRooms})
              </button>
              <button type="button" onClick={() => eng?.openModal('JOURNAL')} className="pixel-btn font-pixel-title text-[10px] py-2.5 cursor-pointer">
                Diario ({snap.journalCount}/{snap.journalTotal})
              </button>
              <button
                type="button"
                onClick={() => {
                  setTutorialStep(0);
                  eng?.openModal('TUTORIAL');
                }}
                className="pixel-btn font-pixel-title text-[10px] py-2.5 cursor-pointer"
              >
                Guía / Tutorial
              </button>
              <button type="button" onClick={() => eng?.saveGameNow()} className="pixel-btn font-pixel-title text-[10px] py-2.5 cursor-pointer">
                Guardar partida
              </button>
              <button type="button" onClick={() => eng?.toggleMute()} className="pixel-btn font-pixel-title text-[10px] py-2.5 cursor-pointer">
                Audio: {snap.muted ? 'Silenciado' : 'Activo'}
              </button>
              <button type="button" onClick={() => eng?.openScreen('TITLE')} className="pixel-btn font-pixel-title text-[10px] py-2.5 cursor-pointer">
                Volver al inicio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== INTERACTIVE 3-STEP TUTORIAL ===== */}
      {appScreen === 'TUTORIAL' && (
        <div className="fixed inset-0 z-40 bg-black/88 flex items-center justify-center p-6">
          <div className="pixel-box w-full max-w-lg p-6 flex flex-col gap-5">
            <div className="flex items-start justify-between gap-4 border-b-2 border-white/25 pb-3">
              <div>
                <div className="font-pixel-title text-[9px] text-white/65">{curSlide.kicker}</div>
                <div className="font-pixel-title text-sm sm:text-base text-white mt-1.5">{curSlide.title}</div>
              </div>
              <button
                type="button"
                onClick={() => eng?.closeModal()}
                className="pixel-btn font-pixel-title text-[8px] px-2.5 py-1.5 cursor-pointer"
              >
                Cerrar
              </button>
            </div>

            <div className="font-pixel-body text-2xl leading-snug text-white/95">
              {curSlide.body}
            </div>

            <div className="flex flex-col gap-3 border-t-2 border-b-2 border-white/20 py-4">
              {curSlide.rows.map((r) => (
                <div key={r.keys} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                  <span className="pixel-key w-fit shrink-0">{r.keys}</span>
                  <span className="font-pixel-body text-xl text-white/90">{r.desc}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {tutorialSlides.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setTutorialStep(i)}
                    aria-label={`Paso ${i + 1}`}
                    className={`w-3 h-3 border-2 border-white cursor-pointer ${
                      tutorialStep === i ? 'bg-white' : 'bg-black'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                {tutorialStep > 0 && (
                  <button
                    type="button"
                    onClick={() => setTutorialStep((s) => Math.max(0, s - 1))}
                    className="pixel-btn font-pixel-title text-[9px] px-4 py-2 cursor-pointer"
                  >
                    Anterior
                  </button>
                )}
                {tutorialStep < tutorialSlides.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setTutorialStep((s) => s + 1)}
                    className="pixel-btn font-pixel-title text-[9px] px-4 py-2 cursor-pointer"
                    data-active="true"
                  >
                    Siguiente
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => eng?.closeModal()}
                    className="pixel-btn font-pixel-title text-[9px] px-5 py-2 cursor-pointer"
                    data-active="true"
                  >
                    Entendido
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== DIARIO: AMIGOS Y ENEMIGOS ===== */}
      {appScreen === 'JOURNAL' && snap && (
        <div className="fixed inset-0 z-40 bg-black/92 flex items-center justify-center p-4 sm:p-6">
          <div className="pixel-box w-full max-w-3xl max-h-[86vh] overflow-hidden p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4 border-b-2 border-white/30 pb-3">
              <div>
                <div className="font-pixel-title text-sm sm:text-base">DIARIO DEL VALLE</div>
                <div className="font-pixel-body text-lg text-white/70 tabular-nums mt-0.5">
                  {snap.journalCount} de {snap.journalTotal} registros descubiertos
                </div>
              </div>
              <button
                type="button"
                onClick={() => eng?.closeModal()}
                className="pixel-btn font-pixel-title text-[9px] px-4 py-2 cursor-pointer"
              >
                Volver
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setJournalTab('friend')}
                data-active={journalTab === 'friend' ? 'true' : undefined}
                className="pixel-btn font-pixel-title text-[9px] px-4 py-2 cursor-pointer"
              >
                Amigos
              </button>
              <button
                type="button"
                onClick={() => setJournalTab('enemy')}
                data-active={journalTab === 'enemy' ? 'true' : undefined}
                className="pixel-btn font-pixel-title text-[9px] px-4 py-2 cursor-pointer"
              >
                Enemigos y Jefes
              </button>
            </div>

            <div className="overflow-y-auto pr-1 flex flex-col gap-3">
              {filteredJournal.map((entry) => {
                const unlocked = unlockedSet.has(entry.id);
                const spared = snap.sparedBosses.includes(entry.id);
                const defeated = snap.defeatedBosses.includes(entry.id);
                const status = !unlocked
                  ? 'NO ENCONTRADO'
                  : entry.kind === 'friend'
                    ? 'CONOCIDO'
                    : spared
                      ? 'LIBERADO'
                      : defeated
                        ? 'DERROTADO'
                        : 'REGISTRADO';

                return (
                  <div
                    key={entry.id}
                    className={`border-2 p-3 flex items-start gap-4 ${
                      unlocked ? 'border-white text-white bg-black' : 'border-white/25 text-white/45 bg-[#080808]'
                    }`}
                  >
                    <JournalPortrait entry={entry} unlocked={unlocked} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="font-pixel-title text-[11px]">
                          {unlocked ? entry.name : '???'}
                        </div>
                        <span className="font-pixel-title text-[8px] opacity-75">
                          {status}
                        </span>
                      </div>
                      <div className="font-pixel-body text-lg text-white/65 leading-tight mt-0.5">
                        {unlocked ? `${entry.title} · ${entry.area}` : entry.area}
                      </div>
                      <div className="font-pixel-body text-xl leading-snug mt-1.5">
                        {unlocked
                          ? entry.description
                          : 'Aún no te has cruzado con este ser en tu descenso.'}
                      </div>
                      {unlocked && (
                        <div className="font-pixel-body text-lg text-white/70 mt-1 border-t border-white/15 pt-1">
                          {entry.note}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===== GAME OVER ===== */}
      {appScreen === 'GAME_OVER' && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-end pb-16 px-6 gap-5">
          <div className="text-center">
            <div className="font-pixel-title text-2xl sm:text-3xl text-white">
              MÁSCARA QUEBRADA
            </div>
            <div className="font-pixel-body text-2xl text-white/75 mt-2">
              Tu eco despierta de nuevo en el último banco de hierro.
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => eng?.retryFromSave()} className="pixel-btn font-pixel-title text-[10px] px-6 py-2.5 cursor-pointer" data-active="true">
              Volver al banco
            </button>
            <button type="button" onClick={() => eng?.openScreen('TITLE')} className="pixel-btn font-pixel-title text-[10px] px-6 py-2.5 cursor-pointer">
              Título
            </button>
          </div>
        </div>
      )}

      {/* ===== ENDING CINEMATIC ===== */}
      {appScreen === 'ENDING' && snap?.endingId && (
        <div
          className="fixed inset-0 z-40 flex flex-col items-center justify-between pt-6 pb-5 px-4 sm:px-6 text-center cursor-pointer"
          onClick={() => eng?.advanceEnding()}
        >
          <div className="flex flex-col items-center gap-1.5 drop-shadow-[2px_2px_0_#000]">
            <div className="font-pixel-title text-[9px] sm:text-[10px] text-white/75 tracking-wide">
              {ENDINGS[snap.endingId].roman} · {ENDINGS[snap.endingId].subtitle}
            </div>
            <div className="font-pixel-title text-lg sm:text-2xl text-white">
              {ENDINGS[snap.endingId].title}
            </div>
          </div>

          <div className="w-full max-w-[780px] pixel-box bg-black/82 px-5 py-4 flex flex-col gap-2">
            <div className="font-pixel-body text-xl sm:text-[26px] leading-snug text-white/95 min-h-[58px] flex items-center justify-center">
              {snap.endingSlide < ENDINGS[snap.endingId].lines.length
                ? ENDINGS[snap.endingId].lines[snap.endingSlide]
                : `Gracias por jugar · Diario: ${snap.journalCount}/${snap.journalTotal} · Parries: ${snap.parries} · Reliquias: ${snap.relicCount}/${snap.campaign === 'base' ? 3 : 1}`}
            </div>
            <div className="font-pixel-title text-[8px] text-white/70 pixel-blink text-right">
              {snap.endingSlide < ENDINGS[snap.endingId].lines.length
                ? '▼ Z / CLIC'
                : '▼ VOLVER AL INICIO'}
            </div>
          </div>
        </div>
      )}

      {/* ===== ACHIEVEMENTS GALLERY ===== */}
      {appScreen === 'ACHIEVEMENTS' && snap && (
        <div className="fixed inset-0 z-40 bg-black/90 flex items-center justify-center p-6">
          <div className="pixel-box w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b-2 border-white/30 pb-3">
              <div>
                <div className="font-pixel-title text-base">LOGROS</div>
                <div className="font-pixel-body text-lg text-white/70 tabular-nums mt-0.5">
                  {snap.meta.achievements.length} de {ACHIEVEMENTS.length} desbloqueados
                </div>
              </div>
              <button type="button" onClick={() => eng?.closeModal()} className="pixel-btn font-pixel-title text-[9px] px-4 py-2 cursor-pointer">
                Volver
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ACHIEVEMENTS.map((a) => {
                const unlocked = snap.meta.achievements.includes(a.id);
                return (
                  <div
                    key={a.id}
                    className={`border-2 p-3 ${unlocked ? 'border-white text-white' : 'border-white/25 text-white/45'}`}
                  >
                    <div className="font-pixel-title text-[10px]">
                      {unlocked ? '★ ' : '· '}
                      {unlocked || !a.secret ? a.title : 'Logro secreto'}
                    </div>
                    <div className="font-pixel-body text-lg leading-tight mt-1.5">
                      {unlocked || !a.secret ? a.desc : 'Explora rincones ocultos del valle para descubrirlo.'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===== ENDINGS GALLERY ===== */}
      {appScreen === 'ENDINGS' && snap && (
        <div className="fixed inset-0 z-40 bg-black/90 flex items-center justify-center p-6">
          <div className="pixel-box w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b-2 border-white/30 pb-3">
              <div>
                <div className="font-pixel-title text-base">FINALES</div>
                <div className="font-pixel-body text-lg text-white/70 tabular-nums mt-0.5">
                  {snap.meta.endings.length} de {ENDING_ORDER.length} descubiertos
                </div>
              </div>
              <button type="button" onClick={() => eng?.closeModal()} className="pixel-btn font-pixel-title text-[9px] px-4 py-2 cursor-pointer">
                Volver
              </button>
            </div>
            <div className="flex flex-col gap-2.5">
              {ENDING_ORDER.map((id) => {
                const e = ENDINGS[id];
                const seen = snap.meta.endings.includes(id);
                return (
                  <div
                    key={id}
                    className={`border-2 p-3 flex items-center justify-between gap-4 ${seen ? 'border-white text-white' : 'border-white/25 text-white/45'}`}
                  >
                    <div>
                      <div className="font-pixel-title text-[10px]">
                        {e.roman} · {seen ? e.title : '???'}
                      </div>
                      <div className="font-pixel-body text-lg mt-1">
                        {seen ? e.subtitle : e.secret ? 'Final secreto' : 'Final por descubrir'}
                      </div>
                    </div>
                    <span className="font-pixel-title text-[9px]">{seen ? 'VISTO' : 'BLOQ'}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===== WORLD MAP (HOLLOW KNIGHT STYLE) ===== */}
      {appScreen === 'MAP' && snap && (
        <WorldMapModal
          campaign={snap.campaign}
          currentRoomId={snap.roomId}
          visitedRooms={snap.visitedRooms}
          flags={snap.flags}
          onClose={() => eng?.closeModal()}
        />
      )}

      {/* ===== MUSIC PLAYER / SOUNDTRACK TAB ===== */}
      {musicOpen && snap && (
        <MusicPlayerModal
          muted={snap.muted}
          onUnmute={() => {
            if (snap.muted) eng?.toggleMute();
          }}
          onClose={() => setMusicOpen(false)}
        />
      )}
    </div>
  );
}
