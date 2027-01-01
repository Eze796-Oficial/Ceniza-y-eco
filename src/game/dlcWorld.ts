import { RoomDef } from './types';

function buildGrid(
  cols: number,
  rows: number,
  options: {
    openTop?: [number, number];
    openBottom?: [number, number];
    openLeft?: [number, number];
    openRight?: [number, number];
    crackedLeft?: [number, number];
    crackedRight?: [number, number];
    crackedTop?: [number, number];
    pillars?: [number, number][];
    carpetCols?: [number, number];
    carpetRows?: [number, number];
    waterBoxes?: [number, number, number, number][];
    mosaic?: boolean;
    petals?: boolean;
  } = {}
): number[][] {
  const grid: number[][] = [];
  for (let y = 0; y < rows; y++) {
    const row: number[] = [];
    for (let x = 0; x < cols; x++) {
      const edge = x === 0 || y === 0 || x === cols - 1 || y === rows - 1;
      row.push(edge ? 1 : 0);
    }
    grid.push(row);
  }

  if (options.openTop) {
    for (let x = options.openTop[0]; x <= options.openTop[1]; x++) grid[0][x] = 0;
  }
  if (options.openBottom) {
    for (let x = options.openBottom[0]; x <= options.openBottom[1]; x++) grid[rows - 1][x] = 0;
  }
  if (options.openLeft) {
    for (let y = options.openLeft[0]; y <= options.openLeft[1]; y++) grid[y][0] = 0;
  }
  if (options.openRight) {
    for (let y = options.openRight[0]; y <= options.openRight[1]; y++) grid[y][cols - 1] = 0;
  }

  if (options.crackedLeft) {
    for (let y = options.crackedLeft[0]; y <= options.crackedLeft[1]; y++) grid[y][0] = 3;
  }
  if (options.crackedRight) {
    for (let y = options.crackedRight[0]; y <= options.crackedRight[1]; y++) grid[y][cols - 1] = 3;
  }
  if (options.crackedTop) {
    for (let x = options.crackedTop[0]; x <= options.crackedTop[1]; x++) grid[0][x] = 3;
  }

  if (options.waterBoxes) {
    for (const [x1, y1, x2, y2] of options.waterBoxes) {
      for (let y = y1; y <= y2; y++) {
        for (let x = x1; x <= x2; x++) {
          if (grid[y] && grid[y][x] !== undefined) grid[y][x] = 4;
        }
      }
    }
  }

  if (options.carpetCols) {
    for (let y = 1; y < rows - 1; y++) {
      for (let x = options.carpetCols[0]; x <= options.carpetCols[1]; x++) {
        if (grid[y][x] === 0) grid[y][x] = 5;
      }
    }
  }
  if (options.carpetRows) {
    for (let y = options.carpetRows[0]; y <= options.carpetRows[1]; y++) {
      for (let x = 1; x < cols - 1; x++) {
        if (grid[y][x] === 0) grid[y][x] = 5;
      }
    }
  }

  if (options.mosaic) {
    for (let y = 2; y < rows - 2; y++) {
      for (let x = 2; x < cols - 2; x++) {
        if (grid[y][x] === 0 && (x + y) % 2 === 0) grid[y][x] = 7;
      }
    }
  }
  if (options.petals) {
    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        if (grid[y][x] === 0 && (x * 7 + y * 13) % 5 === 0) grid[y][x] = 6;
      }
    }
  }

  if (options.pillars) {
    for (const [px, py] of options.pillars) {
      if (grid[py] && grid[py][px] !== undefined) grid[py][px] = 2;
    }
  }

  return grid;
}

export const DLC_ROOMS: Record<string, RoomDef> = {
  // ===== ZONA 1: CIUDADELA DORADA (6 salas) =====
  dlc_citadel_gate: {
    id: 'dlc_citadel_gate',
    name: 'Puerta del Alba',
    act: 'CRÓNICA I · CIUDADELA',
    zone: 'citadel',
    mapX: 0,
    mapY: 8,
    track: 'dlc_citadel',
    ambient: 'dust',
    floorPattern: 'citadel',
    lightRadius: 230,
    introDialogueId: 'dlc_intro',
    introOnceFlag: 'dlc_intro_seen',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openTop: [6, 9],
      openLeft: [4, 6],
      openRight: [4, 6],
      carpetCols: [7, 8],
      pillars: [[3, 2], [12, 2], [3, 7], [12, 7]],
      mosaic: true,
    }),
    entities: [
      { id: 'dlc_bench_1', kind: 'save', sprite: 'bench', x: 10.5, y: 6.2, label: 'Banco Real', dialogueId: 'dlc_bench', glow: true },
      { id: 'reina_alba_npc', kind: 'npc', sprite: 'reina_alba', x: 7.5, y: 3.6, solid: true, label: 'Reina Alba', dialogueId: 'dlc_reina', glow: true },
      { id: 'dlc_lamp_1', kind: 'lantern', sprite: 'lantern_prop', x: 5.5, y: 2.2, glow: true },
      { id: 'dlc_lamp_2', kind: 'lantern', sprite: 'lantern_prop', x: 9.5, y: 2.2, glow: true },
    ],
    doors: [
      { x: 6, y: 0, w: 4, h: 1, toRoom: 'dlc_citadel_plaza', toX: 7.5, toY: 8.6, toDir: 'up' },
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc_citadel_west', toX: 14.4, toY: 5.5, toDir: 'left' },
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc_citadel_east', toX: 1.6, toY: 5.5, toDir: 'right' },
    ],
  },

  dlc_citadel_west: {
    id: 'dlc_citadel_west',
    name: 'Balcón de Mármol',
    act: 'CRÓNICA I · CIUDADELA',
    zone: 'citadel',
    mapX: -1,
    mapY: 8,
    track: 'dlc_citadel',
    ambient: 'dust',
    floorPattern: 'citadel',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openRight: [4, 6],
      waterBoxes: [[1, 1, 5, 2]],
      pillars: [[9, 2], [9, 7]],
      mosaic: true,
    }),
    entities: [
      { id: 'dlc_lore_1_prop', kind: 'prop', sprite: 'mirror', x: 3.5, y: 5.0, solid: true, label: 'Estela real', dialogueId: 'dlc_lore_1', glow: true },
      { id: 'dlc_en_dm_1', kind: 'enemy', sprite: 'dawn_moth_ow', x: 10.5, y: 5.0, enemyId: 'dawn_moth', visibleIf: (f) => !f.dlc_dm1_done, label: 'Polilla Alba' },
    ],
    doors: [
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc_citadel_gate', toX: 1.6, toY: 5.5, toDir: 'right' },
    ],
  },

  dlc_citadel_east: {
    id: 'dlc_citadel_east',
    name: 'Galería del Heraldo',
    act: 'CRÓNICA I · CIUDADELA',
    zone: 'citadel',
    mapX: 1,
    mapY: 8,
    track: 'dlc_citadel',
    ambient: 'dust',
    floorPattern: 'citadel',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openLeft: [4, 6],
      openTop: [6, 9],
      carpetRows: [4, 6],
      pillars: [[5, 2], [11, 7]],
    }),
    entities: [
      { id: 'corvo_npc', kind: 'npc', sprite: 'corvo', x: 5.2, y: 3.8, solid: true, label: 'Heraldo Corvo', dialogueId: 'dlc_corvo' },
      { id: 'dlc_en_mg_1', kind: 'enemy', sprite: 'marble_guard_ow', x: 11.2, y: 5.5, enemyId: 'marble_guard', visibleIf: (f) => !f.dlc_mg1_done, label: 'Guardia de Mármol' },
    ],
    doors: [
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc_citadel_gate', toX: 14.4, toY: 5.5, toDir: 'left' },
      { x: 6, y: 0, w: 4, h: 1, toRoom: 'dlc_citadel_archive', toX: 7.5, toY: 8.6, toDir: 'up' },
    ],
  },

  dlc_citadel_plaza: {
    id: 'dlc_citadel_plaza',
    name: 'Plaza del Reloj Solar',
    act: 'CRÓNICA I · CIUDADELA',
    zone: 'citadel',
    mapX: 0,
    mapY: 7,
    track: 'dlc_citadel',
    ambient: 'dust',
    floorPattern: 'citadel',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openBottom: [6, 9],
      openRight: [4, 6],
      crackedLeft: [4, 6],
      carpetCols: [7, 8],
      mosaic: true,
      pillars: [[3, 2], [12, 2], [3, 7], [12, 7]],
    }),
    entities: [
      { id: 'dlc_chest_1', kind: 'chest', sprite: 'chest', x: 7.5, y: 2.5, solid: true, label: 'Arcón real', dialogueId: 'dlc_chest_pan', interactOnceFlag: 'dlc_chest_1_opened', glow: true },
      { id: 'dlc_en_mg_2', kind: 'enemy', sprite: 'marble_guard_ow', x: 10.5, y: 5.5, enemyId: 'marble_guard', visibleIf: (f) => !f.dlc_mg2_done, label: 'Guardia de Mármol' },
    ],
    doors: [
      { x: 6, y: 9, w: 4, h: 1, toRoom: 'dlc_citadel_gate', toX: 7.5, toY: 1.5, toDir: 'down' },
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc_citadel_archive', toX: 1.6, toY: 5.5, toDir: 'right' },
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc_citadel_terrace', toX: 14.4, toY: 5.5, toDir: 'left', secret: true },
    ],
  },

  dlc_citadel_terrace: {
    id: 'dlc_citadel_terrace',
    name: 'Terraza del Viento',
    act: 'SECRETO · CIUDADELA',
    zone: 'citadel',
    mapX: -1,
    mapY: 7,
    track: 'dlc_boss_secret',
    ambient: 'sparks',
    floorPattern: 'citadel',
    isSecret: true,
    isBossRoom: true,
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openRight: [4, 6],
      mosaic: true,
      pillars: [[4, 2], [4, 7], [11, 2], [11, 7]],
    }),
    entities: [
      { id: 'cefiro_boss', kind: 'enemy', sprite: 'cefiro_ow', x: 6.5, y: 5.0, solid: true, enemyId: 'cefiro', dialogueId: 'dlc_cefiro_intro', visibleIf: (f) => !f.cefiro_done, label: 'Céfiro · Secreto', glow: true },
      { id: 'dlc_terrace_lamp', kind: 'lantern', sprite: 'lantern_prop', x: 6.5, y: 2.2, glow: true },
    ],
    doors: [
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc_citadel_plaza', toX: 1.6, toY: 5.5, toDir: 'right' },
    ],
  },

  dlc_citadel_archive: {
    id: 'dlc_citadel_archive',
    name: 'Archivo de los Sellos',
    act: 'CRÓNICA I · CIUDADELA',
    zone: 'citadel',
    mapX: 1,
    mapY: 7,
    track: 'puzzle',
    ambient: 'dust',
    floorPattern: 'citadel',
    hasPuzzle: true,
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openLeft: [4, 6],
      openBottom: [6, 9],
      openTop: [6, 9],
      mosaic: true,
      pillars: [[3, 2], [12, 2]],
    }),
    entities: [
      { id: 'dlc_puz_c_hint', kind: 'prop', sprite: 'mirror', x: 7.5, y: 2.2, solid: true, label: 'Pista de sellos', dialogueId: 'dlc_puz_citadel_hint', glow: true },
      { id: 'dlc_puz_c_1', kind: 'puzzle_switch', sprite: 'rune_off', x: 4.0, y: 5.5, solid: true, label: 'Sello Oeste', puzzleId: 'dlc_puz_citadel', switchStep: 1, litFlag: 'puz_dc_1' },
      { id: 'dlc_puz_c_2', kind: 'puzzle_switch', sprite: 'rune_off', x: 7.5, y: 5.5, solid: true, label: 'Sello Centro', puzzleId: 'dlc_puz_citadel', switchStep: 2, litFlag: 'puz_dc_2' },
      { id: 'dlc_puz_c_3', kind: 'puzzle_switch', sprite: 'rune_off', x: 11.0, y: 5.5, solid: true, label: 'Sello Este', puzzleId: 'dlc_puz_citadel', switchStep: 3, litFlag: 'puz_dc_3' },
    ],
    doors: [
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc_citadel_plaza', toX: 14.4, toY: 5.5, toDir: 'left' },
      { x: 6, y: 9, w: 4, h: 1, toRoom: 'dlc_citadel_east', toX: 7.5, toY: 1.5, toDir: 'down' },
      { x: 6, y: 0, w: 4, h: 1, toRoom: 'dlc_grove_entry', toX: 7.5, toY: 8.6, toDir: 'up' },
    ],
  },

  // ===== ZONA 2: INVERNADERO DE SEDA (6 salas) =====
  dlc_grove_entry: {
    id: 'dlc_grove_entry',
    name: 'Atrio del Invernadero',
    act: 'CRÓNICA II · INVERNADERO',
    zone: 'grove',
    mapX: 1,
    mapY: 6,
    track: 'dlc_grove',
    ambient: 'leaves',
    floorPattern: 'grove',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openBottom: [6, 9],
      openLeft: [4, 6],
      openRight: [4, 6],
      petals: true,
      pillars: [[3, 2], [12, 2], [3, 7], [12, 7]],
    }),
    entities: [
      { id: 'dlc_bench_2', kind: 'save', sprite: 'bench', x: 7.5, y: 5.5, label: 'Banco del Claro', dialogueId: 'dlc_bench', glow: true },
      { id: 'ymora_npc', kind: 'npc', sprite: 'mora_ow', x: 10.5, y: 3.4, solid: true, label: 'Joven Mora', dialogueId: 'dlc_young_mora', glow: true },
    ],
    doors: [
      { x: 6, y: 9, w: 4, h: 1, toRoom: 'dlc_citadel_archive', toX: 7.5, toY: 1.5, toDir: 'down' },
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc_grove_west', toX: 14.4, toY: 5.5, toDir: 'left' },
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc_grove_silk_hall', toX: 1.6, toY: 5.5, toDir: 'right' },
    ],
  },

  dlc_grove_west: {
    id: 'dlc_grove_west',
    name: 'Senda de Capullos',
    act: 'CRÓNICA II · INVERNADERO',
    zone: 'grove',
    mapX: 0,
    mapY: 6,
    track: 'dlc_grove',
    ambient: 'leaves',
    floorPattern: 'grove',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openRight: [4, 6],
      openTop: [6, 9],
      petals: true,
      waterBoxes: [[1, 7, 4, 8]],
    }),
    entities: [
      { id: 'dlc_en_sd_1', kind: 'enemy', sprite: 'silk_drifter_ow', x: 8.5, y: 5.0, enemyId: 'silk_drifter', visibleIf: (f) => !f.dlc_sd1_done, label: 'Tejido Errante' },
      { id: 'dlc_lore_2_prop', kind: 'prop', sprite: 'mirror', x: 3.5, y: 3.0, solid: true, label: 'Tabla grabada', dialogueId: 'dlc_lore_2', glow: true },
    ],
    doors: [
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc_grove_entry', toX: 1.6, toY: 5.5, toDir: 'right' },
      { x: 6, y: 0, w: 4, h: 1, toRoom: 'dlc_grove_canopy', toX: 7.5, toY: 8.6, toDir: 'up' },
    ],
  },

  dlc_grove_silk_hall: {
    id: 'dlc_grove_silk_hall',
    name: 'Telar de Campanas',
    act: 'CRÓNICA II · INVERNADERO',
    zone: 'grove',
    mapX: 2,
    mapY: 6,
    track: 'puzzle',
    ambient: 'leaves',
    floorPattern: 'grove',
    hasPuzzle: true,
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openLeft: [4, 6],
      openTop: [6, 9],
      petals: true,
    }),
    entities: [
      { id: 'nacar_npc', kind: 'npc', sprite: 'nacar', x: 3.5, y: 3.2, solid: true, label: 'Maestro Nácar', dialogueId: 'dlc_nacar' },
      { id: 'dlc_puz_g_1', kind: 'puzzle_switch', sprite: 'rune_off', x: 5.0, y: 6.2, solid: true, label: 'Campana Izq.', puzzleId: 'dlc_puz_grove', switchStep: 1, litFlag: 'puz_dg_1' },
      { id: 'dlc_puz_g_2', kind: 'puzzle_switch', sprite: 'rune_off', x: 8.0, y: 6.2, solid: true, label: 'Campana Centro', puzzleId: 'dlc_puz_grove', switchStep: 2, litFlag: 'puz_dg_2' },
      { id: 'dlc_puz_g_3', kind: 'puzzle_switch', sprite: 'rune_off', x: 11.0, y: 6.2, solid: true, label: 'Campana Der.', puzzleId: 'dlc_puz_grove', switchStep: 3, litFlag: 'puz_dg_3' },
    ],
    doors: [
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc_grove_entry', toX: 14.4, toY: 5.5, toDir: 'left' },
      { x: 6, y: 0, w: 4, h: 1, toRoom: 'dlc_grove_weaver', toX: 7.5, toY: 8.6, toDir: 'up', requiredFlag: 'has_llave_nacar', lockedHint: 'Cerrado · Resuelve el Archivo de la Ciudadela (Llave de Nácar).' },
    ],
  },

  dlc_grove_weaver: {
    id: 'dlc_grove_weaver',
    name: 'Santuario de Iris',
    act: 'SECRETO · INVERNADERO',
    zone: 'grove',
    mapX: 2,
    mapY: 5,
    track: 'dlc_grove',
    ambient: 'leaves',
    floorPattern: 'grove',
    isSecret: true,
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openBottom: [6, 9],
      petals: true,
      carpetCols: [7, 8],
      pillars: [[3, 2], [12, 2]],
    }),
    entities: [
      { id: 'iris_npc', kind: 'npc', sprite: 'iris', x: 7.5, y: 3.4, solid: true, label: 'Tejedora Iris', dialogueId: 'dlc_iris', glow: true },
      { id: 'yvesper_npc', kind: 'npc', sprite: 'vesper_ow', x: 11.2, y: 5.2, solid: true, label: 'Joven Víspera', dialogueId: 'dlc_young_vesper' },
    ],
    doors: [
      { x: 6, y: 9, w: 4, h: 1, toRoom: 'dlc_grove_silk_hall', toX: 7.5, toY: 1.5, toDir: 'down' },
    ],
  },

  dlc_grove_canopy: {
    id: 'dlc_grove_canopy',
    name: 'Dosel de Seda',
    act: 'CRÓNICA II · INVERNADERO',
    zone: 'grove',
    mapX: 0,
    mapY: 5,
    track: 'dlc_grove',
    ambient: 'leaves',
    floorPattern: 'grove',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openBottom: [6, 9],
      openRight: [4, 6],
      petals: true,
      pillars: [[4, 3], [11, 6]],
    }),
    entities: [
      { id: 'dlc_en_dm_2', kind: 'enemy', sprite: 'dawn_moth_ow', x: 8.0, y: 4.5, enemyId: 'dawn_moth', visibleIf: (f) => !f.dlc_dm2_done, label: 'Polilla Alba' },
      { id: 'dlc_chest_2', kind: 'chest', sprite: 'chest', x: 3.2, y: 2.5, solid: true, label: 'Arcón de seda', dialogueId: 'dlc_chest_seda', interactOnceFlag: 'dlc_chest_2_opened', glow: true },
    ],
    doors: [
      { x: 6, y: 9, w: 4, h: 1, toRoom: 'dlc_grove_west', toX: 7.5, toY: 1.5, toDir: 'down' },
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc_grove_bridge', toX: 1.6, toY: 5.5, toDir: 'right' },
    ],
  },

  dlc_grove_bridge: {
    id: 'dlc_grove_bridge',
    name: 'Puente del Telar',
    act: 'CRÓNICA II · INVERNADERO',
    zone: 'grove',
    mapX: 1,
    mapY: 5,
    track: 'dlc_grove',
    ambient: 'leaves',
    floorPattern: 'grove',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openLeft: [4, 6],
      openTop: [6, 9],
      waterBoxes: [[1, 1, 5, 3], [10, 1, 14, 3]],
      carpetCols: [7, 8],
    }),
    entities: [
      { id: 'dlc_en_sd_2', kind: 'enemy', sprite: 'silk_drifter_ow', x: 8.0, y: 5.5, enemyId: 'silk_drifter', visibleIf: (f) => !f.dlc_sd2_done, label: 'Tejido Errante' },
    ],
    doors: [
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc_grove_canopy', toX: 14.4, toY: 5.5, toDir: 'left' },
      { x: 6, y: 0, w: 4, h: 1, toRoom: 'dlc_aqueduct_entry', toX: 7.5, toY: 8.6, toDir: 'up', requiredFlag: 'dlc_puz_grove_solved', lockedHint: 'Sellado · Toca las campanas en el Telar (Este).' },
    ],
  },

  // ===== ZONA 3: ACUEDUCTO DE MÁRMOL (6 salas) =====
  dlc_aqueduct_entry: {
    id: 'dlc_aqueduct_entry',
    name: 'Cruce del Acueducto',
    act: 'CRÓNICA III · ACUEDUCTO',
    zone: 'aqueduct',
    mapX: 1,
    mapY: 4,
    track: 'dlc_aqueduct',
    ambient: 'dust',
    floorPattern: 'aqueduct',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openBottom: [6, 9],
      openLeft: [4, 6],
      openRight: [4, 6],
      waterBoxes: [[1, 1, 14, 2]],
      mosaic: true,
    }),
    entities: [
      { id: 'belen_npc', kind: 'npc', sprite: 'belen', x: 7.5, y: 4.0, solid: true, label: 'Cronista Belén', dialogueId: 'dlc_belen', glow: true },
      { id: 'dlc_en_ae_1', kind: 'enemy', sprite: 'aqueduct_echo_ow', x: 11.2, y: 5.8, enemyId: 'aqueduct_echo', visibleIf: (f) => !f.dlc_ae1_done, label: 'Eco de Acueducto' },
    ],
    doors: [
      { x: 6, y: 9, w: 4, h: 1, toRoom: 'dlc_grove_bridge', toX: 7.5, toY: 1.5, toDir: 'down' },
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc_aqueduct_west', toX: 14.4, toY: 5.5, toDir: 'left' },
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc_aqueduct_east', toX: 1.6, toY: 5.5, toDir: 'right' },
    ],
  },

  dlc_aqueduct_east: {
    id: 'dlc_aqueduct_east',
    name: 'Conductos de Plata',
    act: 'CRÓNICA III · ACUEDUCTO',
    zone: 'aqueduct',
    mapX: 2,
    mapY: 4,
    track: 'dlc_aqueduct',
    ambient: 'dust',
    floorPattern: 'aqueduct',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openLeft: [4, 6],
      openTop: [6, 9],
      waterBoxes: [[1, 7, 14, 8]],
      pillars: [[4, 3], [11, 3]],
    }),
    entities: [
      { id: 'dlc_chest_3', kind: 'chest', sprite: 'chest', x: 12.2, y: 3.0, solid: true, label: 'Cofre del agua', dialogueId: 'dlc_chest_rocio', interactOnceFlag: 'dlc_chest_3_opened', glow: true },
      { id: 'dlc_en_ae_2', kind: 'enemy', sprite: 'aqueduct_echo_ow', x: 7.5, y: 5.0, enemyId: 'aqueduct_echo', visibleIf: (f) => !f.dlc_ae2_done, label: 'Eco de Acueducto' },
    ],
    doors: [
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc_aqueduct_entry', toX: 14.4, toY: 5.5, toDir: 'left' },
      { x: 6, y: 0, w: 4, h: 1, toRoom: 'dlc_aqueduct_sluice', toX: 7.5, toY: 8.6, toDir: 'up' },
    ],
  },

  dlc_aqueduct_sluice: {
    id: 'dlc_aqueduct_sluice',
    name: 'Sala de las Esclusas',
    act: 'CRÓNICA III · ACUEDUCTO',
    zone: 'aqueduct',
    mapX: 2,
    mapY: 3,
    track: 'puzzle',
    ambient: 'dust',
    floorPattern: 'aqueduct',
    hasPuzzle: true,
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openBottom: [6, 9],
      waterBoxes: [[1, 1, 3, 8], [12, 1, 14, 8]],
      mosaic: true,
    }),
    entities: [
      { id: 'dlc_puz_a_hint', kind: 'prop', sprite: 'mirror', x: 7.5, y: 2.2, solid: true, label: 'Inscripción húmeda', dialogueId: 'dlc_puz_aqueduct_hint', glow: true },
      { id: 'dlc_puz_a_1', kind: 'puzzle_switch', sprite: 'rune_off', x: 7.5, y: 7.2, solid: true, label: 'Esclusa Sur', puzzleId: 'dlc_puz_aqueduct', switchStep: 1, litFlag: 'puz_da_1' },
      { id: 'dlc_puz_a_2', kind: 'puzzle_switch', sprite: 'rune_off', x: 7.5, y: 4.5, solid: true, label: 'Esclusa Norte', puzzleId: 'dlc_puz_aqueduct', switchStep: 2, litFlag: 'puz_da_2' },
      { id: 'dlc_puz_a_3', kind: 'puzzle_switch', sprite: 'rune_off', x: 10.5, y: 5.8, solid: true, label: 'Esclusa Este', puzzleId: 'dlc_puz_aqueduct', switchStep: 3, litFlag: 'puz_da_3' },
    ],
    doors: [
      { x: 6, y: 9, w: 4, h: 1, toRoom: 'dlc_aqueduct_east', toX: 7.5, toY: 1.5, toDir: 'down' },
    ],
  },

  dlc_aqueduct_west: {
    id: 'dlc_aqueduct_west',
    name: 'Banco de la Esclusa',
    act: 'CRÓNICA III · ACUEDUCTO',
    zone: 'aqueduct',
    mapX: 0,
    mapY: 4,
    track: 'dlc_aqueduct',
    ambient: 'dust',
    floorPattern: 'aqueduct',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openRight: [4, 6],
      openLeft: [4, 6],
      openTop: [6, 9],
      carpetCols: [7, 8],
      mosaic: true,
    }),
    entities: [
      { id: 'dlc_bench_3', kind: 'save', sprite: 'bench', x: 7.5, y: 5.5, label: 'Banco de la Esclusa', dialogueId: 'dlc_bench', glow: true },
    ],
    doors: [
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc_aqueduct_entry', toX: 1.6, toY: 5.5, toDir: 'right' },
      { x: 6, y: 0, w: 4, h: 1, toRoom: 'dlc_aqueduct_north', toX: 7.5, toY: 8.6, toDir: 'up' },
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc_vault_bell', toX: 14.4, toY: 5.5, toDir: 'left', requiredFlag: 'has_llave_marmol', lockedHint: 'Cerrado · Resuelve las Esclusas (Llave de Mármol).' },
    ],
  },

  dlc_vault_bell: {
    id: 'dlc_vault_bell',
    name: 'Bóveda del Cisne',
    act: 'SECRETO · ACUEDUCTO',
    zone: 'aqueduct',
    mapX: -1,
    mapY: 4,
    track: 'dlc_boss_secret',
    ambient: 'stars',
    floorPattern: 'aqueduct',
    isSecret: true,
    isBossRoom: true,
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openRight: [4, 6],
      waterBoxes: [[1, 1, 14, 1], [1, 8, 14, 8]],
      mosaic: true,
    }),
    entities: [
      { id: 'niobe_boss', kind: 'enemy', sprite: 'niobe_ow', x: 6.5, y: 5.0, solid: true, enemyId: 'niobe', dialogueId: 'dlc_niobe_intro', visibleIf: (f) => !f.niobe_done, label: 'Níobe · Secreto', glow: true },
    ],
    doors: [
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc_aqueduct_west', toX: 1.6, toY: 5.5, toDir: 'right' },
    ],
  },

  dlc_aqueduct_north: {
    id: 'dlc_aqueduct_north',
    name: 'Escalinata de Espuma',
    act: 'CRÓNICA III · ACUEDUCTO',
    zone: 'aqueduct',
    mapX: 0,
    mapY: 3,
    track: 'dlc_aqueduct',
    ambient: 'dust',
    floorPattern: 'aqueduct',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openBottom: [6, 9],
      openTop: [6, 9],
      carpetCols: [7, 8],
      pillars: [[3, 3], [12, 3], [3, 6], [12, 6]],
    }),
    entities: [
      { id: 'dlc_en_ae_3', kind: 'enemy', sprite: 'aqueduct_echo_ow', x: 7.5, y: 4.8, enemyId: 'aqueduct_echo', visibleIf: (f) => !f.dlc_ae3_done, label: 'Eco de Acueducto' },
    ],
    doors: [
      { x: 6, y: 9, w: 4, h: 1, toRoom: 'dlc_aqueduct_west', toX: 7.5, toY: 1.5, toDir: 'down' },
      { x: 6, y: 0, w: 4, h: 1, toRoom: 'dlc_spire_base', toX: 7.5, toY: 8.6, toDir: 'up' },
    ],
  },

  // ===== ZONA 4: TORRE DEL JURAMENTO (6 salas) =====
  dlc_spire_base: {
    id: 'dlc_spire_base',
    name: 'Base de la Torre',
    act: 'CRÓNICA IV · TORRE',
    zone: 'spire',
    mapX: 0,
    mapY: 2,
    track: 'clock',
    ambient: 'ash',
    floorPattern: 'spire',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openBottom: [6, 9],
      openLeft: [4, 6],
      openRight: [4, 6],
      mosaic: true,
      pillars: [[4, 2], [11, 2]],
    }),
    entities: [
      { id: 'ychronos_npc', kind: 'npc', sprite: 'chronos_ow', x: 5.0, y: 3.4, solid: true, label: 'Joven Cronos', dialogueId: 'dlc_young_chronos' },
      { id: 'dlc_en_ak_1', kind: 'enemy', sprite: 'ash_knight_ow', x: 10.5, y: 5.2, enemyId: 'ash_knight', visibleIf: (f) => !f.dlc_ak1_done, label: 'Caballero Cenizo' },
    ],
    doors: [
      { x: 6, y: 9, w: 4, h: 1, toRoom: 'dlc_aqueduct_north', toX: 7.5, toY: 1.5, toDir: 'down' },
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc_spire_west', toX: 14.4, toY: 5.5, toDir: 'left' },
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc_spire_east', toX: 1.6, toY: 5.5, toDir: 'right' },
    ],
  },

  dlc_spire_east: {
    id: 'dlc_spire_east',
    name: 'Reloj del Juramento',
    act: 'CRÓNICA IV · TORRE',
    zone: 'spire',
    mapX: 1,
    mapY: 2,
    track: 'puzzle',
    ambient: 'ash',
    floorPattern: 'spire',
    hasPuzzle: true,
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openLeft: [4, 6],
      openRight: [4, 6],
      mosaic: true,
    }),
    entities: [
      { id: 'dlc_puz_s_hint', kind: 'prop', sprite: 'mirror', x: 7.5, y: 2.2, solid: true, label: 'Reloj antiguo', dialogueId: 'dlc_puz_spire_hint', glow: true },
      { id: 'dlc_puz_s_1', kind: 'puzzle_switch', sprite: 'rune_off', x: 4.5, y: 5.8, solid: true, label: 'Campana Oeste', puzzleId: 'dlc_puz_spire', switchStep: 1, litFlag: 'puz_ds_1' },
      { id: 'dlc_puz_s_2', kind: 'puzzle_switch', sprite: 'rune_off', x: 10.5, y: 5.8, solid: true, label: 'Campana Este', puzzleId: 'dlc_puz_spire', switchStep: 2, litFlag: 'puz_ds_2' },
      { id: 'dlc_puz_s_3', kind: 'puzzle_switch', sprite: 'rune_off', x: 7.5, y: 4.0, solid: true, label: 'Campana Norte', puzzleId: 'dlc_puz_spire', switchStep: 3, litFlag: 'puz_ds_3' },
    ],
    doors: [
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc_spire_base', toX: 14.4, toY: 5.5, toDir: 'left' },
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc_abyss_echo', toX: 1.6, toY: 5.5, toDir: 'right', requiredFlag: 'dlc_puz_spire_solved', lockedHint: 'Sellado · Despierta el Reloj Antiguo (I → II → III).' },
    ],
  },

  dlc_abyss_echo: {
    id: 'dlc_abyss_echo',
    name: 'Abismo Primordial',
    act: 'SECRETO · TORRE',
    zone: 'spire',
    mapX: 2,
    mapY: 2,
    track: 'dlc_boss_final',
    ambient: 'stars',
    floorPattern: 'spire',
    isSecret: true,
    isBossRoom: true,
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openLeft: [4, 6],
      waterBoxes: [[1, 1, 14, 1], [1, 8, 14, 8]],
    }),
    entities: [
      { id: 'primordial_boss', kind: 'enemy', sprite: 'primordial_ow', x: 9.5, y: 5.0, solid: true, enemyId: 'primordial', dialogueId: 'dlc_primordial_intro', visibleIf: (f) => !f.primordial_done, label: 'Sombra Primordial', glow: true },
    ],
    doors: [
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc_spire_east', toX: 14.4, toY: 5.5, toDir: 'left' },
    ],
  },

  dlc_spire_west: {
    id: 'dlc_spire_west',
    name: 'Vigilia de Mármol',
    act: 'CRÓNICA IV · TORRE',
    zone: 'spire',
    mapX: -1,
    mapY: 2,
    track: 'sanctuary',
    ambient: 'ash',
    floorPattern: 'spire',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openRight: [4, 6],
      openTop: [6, 9],
      carpetCols: [7, 8],
    }),
    entities: [
      { id: 'dlc_bench_4', kind: 'save', sprite: 'bench', x: 7.5, y: 5.5, label: 'Banco de la Vigilia', dialogueId: 'dlc_bench', glow: true },
    ],
    doors: [
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc_spire_base', toX: 1.6, toY: 5.5, toDir: 'right' },
      { x: 6, y: 0, w: 4, h: 1, toRoom: 'dlc_spire_steps', toX: 7.5, toY: 8.6, toDir: 'up' },
    ],
  },

  dlc_spire_steps: {
    id: 'dlc_spire_steps',
    name: 'Almenas del Alba',
    act: 'CRÓNICA IV · TORRE',
    zone: 'spire',
    mapX: -1,
    mapY: 1,
    track: 'sanctuary',
    ambient: 'ash',
    floorPattern: 'spire',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openBottom: [6, 9],
      openRight: [4, 6],
      carpetRows: [4, 6],
      pillars: [[4, 2], [11, 2]],
    }),
    entities: [
      { id: 'dlc_lore_3_prop', kind: 'prop', sprite: 'mirror', x: 4.5, y: 3.4, solid: true, label: 'Susurro grabado', dialogueId: 'dlc_lore_3', glow: true },
      { id: 'dlc_en_ak_2', kind: 'enemy', sprite: 'ash_knight_ow', x: 10.5, y: 5.2, enemyId: 'ash_knight', visibleIf: (f) => !f.dlc_ak2_done, label: 'Caballero Cenizo' },
    ],
    doors: [
      { x: 6, y: 9, w: 4, h: 1, toRoom: 'dlc_spire_west', toX: 7.5, toY: 1.5, toDir: 'down' },
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc_spire_throne', toX: 1.6, toY: 5.5, toDir: 'right' },
    ],
  },

  dlc_spire_throne: {
    id: 'dlc_spire_throne',
    name: 'Trono del Alba',
    act: 'FINAL · REINO ANTIGUO',
    zone: 'spire',
    mapX: 0,
    mapY: 1,
    track: 'dlc_boss_final',
    ambient: 'stars',
    floorPattern: 'spire',
    isBossRoom: true,
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openLeft: [4, 6],
      carpetCols: [7, 8],
      mosaic: true,
      pillars: [[3, 2], [12, 2], [3, 7], [12, 7]],
    }),
    entities: [
      { id: 'heraldo_boss', kind: 'enemy', sprite: 'heraldo_ow', x: 9.5, y: 4.6, solid: true, enemyId: 'heraldo_silencio', dialogueId: 'dlc_heraldo_intro', visibleIf: (f) => !f.heraldo_done, label: 'Heraldo del Silencio', glow: true },
      { id: 'dlc_throne_lamp1', kind: 'lantern', sprite: 'lantern_prop', x: 6.0, y: 2.2, glow: true },
      { id: 'dlc_throne_lamp2', kind: 'lantern', sprite: 'lantern_prop', x: 11.0, y: 2.2, glow: true },
    ],
    doors: [
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc_spire_steps', toX: 14.4, toY: 5.5, toDir: 'left' },
    ],
  },
};
