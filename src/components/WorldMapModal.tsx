import { useMemo, useState } from 'react';
import { DLC_ROOMS } from '../game/dlcWorld';
import { DLC2_ROOMS } from '../game/dlc2World';
import { ROOMS, ZONE_LABELS } from '../game/world';
import { CampaignId, PersistentFlags, RoomDef, ZoneId } from '../game/types';

interface WorldMapModalProps {
  campaign?: CampaignId;
  currentRoomId: string;
  visitedRooms: string[];
  flags: PersistentFlags;
  onClose: () => void;
}

const ALL_ZONE_LABELS: Record<ZoneId, string> = {
  ...ZONE_LABELS,
  citadel: 'CIUDADELA',
  grove: 'INVERNADERO',
  aqueduct: 'ACUEDUCTO',
  spire: 'TORRE',
  catacombs: 'CATACUMBAS',
  observatory: 'OBSERVATORIO',
  library: 'BIBLIOTECA',
};

const ZONE_FILL: Record<ZoneId, string> = {
  ruins: '#1b1b1b',
  forest: '#222222',
  salt: '#2a2a2a',
  clock: '#1e1e1e',
  sanctuary: '#262626',
  citadel: '#2c2c2c',
  grove: '#232323',
  aqueduct: '#1f1f1f',
  spire: '#282828',
  catacombs: '#191919',
  observatory: '#24242b',
  library: '#211f1d',
};

const CELL_W = 86;
const CELL_H = 54;
const PAD_X = 110;
const PAD_Y = 48;

export function WorldMapModal({ campaign = 'base', currentRoomId, visitedRooms, flags, onClose }: WorldMapModalProps) {
  const activeRooms =
    campaign === 'dlc2' ? DLC2_ROOMS : campaign === 'dlc' ? DLC_ROOMS : ROOMS;
  const [selectedId, setSelectedId] = useState<string>(currentRoomId);
  const visitedSet = useMemo(() => new Set(visitedRooms), [visitedRooms]);
  const allRooms = useMemo(() => Object.values(activeRooms), [activeRooms]);

  // Determine rooms adjacent to visited ones so players see Hollow Knight-style unexplored silhouettes
  const adjacentSet = useMemo(() => {
    const s = new Set<string>();
    for (const vid of visitedRooms) {
      const r = activeRooms[vid];
      if (!r) continue;
      for (const d of r.doors) {
        if (!visitedSet.has(d.toRoom)) {
          // Hide secret cracked-wall rooms until entered, unless door is visible & unlocked
          if (d.secret && d.requiredFlag && !flags[d.requiredFlag]) continue;
          if (!d.secret) s.add(d.toRoom);
        }
      }
    }
    return s;
  }, [activeRooms, visitedRooms, visitedSet, flags]);

  const bounds = useMemo(() => {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const r of allRooms) {
      if (r.mapX < minX) minX = r.mapX;
      if (r.mapX > maxX) maxX = r.mapX;
      if (r.mapY < minY) minY = r.mapY;
      if (r.mapY > maxY) maxY = r.mapY;
    }
    return { minX, maxX, minY, maxY };
  }, [allRooms]);

  const svgW = (bounds.maxX - bounds.minX + 1) * CELL_W + PAD_X * 2 + 80;
  const svgH = (bounds.maxY - bounds.minY + 1) * CELL_H + PAD_Y * 2;

  const getRect = (r: RoomDef) => {
    // Proportional room size inside each spatial cell (like Hollow Knight map blocks)
    const w = Math.round(44 + ((r.cols - 12) / 4) * 16);
    const h = Math.round(28 + ((r.rows - 10) / 1) * 6);
    const cx = PAD_X + (r.mapX - bounds.minX) * CELL_W + CELL_W / 2;
    const cy = PAD_Y + (r.mapY - bounds.minY) * CELL_H + CELL_H / 2;
    return { x: cx - w / 2, y: cy - h / 2, w, h, cx, cy };
  };

  // Deduplicated edges for clean corridor rendering
  const edges = useMemo(() => {
    const seen = new Set<string>();
    const list: { a: RoomDef; b: RoomDef; secret: boolean; locked: boolean }[] = [];
    for (const a of allRooms) {
      const aVisible = visitedSet.has(a.id) || adjacentSet.has(a.id);
      if (!aVisible) continue;
      for (const d of a.doors) {
        const b = activeRooms[d.toRoom];
        if (!b) continue;
        const bVisible = visitedSet.has(b.id) || adjacentSet.has(b.id);
        if (!bVisible) continue;
        if (!visitedSet.has(a.id) && !visitedSet.has(b.id)) continue;
        const key = [a.id, b.id].sort().join('::');
        if (seen.has(key)) continue;
        seen.add(key);
        const locked = !!(d.requiredFlag && !flags[d.requiredFlag]);
        list.push({ a, b, secret: !!d.secret, locked });
      }
    }
    return list;
  }, [activeRooms, allRooms, visitedSet, adjacentSet, flags]);

  // Zone label anchors positioned neatly on the left of each zone's discovered band
  const zoneAnchors = useMemo(() => {
    const byZone: Record<ZoneId, { minY: number; maxY: number; seen: boolean }> = {
      ruins: { minY: Infinity, maxY: -Infinity, seen: false },
      forest: { minY: Infinity, maxY: -Infinity, seen: false },
      salt: { minY: Infinity, maxY: -Infinity, seen: false },
      clock: { minY: Infinity, maxY: -Infinity, seen: false },
      sanctuary: { minY: Infinity, maxY: -Infinity, seen: false },
      citadel: { minY: Infinity, maxY: -Infinity, seen: false },
      grove: { minY: Infinity, maxY: -Infinity, seen: false },
      aqueduct: { minY: Infinity, maxY: -Infinity, seen: false },
      spire: { minY: Infinity, maxY: -Infinity, seen: false },
      catacombs: { minY: Infinity, maxY: -Infinity, seen: false },
      observatory: { minY: Infinity, maxY: -Infinity, seen: false },
      library: { minY: Infinity, maxY: -Infinity, seen: false },
    };
    for (const r of allRooms) {
      if (visitedSet.has(r.id) || adjacentSet.has(r.id)) {
        const z = byZone[r.zone];
        z.seen = true;
        z.minY = Math.min(z.minY, r.mapY);
        z.maxY = Math.max(z.maxY, r.mapY);
      }
    }
    return (Object.keys(byZone) as ZoneId[])
      .filter((z) => byZone[z].seen)
      .map((z) => {
        const midY = (byZone[z].minY + byZone[z].maxY) / 2;
        const y = PAD_Y + (midY - bounds.minY) * CELL_H + CELL_H / 2;
        return { zone: z, label: ALL_ZONE_LABELS[z], y };
      });
  }, [allRooms, visitedSet, adjacentSet, bounds.minY]);

  const selectedRoom = activeRooms[selectedId] ?? activeRooms[currentRoomId];
  const isSelectedVisited = visitedSet.has(selectedRoom.id);
  const hasBench = (r: RoomDef) => r.entities.some((e) => e.kind === 'save');

  return (
    <div className="fixed inset-0 z-40 bg-black/92 flex items-center justify-center p-3 sm:p-5">
      <div className="pixel-box w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden p-4 sm:p-5 gap-3">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b-2 border-white/30 pb-2.5">
          <div>
            <div className="font-pixel-title text-sm sm:text-base">
              {campaign === 'dlc2'
                ? 'MAPA · ARCHIVO DE LAS SOMBRAS'
                : campaign === 'dlc'
                  ? 'MAPA · REINO ANTIGUO'
                  : 'MAPA DEL REINO'}
            </div>
            <div className="font-pixel-body text-lg text-white/70 tabular-nums mt-0.5">
              {visitedRooms.length} de {allRooms.length} salas exploradas
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn font-pixel-title text-[9px] px-4 py-2 cursor-pointer"
          >
            Cerrar [M]
          </button>
        </div>

        {/* Spatial Cartography Viewport */}
        <div className="relative flex-1 overflow-auto bg-[#070707] border-2 border-white/25 p-2 flex items-center justify-center">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-auto max-h-[58vh] select-none"
            shapeRendering="crispEdges"
            role="img"
            aria-label="Mapa del Reino"
          >
            {/* Subtle horizontal zone divider bands */}
            {zoneAnchors.map((za) => (
              <g key={za.zone}>
                <line
                  x1={10}
                  y1={za.y - 52}
                  x2={svgW - 10}
                  y2={za.y - 52}
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
                <text
                  x={12}
                  y={za.y + 3}
                  fill="rgba(255,255,255,0.72)"
                  fontFamily="'Press Start 2P', monospace"
                  fontSize="7"
                >
                  {za.label}
                </text>
              </g>
            ))}

            {/* Corridors connecting discovered rooms */}
            {edges.map((e) => {
              const ra = getRect(e.a);
              const rb = getRect(e.b);
              return (
                <line
                  key={`${e.a.id}-${e.b.id}`}
                  x1={ra.cx}
                  y1={ra.cy}
                  x2={rb.cx}
                  y2={rb.cy}
                  stroke={e.locked ? 'rgba(255,255,255,0.45)' : e.secret ? 'rgba(255,255,255,0.55)' : '#FFFFFF'}
                  strokeWidth={e.locked ? 2 : 3}
                  strokeDasharray={e.locked || e.secret ? '4 4' : undefined}
                />
              );
            })}

            {/* Room Rectangles */}
            {allRooms.map((r) => {
              const visited = visitedSet.has(r.id);
              const adjacent = adjacentSet.has(r.id);
              if (!visited && !adjacent) return null;

              const rect = getRect(r);
              const isCurrent = r.id === currentRoomId;
              const isSelected = r.id === selectedId;
              const bench = visited && hasBench(r);

              return (
                <g
                  key={r.id}
                  onClick={() => setSelectedId(r.id)}
                  onMouseEnter={() => setSelectedId(r.id)}
                  className="cursor-pointer"
                >
                  <rect
                    x={rect.x}
                    y={rect.y}
                    width={rect.w}
                    height={rect.h}
                    fill={
                      isCurrent
                        ? '#FFFFFF'
                        : visited
                          ? ZONE_FILL[r.zone]
                          : '#0b0b0b'
                    }
                    stroke={
                      isSelected
                        ? '#FFFFFF'
                        : visited
                          ? 'rgba(255,255,255,0.9)'
                          : 'rgba(255,255,255,0.36)'
                    }
                    strokeWidth={isSelected ? 3 : visited ? 2 : 1}
                    strokeDasharray={!visited ? '3 3' : r.isSecret ? '5 2' : undefined}
                  />

                  {/* Interior pixel landmark markers */}
                  {isCurrent && (
                    <g fill="#000000">
                      {/* Tiny horned knight mask marker */}
                      <rect x={rect.cx - 4} y={rect.cy - 6} width="2" height="3" />
                      <rect x={rect.cx + 2} y={rect.cy - 6} width="2" height="3" />
                      <rect x={rect.cx - 5} y={rect.cy - 3} width="10" height="7" />
                      <rect x={rect.cx - 3} y={rect.cy - 1} width="2" height="3" fill="#FFFFFF" />
                      <rect x={rect.cx + 1} y={rect.cy - 1} width="2" height="3" fill="#FFFFFF" />
                    </g>
                  )}

                  {!isCurrent && visited && bench && (
                    <g fill="#FFFFFF">
                      <rect x={rect.cx - 6} y={rect.cy - 1} width="12" height="2" />
                      <rect x={rect.cx - 5} y={rect.cy + 1} width="2" height="3" />
                      <rect x={rect.cx + 3} y={rect.cy + 1} width="2" height="3" />
                    </g>
                  )}

                  {!isCurrent && visited && r.isBossRoom && !bench && (
                    <polygon
                      points={`${rect.cx},${rect.cy - 5} ${rect.cx + 5},${rect.cy} ${rect.cx},${rect.cy + 5} ${rect.cx - 5},${rect.cy}`}
                      fill="#FFFFFF"
                    />
                  )}

                  {!isCurrent && visited && r.hasPuzzle && !bench && !r.isBossRoom && (
                    <rect x={rect.cx - 3} y={rect.cy - 3} width="6" height="6" fill="none" stroke="#FFFFFF" strokeWidth="1.5" />
                  )}

                  {!isCurrent && visited && r.isSecret && !r.isBossRoom && !bench && (
                    <text
                      x={rect.cx}
                      y={rect.cy + 3}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontFamily="'Press Start 2P', monospace"
                      fontSize="7"
                    >
                      ★
                    </text>
                  )}

                  {!visited && adjacent && (
                    <text
                      x={rect.cx}
                      y={rect.cy + 3}
                      textAnchor="middle"
                      fill="rgba(255,255,255,0.42)"
                      fontFamily="'Press Start 2P', monospace"
                      fontSize="7"
                    >
                      ?
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Room Inspector + Legend */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t-2 border-white/25 pt-2.5">
          <div>
            <div className="font-pixel-title text-[10px] sm:text-[11px] text-white">
              {isSelectedVisited ? selectedRoom.name : 'Sala sin explorar'}
              {isSelectedVisited && selectedRoom.id === currentRoomId && (
                <span className="text-white/65 ml-2">· ESTÁS AQUÍ</span>
              )}
            </div>
            <div className="font-pixel-body text-lg text-white/70">
              {ZONE_LABELS[selectedRoom.zone]} · Área {selectedRoom.cols}×{selectedRoom.rows}
              {isSelectedVisited && hasBench(selectedRoom) ? ' · Banco' : ''}
              {isSelectedVisited && selectedRoom.hasPuzzle ? ' · Enigma' : ''}
              {isSelectedVisited && selectedRoom.isBossRoom ? ' · Guardián' : ''}
              {isSelectedVisited && selectedRoom.isSecret ? ' · Secreto' : ''}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 font-pixel-title text-[7px] text-white/70">
            <span>■ TÚ</span>
            <span>▬ BANCO</span>
            <span>◆ JEFE</span>
            <span>□ PUZLE</span>
            <span>★ SECRETO</span>
          </div>
        </div>
      </div>
    </div>
  );
}
