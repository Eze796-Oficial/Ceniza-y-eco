import { Direction } from './types';

// Pure monochrome B&W palette
const PALETTE: Record<string, string> = {
  '.': '',
  'W': '#FFFFFF',
  'L': '#D4D4D4',
  'G': '#8E8E8E',
  'D': '#4A4A4A',
  'K': '#1C1C1C',
  'B': '#000000',
};

export function drawMatrix(
  ctx: CanvasRenderingContext2D,
  matrix: string[],
  x: number,
  y: number,
  scale: number,
  opts?: {
    flipX?: boolean;
    invert?: boolean;
    alpha?: number;
    overrideColor?: string;
  }
): void {
  const h = matrix.length;
  if (h === 0) return;
  const w = matrix[0].length;
  const flipX = opts?.flipX ?? false;
  const invert = opts?.invert ?? false;
  const prevAlpha = ctx.globalAlpha;
  if (opts?.alpha !== undefined) ctx.globalAlpha = prevAlpha * opts.alpha;

  const roundScale = scale;
  const baseX = Math.round(x);
  const baseY = Math.round(y);

  for (let row = 0; row < h; row++) {
    const line = matrix[row];
    let col = 0;
    while (col < line.length) {
      const ch = line[col];
      if (ch === '.' || ch === ' ') {
        col++;
        continue;
      }
      let color = opts?.overrideColor ?? PALETTE[ch] ?? '#FFFFFF';
      if (invert && !opts?.overrideColor) {
        if (color === '#FFFFFF' || color === '#D4D4D4') color = '#000000';
        else color = '#FFFFFF';
      }
      // Merge adjacent pixels of the same color into one solid horizontal run so
      // zero sub-pixel seams can ever appear between neighboring squares.
      let runEnd = col + 1;
      while (runEnd < line.length) {
        const nextCh = line[runEnd];
        if (nextCh === '.' || nextCh === ' ') break;
        let nextColor = opts?.overrideColor ?? PALETTE[nextCh] ?? '#FFFFFF';
        if (invert && !opts?.overrideColor) {
          if (nextColor === '#FFFFFF' || nextColor === '#D4D4D4') nextColor = '#000000';
          else nextColor = '#FFFFFF';
        }
        if (nextColor !== color) break;
        runEnd++;
      }

      const drawStartCol = flipX ? w - runEnd : col;
      const runCols = runEnd - col;
      const rx = Math.round(baseX + drawStartCol * roundScale);
      const ry = Math.round(baseY + row * roundScale);
      const rx2 = Math.round(baseX + (drawStartCol + runCols) * roundScale);
      const ry2 = Math.round(baseY + (row + 1) * roundScale);

      ctx.fillStyle = color;
      ctx.fillRect(rx, ry, Math.max(1, rx2 - rx), Math.max(1, ry2 - ry));
      col = runEnd;
    }
  }
  ctx.globalAlpha = prevAlpha;
}

// ============================================================
// PROTAGONIST: "EL PORTADOR DE AGUJA"
// Inspired by Hollow Knight's tiny horned knight silhouette —
// distinct curved stag-leaf horns, subtle forehead crack,
// pale porcelain mask, tattered ash cloak, slender blade.
// ============================================================
const KNIGHT_DOWN_IDLE = [
  '..W......W..',
  '.WLW....WLW.',
  '.WW..WW..WW.',
  '..WWWWWWWW..',
  '..WWLWWLWW..',
  '..WBBWWBBW..',
  '..WBBWWBBW..',
  '..WWWWWWWW..',
  '...WGGGGW...',
  '..WGGWWGGW..',
  '.WGGGGGGGGW.',
  '.WGDDDDDDGW.',
  '..DD.DD.DD..',
  '...B....B...',
];

const KNIGHT_DOWN_WALK = [
  '..W......W..',
  '.WLW....WLW.',
  '.WW..WW..WW.',
  '..WWWWWWWW..',
  '..WWLWWLWW..',
  '..WBBWWBBW..',
  '..WBBWWBBW..',
  '..WWWWWWWW..',
  '...WGGGGW...',
  '.WWGGWWGGWW.',
  '.WGGGGGGGGW.',
  '..GDDDDDDG..',
  '..D..DD..D..',
  '..B......B..',
];

const KNIGHT_UP_IDLE = [
  '..W......W..',
  '.WLW....WLW.',
  '.WW..WW..WW.',
  '..WWLWWLWW..',
  '..WWWWWWWW..',
  '..WWGWWW.W..',
  '..WWWLWWWW..',
  '..WGGGGGGW..',
  '.WGGGGGGWGW.',
  '.WGDDDDWWGW.',
  '.WDDDDWWDDW.',
  '..DDDDWDDD..',
  '..DD..DD....',
  '...B...B....',
];

const KNIGHT_SIDE_IDLE = [
  '...W....WW..',
  '..WLW..WLW..',
  '...WWWWWW...',
  '..WWLWWWWW..',
  '..WWWWWWBB..',
  '..WWWWWWBB..',
  '..WWWWWWWW..',
  '...WGGGGW...',
  '..WGGGGGGW..',
  '.WGGDDDDGW..',
  'WWGDDDDDDW..',
  '.W.DD..DD...',
  '....B..B....',
];

const KNIGHT_SIDE_WALK = [
  '...W....WW..',
  '..WLW..WLW..',
  '...WWWWWW...',
  '..WWLWWWWW..',
  '..WWWWWWBB..',
  '..WWWWWWBB..',
  '..WWWWWWWW..',
  '...WGGGGW...',
  '.WWGGGGGGW..',
  'WWGDDDDDDW..',
  '..GDDDDDDW..',
  '..DD...DD...',
  '..B.....B...',
];

// Dedicated crisp pixel jump frame (no fractional scaling!)
const KNIGHT_SIDE_JUMP = [
  '...W....WW..',
  '..WLW..WLW..',
  '...WWWWWW...',
  '..WWLWWWWW..',
  '..WWWWWWBB..',
  '..WWWWWWBB..',
  '..WWWWWWWW..',
  '..WWGGGGW...',
  '.WWGGGGGGW..',
  'WWGDDDDDDW..',
  'WWDDDDDDDW..',
  '..DD..DD....',
  '...B...B....',
];

// Dedicated crisp pixel dash frame (horizontal lean baked into grid!)
const KNIGHT_SIDE_DASH = [
  '....W....WW.',
  '...WLW..WLW.',
  '....WWWWWW..',
  '...WWLWWWWW.',
  '...WWWWWWBB.',
  '...WWWWWWBB.',
  '...WWWWWWWW.',
  '.WWGGGGGGW..',
  'WWGGGGGGGW..',
  'WWGDDDDDDW..',
  '.WDDDDDDW...',
  '..DD...DD...',
];

const KNIGHT_SIT = [
  '..W......W..',
  '.WLW....WLW.',
  '.WW..WW..WW.',
  '..WWWWWWWW..',
  '..WWLWWLWW..',
  '..WBBWWBBW..',
  '..WBBWWBBW..',
  '..WWWWWWWW..',
  '..WGGGGGGW..',
  '.WGGDDDDGGW.',
  '.WGDDDDDDGW.',
  '..DDDDDDDD..',
];

// ============================================================
// DLC HERO: AURELIO JOVEN (Hornet-inspired tall twin-horned silhouette!)
// Flowing flared cloak + sharp swept horns + gleaming needle
// ============================================================
const HORNET_DOWN_IDLE = [
  '..W....W..',
  '..W....W..',
  '..WW..WW..',
  '..WWWWWW..',
  '.WWBWWBWW.',
  '..WWWWWW..',
  '...WLLW...',
  '..WWLLWW..',
  '.WWGGGGWW.',
  '.WGGGGGGW.',
  'WWLWWWWLWW',
  '.W.W..W.W.',
];

const HORNET_DOWN_WALK = [
  '..W....W..',
  '..W....W..',
  '..WW..WW..',
  '..WWWWWW..',
  '.WWBWWBWW.',
  '..WWWWWW..',
  '...WLLW...',
  '.WWWLLWW..',
  'WWGGGGGGW.',
  'WGGGGGGGW.',
  '.WLWWWWLW.',
  '...W..W...',
];

const HORNET_UP_IDLE = [
  '..W....W..',
  '..W....W..',
  '..WW..WW..',
  '..WWWWWW..',
  '.WWWWWWWW.',
  '..WLLLLW..',
  '..WWWWWW..',
  '.WWGGGGWW.',
  '.WGGGGGGW.',
  'WWLWWWWLWW',
  '.WWLLLLWW.',
  '...W..W...',
];

const HORNET_SIDE_IDLE = [
  '.WW..W....',
  '..W..WW...',
  '..WW.WW...',
  '..WWWWWW..',
  '..WWBWWW..',
  '..WWWWWW..',
  '...WLLW...',
  '..WWLLWW..',
  '.WWGGGGWW.',
  'WWGGGGGGW.',
  'WWLWWWWLW.',
  '..W...W...',
];

const HORNET_SIDE_WALK = [
  '.WW..W....',
  '..W..WW...',
  '..WW.WW...',
  '..WWWWWW..',
  '..WWBWWW..',
  '..WWWWWW..',
  '..WWLLWW..',
  '.WWGGGGWW.',
  'WWGGGGGGWW',
  'WWLWWWWLWW',
  '...W..W...',
  '..W....W..',
];

const HORNET_SIDE_JUMP = [
  '.WW..W....',
  '..W..WW...',
  '..WWWWWW..',
  '..WWBWWW..',
  '..WWWWWW..',
  '..WWLLWW..',
  '.WWGGGGWW.',
  'WWGGGGGGWW',
  '.WLWWWWLW.',
  '..WW..WW..',
  '..........',
  '..........',
];

const HORNET_SIDE_DASH = [
  '..........',
  'WW..W.....',
  '.WWWWWW...',
  '..WWBWWW..',
  '..WWWWWW..',
  '.WWWLLWWW.',
  'WWGGGGGGWW',
  'WGGGGGGLLW',
  '.WLWWWWWW.',
  '..........',
  '..........',
  '..........',
];

const HORNET_SIT = [
  '..W....W..',
  '..W....W..',
  '..WW..WW..',
  '..WWWWWW..',
  '.WWBWWBWW.',
  '..WWWWWW..',
  '..WWLLWW..',
  '.WWGGGGWW.',
  'WWGGGGGGWW',
  '.WLWWWWLW.',
  '..WWWWWW..',
];

export function drawPlayer(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: Direction,
  walkFrame: number,
  scale = 2,
  sitting = false,
  variant: 'knight' | 'hornet' | 'shade' = 'knight'
): void {
  // Subtle pale floor shadow
  ctx.fillStyle = variant === 'shade' ? 'rgba(200,200,255,0.16)' : 'rgba(255,255,255,0.14)';
  ctx.fillRect(Math.floor(x - 9), Math.floor(y + 11), 18, 4);

  const isHornet = variant === 'hornet';
  const isShade = variant === 'shade';

  if (isShade) {
    // Pale scribe halo behind the hooded Escriba de Sombra
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(Math.floor(x), Math.floor(y - 16), 11, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (sitting) {
    const sitMat = isHornet || isShade ? HORNET_SIT : KNIGHT_SIT;
    drawMatrix(ctx, sitMat, x - (sitMat[0].length * scale) / 2, y - sitMat.length * scale + 9, scale, {
      invert: isShade,
    });
    return;
  }

  const bob = walkFrame % 2 === 1 ? -1 : 0;
  let mat = isHornet || isShade ? HORNET_DOWN_IDLE : KNIGHT_DOWN_IDLE;
  let flip = false;
  if (dir === 'down') {
    mat = isHornet || isShade
      ? (walkFrame % 2 === 1 ? HORNET_DOWN_WALK : HORNET_DOWN_IDLE)
      : (walkFrame % 2 === 1 ? KNIGHT_DOWN_WALK : KNIGHT_DOWN_IDLE);
    flip = walkFrame === 3;
  } else if (dir === 'up') {
    mat = isHornet || isShade ? HORNET_UP_IDLE : KNIGHT_UP_IDLE;
    flip = walkFrame % 2 === 1;
  } else if (dir === 'right') {
    mat = isHornet || isShade
      ? (walkFrame % 2 === 1 ? HORNET_SIDE_WALK : HORNET_SIDE_IDLE)
      : (walkFrame % 2 === 1 ? KNIGHT_SIDE_WALK : KNIGHT_SIDE_IDLE);
  } else {
    mat = isHornet || isShade
      ? (walkFrame % 2 === 1 ? HORNET_SIDE_WALK : HORNET_SIDE_IDLE)
      : (walkFrame % 2 === 1 ? KNIGHT_SIDE_WALK : KNIGHT_SIDE_IDLE);
    flip = true;
  }

  // Sleek long gleaming Aguja Real / Pluma de Sombra at back
  if (dir === 'left' || dir === 'right') {
    ctx.fillStyle = isShade ? '#DCDCDC' : isHornet ? '#FFFFFF' : '#EAEAEA';
    const bx = dir === 'right' ? x - (isHornet || isShade ? 13 : 11) : x + (isHornet || isShade ? 11 : 9);
    ctx.fillRect(Math.floor(bx), Math.floor(y - (isHornet || isShade ? 18 : 11) + bob), 2, isHornet || isShade ? 20 : 13);
    if (isShade) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.floor(bx - 1), Math.floor(y - 20 + bob), 4, 3);
    }
  }

  drawMatrix(ctx, mat, x - (mat[0].length * scale) / 2, y - mat.length * scale + 12 + bob, scale, {
    flipX: flip,
    invert: isShade,
  });
  if (isShade) {
    // Crisp white eyes so the shadow scribe stays iconic and legible
    ctx.fillStyle = '#FFFFFF';
    const ey = Math.floor(y - 12 + bob);
    if (dir === 'down') {
      ctx.fillRect(Math.floor(x - 4), ey, 2, 3);
      ctx.fillRect(Math.floor(x + 2), ey, 2, 3);
    } else if (dir === 'right') {
      ctx.fillRect(Math.floor(x + 2), ey, 2, 3);
    } else if (dir === 'left') {
      ctx.fillRect(Math.floor(x - 4), ey, 2, 3);
    }
  }
}

// ============================================================
// SIDE-VIEW DUEL HERO (Knight, Aurelio/Hornet & Escriba de Sombra!)
// ============================================================
export type DuelPose = 'idle' | 'run' | 'jump' | 'dash' | 'slash' | 'parry' | 'focus' | 'hurt';

const SHADE_SIDE_IDLE = [
  '....WWWW....',
  '...WBBBBW...',
  '..WBBBBBBW..',
  '..WBBWWBBW..',
  '..WBBBBBBW..',
  '...WGGGGW...',
  '..WWGGGGWW..',
  '.WLBBBBBBW..',
  'WWLBBBBBBWW.',
  '.W.WWBBWW...',
  'W..W.WW.W...',
];

const SHADE_SIDE_WALK = [
  '....WWWW....',
  '...WBBBBW...',
  '..WBBBBBBW..',
  '..WBBWWBBW..',
  '..WBBBBBBW..',
  '...WGGGGW...',
  '..WWGGGGWW..',
  '.WBBBBBBWW..',
  'W.WBBBBB.W..',
  '..WW..WW....',
  '.W......W...',
];

const SHADE_SIDE_JUMP = [
  '....WWWW....',
  '...WBBBBW...',
  '..WBBBBBBW..',
  '..WBBWWBBW..',
  '..WBBBBBBW..',
  '...WGGGGW...',
  '.WWWGGGGWW..',
  'W.WBBBBBBWW.',
  '..WW.WW.W...',
  '.W....W.....',
];

const SHADE_SIDE_DASH = [
  '.....WWWW...',
  '....WBBBBW..',
  '...WBBBBBBW.',
  '...WBBWWBBW.',
  '..WWGGGGGGW.',
  'WWLBBBBBBWW.',
  'W.WBBBBBBW..',
  '..WW..WW....',
];

export function drawDuelKnight(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  pose: DuelPose,
  t: number,
  invuln = false,
  variant: 'knight' | 'hornet' | 'shade' = 'knight'
): void {
  if (invuln && Math.floor(t * 18) % 2 === 0) return;

  const isHornet = variant === 'hornet';
  const isShade = variant === 'shade';
  const s = 3;
  const mat = isShade
    ? (pose === 'jump'
        ? SHADE_SIDE_JUMP
        : pose === 'dash'
          ? SHADE_SIDE_DASH
          : pose === 'run'
            ? SHADE_SIDE_WALK
            : SHADE_SIDE_IDLE)
    : isHornet
      ? (pose === 'jump'
          ? HORNET_SIDE_JUMP
          : pose === 'dash'
            ? HORNET_SIDE_DASH
            : pose === 'run'
              ? HORNET_SIDE_WALK
              : HORNET_SIDE_IDLE)
      : (pose === 'jump'
          ? KNIGHT_SIDE_JUMP
          : pose === 'dash'
            ? KNIGHT_SIDE_DASH
            : pose === 'run'
              ? KNIGHT_SIDE_WALK
              : KNIGHT_SIDE_IDLE);
  const w = mat[0].length * s;
  const h = mat.length * s;
  const breath = pose === 'idle' ? Math.round(Math.sin(t * 3.2) * (isShade ? 2 : 1.5)) : 0;

  ctx.save();
  // Pure integer translation — NO fractional scale() so pixel squares never split!
  const tx = Math.round(x) + (pose === 'slash' ? 6 : 0) + (pose === 'hurt' ? -3 : 0);
  const ty = Math.round(y) + breath;
  ctx.translate(tx, ty);

  // Distinct astral lunar halo & orbiting ink drops for Escriba de Sombra
  if (isShade) {
    ctx.strokeStyle = 'rgba(225,225,255,0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -h + 10, 15, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const ang = t * 2.4 + (i * Math.PI * 2) / 3;
      const dx = Math.cos(ang) * 20;
      const dy = -20 + Math.sin(ang * 1.4) * 8;
      ctx.fillStyle = i === 0 ? '#FFFFFF' : '#9E9E9E';
      ctx.fillRect(Math.floor(dx - 1), Math.floor(dy - 1), 3, 3);
    }
  }

  // Ground focus pale aura
  if (pose === 'focus') {
    const r = 34 + Math.sin(t * 14) * 5;
    const grad = ctx.createRadialGradient(0, -18, 4, 0, -18, r);
    grad.addColorStop(0, 'rgba(255,255,255,0.65)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -18, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(0, -18, 28 + Math.sin(t * 18) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Slender Agujón blade / Pluma de Sombra behind or raised
  if (pose === 'parry') {
    if (isShade) {
      // Circular ink-glyph ward for Escriba de Sombra
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(14, -20, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(14, -20, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      // Raised gleaming parry guard arc!
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(16, -20, 24, -Math.PI * 0.45, Math.PI * 0.42);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(14, -44, 4, 34);
    }
  } else if (pose === 'slash') {
    if (isShade) {
      // Double calligraphic ink arc slash
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(20, -20, 32, -Math.PI * 0.6, Math.PI * 0.5);
      ctx.stroke();
      ctx.strokeStyle = '#BFBFBF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(28, -22, 44, -Math.PI * 0.42, Math.PI * 0.35);
      ctx.stroke();
    } else {
      // Sweeping crescent nail slash
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(22, -20, 34, -Math.PI * 0.55, Math.PI * 0.45);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(26, -20, 42, -Math.PI * 0.48, Math.PI * 0.36);
      ctx.stroke();
    }
  } else if (isShade) {
    // Resting oversized silver Pluma de Sombra (quill nib!) at back
    ctx.save();
    ctx.translate(-14, -22);
    ctx.rotate(-0.55);
    ctx.fillStyle = '#DCDCDC';
    ctx.fillRect(-1, -22, 2, 34);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-4, -22, 8, 9);
    ctx.fillRect(-3, -26, 6, 4);
    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(-1, -24, 2, 6);
    ctx.restore();
  } else {
    // Resting diagonal blade at back
    ctx.save();
    ctx.translate(-12, -22);
    ctx.rotate(-0.62);
    ctx.fillStyle = '#E6E6E6';
    ctx.fillRect(-2, -18, 3, 28);
    ctx.fillStyle = '#8C8C8C';
    ctx.fillRect(-5, 8, 9, 3);
    ctx.restore();
  }

  // Dash ghost afterimages
  if (pose === 'dash') {
    drawMatrix(ctx, mat, -w / 2 - 22, -h, s, { alpha: 0.25 });
    drawMatrix(ctx, mat, -w / 2 - 11, -h, s, { alpha: 0.45 });
  }

  // Main hero sprite
  drawMatrix(ctx, mat, -w / 2, -h, s, { invert: pose === 'hurt' });

  // Crisp glowing eyes on Escriba de Sombra in combat
  if (isShade && pose !== 'hurt') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(1, -h + 9, 4, 4);
    ctx.fillRect(7, -h + 9, 4, 4);
  }

  ctx.restore();
}

// ============================================================
// ICONIC RESTING BENCH (replaces Undertale Save Star!)
// Wrought-iron curved bench with soft hanging pale lantern
// ============================================================
export function drawBench(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  const pulse = 0.85 + Math.sin(t * 2.2) * 0.15;

  // Soft overhead pale lantern glow
  const grad = ctx.createRadialGradient(x, y - 10, 2, x, y - 10, 34 * pulse);
  grad.addColorStop(0, 'rgba(255,255,255,0.34)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y - 10, 34 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Floor shadow
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(Math.floor(x - 18), Math.floor(y + 9), 36, 3);

  // Curved iron backrest
  ctx.fillStyle = '#D8D8D8';
  ctx.fillRect(Math.floor(x - 15), Math.floor(y - 9), 30, 2);
  ctx.fillRect(Math.floor(x - 13), Math.floor(y - 5), 26, 2);

  // Ornate side scroll posts
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(Math.floor(x - 16), Math.floor(y - 10), 2, 20);
  ctx.fillRect(Math.floor(x + 14), Math.floor(y - 10), 2, 20);
  // Center crest
  ctx.fillRect(Math.floor(x - 1), Math.floor(y - 12), 2, 13);
  ctx.fillRect(Math.floor(x - 4), Math.floor(y - 11), 8, 2);

  // Slatted seat
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(Math.floor(x - 17), Math.floor(y + 1), 34, 3);
  ctx.fillStyle = '#8C8C8C';
  ctx.fillRect(Math.floor(x - 15), Math.floor(y + 4), 30, 2);

  // Little lantern hanging beside bench arm
  ctx.fillStyle = '#9A9A9A';
  ctx.fillRect(Math.floor(x + 19), Math.floor(y - 22), 2, 32);
  ctx.fillRect(Math.floor(x + 14), Math.floor(y - 22), 7, 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(Math.floor(x + 13), Math.floor(y - 18), 4, 6);
}

// ============================================================
// BROKEN / FULL PORCELAIN MASK (Canvas helper if needed)
// ============================================================
export function drawCrackedMaskIcon(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 3): void {
  const mat = [
    '.W...W.',
    'WW.W.WW',
    'WWW.WWW',
    'WBB.BBW',
    '.W...W.',
    '..W.W..',
  ];
  drawMatrix(ctx, mat, x - (mat[0].length * scale) / 2, y - (mat.length * scale) / 2, scale);
}

// --- OVERWORLD NPC SPRITES ---
const NPC_SPRITES: Record<string, string[]> = {
  lira: [
    '..W....W..',
    '.WLW..WLW.',
    '.WWWWWWWW.',
    '.WBLWWLBW.',
    '..WWWWWW..',
    '.WWGWWGWW.',
    'WLLWWWWLLW',
    'W.WGGGGW.W',
    '..WGGGGW..',
    '..WWWWWW..',
  ],
  scribe: [
    '..WWWWWW..',
    '.WGGGGGGW.',
    '.WGBWWBGW.',
    '..WGGGGW..',
    '.WWDDDDWW.',
    'WW.WWWW.WW',
    'W..WGGW..W',
    '...WGGW...',
    '..WWWWWW..',
    '.WDDDDDDW.',
  ],
  tilo: [
    '...WWWW...',
    '..WBBBBW..',
    '..WBWWBW..',
    '..WBBBBW..',
    '...WWWW...',
    '.WWWWWWWW.',
    'W..WGGW..W',
    '...WGGW...',
    '..W.WW.W..',
    '..W....W..',
  ],
  nube: [
    '.W......W.',
    'WLW....WLW',
    'WWWWWWWWWW',
    'WWBWWWWBWW',
    '.WWWWWWWW.',
    '..WWGGWW..',
    '..WWWWWW..',
    '...WW.WW..',
  ],
  campana: [
    '...WWWW...',
    '..WLLLLW..',
    '.WLLWWLLW.',
    '.WLGGGGLL.',
    '.WLLWWLLW.',
    'WWLLLLLLWW',
    'WWWWWWWWWW',
    '....WW....',
  ],
  kairo: [
    '..WWWWWW..',
    '.WGGWWGGW.',
    '.WGBWWBGW.',
    '.WWWWWWWW.',
    'WWGDDDDGWW',
    'W.WGGGGW.W',
    '..WGGGGW..',
    '..WW..WW..',
    '..WW..WW..',
  ],
  echo: [
    '..W....W..',
    '.GLG..GLG.',
    '..GGGGGG..',
    '..GWWWWG..',
    '..GBWWBG..',
    '..GGGGGG..',
    '.GGDGGDGG.',
    '..GDDDDG..',
    '...G..G...',
  ],
  mora_ow: [
    '...WWWW...',
    '..WLLLLW..',
    '.WLBWWBLW.',
    '.WLLLLLLW.',
    'WWWWWWWWWW',
    'W.WGGGGW.W',
    'W.WGGGGW.W',
    '..WLLLLW..',
    '.WW....WW.',
  ],
  vesper_ow: [
    '.WW....WW.',
    '.WLLWWLLW.',
    '..WBBBBW..',
    '..WBWWBW..',
    '.WWWWWWWW.',
    'WWGWWWWGWW',
    'W.WGGGGW.W',
    '..WWWWWW..',
    '..W.WW.W..',
  ],
  chronos_ow: [
    '..WWWWWW..',
    '.WLWWWWLW.',
    '.WWBWWBWW.',
    'WWGWWWWGWW',
    'W.WDDDDW.W',
    'W.WGGGGW.W',
    '..WWWWWW..',
    '..WW..WW..',
    '.WWW..WWW.',
  ],
  aurelio_ow: [
    '.W..WW..W.',
    '.WWWWWWWW.',
    '..WLWWLW..',
    '..WBBBBW..',
    '.WWWWWWWW.',
    'WWLWWWWLWW',
    'WLWGGGGWLW',
    'W.WGGGGW.W',
    '..WWWWWW..',
    '.WWLLLLWW.',
  ],
  lantern_prop: [
    '..WW..',
    '.WGGW.',
    'WLLLLW',
    'WLWWLW',
    'WLLLLW',
    '.WGGW.',
    '..WW..',
    '..WW..',
  ],
  chest: [
    '.WWWWWW.',
    'WGGGGGGW',
    'WWWWWWWW',
    'WLLWWLLW',
    'WGGGGGGW',
    'WWWWWWWW',
  ],
  mirror: [
    '.WWWWWW.',
    'WLLLLLLW',
    'WLWGGWLW',
    'WLGWWGLW',
    'WLGGWGLW',
    'WLLLLLLW',
    '.WWWWWW.',
  ],
  moth_ow: [
    'W..WW..W',
    'WWLWWLWW',
    '.WWWWWW.',
    '..WBBW..',
    '..WWWW..',
  ],
  soren: [
    '..WWWWWW..',
    '.WLLLLLLW.',
    '.WLBWWBLW.',
    '..WDDDDW..',
    'WWGWWWWGWW',
    'W.WGGGGW.W',
    'W.WGGGGW.W',
    '.WWDDDDWW.',
    '..WW..WW..',
  ],
  bruma: [
    '.W..WW..W.',
    '..WWWWWW..',
    '.WLBBBBLL.',
    '..WWWWWW..',
    '.WWLWWLWW.',
    'WW.GGGG.WW',
    '...GGGG...',
    '..WW..WW..',
  ],
  olivia: [
    '..WWWWWW..',
    '.WGGWWGGW.',
    '.WGBWWBGW.',
    '..WLLLLW..',
    '.WGGGGGGW.',
    'WWLWWWWLWW',
    '.WDDDDDDW.',
    '..WW..WW..',
  ],
  sereno: [
    '...WWWW...',
    '..WLLLLW..',
    '.WLBWWBLW.',
    '..WWWWWW..',
    '..WGGGGW..',
    '.WGGGGGGW.',
    '.WGDDDDGW.',
    '..DDDDDD..',
    '..WW..WW..',
  ],
  umbra_ow: [
    'W...WW...W',
    'WW.WWWW.WW',
    '.WWBWWBWW.',
    '..WBBBBW..',
    '.WWWWWWWW.',
    'WWGDDDDGWW',
    'W.GDDDDG.W',
    '..DD..DD..',
  ],
  velora_ow: [
    '.W..WW..W.',
    'WLW.WW.WLW',
    '.WWWWWWWW.',
    '.WWBWWBWW.',
    '..WLLLLW..',
    'WWLGGGGLLW',
    'W.LGGGGW.W',
    '..LLLLLL..',
    '..WW..WW..',
  ],
  salt_beetle_ow: [
    '..WWWW..',
    '.WLLLLW.',
    'WWBWWBWW',
    'WGGGGGGW',
    'W.W..W.W',
  ],
  thorn_stalker_ow: [
    'W..WW..W',
    '.WBBBBW.',
    'WWBWWBWW',
    '.WGGGGW.',
    'W.W..W.W',
  ],
  bell_wisp_ow: [
    '..WWWW..',
    '.WLLLLW.',
    'WWBWWBWW',
    '.WGGGGW.',
    '..WWWW..',
  ],
  rune_off: [
    '..GGGG..',
    '.GDDDDG.',
    'GD.DD.DG',
    'GDD..DDG',
    'GD.DD.DG',
    '.GDDDDG.',
    '..GGGG..',
  ],
  rune_on: [
    '..WWWW..',
    '.WLLLLW.',
    'WLWWWWLW',
    'WLLWWLLW',
    'WLWWWWLW',
    '.WLLLLW.',
    '..WWWW..',
  ],
  key_prop: [
    '..WWWW..',
    '.W.WW.W.',
    '..WWWW..',
    '...WW...',
    '...WWW..',
    '...WW...',
    '...WWW..',
  ],
  weapon_prop: [
    '.....WW.',
    '....WW..',
    '...WW...',
    '..WW....',
    'WWWWW...',
    '.WW.....',
    'W..W....',
  ],
  // --- DLC: EL REINO ANTIGUO NPCs & FOES ---
  reina_alba: [
    '.W.WW.W.',
    '.WWWWWW.',
    '..WLWL..',
    '..WWWW..',
    '.WWGGWW.',
    'WWGGGGWW',
    'W.WLLW.W',
    '..WWWW..',
    '.WWLLWW.',
  ],
  corvo: [
    '..WWWW..',
    '.WWBBWW.',
    '..WWWW..',
    '.WWLLWW.',
    'WWGGGGWW',
    '.WGGGGW.',
    '..W..W..',
  ],
  nacar: [
    '...WW...',
    '..WWWW..',
    '.WWLLWW.',
    'WWBBBBWW',
    '.WGGGGW.',
    '.WWLLWW.',
    '..W..W..',
  ],
  iris: [
    '.W....W.',
    '.WWWWWW.',
    '..WBBW..',
    '..WWWW..',
    '.WWLLWW.',
    'WWGGGGWW',
    'W.WWWW.W',
    '..W..W..',
  ],
  belen: [
    '..WWWW..',
    '.WWLLWW.',
    '.WWBBWW.',
    '..WWWW..',
    '.WGGGGW.',
    'WWGGGGWW',
    '.WWLLWW.',
  ],
  cefiro_ow: [
    'W..WW..W',
    '.WWWWWW.',
    '..WBBW..',
    '.WWLLWW.',
    'WWGGGGWW',
    'W.WWWW.W',
    '..W..W..',
  ],
  niobe_ow: [
    '..W..W..',
    '.WWWWWW.',
    'WWBBBBWW',
    '.WWLLWW.',
    'WWGGGGWW',
    '.WGGGGW.',
    '..WWWW..',
  ],
  primordial_ow: [
    'W..WW..W',
    'WWBBBBWW',
    '.WWBBWW.',
    'WWGGGGWW',
    'W.GGGG.W',
    '.WWGGWW.',
    'W..WW..W',
  ],
  heraldo_ow: [
    'W.WWWW.W',
    'WWWWWWWW',
    '.WWBBWW.',
    '.WWLLWW.',
    'WWGGGGWW',
    'W.GGGG.W',
    'WWLLLLWW',
    '.W.WW.W.',
  ],
  marble_guard_ow: [
    '..WWWW..',
    '.WBBBBW.',
    '.WWWWWW.',
    'WWLLLLWW',
    '.WGGGGW.',
    '..W..W..',
  ],
  dawn_moth_ow: [
    'W......W',
    'WW.WW.WW',
    '.WLLLLW.',
    '..WWWW..',
    '..W..W..',
  ],
  silk_drifter_ow: [
    '..WWWW..',
    '.WLLLLW.',
    'WWBBBBWW',
    '.W.WW.W.',
    'W..WW..W',
  ],
  aqueduct_echo_ow: [
    '...WW...',
    '..WLLW..',
    '.WWBBWW.',
    '..WWWW..',
    '.W.GG.W.',
    '..W..W..',
  ],
  ash_knight_ow: [
    '.W.WW.W.',
    '.WWBBWW.',
    '.WWWWWW.',
    'WWGGGGWW',
    '.WWLLWW.',
    '..W..W..',
  ],
  // === DLC II · EL ARCHIVO DE LAS SOMBRAS ===
  vega: [
    '..WWWW..',
    '.WLLLLW.',
    '.WWBBWW.',
    '..WWWW..',
    '.WGGGGW.',
    'WWLLLLWW',
    '.W.WW.W.',
    '..W..W..',
  ],
  bardo_tinta: [
    '..W..W..',
    '.WWWWWW.',
    '.WLBBWL.',
    '..WWWW..',
    'WGGWWGGW',
    '.WLLLLW.',
    '.WW..WW.',
  ],
  oraculo_lira: [
    '...WW...',
    '..WLLW..',
    '.WBBBBW.',
    '.WLLLLW.',
    'WWGGGGWW',
    '.WWWWWW.',
    '..W..W..',
  ],
  escriba_ciego: [
    '..WWWW..',
    '.WGGGGW.',
    '.WBBBBW.',
    '.WWWWWW.',
    '.WLLLLW.',
    'WWGGGGWW',
    '..WWWW..',
  ],
  ink_hound_ow: [
    'W..W....',
    'WWWWWW..',
    '.WBBWWW.',
    '.WWGGWW.',
    '.W.WW.W.',
    '.W....W.',
  ],
  page_wisp_ow: [
    '.WWWWWW.',
    'WLLLLLLW',
    'WLBBBLWW',
    'WLLLLLLW',
    '.W.WW.W.',
    '..W..W..',
  ],
  mirror_shade_ow: [
    '..WWWW..',
    '.WLBBWL.',
    'WWGGGGWW',
    '.WLLLLW.',
    'W.WWWW.W',
    '..W..W..',
  ],
  quill_knight_ow: [
    '...WW...',
    '..WWWW..',
    '.WBBBBW.',
    'WWLLLLWW',
    '.WGGGGW.',
    '.WW..WW.',
    '.W....W.',
  ],
  velox_ow: [
    'W..WW..W',
    '.WWWWWW.',
    '.WLBBWL.',
    'WWGGGGWW',
    '.WLLLLW.',
    'W.W..W.W',
    '..W..W..',
  ],
  astrea_ow: [
    'W.W..W.W',
    '.WWWWWW.',
    '.WBBBBW.',
    'WWLLLLWW',
    '.WGGGGW.',
    'W.WWWW.W',
    '.W.WW.W.',
  ],
  archivista_ow: [
    'W.WWWW.W',
    'WWWWWWWW',
    '.WBBBBW.',
    'WWLLLLWW',
    'WGGWWGGW',
    '.WLLLLW.',
    'WW.WW.WW',
  ],
  caligrafo: [
    '..WWWW..',
    '.WLLLLW.',
    '.WWBBWW.',
    'W.WWWW.W',
    '.WGGGGW.',
    '.WLLLLW.',
    '..WWWW..',
    '..W..W..',
  ],
  musa_papel: [
    '.W.WW.W.',
    '..WWWW..',
    '.WLBBWL.',
    'WWLLLLWW',
    '.WGGGGW.',
    'W.WWWW.W',
    '.W.WW.W.',
  ],
};

export function drawWorldSprite(
  ctx: CanvasRenderingContext2D,
  name: string,
  x: number,
  y: number,
  t: number,
  scale = 2,
  glow = false
): void {
  const mat = NPC_SPRITES[name] ?? NPC_SPRITES.echo;
  const w = mat[0].length * scale;
  const h = mat.length * scale;
  const bob = name === 'moth_ow' || name === 'echo' || name === 'mora_ow' ? Math.sin(t * 3 + x) * 2 : Math.sin(t * 1.8 + x) * 0.6;

  if (glow) {
    const r = 18 + Math.sin(t * 3) * 3;
    const grad = ctx.createRadialGradient(x, y - 2, 2, x, y - 2, r);
    grad.addColorStop(0, 'rgba(255,255,255,0.28)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y - 2, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(Math.floor(x - w * 0.4), Math.floor(y + 9), Math.floor(w * 0.8), 3);

  drawMatrix(ctx, mat, x - w / 2, y - h + 10 + bob, scale);
}

// --- LARGE ARTICULATED BATTLE BOSS & ENEMY SPRITES ---
const BATTLE_MOTH = [
  'WW..........WW',
  'WLW...WW...WLW',
  'WLLW.WGGW.WLLW',
  'WLLLWWWWWWLLLW',
  '.WLLWWBBWWLLW.',
  '..WWLWWWWLWW..',
  '...WWLLLLWW...',
  '..W..WWWW..W..',
  '.W...W..W...W.',
];

const BATTLE_INK = [
  '....WWWW....',
  '...WLLLLW...',
  '..WLLBBLLW..',
  '..WLWWWWLW..',
  '.WWGGGGGGWW.',
  'WWGWWGGWWGWW',
  'W.WGGGGGGW.W',
  '..W.WWWW.W..',
  '.W..W..W..W.',
  'W...W..W...W',
];

const BATTLE_PENDULUM = [
  '.....WW.....',
  '....WGGW....',
  '....WGGW....',
  '...WWWWWW...',
  '..WLWBBWLW..',
  '..WLLWWLLW..',
  '...WLWWLW...',
  '....WWWW....',
  '..WWGGGGWW..',
  '.WLLWWWWLLW.',
  '.WLLLLLLLLW.',
  '..WWWWWWWW..',
];

const BATTLE_MORA = [
  '.....WWWWWW.....',
  '....WLLLLLLW....',
  '...WLWWLLWWLW...',
  '...WLBWWWWBLW...',
  '...WLLWWWWLLW...',
  '..WWWWWWWWWWWW..',
  '.WWLGGGGGGGGLLW.',
  'WWLGWWGGGGWWGLWW',
  'W.WLGGGGGGGGLL.W',
  'W..WLLLLLLLLW..W',
  '...WGGGGGGGGW...',
  '..WLLW.WW.WLLW..',
  '..WWW..WW..WWW..',
  '.WW...WWWW...WW.',
];

const BATTLE_VESPER = [
  '.WW..........WW.',
  'WLLW..WWWW..WLLW',
  '.WLLWWBBBBWWLLW.',
  '..WWLWBWWBWLWW..',
  '...WWBBBBBBWW...',
  '..WWWWWWWWWWWW..',
  '.WLWGWWWWWWGWLW.',
  'WLLWGGWWWWGGWLLW',
  'W.WWGGGGGGGGWW.W',
  '..WLWGGGGGGWLW..',
  '..W.WW.WW.WW.W..',
  '.W..WW.WW.WW..W.',
  'W...W..WW..W...W',
];

const BATTLE_CHRONOS = [
  '...WW.WWWW.WW...',
  '..WLLWWGGWWLLW..',
  '.WWLLLLWWLLLLWW.',
  '.WLWLLBWWBLLWLW.',
  'WWLLWWLWWLWWLLWW',
  'W.WWWWWWWWWWWW.W',
  'W.WLGGGGGGGGWL.W',
  'WW.WGWWGGWWGW.WW',
  '...WGGGGGGGGW...',
  '..WWDDDDDDDDWW..',
  '..WLW.WWWW.WLW..',
  '..WW..WWWW..WW..',
  '.WWW..WWWW..WWW.',
  '.WWW........WWW.',
];

const BATTLE_AURELIO = [
  '.W...W.WW.W...W.',
  'WLW.WWWWWWWW.WLW',
  '.WWWWLWWWWLWWWW.',
  '..WWLBBBBBBWLWW.',
  '..WWLBWWWWBLWW..',
  '.WWWLBBBBBBWLWW.',
  'WWLLWWWWWWWWLLWW',
  'W.WLGGGGGGGGWL.W',
  'W.WLGWGGGGWGWL.W',
  '.W.WGGGGGGGGW.W.',
  '...WLLLLLLLLW...',
  '..WWDDDDDDDDWW..',
  '..WLW.WWWW.WLW..',
  '.WWL..WWWW..LWW.',
  '.WWW..WWWW..WWW.',
];

const BATTLE_SALT_BEETLE = [
  '..WW......WW..',
  '.WLW.WWWW.WLW.',
  'WWLWWLLLLWWLWW',
  'WLLLWBWWBWLLLW',
  'WLLWWWWWWWWLLW',
  'W.WGGGGGGGGW.W',
  '..WDDDDDDDDW..',
  '.WW.WW..WW.WW.',
];

const BATTLE_THORN_STALKER = [
  'W...WWWWWW...W',
  'WW.WBBBBBBW.WW',
  '.WWBWWBBWWBWW.',
  '..WWWWWWWWWW..',
  '.WLWGGGGGGWLW.',
  'WW.WGGGGGGW.WW',
  '.W..WW..WW..W.',
  'W...W....W...W',
];

const BATTLE_BELL_WISP = [
  '....WWWWWW....',
  '..WWLLLLLLWW..',
  '.WLLWWGGWWLLW.',
  'WLLWLBWWBLWLLW',
  'WLLWLLWWLLWLLW',
  '.WLLLLLLLLLLW.',
  '..WWGGGGGGWW..',
  '....WWWWWW....',
  '.....W..W.....',
];

const BATTLE_UMBRA = [
  'W.....WW.....W',
  'WLW..WWWW..WLW',
  '.WW.WBBBBW.WW.',
  '..WWLBWWBLWW..',
  '..WWBBBBBBWW..',
  '.WWWWWWWWWWWW.',
  'WWLGGDDDDGGLWW',
  'W.LGDDDDDDGL.W',
  'W.WDDDDDDDDW.W',
  '..WDDDDDDDDW..',
  '.WW.W.WW.W.WW.',
  'WW..W.WW.W..WW',
];

const BATTLE_VELORA = [
  '.WW...WW...WW.',
  'WLLW.WWWW.WLLW',
  '.WWWWLLLLWWWW.',
  '..WWLBWWBLWW..',
  '..WWLLLLLLWW..',
  '.WLWWWWWWWWLW.',
  'WWLGGWWWWGGLWW',
  'W.WGGWWWWGGW.W',
  '.WWGGGGGGGGWW.',
  '..WLLLLLLLLW..',
  '.WWLLLLLLLLWW.',
  '.W..WW..WW..W.',
];

export interface BattleSpriteState {
  id: string;
  time: number;
  hitFlash: boolean;
  shake: number;
  spareGlow: number;
  dissolve: number;
  truePhase?: boolean;
  scale?: number;
  telegraph?: boolean;
}

// --- DLC BATTLE ENEMY & BOSS MATRICES ---
const BATTLE_MARBLE_GUARD = [
  '...WWWW...',
  '..WLLLLW..',
  '..WBBBBW..',
  '.WWGGGGWW.',
  'WWLWWWWLWW',
  'W.WGGGGW.W',
  '..WWWWWW..',
  '..W.WW.W..',
];

const BATTLE_DAWN_MOTH = [
  'WW......WW',
  'WLW.WW.WLW',
  'WLLWWWWLLW',
  '.WWLBBWW..',
  '..WWWWWW..',
  '.W..WW..W.',
  'W...WW...W',
];

const BATTLE_SILK_DRIFTER = [
  '..WWWWWW..',
  '.WLLLLLLW.',
  'WWBBBBBBWW',
  '.WWGGGGWW.',
  'W.WWLLWW.W',
  '..W.WW.W..',
  '.W..WW..W.',
];

const BATTLE_AQUEDUCT_ECHO = [
  '....WW....',
  '...WLLW...',
  '..WWBBWW..',
  '.WWGGGGWW.',
  'WWGWWWWGWW',
  '..WGGGGW..',
  '...WWWW...',
  '..W.WW.W..',
];

const BATTLE_ASH_KNIGHT = [
  '.W..WW..W.',
  '.WWWWWWWW.',
  '..WLBBWL..',
  '.WWGGGGWW.',
  'WWLWWWWLWW',
  '.WGGGGGGW.',
  '..WWLLWW..',
  '..W.WW.W..',
];

const BATTLE_CEFIRO = [
  'W...WW...W',
  'WW.WWWW.WW',
  '.WWBBBBWW.',
  '..WWLLWW..',
  'WWWWGGGGWW',
  'WLWGGGGWLW',
  '.W.WWWW.W.',
  '..W.WW.W..',
  '.W..WW..W.',
];

const BATTLE_NIOBE = [
  '...W..W...',
  '..WWWWWW..',
  '.WWBBBBWW.',
  'WWLLWWLLWW',
  'WGGGGGGGGW',
  '.WWLLLLWW.',
  'WWGGGGGGWW',
  '.W.WWWW.W.',
  '..W....W..',
];

const BATTLE_PRIMORDIAL = [
  'W..WWWW..W',
  'WWBBBBBBWW',
  '.WBBWWBBW.',
  'WWGGGGGGWW',
  'W.GBGGGB.W',
  'WWGGGGGGWW',
  '.WWLLLLWW.',
  'W..W..W..W',
];

const BATTLE_HERALDO = [
  'W.W.WW.W.W',
  'WWWWWWWWWW',
  '.WWBBBBWW.',
  '.WBBWWBBW.',
  'WWLLLLLLWW',
  'WGGGGGGGGW',
  'WWGGGGGGWW',
  'W.WWWWWW.W',
  '.WWLLLLWW.',
  '..W.WW.W..',
];

const BATTLE_INK_HOUND = [
  'W...W.......',
  'WW.WWWWW....',
  '.WWBWWBWWW..',
  '.WWWWWWWWWW.',
  '..WWGGGGWW..',
  '.WWLLLLLLWW.',
  '.W.WW..WW.W.',
  'W..W....W..W',
];

const BATTLE_PAGE_WISP = [
  '.WWWWWWWW.',
  'WLLLLLLLLW',
  'WLWWBBWWLW',
  'WLLLLLLLLW',
  'WLGGGGGGWW',
  '.WLLLLLLW.',
  '.WW.WW.WW.',
  '..W.WW.W..',
];

const BATTLE_MIRROR_SHADE = [
  '..WWWWWW..',
  '.WWBBBBWW.',
  '.WLLWWLLW.',
  'WWGGGGGGWW',
  'W.WLLLLW.W',
  '.WWGGGGWW.',
  '..WWWWWW..',
  '.W..WW..W.',
];

const BATTLE_QUILL_KNIGHT = [
  '....WW....',
  '...WWWW...',
  '..WWWWWW..',
  '.WWBBBBWW.',
  'WWLLLLLLWW',
  'WGWGGGGWGW',
  '.WWGGGGWW.',
  '..WWLLWW..',
  '.W..WW..W.',
];

const BATTLE_VELOX = [
  'W...WW...W',
  'WW.WWWW.WW',
  '.WLLBBLLW.',
  'WWGGGGGGWW',
  '.WLLLLLLW.',
  'WW.WWWW.WW',
  'W..W..W..W',
  '..W....W..',
];

const BATTLE_ASTREA = [
  'W.W.WW.W.W',
  '.WWWWWWWW.',
  '.WWBBBBWW.',
  'WWLLLLLLWW',
  'WGGWWWWGGW',
  '.WWGGGGWW.',
  'WW.LLLL.WW',
  '.W..WW..W.',
  '..W....W..',
];

const BATTLE_ARCHIVISTA = [
  'W..WWWW..W',
  'WWWWWWWWWW',
  '.WWBBBBWW.',
  '.WBBWWBBW.',
  'WWLLLLLLWW',
  'WGGGGGGGGW',
  'WWLWWWWLWW',
  'W.WGGGGW.W',
  '.WWLLLLWW.',
  '..W.WW.W..',
];

export function drawBattleEnemy(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  state: BattleSpriteState
): void {
  const { id, time, hitFlash, shake, spareGlow, dissolve, truePhase, telegraph } = state;
  let mat = BATTLE_MOTH;
  let baseScale = 5;

  switch (id) {
    case 'moth': mat = BATTLE_MOTH; baseScale = 4.6; break;
    case 'ink_wraith': mat = BATTLE_INK; baseScale = 4.6; break;
    case 'pendulum': mat = BATTLE_PENDULUM; baseScale = 4.8; break;
    case 'salt_beetle': mat = BATTLE_SALT_BEETLE; baseScale = 4.6; break;
    case 'thorn_stalker': mat = BATTLE_THORN_STALKER; baseScale = 4.8; break;
    case 'bell_wisp': mat = BATTLE_BELL_WISP; baseScale = 4.8; break;
    case 'mora': mat = BATTLE_MORA; baseScale = 5.4; break;
    case 'vesper': mat = BATTLE_VESPER; baseScale = 5.4; break;
    case 'chronos': mat = BATTLE_CHRONOS; baseScale = 5.6; break;
    case 'umbra': mat = BATTLE_UMBRA; baseScale = 5.8; break;
    case 'velora': mat = BATTLE_VELORA; baseScale = 5.8; break;
    case 'aurelio': mat = BATTLE_AURELIO; baseScale = 6; break;
    case 'marble_guard': mat = BATTLE_MARBLE_GUARD; baseScale = 4.9; break;
    case 'dawn_moth': mat = BATTLE_DAWN_MOTH; baseScale = 4.8; break;
    case 'silk_drifter': mat = BATTLE_SILK_DRIFTER; baseScale = 4.9; break;
    case 'aqueduct_echo': mat = BATTLE_AQUEDUCT_ECHO; baseScale = 4.9; break;
    case 'ash_knight': mat = BATTLE_ASH_KNIGHT; baseScale = 5.1; break;
    case 'cefiro': mat = BATTLE_CEFIRO; baseScale = 5.8; break;
    case 'niobe': mat = BATTLE_NIOBE; baseScale = 5.8; break;
    case 'primordial': mat = BATTLE_PRIMORDIAL; baseScale = 6; break;
    case 'heraldo_silencio': mat = BATTLE_HERALDO; baseScale = 6.2; break;
    case 'ink_hound': mat = BATTLE_INK_HOUND; baseScale = 4.8; break;
    case 'page_wisp': mat = BATTLE_PAGE_WISP; baseScale = 4.8; break;
    case 'mirror_shade': mat = BATTLE_MIRROR_SHADE; baseScale = 4.9; break;
    case 'quill_knight': mat = BATTLE_QUILL_KNIGHT; baseScale = 5.1; break;
    case 'velox': mat = BATTLE_VELOX; baseScale = 5.8; break;
    case 'astrea': mat = BATTLE_ASTREA; baseScale = 5.9; break;
    case 'archivista': mat = BATTLE_ARCHIVISTA; baseScale = 6.2; break;
    default: mat = BATTLE_MOTH; baseScale = 4.6;
  }

  const s = baseScale * (state.scale ?? 1);
  const w = mat[0].length * s;
  const h = mat.length * s;
  const bob = Math.sin(time * 2.4) * 4;
  const sx = (Math.random() * 2 - 1) * shake;
  const sy = (Math.random() * 2 - 1) * shake * 0.5;
  const ox = cx - w / 2 + sx;
  const oy = cy - h + bob + sy;

  // Telegraph glint ring before boss launches a strike!
  if (telegraph && dissolve < 0.2) {
    const r = 30 + Math.sin(time * 26) * 8;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy - h * 0.55 + bob, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - r - 12, cy - h * 0.55 + bob);
    ctx.lineTo(cx + r + 12, cy - h * 0.55 + bob);
    ctx.stroke();
  }

  // True Phase Aurelio radiant pixel wings & crown rays
  if (id === 'aurelio' && (truePhase || spareGlow > 0.3)) {
    const rays = 12;
    ctx.save();
    ctx.translate(cx + sx, cy - h * 0.5 + bob + sy);
    ctx.strokeStyle = `rgba(255,255,255,${truePhase ? 0.6 : spareGlow * 0.45})`;
    ctx.lineWidth = 2;
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2 + time * 0.45;
      const r1 = 46 + Math.sin(time * 4 + i) * 4;
      const r2 = (truePhase ? 96 : 72) + Math.sin(time * 3 + i * 2) * 8;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (id === 'mora' && dissolve < 0.8) {
    const lx = cx + Math.cos(time * 1.4) * 66;
    const ly = cy - h * 0.55 + Math.sin(time * 2.1) * 14;
    const grad = ctx.createRadialGradient(lx, ly, 2, lx, ly, 24);
    grad.addColorStop(0, 'rgba(255,255,255,0.42)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(lx, ly, 24, 0, Math.PI * 2);
    ctx.fill();
    drawWorldSprite(ctx, 'lantern_prop', lx, ly + 8, time, 2);
  }

  if (id === 'chronos' && dissolve < 0.8) {
    ctx.save();
    ctx.translate(cx + sx, cy - h * 0.5 + bob + sy);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 53, Math.sin(a) * 53);
      ctx.lineTo(Math.cos(a) * 62, Math.sin(a) * 62);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    const mA = time * 0.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(mA) * 46, Math.sin(mA) * 46);
    ctx.stroke();
    ctx.restore();
  }

  if (id === 'vesper' && dissolve < 0.8) {
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1;
    [-40, -18, 18, 42].forEach((dx, i) => {
      const sway = Math.sin(time * 2 + i) * 3;
      ctx.beginPath();
      ctx.moveTo(cx + dx, 0);
      ctx.lineTo(cx + dx + sway, cy - h * 0.7 + bob);
      ctx.stroke();
    });
  }

  if (id === 'astrea' && dissolve < 0.8) {
    for (let i = 0; i < 6; i++) {
      const a = time * 1.1 + (i / 6) * Math.PI * 2;
      const sx2 = cx + Math.cos(a) * 68;
      const sy2 = cy - h * 0.52 + Math.sin(a) * 28 + bob;
      ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#BDBDBD';
      ctx.fillRect(Math.floor(sx2 - 2), Math.floor(sy2 - 2), 4, 4);
    }
  }

  if (id === 'archivista' && dissolve < 0.8) {
    for (let i = 0; i < 4; i++) {
      const a = time * 0.8 + (i / 4) * Math.PI * 2;
      const px2 = cx + Math.cos(a) * 74;
      const py2 = cy - h * 0.5 + Math.sin(a * 1.3) * 26 + bob;
      ctx.fillStyle = '#E8E8E8';
      ctx.fillRect(Math.floor(px2 - 5), Math.floor(py2 - 6), 10, 12);
      ctx.fillStyle = '#222222';
      ctx.fillRect(Math.floor(px2 - 3), Math.floor(py2 - 3), 6, 1);
      ctx.fillRect(Math.floor(px2 - 3), Math.floor(py2), 6, 1);
    }
  }

  // Calm resonance halo when enemy is ready to be released
  if (spareGlow > 0.05 && dissolve === 0) {
    ctx.save();
    ctx.strokeStyle = `rgba(255,255,255,${0.25 + spareGlow * 0.55})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy - h * 0.5 + bob, 56 + Math.sin(time * 5) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Ground shadow under boss
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(Math.floor(cx - w * 0.36), Math.floor(cy - 3), Math.floor(w * 0.72), 6);

  if (dissolve <= 0.01) {
    drawMatrix(ctx, mat, ox, oy, s, { invert: hitFlash });
  } else {
    for (let row = 0; row < mat.length; row++) {
      const line = mat[row];
      for (let col = 0; col < line.length; col++) {
        const ch = line[col];
        if (ch === '.') continue;
        const threshold = row / mat.length + ((col * 37 + row * 17) % 100) / 380;
        const progress = Math.max(0, Math.min(1, (dissolve - threshold * 0.6) / 0.5));
        if (progress >= 1) continue;
        const driftX = progress * (((col * 13) % 21) - 10) * 3.5;
        const driftY = -progress * (18 + (row * 7) % 22);
        ctx.globalAlpha = 1 - progress;
        ctx.fillStyle = PALETTE[ch] || '#FFFFFF';
        ctx.fillRect(Math.floor(ox + col * s + driftX), Math.floor(oy + row * s + driftY), Math.ceil(s), Math.ceil(s));
      }
    }
    ctx.globalAlpha = 1;
  }
}

// --- WORLD TILES (same crisp monochrome world textures!) ---
export function drawTile(
  ctx: CanvasRenderingContext2D,
  kind: number,
  px: number,
  py: number,
  size: number,
  tx: number,
  ty: number,
  theme: 'ruins' | 'forest' | 'salt' | 'clock' | 'sanctuary' | 'citadel' | 'grove' | 'aqueduct' | 'spire' | 'catacombs' | 'observatory' | 'library',
  t: number
): void {
  const hash = ((tx * 73 + ty * 137) ^ (tx * ty)) & 255;

  if (kind === 10) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(px, py, size, size);
    return;
  }

  if (kind === 0 || kind === 5 || kind === 6 || kind === 7 || kind === 8 || kind === 9) {
    ctx.fillStyle =
      theme === 'catacombs'
        ? '#090909'
        : theme === 'observatory'
          ? '#0E0E13'
          : theme === 'library'
            ? '#100E0C'
            : theme === 'citadel'
        ? '#141414'
        : theme === 'grove'
          ? '#0E0E0E'
          : theme === 'aqueduct'
            ? '#0B0B0B'
            : theme === 'spire'
              ? '#121212'
              : theme === 'sanctuary'
                ? '#0C0C0C'
                : theme === 'salt'
                  ? '#111111'
                  : '#080808';
    ctx.fillRect(px, py, size, size);

    if (kind === 5) {
      ctx.fillStyle = '#242424';
      ctx.fillRect(px, py, size, size);
      ctx.fillStyle = '#383838';
      if ((tx + ty) % 2 === 0) ctx.fillRect(px + 2, py + 2, size - 4, size - 4);
      ctx.fillStyle = '#6E6E6E';
      ctx.fillRect(px, py + 1, size, 1);
      ctx.fillRect(px, py + size - 2, size, 1);
    } else if (kind === 6) {
      ctx.fillStyle = '#141414';
      ctx.fillRect(px, py, size, size);
      if (hash % 3 === 0) {
        ctx.fillStyle = '#525252';
        ctx.fillRect(px + (hash % 12) + 4, py + ((hash * 3) % 14) + 4, 3, 2);
        ctx.fillRect(px + ((hash * 5) % 14) + 2, py + ((hash * 2) % 14) + 8, 2, 1);
      }
    } else if (kind === 7) {
      ctx.fillStyle = '#181818';
      ctx.fillRect(px, py, size, size);
      ctx.strokeStyle = '#363636';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 0.5, py + 0.5, size - 1, size - 1);
      if (hash % 4 === 0) {
        ctx.fillStyle = '#5A5A5A';
        ctx.fillRect(px + 3, py + 3, 2, 2);
        ctx.fillRect(px + size - 5, py + size - 5, 2, 2);
      }
    } else if (kind === 8) {
      ctx.fillStyle = '#2E2E2E';
      ctx.fillRect(px, py, size, size);
      ctx.strokeStyle = '#8C8C8C';
      ctx.strokeRect(px + 2.5, py + 2.5, size - 5, size - 5);
    } else if (kind === 9) {
      ctx.fillStyle = '#1F1F1F';
      ctx.fillRect(px, py, size, size);
      ctx.fillStyle = '#9A9A9A';
      ctx.fillRect(px + 4, py + size / 2 - 1, size - 8, 2);
    } else {
      if (hash % 5 === 0) {
        ctx.fillStyle = '#262626';
        ctx.fillRect(px + (hash % 16) + 2, py + ((hash * 7) % 16) + 2, 3, 1);
      }
      ctx.fillStyle = '#161616';
      ctx.fillRect(px, py, size, 1);
      ctx.fillRect(px, py, 1, size);
    }
    return;
  }

  if (kind === 1) {
    ctx.fillStyle = '#1E1E1E';
    ctx.fillRect(px, py, size, size);
    ctx.fillStyle = '#D8D8D8';
    ctx.fillRect(px, py, size, 4);
    ctx.fillStyle = '#6B6B6B';
    ctx.fillRect(px, py + 4, size, 2);
    ctx.fillStyle = '#383838';
    ctx.fillRect(px + 2, py + 10, size / 2 - 3, 6);
    ctx.fillRect(px + size / 2 + 1, py + 18, size / 2 - 3, 6);
    ctx.strokeStyle = '#0A0A0A';
    ctx.strokeRect(px + 0.5, py + 0.5, size - 1, size - 1);
    return;
  }

  if (kind === 2) {
    ctx.fillStyle = '#0C0C0C';
    ctx.fillRect(px, py, size, size);
    ctx.fillStyle = '#C9C9C9';
    ctx.fillRect(px + 4, py + 2, size - 8, size - 4);
    ctx.fillStyle = '#525252';
    ctx.fillRect(px + 6, py + 6, 4, size - 12);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(px + 2, py + 2, size - 4, 4);
    ctx.fillRect(px + 2, py + size - 6, size - 4, 4);
    return;
  }

  if (kind === 3) {
    ctx.fillStyle = '#191919';
    ctx.fillRect(px, py, size, size);
    ctx.fillStyle = '#B8B8B8';
    ctx.fillRect(px, py, size, 3);
    ctx.strokeStyle = Math.sin(t * 2.5 + tx + ty) > 0.5 ? '#FFFFFF' : '#787878';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(px + 6, py + 4);
    ctx.lineTo(px + 14, py + 12);
    ctx.lineTo(px + 10, py + 18);
    ctx.lineTo(px + 18, py + 24);
    ctx.stroke();
    return;
  }

  if (kind === 4) {
    ctx.fillStyle = '#030303';
    ctx.fillRect(px, py, size, size);
    const wave = Math.sin(t * 2 + tx * 0.9 + ty * 0.6);
    if (wave > 0.25) {
      ctx.fillStyle = '#3E3E3E';
      ctx.fillRect(px + 4, py + 8 + Math.round(wave * 3), size - 10, 1);
    }
    if (wave < -0.25) {
      ctx.fillStyle = '#2B2B2B';
      ctx.fillRect(px + 7, py + 18, size - 12, 1);
    }
    return;
  }

  if (kind === 11) {
    ctx.fillStyle = '#101010';
    ctx.fillRect(px, py, size, size);
    ctx.fillStyle = '#9C9C9C';
    ctx.fillRect(px + size / 2 - 3, py + size / 2, 6, size / 2);
    ctx.fillStyle = '#EAEAEA';
    ctx.fillRect(px + 3, py + 3, size - 6, size / 2 + 2);
    ctx.fillStyle = '#222222';
    ctx.fillRect(px + 6, py + 6, 4, 4);
    ctx.fillRect(px + size - 10, py + 8, 5, 3);
    ctx.strokeStyle = '#FFFFFF';
    ctx.strokeRect(px + 3.5, py + 3.5, size - 7, size / 2 + 1);
    return;
  }
}
