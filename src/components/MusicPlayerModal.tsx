import { useEffect, useMemo, useRef, useState } from 'react';
import { Music, Pause, Play, SkipBack, SkipForward, X, VolumeX } from 'lucide-react';
import { MUSIC_TRACKS, MusicCategory, MusicTrackInfo, sound } from '../game/audio';
import { TrackId } from '../game/types';

type FilterTab = 'Todas' | MusicCategory;

const FILTER_TABS: FilterTab[] = ['Todas', 'Zonas y Menú', 'Jefes', 'Enemigos', 'DLC I', 'DLC II'];

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function MusicPlayerModal({
  muted,
  onUnmute,
  onClose,
}: {
  muted: boolean;
  onUnmute: () => void;
  onClose: () => void;
}) {
  const prevTrackRef = useRef<TrackId>(sound.getCurrentTrack());
  const [tab, setTab] = useState<FilterTab>('Todas');
  const [selectedId, setSelectedId] = useState<Exclude<TrackId, 'none'>>(() => {
    const cur = sound.getCurrentTrack();
    return cur !== 'none' ? cur : 'title';
  });
  const [isPlaying, setIsPlaying] = useState<boolean>(sound.getCurrentTrack() !== 'none');
  const [progress, setProgress] = useState<{
    elapsedSec: number;
    durationSec: number;
    dropAtSec: number | null;
    phaseLabel: string;
  }>({ elapsedSec: 0, durationSec: 36, dropAtSec: null, phaseLabel: 'INTRO' });

  const filtered = useMemo<MusicTrackInfo[]>(() => {
    if (tab === 'Todas') return MUSIC_TRACKS;
    return MUSIC_TRACKS.filter((t) => t.category === tab);
  }, [tab]);

  const currentInfo = useMemo(
    () => MUSIC_TRACKS.find((t) => t.id === selectedId) ?? MUSIC_TRACKS[0],
    [selectedId]
  );

  // Sync live progress indicator while playing
  useEffect(() => {
    const id = window.setInterval(() => {
      const p = sound.getTrackProgress();
      if (p && p.track === selectedId) {
        setProgress({
          elapsedSec: p.elapsedSec,
          durationSec: p.durationSec,
          dropAtSec: p.dropAtSec,
          phaseLabel: p.phaseLabel,
        });
      }
    }, 120);
    return () => window.clearInterval(id);
  }, [selectedId]);

  // Restore previous track on close/unmount
  useEffect(() => {
    const saved = prevTrackRef.current;
    return () => {
      if (saved && saved !== 'none') {
        sound.playTrack(saved);
      } else {
        sound.stop();
      }
    };
  }, []);

  // Close with Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const playSong = (trackId: Exclude<TrackId, 'none'>) => {
    sound.unlock();
    if (muted) onUnmute();
    if (trackId === selectedId && isPlaying && sound.getCurrentTrack() === trackId) {
      sound.stop();
      setIsPlaying(false);
      return;
    }
    setSelectedId(trackId);
    setIsPlaying(true);
    sound.restartTrack(trackId);
  };

  const stepTrack = (delta: number) => {
    const list = filtered.length > 0 ? filtered : MUSIC_TRACKS;
    const idx = list.findIndex((t) => t.id === selectedId);
    const nextIdx = idx < 0 ? 0 : (idx + delta + list.length) % list.length;
    const next = list[nextIdx];
    sound.unlock();
    if (muted) onUnmute();
    setSelectedId(next.id);
    setIsPlaying(true);
    sound.restartTrack(next.id);
  };

  const pct =
    progress.durationSec > 0 ? Math.min(100, (progress.elapsedSec / progress.durationSec) * 100) : 0;
  const dropPct =
    progress.dropAtSec !== null && progress.durationSec > 0
      ? Math.min(98, (progress.dropAtSec / progress.durationSec) * 100)
      : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Música del juego"
    >
      <div
        className="pixel-panel w-full max-w-2xl max-h-[86vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b-2 border-white/25 bg-black">
          <div className="flex items-center gap-2.5">
            <Music className="w-4 h-4 text-white" />
            <h2 className="font-pixel-title text-[11px] sm:text-xs tracking-wider text-white uppercase">
              Música · {MUSIC_TRACKS.length} Pistas
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar música"
            className="pixel-btn w-8 h-8 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-1.5 px-4 py-2.5 border-b border-white/20 bg-black/90">
          {FILTER_TABS.map((cat) => {
            const count =
              cat === 'Todas'
                ? MUSIC_TRACKS.length
                : MUSIC_TRACKS.filter((t) => t.category === cat).length;
            const active = tab === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setTab(cat)}
                className={`px-2.5 py-1 text-[10px] font-pixel-title border transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-black border-white'
                    : 'bg-black text-white/75 border-white/30 hover:border-white hover:text-white'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* Track List */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1 bg-black/95">
          {filtered.map((track) => {
            const active = track.id === selectedId && isPlaying;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => playSong(track.id)}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2 text-left border transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-black border-white'
                    : 'bg-black text-white/90 border-white/15 hover:border-white/55 hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-5 h-5 flex items-center justify-center shrink-0">
                    {active ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm leading-tight truncate">{track.title}</div>
                    <div
                      className={`text-[10px] font-pixel-title tracking-wide mt-0.5 ${
                        active ? 'text-black/65' : 'text-white/45'
                      }`}
                    >
                      {track.category}
                      {track.dropAtSec !== null ? ' · DROP' : ''}
                    </div>
                  </div>
                </div>
                <span
                  className={`font-pixel-title text-[10px] tabular-nums shrink-0 ${
                    active ? 'text-black' : 'text-white/70'
                  }`}
                >
                  {formatDuration(track.durationSec)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Now Playing Bar */}
        <div className="px-4 py-3 border-t-2 border-white/25 bg-black space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[10px] font-pixel-title text-white/50 uppercase tracking-wider flex items-center gap-2">
                <span>{isPlaying ? `Sonando · ${progress.phaseLabel}` : 'En pausa'}</span>
                {muted && (
                  <span className="inline-flex items-center gap-1 text-white/75">
                    <VolumeX className="w-3 h-3" /> Silenciado
                  </span>
                )}
              </div>
              <div className="text-base text-white truncate">{currentInfo.title}</div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => stepTrack(-1)}
                aria-label="Anterior"
                className="pixel-btn w-8 h-8 flex items-center justify-center cursor-pointer"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => playSong(selectedId)}
                aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
                className="pixel-btn w-9 h-8 flex items-center justify-center cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => stepTrack(1)}
                aria-label="Siguiente"
                className="pixel-btn w-8 h-8 flex items-center justify-center cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Progress bar with DROP marker */}
          <div className="space-y-1">
            <div className="relative h-2 bg-white/15 border border-white/30">
              <div
                className="absolute inset-y-0 left-0 bg-white transition-[width] duration-100"
                style={{ width: `${pct}%` }}
              />
              {dropPct !== null && (
                <div
                  className="absolute -top-1 -bottom-1 w-[2px] bg-white"
                  style={{ left: `${dropPct}%` }}
                  title="DROP"
                />
              )}
            </div>
            <div className="flex items-center justify-between text-[10px] font-pixel-title text-white/60 tabular-nums">
              <span>{formatDuration(progress.elapsedSec)}</span>
              {progress.dropAtSec !== null && (
                <span>DROP {formatDuration(progress.dropAtSec)}</span>
              )}
              <span>{formatDuration(currentInfo.durationSec)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
