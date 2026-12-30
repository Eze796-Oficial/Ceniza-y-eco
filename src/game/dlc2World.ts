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

export const DLC2_ROOMS: Record<string, RoomDef> = {
  // ===== ZONA 1: CATACUMBAS DE TINTA (5 salas) =====
  dlc2_ink_gate: {
    id: 'dlc2_ink_gate',
    name: 'Puerta de Tinta',
    act: 'CRÓNICA II · CATACUMBAS',
    zone: 'catacombs',
    mapX: 0,
    mapY: 8,
    track: 'dlc2_catacombs',
    ambient: 'ash',
    floorPattern: 'catacombs',
    lightRadius: 215,
    introDialogueId: 'dlc2_intro',
    introOnceFlag: 'dlc2_intro_seen',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openTop: [6, 9],
      openLeft: [4, 6],
      openRight: [4, 6],
      carpetCols: [7, 8],
      pillars: [
        [3, 2],
        [12, 2],
        [3, 7],
        [12, 7],
      ],
      mosaic: true,
    }),
    entities: [
      {
        id: 'dlc2_bench_1',
        kind: 'save',
        sprite: 'bench',
        x: 10.6,
        y: 6.2,
        label: 'Farol de Tinta',
        dialogueId: 'dlc2_bench',
        glow: true,
      },
      {
        id: 'vega_npc',
        kind: 'npc',
        sprite: 'vega',
        x: 7.5,
        y: 3.4,
        solid: true,
        label: 'Vega',
        dialogueId: 'dlc2_vega',
        glow: true,
      },
      { id: 'dlc2_lamp_1', kind: 'lantern', sprite: 'lantern_prop', x: 5.2, y: 2.2, glow: true },
      { id: 'dlc2_lamp_2', kind: 'lantern', sprite: 'lantern_prop', x: 9.8, y: 2.2, glow: true },
    ],
    doors: [
      { x: 6, y: 0, w: 4, h: 1, toRoom: 'dlc2_cat_hall', toX: 7.5, toY: 8.5, toDir: 'up' },
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc2_cat_west', toX: 14.3, toY: 5.5, toDir: 'left' },
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc2_cat_east', toX: 1.7, toY: 5.5, toDir: 'right' },
    ],
  },

  dlc2_cat_west: {
    id: 'dlc2_cat_west',
    name: 'Galería de Manchas',
    act: 'CRÓNICA II · CATACUMBAS',
    zone: 'catacombs',
    mapX: -1,
    mapY: 8,
    track: 'dlc2_catacombs',
    ambient: 'ash',
    floorPattern: 'catacombs',
    lightRadius: 205,
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openLeft: [4, 6],
      openRight: [4, 6],
      waterBoxes: [[1, 1, 4, 2]],
      pillars: [
        [9, 2],
        [9, 7],
      ],
      mosaic: true,
    }),
    entities: [
      {
        id: 'dlc2_cat_hint',
        kind: 'prop',
        sprite: 'mirror',
        x: 3.4,
        y: 3.4,
        solid: true,
        label: 'Inscripción',
        dialogueId: 'dlc2_puz_cat_hint',
        glow: true,
      },
      {
        id: 'dlc2_chest_1',
        kind: 'chest',
        sprite: 'chest',
        x: 2.2,
        y: 7.5,
        solid: true,
        label: 'Arca de Tinta',
        dialogueId: 'dlc2_chest_tinta',
        interactOnceFlag: 'dlc2_chest_1_opened',
        glow: true,
      },
      {
        id: 'dlc2_en_ih_1',
        kind: 'enemy',
        sprite: 'ink_hound_ow',
        x: 10.6,
        y: 5.2,
        enemyId: 'ink_hound',
        visibleIf: (f) => !f.dlc2_ih1_done,
        label: 'Sabueso de Tinta',
      },
    ],
    doors: [
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc2_cat_ossuary', toX: 14.3, toY: 5.5, toDir: 'left' },
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc2_ink_gate', toX: 1.7, toY: 5.5, toDir: 'right' },
    ],
  },

  dlc2_cat_east: {
    id: 'dlc2_cat_east',
    name: 'Cripta de los Sellos',
    act: 'CRÓNICA II · CATACUMBAS',
    zone: 'catacombs',
    mapX: 1,
    mapY: 8,
    track: 'puzzle',
    ambient: 'dust',
    floorPattern: 'catacombs',
    lightRadius: 215,
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openTop: [6, 9],
      openLeft: [4, 6],
      carpetRows: [4, 6],
      pillars: [
        [6, 2],
        [10, 2],
        [6, 7],
        [10, 7],
      ],
    }),
    entities: [
      {
        id: 'dlc2_puz_c1',
        kind: 'puzzle_switch',
        sprite: 'rune_stone',
        x: 4.5,
        y: 3.0,
        solid: true,
        label: 'Sello Oeste',
        puzzleId: 'dlc2_puz_catacombs',
        switchStep: 1,
        litFlag: 'puz_d2c_1',
        glow: true,
      },
      {
        id: 'dlc2_puz_c2',
        kind: 'puzzle_switch',
        sprite: 'rune_stone',
        x: 8.5,
        y: 3.0,
        solid: true,
        label: 'Sello Centro',
        puzzleId: 'dlc2_puz_catacombs',
        switchStep: 2,
        litFlag: 'puz_d2c_2',
        glow: true,
      },
      {
        id: 'dlc2_puz_c3',
        kind: 'puzzle_switch',
        sprite: 'rune_stone',
        x: 12.5,
        y: 3.0,
        solid: true,
        label: 'Sello Este',
        puzzleId: 'dlc2_puz_catacombs',
        switchStep: 3,
        litFlag: 'puz_d2c_3',
        glow: true,
      },
      {
        id: 'dlc2_en_pw_1',
        kind: 'enemy',
        sprite: 'page_wisp_ow',
        x: 10.5,
        y: 6.4,
        enemyId: 'page_wisp',
        visibleIf: (f) => !f.dlc2_pw1_done,
        label: 'Folio Errante',
      },
    ],
    doors: [
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc2_ink_gate', toX: 14.3, toY: 5.5, toDir: 'left' },
      { x: 6, y: 0, w: 4, h: 1, toRoom: 'dlc2_cat_cistern', toX: 7.5, toY: 8.5, toDir: 'up' },
    ],
  },

  dlc2_cat_hall: {
    id: 'dlc2_cat_hall',
    name: 'Antesala del Eclipse',
    act: 'CRÓNICA II · CATACUMBAS',
    zone: 'catacombs',
    mapX: 0,
    mapY: 7,
    track: 'dlc2_catacombs',
    ambient: 'ash',
    floorPattern: 'catacombs',
    lightRadius: 210,
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openBottom: [6, 9],
      openTop: [6, 9],
      crackedLeft: [4, 6],
      carpetCols: [7, 8],
      pillars: [
        [3, 2],
        [12, 2],
        [3, 7],
        [12, 7],
      ],
      mosaic: true,
    }),
    entities: [
      {
        id: 'dlc2_en_ih_2',
        kind: 'enemy',
        sprite: 'ink_hound_ow',
        x: 7.5,
        y: 4.8,
        enemyId: 'ink_hound',
        visibleIf: (f) => !f.dlc2_ih2_done,
        label: 'Sabueso de Tinta',
      },
      { id: 'dlc2_hall_lamp1', kind: 'lantern', sprite: 'lantern_prop', x: 5.0, y: 1.8, glow: true },
      { id: 'dlc2_hall_lamp2', kind: 'lantern', sprite: 'lantern_prop', x: 10.0, y: 1.8, glow: true },
    ],
    doors: [
      { x: 6, y: 9, w: 4, h: 1, toRoom: 'dlc2_ink_gate', toX: 7.5, toY: 1.6, toDir: 'down' },
      {
        x: 6,
        y: 0,
        w: 4,
        h: 1,
        toRoom: 'dlc2_obs_gate',
        toX: 7.5,
        toY: 8.5,
        toDir: 'up',
        requiredFlag: 'has_llave_tinta',
        lockedHint: 'Necesitas la Llave de Tinta de la Cripta de los Sellos.',
      },
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc2_velox_crypt', toX: 14.3, toY: 5.5, toDir: 'left', secret: true },
    ],
  },

  dlc2_velox_crypt: {
    id: 'dlc2_velox_crypt',
    name: 'Santuario del Relámpago',
    act: 'SECRETO · CATACUMBAS',
    zone: 'catacombs',
    mapX: -1,
    mapY: 7,
    track: 'boss_velox',
    ambient: 'sparks',
    floorPattern: 'catacombs',
    isSecret: true,
    isBossRoom: true,
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openRight: [4, 6],
      mosaic: true,
      pillars: [
        [4, 2],
        [4, 7],
        [11, 2],
        [11, 7],
      ],
    }),
    entities: [
      {
        id: 'velox_boss',
        kind: 'enemy',
        sprite: 'velox_ow',
        x: 6.4,
        y: 5.0,
        solid: true,
        enemyId: 'velox',
        dialogueId: 'dlc2_velox_intro',
        visibleIf: (f) => !f.velox_done,
        label: 'Vélox · Secreto',
        glow: true,
      },
      { id: 'dlc2_velox_lamp', kind: 'lantern', sprite: 'lantern_prop', x: 6.4, y: 2.2, glow: true },
    ],
    doors: [
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc2_cat_hall', toX: 1.7, toY: 5.5, toDir: 'right' },
    ],
  },

  // ===== ZONA 2: OBSERVATORIO ROTO (5 salas) =====
  dlc2_obs_gate: {
    id: 'dlc2_obs_gate',
    name: 'Observatorio Roto',
    act: 'CRÓNICA II · OBSERVATORIO',
    zone: 'observatory',
    mapX: 0,
    mapY: 6,
    track: 'dlc2_observatory',
    ambient: 'stars',
    floorPattern: 'observatory',
    lightRadius: 235,
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openBottom: [6, 9],
      openTop: [6, 9],
      openLeft: [4, 6],
      openRight: [4, 6],
      mosaic: true,
      pillars: [
        [3, 2],
        [12, 2],
        [3, 7],
        [12, 7],
      ],
    }),
    entities: [
      {
        id: 'dlc2_bench_2',
        kind: 'save',
        sprite: 'bench',
        x: 10.6,
        y: 6.8,
        label: 'Farol Estelar',
        dialogueId: 'dlc2_bench',
        glow: true,
      },
      {
        id: 'bardo_tinta_npc',
        kind: 'npc',
        sprite: 'bardo_tinta',
        x: 5.4,
        y: 3.4,
        solid: true,
        label: 'Bardo Tinta',
        dialogueId: 'dlc2_bardo',
        glow: true,
      },
    ],
    doors: [
      { x: 6, y: 9, w: 4, h: 1, toRoom: 'dlc2_cat_hall', toX: 7.5, toY: 1.6, toDir: 'down' },
      { x: 6, y: 0, w: 4, h: 1, toRoom: 'dlc2_obs_bridge', toX: 7.5, toY: 8.5, toDir: 'up' },
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc2_obs_mirror', toX: 14.3, toY: 5.5, toDir: 'left' },
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc2_obs_lens', toX: 1.7, toY: 5.5, toDir: 'right' },
    ],
  },

  dlc2_obs_mirror: {
    id: 'dlc2_obs_mirror',
    name: 'Sala de los Espejos',
    act: 'CRÓNICA II · OBSERVATORIO',
    zone: 'observatory',
    mapX: -1,
    mapY: 6,
    track: 'dlc2_observatory',
    ambient: 'stars',
    floorPattern: 'observatory',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openLeft: [4, 6],
      openRight: [4, 6],
      waterBoxes: [
        [2, 2, 5, 3],
        [2, 6, 5, 7],
      ],
      mosaic: true,
    }),
    entities: [
      {
        id: 'dlc2_obs_hint',
        kind: 'prop',
        sprite: 'mirror',
        x: 7.5,
        y: 2.3,
        solid: true,
        label: 'Espejo Lunar',
        dialogueId: 'dlc2_puz_obs_hint',
        glow: true,
      },
      {
        id: 'dlc2_chest_2',
        kind: 'chest',
        sprite: 'chest',
        x: 7.5,
        y: 7.6,
        solid: true,
        label: 'Arca Lunar',
        dialogueId: 'dlc2_chest_polvo',
        interactOnceFlag: 'dlc2_chest_2_opened',
        glow: true,
      },
      {
        id: 'dlc2_en_ms_1',
        kind: 'enemy',
        sprite: 'mirror_shade_ow',
        x: 11.2,
        y: 5.0,
        enemyId: 'mirror_shade',
        visibleIf: (f) => !f.dlc2_ms1_done,
        label: 'Reflejo Partido',
      },
    ],
    doors: [
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc2_obs_balcony', toX: 14.3, toY: 5.5, toDir: 'left' },
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc2_obs_gate', toX: 1.7, toY: 5.5, toDir: 'right' },
    ],
  },

  dlc2_obs_lens: {
    id: 'dlc2_obs_lens',
    name: 'Lentes de Plata',
    act: 'CRÓNICA II · OBSERVATORIO',
    zone: 'observatory',
    mapX: 1,
    mapY: 6,
    track: 'puzzle',
    ambient: 'stars',
    floorPattern: 'observatory',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openLeft: [4, 6],
      mosaic: true,
      pillars: [
        [6, 5],
        [10, 5],
      ],
    }),
    entities: [
      {
        id: 'dlc2_puz_o1',
        kind: 'puzzle_switch',
        sprite: 'rune_stone',
        x: 8.0,
        y: 7.6,
        solid: true,
        label: 'Espejo Sur',
        puzzleId: 'dlc2_puz_observatory',
        switchStep: 1,
        litFlag: 'puz_d2o_1',
        glow: true,
      },
      {
        id: 'dlc2_puz_o2',
        kind: 'puzzle_switch',
        sprite: 'rune_stone',
        x: 8.0,
        y: 2.3,
        solid: true,
        label: 'Espejo Norte',
        puzzleId: 'dlc2_puz_observatory',
        switchStep: 2,
        litFlag: 'puz_d2o_2',
        glow: true,
      },
      {
        id: 'dlc2_puz_o3',
        kind: 'puzzle_switch',
        sprite: 'rune_stone',
        x: 13.0,
        y: 5.0,
        solid: true,
        label: 'Espejo Este',
        puzzleId: 'dlc2_puz_observatory',
        switchStep: 3,
        litFlag: 'puz_d2o_3',
        glow: true,
      },
      {
        id: 'dlc2_en_pw_2',
        kind: 'enemy',
        sprite: 'page_wisp_ow',
        x: 4.5,
        y: 4.8,
        enemyId: 'page_wisp',
        visibleIf: (f) => !f.dlc2_pw2_done,
        label: 'Folio Errante',
      },
    ],
    doors: [
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc2_obs_gate', toX: 14.3, toY: 5.5, toDir: 'left' },
    ],
  },

  dlc2_obs_bridge: {
    id: 'dlc2_obs_bridge',
    name: 'Puente de Constelaciones',
    act: 'CRÓNICA II · OBSERVATORIO',
    zone: 'observatory',
    mapX: 0,
    mapY: 5,
    track: 'dlc2_observatory',
    ambient: 'stars',
    floorPattern: 'observatory',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openBottom: [6, 9],
      openTop: [6, 9],
      crackedRight: [4, 6],
      carpetCols: [7, 8],
      waterBoxes: [
        [1, 1, 3, 8],
        [12, 1, 14, 2],
        [12, 7, 14, 8],
      ],
    }),
    entities: [
      {
        id: 'oraculo_lira_npc',
        kind: 'npc',
        sprite: 'oraculo_lira',
        x: 5.2,
        y: 3.3,
        solid: true,
        label: 'Oráculo del Cielo',
        dialogueId: 'dlc2_oraculo',
        glow: true,
      },
      {
        id: 'dlc2_en_ms_2',
        kind: 'enemy',
        sprite: 'mirror_shade_ow',
        x: 8.5,
        y: 5.4,
        enemyId: 'mirror_shade',
        visibleIf: (f) => !f.dlc2_ms2_done,
        label: 'Reflejo Partido',
      },
    ],
    doors: [
      { x: 6, y: 9, w: 4, h: 1, toRoom: 'dlc2_obs_gate', toX: 7.5, toY: 1.6, toDir: 'down' },
      { x: 6, y: 0, w: 4, h: 1, toRoom: 'dlc2_lib_atrium', toX: 7.5, toY: 8.5, toDir: 'up' },
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc2_astrea_sanctum', toX: 1.7, toY: 5.5, toDir: 'right', secret: true },
    ],
  },

  dlc2_astrea_sanctum: {
    id: 'dlc2_astrea_sanctum',
    name: 'Cripta Lunar',
    act: 'SECRETO · OBSERVATORIO',
    zone: 'observatory',
    mapX: 1,
    mapY: 5,
    track: 'boss_astrea',
    ambient: 'stars',
    floorPattern: 'observatory',
    isSecret: true,
    isBossRoom: true,
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openLeft: [4, 6],
      mosaic: true,
      pillars: [
        [4, 2],
        [4, 7],
        [11, 2],
        [11, 7],
      ],
    }),
    entities: [
      {
        id: 'astrea_boss',
        kind: 'enemy',
        sprite: 'astrea_ow',
        x: 9.2,
        y: 5.0,
        solid: true,
        enemyId: 'astrea',
        dialogueId: 'dlc2_astrea_intro',
        visibleIf: (f) => !f.astrea_done,
        label: 'Astrea · Secreto',
        glow: true,
      },
      { id: 'dlc2_astrea_lamp', kind: 'lantern', sprite: 'lantern_prop', x: 9.2, y: 2.2, glow: true },
    ],
    doors: [
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc2_obs_bridge', toX: 14.3, toY: 5.5, toDir: 'left' },
    ],
  },

  // ===== ZONA 3: BIBLIOTECA DEL VACÍO (5 salas) =====
  dlc2_lib_atrium: {
    id: 'dlc2_lib_atrium',
    name: 'Biblioteca del Vacío',
    act: 'CRÓNICA II · BIBLIOTECA',
    zone: 'library',
    mapX: 0,
    mapY: 4,
    track: 'dlc2_library',
    ambient: 'dust',
    floorPattern: 'library',
    lightRadius: 215,
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openBottom: [6, 9],
      openTop: [6, 9],
      openLeft: [4, 6],
      openRight: [4, 6],
      carpetCols: [7, 8],
      pillars: [
        [3, 2],
        [12, 2],
        [3, 7],
        [12, 7],
      ],
    }),
    entities: [
      {
        id: 'dlc2_bench_3',
        kind: 'save',
        sprite: 'bench',
        x: 10.6,
        y: 6.4,
        label: 'Farol del Atrio',
        dialogueId: 'dlc2_bench',
        glow: true,
      },
      {
        id: 'escriba_ciego_npc',
        kind: 'npc',
        sprite: 'escriba_ciego',
        x: 5.2,
        y: 3.4,
        solid: true,
        label: 'Escriba Ciego',
        dialogueId: 'dlc2_escriba_ciego',
        glow: true,
      },
    ],
    doors: [
      { x: 6, y: 9, w: 4, h: 1, toRoom: 'dlc2_obs_bridge', toX: 7.5, toY: 1.6, toDir: 'down' },
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc2_lib_stacks', toX: 14.3, toY: 5.5, toDir: 'left' },
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc2_lib_lecterns', toX: 1.7, toY: 5.5, toDir: 'right' },
      {
        x: 6,
        y: 0,
        w: 4,
        h: 1,
        toRoom: 'dlc2_lib_gallery',
        toX: 7.5,
        toY: 8.5,
        toDir: 'up',
        requiredFlag: 'has_llave_eclipse',
        lockedHint: 'La galería del Códice Cero exige la Llave del Eclipse.',
      },
    ],
  },

  dlc2_lib_stacks: {
    id: 'dlc2_lib_stacks',
    name: 'Estantes del Silencio',
    act: 'CRÓNICA II · BIBLIOTECA',
    zone: 'library',
    mapX: -1,
    mapY: 4,
    track: 'dlc2_library',
    ambient: 'dust',
    floorPattern: 'library',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openLeft: [4, 6],
      openRight: [4, 6],
      pillars: [
        [4, 2],
        [4, 3],
        [4, 6],
        [4, 7],
        [9, 2],
        [9, 7],
      ],
      petals: true,
    }),
    entities: [
      {
        id: 'dlc2_chest_3',
        kind: 'chest',
        sprite: 'chest',
        x: 2.0,
        y: 2.2,
        solid: true,
        label: 'Arca del Tintero',
        dialogueId: 'dlc2_chest_tintero',
        interactOnceFlag: 'dlc2_chest_3_opened',
        glow: true,
      },
      {
        id: 'dlc2_en_qk_1',
        kind: 'enemy',
        sprite: 'quill_knight_ow',
        x: 11.0,
        y: 5.2,
        enemyId: 'quill_knight',
        visibleIf: (f) => !f.dlc2_qk1_done,
        label: 'Pluma de Ébano',
      },
    ],
    doors: [
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc2_lib_scriptorium', toX: 14.3, toY: 5.5, toDir: 'left' },
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc2_lib_atrium', toX: 1.7, toY: 5.5, toDir: 'right' },
    ],
  },

  dlc2_lib_lecterns: {
    id: 'dlc2_lib_lecterns',
    name: 'Atriles del Eclipse',
    act: 'CRÓNICA II · BIBLIOTECA',
    zone: 'library',
    mapX: 1,
    mapY: 4,
    track: 'puzzle',
    ambient: 'dust',
    floorPattern: 'library',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openLeft: [4, 6],
      mosaic: true,
      pillars: [
        [6, 7],
        [10, 7],
      ],
    }),
    entities: [
      {
        id: 'dlc2_lib_hint',
        kind: 'prop',
        sprite: 'mirror',
        x: 8.0,
        y: 7.4,
        solid: true,
        label: 'Atril Antiguo',
        dialogueId: 'dlc2_puz_lib_hint',
        glow: true,
      },
      {
        id: 'dlc2_puz_l1',
        kind: 'puzzle_switch',
        sprite: 'rune_stone',
        x: 4.5,
        y: 2.8,
        solid: true,
        label: 'Atril Izquierdo',
        puzzleId: 'dlc2_puz_library',
        switchStep: 1,
        litFlag: 'puz_d2l_1',
        glow: true,
      },
      {
        id: 'dlc2_puz_l2',
        kind: 'puzzle_switch',
        sprite: 'rune_stone',
        x: 12.5,
        y: 2.8,
        solid: true,
        label: 'Atril Derecho',
        puzzleId: 'dlc2_puz_library',
        switchStep: 2,
        litFlag: 'puz_d2l_2',
        glow: true,
      },
      {
        id: 'dlc2_puz_l3',
        kind: 'puzzle_switch',
        sprite: 'rune_stone',
        x: 8.5,
        y: 2.8,
        solid: true,
        label: 'Atril Centro',
        puzzleId: 'dlc2_puz_library',
        switchStep: 3,
        litFlag: 'puz_d2l_3',
        glow: true,
      },
      {
        id: 'dlc2_en_qk_2',
        kind: 'enemy',
        sprite: 'quill_knight_ow',
        x: 9.8,
        y: 5.4,
        enemyId: 'quill_knight',
        visibleIf: (f) => !f.dlc2_qk2_done,
        label: 'Pluma de Ébano',
      },
    ],
    doors: [
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc2_lib_atrium', toX: 14.3, toY: 5.5, toDir: 'left' },
    ],
  },

  dlc2_lib_gallery: {
    id: 'dlc2_lib_gallery',
    name: 'Pasillo de las Firmas',
    act: 'CRÓNICA II · BIBLIOTECA',
    zone: 'library',
    mapX: 0,
    mapY: 3,
    track: 'dlc2_library',
    ambient: 'ash',
    floorPattern: 'library',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openBottom: [6, 9],
      openTop: [6, 9],
      openRight: [4, 6],
      carpetCols: [7, 8],
      pillars: [
        [4, 2],
        [11, 2],
        [4, 7],
        [11, 7],
      ],
    }),
    entities: [
      {
        id: 'dlc2_en_qk_3',
        kind: 'enemy',
        sprite: 'quill_knight_ow',
        x: 6.2,
        y: 4.8,
        enemyId: 'quill_knight',
        visibleIf: (f) => !f.dlc2_qk3_done,
        label: 'Pluma de Ébano',
      },
      {
        id: 'dlc2_en_ms_3',
        kind: 'enemy',
        sprite: 'mirror_shade_ow',
        x: 9.8,
        y: 4.8,
        enemyId: 'mirror_shade',
        visibleIf: (f) => !f.dlc2_ms3_done,
        label: 'Reflejo Partido',
      },
      { id: 'dlc2_gal_lamp1', kind: 'lantern', sprite: 'lantern_prop', x: 5.0, y: 1.8, glow: true },
      { id: 'dlc2_gal_lamp2', kind: 'lantern', sprite: 'lantern_prop', x: 10.0, y: 1.8, glow: true },
    ],
    doors: [
      { x: 6, y: 9, w: 4, h: 1, toRoom: 'dlc2_lib_atrium', toX: 7.5, toY: 1.6, toDir: 'down' },
      { x: 6, y: 0, w: 4, h: 1, toRoom: 'dlc2_codex_throne', toX: 7.5, toY: 8.4, toDir: 'up' },
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc2_lib_vault', toX: 1.7, toY: 5.5, toDir: 'right' },
    ],
  },

  dlc2_codex_throne: {
    id: 'dlc2_codex_throne',
    name: 'Códice Cero',
    act: 'FINAL · ARCHIVO',
    zone: 'library',
    mapX: 0,
    mapY: 2,
    track: 'boss_archivista',
    ambient: 'stars',
    floorPattern: 'library',
    isBossRoom: true,
    lightRadius: 245,
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openBottom: [6, 9],
      carpetCols: [7, 8],
      mosaic: true,
      pillars: [
        [2, 2],
        [13, 2],
        [2, 7],
        [13, 7],
      ],
    }),
    entities: [
      {
        id: 'archivista_boss',
        kind: 'enemy',
        sprite: 'archivista_ow',
        x: 7.5,
        y: 3.4,
        solid: true,
        enemyId: 'archivista',
        dialogueId: 'dlc2_archivista_intro',
        visibleIf: (f) => !f.archivista_done,
        label: 'Archivista Nulo',
        glow: true,
      },
      { id: 'dlc2_throne_l1', kind: 'lantern', sprite: 'lantern_prop', x: 4.5, y: 2.2, glow: true },
      { id: 'dlc2_throne_l2', kind: 'lantern', sprite: 'lantern_prop', x: 10.5, y: 2.2, glow: true },
    ],
    doors: [
      { x: 6, y: 9, w: 4, h: 1, toRoom: 'dlc2_lib_gallery', toX: 7.5, toY: 1.6, toDir: 'down' },
    ],
  },

  // ===== 5 SALAS ADICIONALES (TOTAL DLC II: 20 SALAS) =====
  dlc2_cat_ossuary: {
    id: 'dlc2_cat_ossuary',
    name: 'Osario de Tinta',
    act: 'CRÓNICA II · CATACUMBAS',
    zone: 'catacombs',
    mapX: -2,
    mapY: 8,
    track: 'dlc2_catacombs',
    ambient: 'ash',
    floorPattern: 'catacombs',
    lightRadius: 215,
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openRight: [4, 6],
      carpetRows: [4, 6],
      pillars: [
        [4, 2],
        [4, 7],
        [10, 2],
        [10, 7],
      ],
    }),
    entities: [
      {
        id: 'caligrafo_npc',
        kind: 'npc',
        sprite: 'caligrafo',
        x: 6.4,
        y: 4.9,
        solid: true,
        label: 'Calígrafo de Ceniza',
        dialogueId: 'dlc2_caligrafo',
        glow: true,
      },
      { id: 'dlc2_oss_lamp', kind: 'lantern', sprite: 'lantern_prop', x: 3.4, y: 2.4, glow: true },
    ],
    doors: [
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc2_cat_west', toX: 1.7, toY: 5.5, toDir: 'right' },
    ],
  },

  dlc2_cat_cistern: {
    id: 'dlc2_cat_cistern',
    name: 'Cisterna Negra',
    act: 'CRÓNICA II · CATACUMBAS',
    zone: 'catacombs',
    mapX: 1,
    mapY: 7,
    track: 'dlc2_catacombs',
    ambient: 'dust',
    floorPattern: 'catacombs',
    lightRadius: 210,
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openBottom: [6, 9],
      waterBoxes: [
        [2, 2, 5, 4],
        [10, 2, 13, 4],
      ],
      mosaic: true,
    }),
    entities: [
      {
        id: 'dlc2_cistern_lore',
        kind: 'prop',
        sprite: 'mirror',
        x: 7.5,
        y: 2.4,
        solid: true,
        label: 'Estela de Agua',
        dialogueId: 'dlc2_lore_cistern',
        glow: true,
      },
      {
        id: 'dlc2_en_ih_3',
        kind: 'enemy',
        sprite: 'ink_hound_ow',
        x: 7.5,
        y: 5.6,
        enemyId: 'ink_hound',
        visibleIf: (f) => !f.dlc2_ih3_done,
        label: 'Sabueso de Tinta',
      },
    ],
    doors: [
      { x: 6, y: 9, w: 4, h: 1, toRoom: 'dlc2_cat_east', toX: 7.5, toY: 1.6, toDir: 'down' },
    ],
  },

  dlc2_obs_balcony: {
    id: 'dlc2_obs_balcony',
    name: 'Balcón de Plata',
    act: 'CRÓNICA II · OBSERVATORIO',
    zone: 'observatory',
    mapX: -2,
    mapY: 6,
    track: 'dlc2_observatory',
    ambient: 'stars',
    floorPattern: 'observatory',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openRight: [4, 6],
      mosaic: true,
      pillars: [
        [5, 2],
        [5, 7],
      ],
    }),
    entities: [
      {
        id: 'dlc2_chest_4',
        kind: 'chest',
        sprite: 'chest',
        x: 2.6,
        y: 5.0,
        solid: true,
        label: 'Arca del Balcón',
        dialogueId: 'dlc2_chest_balcon',
        interactOnceFlag: 'dlc2_chest_4_opened',
        glow: true,
      },
      {
        id: 'dlc2_en_ms_4',
        kind: 'enemy',
        sprite: 'mirror_shade_ow',
        x: 9.8,
        y: 5.2,
        enemyId: 'mirror_shade',
        visibleIf: (f) => !f.dlc2_ms4_done,
        label: 'Reflejo Partido',
      },
    ],
    doors: [
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc2_obs_mirror', toX: 1.7, toY: 5.5, toDir: 'right' },
    ],
  },

  dlc2_lib_scriptorium: {
    id: 'dlc2_lib_scriptorium',
    name: 'Escritorio del Eco',
    act: 'CRÓNICA II · BIBLIOTECA',
    zone: 'library',
    mapX: -2,
    mapY: 4,
    track: 'dlc2_library',
    ambient: 'stars',
    floorPattern: 'library',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openRight: [4, 6],
      petals: true,
      pillars: [
        [4, 2],
        [10, 2],
        [4, 7],
        [10, 7],
      ],
    }),
    entities: [
      {
        id: 'musa_papel_npc',
        kind: 'npc',
        sprite: 'musa_papel',
        x: 6.2,
        y: 5.0,
        solid: true,
        label: 'Musa de Papel',
        dialogueId: 'dlc2_musa',
        glow: true,
      },
      { id: 'dlc2_scr_lamp', kind: 'lantern', sprite: 'lantern_prop', x: 3.4, y: 2.6, glow: true },
    ],
    doors: [
      { x: 15, y: 4, w: 1, h: 3, toRoom: 'dlc2_lib_stacks', toX: 1.7, toY: 5.5, toDir: 'right' },
    ],
  },

  dlc2_lib_vault: {
    id: 'dlc2_lib_vault',
    name: 'Bóveda de Nombres',
    act: 'CRÓNICA II · BIBLIOTECA',
    zone: 'library',
    mapX: 1,
    mapY: 3,
    track: 'dlc2_library',
    ambient: 'ash',
    floorPattern: 'library',
    cols: 16,
    rows: 10,
    tiles: buildGrid(16, 10, {
      openLeft: [4, 6],
      mosaic: true,
      pillars: [
        [6, 2],
        [6, 7],
        [12, 2],
        [12, 7],
      ],
    }),
    entities: [
      {
        id: 'dlc2_vault_lore',
        kind: 'prop',
        sprite: 'mirror',
        x: 12.2,
        y: 5.0,
        solid: true,
        label: 'Placa del Archivo',
        dialogueId: 'dlc2_lore_vault',
        glow: true,
      },
      {
        id: 'dlc2_en_qk_4',
        kind: 'enemy',
        sprite: 'quill_knight_ow',
        x: 6.4,
        y: 5.0,
        enemyId: 'quill_knight',
        visibleIf: (f) => !f.dlc2_qk4_done,
        label: 'Pluma de Ébano',
      },
    ],
    doors: [
      { x: 0, y: 4, w: 1, h: 3, toRoom: 'dlc2_lib_gallery', toX: 14.3, toY: 5.5, toDir: 'left' },
    ],
  },
};
