import { drawBench, drawMatrix, drawPlayer, drawWorldSprite } from './sprites';
import { EndingId } from './types';

const CROWN_MATRIX = [
  'W...W...W',
  'WW.WWW.WW',
  'WWWWWWWWW',
  '.WGGGGGW.',
];

const FLOWER_MATRICES = [
  [
    '...',
    '...',
    '.G.',
  ],
  [
    '...',
    '.W.',
    '.G.',
    '.G.',
  ],
  [
    '.W.',
    'WLW',
    '.G.',
    '.G.',
    '.G.',
  ],
];

const AURELIO_KNEEL_MATRIX = [
  '..........',
  '.W..WW..W.',
  '.WWWWWWWW.',
  '..WBBBBW..',
  '.WWLLLLWW.',
  'WWLWWWWLWW',
  'WLWGGGGWLW',
  '..WWWWWW..',
  '.WWLLLLWW.',
];

const RELIC_AMULET = [
  '..WW..',
  '.WLLW.',
  'WLWWLW',
  '.WLLW.',
  '..WW..',
];

const RELIC_QUILL = [
  '....WW',
  '...WLL',
  '..WLL.',
  '.WGG..',
  'WW....',
];

const RELIC_KEY = [
  '.WW...',
  'WLLW..',
  '.WWWW.',
  '...W.W',
];

const HEART_ECHO = [
  '.WW.WW.',
  'WWWWWWW',
  'WWLLLWW',
  '.WWWWW.',
  '..WWW..',
  '...W...',
];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOut(v: number): number {
  const t = clamp01(v);
  return 1 - (1 - t) * (1 - t);
}

function easeInOut(v: number): number {
  const t = clamp01(v);
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function drawStoneThrone(
  ctx: CanvasRenderingContext2D,
  cx: number,
  floorY: number,
  lit = 1
): void {
  const x = Math.floor(cx);
  const y = Math.floor(floorY);

  // Stone dais steps
  ctx.fillStyle = lit > 0.5 ? '#262626' : '#191919';
  ctx.fillRect(x - 62, y - 6, 124, 6);
  ctx.fillStyle = lit > 0.5 ? '#484848' : '#2C2C2C';
  ctx.fillRect(x - 62, y - 6, 124, 2);

  ctx.fillStyle = lit > 0.5 ? '#2E2E2E' : '#1F1F1F';
  ctx.fillRect(x - 46, y - 14, 92, 8);
  ctx.fillStyle = lit > 0.5 ? '#5A5A5A' : '#383838';
  ctx.fillRect(x - 46, y - 14, 92, 2);

  // Throne high carved backrest
  const seatTop = y - 34;
  ctx.fillStyle = '#141414';
  ctx.fillRect(x - 28, seatTop - 78, 56, 86);
  ctx.fillStyle = lit > 0.5 ? '#707070' : '#404040';
  ctx.fillRect(x - 28, seatTop - 78, 3, 86);
  ctx.fillRect(x + 25, seatTop - 78, 3, 86);
  ctx.fillRect(x - 28, seatTop - 78, 56, 3);

  // Stepped gothic spire finials
  ctx.fillStyle = lit > 0.5 ? '#8E8E8E' : '#4E4E4E';
  ctx.fillRect(x - 30, seatTop - 90, 8, 12);
  ctx.fillRect(x - 28, seatTop - 96, 4, 6);
  ctx.fillRect(x + 22, seatTop - 90, 8, 12);
  ctx.fillRect(x + 24, seatTop - 96, 4, 6);
  ctx.fillRect(x - 10, seatTop - 92, 20, 14);
  ctx.fillRect(x - 5, seatTop - 102, 10, 10);
  ctx.fillRect(x - 2, seatTop - 110, 4, 8);

  // Subtle carved diamond emblem on backrest
  ctx.fillStyle = lit > 0.5 ? '#C8C8C8' : '#555555';
  ctx.fillRect(x - 2, seatTop - 64, 4, 4);
  ctx.fillRect(x - 6, seatTop - 60, 12, 4);
  ctx.fillRect(x - 2, seatTop - 56, 4, 4);

  // Seat cushion & armrests
  ctx.fillStyle = '#242424';
  ctx.fillRect(x - 24, seatTop, 48, 20);
  ctx.fillStyle = lit > 0.5 ? '#9E9E9E' : '#555555';
  ctx.fillRect(x - 24, seatTop, 48, 3);
  ctx.fillStyle = '#1C1C1C';
  ctx.fillRect(x - 32, seatTop - 10, 10, 30);
  ctx.fillRect(x + 22, seatTop - 10, 10, 30);
  ctx.fillStyle = lit > 0.5 ? '#A8A8A8' : '#5C5C5C';
  ctx.fillRect(x - 33, seatTop - 12, 12, 3);
  ctx.fillRect(x + 21, seatTop - 12, 12, 3);
}

function drawPlantedGreatsword(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tilt = 0,
  glow = 0
): void {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));
  if (tilt !== 0) ctx.rotate(tilt);
  if (glow > 0) {
    const r = 20 + glow * 10;
    const g = ctx.createRadialGradient(0, -18, 2, 0, -18, r);
    g.addColorStop(0, `rgba(255,255,255,${0.25 * glow})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-r, -18 - r, r * 2, r * 2);
  }
  // Blade sunk into stone
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-2, -32, 4, 32);
  ctx.fillStyle = '#A0A0A0';
  ctx.fillRect(1, -30, 1, 28);
  // Crossguard & hilt
  ctx.fillStyle = '#DCDCDC';
  ctx.fillRect(-9, -35, 18, 4);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-2, -46, 4, 11);
  ctx.fillRect(-3, -49, 6, 3);
  ctx.restore();
}

function drawHallPillars(
  ctx: CanvasRenderingContext2D,
  vw: number,
  floorY: number,
  brightness = 1
): void {
  const xs = [44, 134, vw - 166, vw - 76];
  for (const px of xs) {
    ctx.fillStyle = brightness > 0.6 ? '#1E1E1E' : '#121212';
    ctx.fillRect(px, 28, 28, floorY - 28);
    ctx.fillStyle = brightness > 0.6 ? '#383838' : '#242424';
    ctx.fillRect(px - 4, 28, 36, 8);
    ctx.fillRect(px - 4, floorY - 10, 36, 10);
    ctx.fillRect(px + 2, 36, 2, floorY - 46);
  }
}

function drawFloorBand(
  ctx: CanvasRenderingContext2D,
  vw: number,
  vh: number,
  floorY: number,
  bright = 1
): void {
  ctx.fillStyle = bright > 0.6 ? '#141414' : '#0B0B0B';
  ctx.fillRect(0, floorY, vw, vh - floorY);
  ctx.fillStyle = bright > 0.6 ? '#5C5C5C' : '#303030';
  ctx.fillRect(0, floorY, vw, 2);
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0
      ? (bright > 0.6 ? '#1C1C1C' : '#101010')
      : (bright > 0.6 ? '#121212' : '#0A0A0A');
    ctx.fillRect(i * 42, floorY + 2, 40, vh - floorY - 2);
  }
}

function drawRisingLanterns(
  ctx: CanvasRenderingContext2D,
  vw: number,
  t: number,
  count: number
): void {
  for (let i = 0; i < count; i++) {
    const seed = (i * 97 + 41) % 100;
    const lx = 50 + ((seed * 5.4) % (vw - 100)) + Math.sin(t * 0.9 + i) * 10;
    const speed = 10 + (i % 4) * 4;
    const ly = 210 - ((t * speed + i * 38) % 240);
    const pulse = 0.55 + Math.sin(t * 2.5 + i * 1.7) * 0.25;
    ctx.fillStyle = `rgba(255,255,255,${pulse * 0.22})`;
    ctx.fillRect(Math.floor(lx - 6), Math.floor(ly - 6), 16, 16);
    ctx.fillStyle = `rgba(255,255,255,${pulse})`;
    ctx.fillRect(Math.floor(lx), Math.floor(ly), 4, 6);
    ctx.fillStyle = '#000000';
    ctx.fillRect(Math.floor(lx + 1), Math.floor(ly + 1), 2, 2);
    ctx.fillStyle = `rgba(255,255,255,${pulse})`;
    ctx.fillRect(Math.floor(lx + 1), Math.floor(ly + 2), 2, 2);
  }
}

function drawRainStreaks(
  ctx: CanvasRenderingContext2D,
  vw: number,
  floorY: number,
  t: number,
  count: number,
  alpha = 0.28
): void {
  ctx.fillStyle = `rgba(255,255,255,${alpha})`;
  for (let i = 0; i < count; i++) {
    const rx = ((i * 73) % (vw + 60)) - 30 - ((t * 18) % 28);
    const ry = ((i * 47 + t * (135 + (i % 5) * 20)) % (floorY + 20)) - 10;
    ctx.fillRect(Math.floor(rx), Math.floor(ry), 1, 9);
    // Tiny splash ripple on floor
    if (ry > floorY - 6 && ry < floorY + 2) {
      ctx.fillRect(Math.floor(rx - 3), Math.floor(floorY - 1), 7, 1);
    }
  }
}

function drawWellProp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  floorY: number,
  t: number,
  reflectKnight: boolean
): void {
  const x = Math.floor(cx);
  const y = Math.floor(floorY);

  // Back rim
  ctx.fillStyle = '#2B2B2B';
  ctx.fillRect(x - 36, y - 22, 72, 22);
  ctx.fillStyle = '#555555';
  ctx.fillRect(x - 38, y - 24, 76, 4);

  // Water surface inside well
  ctx.fillStyle = '#080808';
  ctx.fillRect(x - 30, y - 20, 60, 10);
  // Shimmering ripples
  for (let i = 0; i < 3; i++) {
    const rw = 12 + Math.floor(Math.sin(t * 2.2 + i * 2.1) * 6);
    const ry = y - 18 + i * 3;
    ctx.fillStyle = `rgba(255,255,255,${0.25 + (i === 1 ? 0.2 : 0)})`;
    ctx.fillRect(x - Math.floor(rw / 2), ry, rw, 1);
  }

  // Faint mirrored horned mask silhouette inside the water!
  if (reflectKnight) {
    const wob = Math.round(Math.sin(t * 3.1) * 1);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillRect(x - 4 + wob, y - 17, 2, 4);
    ctx.fillRect(x + 2 + wob, y - 17, 2, 4);
    ctx.fillRect(x - 4 + wob, y - 15, 8, 4);
    ctx.fillStyle = '#080808';
    ctx.fillRect(x - 3 + wob, y - 14, 2, 2);
    ctx.fillRect(x + 1 + wob, y - 14, 2, 2);
  }

  // Stone front wall bricks
  ctx.fillStyle = '#262626';
  ctx.fillRect(x - 34, y - 10, 68, 14);
  ctx.fillStyle = '#707070';
  ctx.fillRect(x - 34, y - 10, 68, 2);
  ctx.fillStyle = '#4A4A4A';
  ctx.fillRect(x - 16, y - 10, 2, 14);
  ctx.fillRect(x + 12, y - 10, 2, 14);
}

/**
 * Renders a distinct, animated monochrome pixel-art ending cutscene
 * on the 640×360 canvas, framed in the upper/middle viewport so the
 * bottom text strip stays crisp and never obscures the action.
 */
export function renderEndingScene(
  ctx: CanvasRenderingContext2D,
  endingId: EndingId,
  t: number,
  slide: number,
  vw: number,
  vh: number
): void {
  const floorY = 208;
  const cx = vw / 2;

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  if (endingId === 'trono_silencio') {
    // FINAL IV — Knight ascends the dais, turns, and sits alone on Aurelio's throne
    drawHallPillars(ctx, vw, floorY, 0.3);
    drawFloorBand(ctx, vw, vh, floorY, 0.3);

    // Cold void spotlight tightening onto the throne
    const pulse = 0.08 + Math.sin(t * 1.4) * 0.025;
    const spot = ctx.createRadialGradient(cx, floorY - 62, 12, cx, floorY - 40, 155);
    spot.addColorStop(0, `rgba(255,255,255,${pulse + 0.08})`);
    spot.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, vw, vh);

    // Lengthening void tendrils behind throne on later slides
    const shadowSpread = 22 + Math.min(slide, 3) * 18 + Math.sin(t * 2) * 3;
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let i = -3; i <= 3; i++) {
      const h = 44 + Math.abs(i) * 12 + Math.sin(t * 1.8 + i) * 6;
      ctx.fillRect(Math.floor(cx + i * (shadowSpread / 3.2) - 2), floorY - 34 - h, 4, h);
    }

    drawStoneThrone(ctx, cx, floorY, 0.3);
    // Fallen greatsword planted on the right edge of the dais
    drawPlantedGreatsword(ctx, cx + 64, floorY - 4, 0.24, 0);

    // Animation beat: Walk from left -> climb -> turn -> sit on throne
    const walkP = easeOut(t / 2.2);
    const walkFrame = Math.floor(t * 7) % 4;
    if (t < 2.2) {
      const kx = 175 + walkP * (cx - 175);
      const climbLift = t > 1.45 ? ((t - 1.45) / 0.75) * 28 : 0;
      drawPlayer(ctx, kx, floorY - 12 - climbLift, 'right', walkFrame, 2.3, false);
    } else if (t < 2.75) {
      // Brief still pause facing the viewer before sitting
      drawPlayer(ctx, cx, floorY - 40, 'down', 0, 2.3, false);
    } else {
      // Seated on the throne!
      drawPlayer(ctx, cx, floorY - 38, 'down', 0, 2.3, true);
      // Hollow pale crown slowly descends onto the knight's horns
      const crownP = easeOut((t - 2.9) / 1.2);
      const crownY = floorY - 104 + crownP * 26;
      drawMatrix(ctx, CROWN_MATRIX, cx - (CROWN_MATRIX[0].length * 2) / 2, crownY, 2);
      if (crownP >= 1 && Math.floor(t * 3) % 4 === 0) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(Math.floor(cx + 9), Math.floor(crownY - 1), 2, 2);
        ctx.fillRect(Math.floor(cx - 10), Math.floor(crownY + 1), 2, 2);
      }
    }

    // Subtle ash falling downward in silence
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let i = 0; i < 24; i++) {
      const px = (i * 53 + Math.sin(t * 0.7 + i) * 14) % vw;
      const py = (i * 39 + t * (10 + (i % 3) * 4)) % (floorY + 10);
      ctx.fillRect(Math.floor(px), Math.floor(py), i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1);
    }
  } else if (endingId === 'alba_papel') {
    // FINAL I — Helping Aurelio rise & dawn over the sanctuary with friends
    const dawnGlow = easeOut(t / 3.0);
    // Rising stepped pixel dawn sun behind the arch
    const sunY = floorY - 36 - dawnGlow * 52;
    const sunR = 38 + dawnGlow * 22;
    const grad = ctx.createRadialGradient(cx, sunY, 8, cx, sunY, sunR * 2.5);
    grad.addColorStop(0, `rgba(255,255,255,${0.22 + dawnGlow * 0.25})`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, vw, vh);

    // Crisp pixel dawn ring
    ctx.strokeStyle = `rgba(255,255,255,${0.25 + dawnGlow * 0.45})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, sunY, sunR, Math.PI, 0, false);
    ctx.stroke();

    drawHallPillars(ctx, vw, floorY, 0.9);
    drawFloorBand(ctx, vw, vh, floorY, 0.9);
    drawStoneThrone(ctx, cx, floorY, 0.8);

    // Companions softly appear on flanks as story advances (or after t > 2.5)
    const companionFade = clamp01(slide >= 1 ? 1 : (t - 2.6) / 1.4);
    if (companionFade > 0) {
      ctx.save();
      ctx.globalAlpha = companionFade;
      drawWorldSprite(ctx, 'mora_ow', 165, floorY - 6, t, 2.2, true);
      drawWorldSprite(ctx, 'moth_ow', 142, floorY - 36 + Math.sin(t * 3.5) * 4, t, 2, true);
      drawWorldSprite(ctx, 'vesper_ow', 214, floorY - 6, t, 2.2, false);
      drawWorldSprite(ctx, 'chronos_ow', vw - 185, floorY - 6, t, 2.2, false);
      ctx.restore();
    }

    // Core animation beat: Knight approaches kneeling Aurelio & helps him stand!
    const walkP = easeOut(t / 1.9);
    const helped = t >= 2.2;
    const standP = easeOut((t - 2.2) / 0.9);

    if (!helped) {
      const kx = cx - 96 + walkP * 54;
      drawPlayer(ctx, kx, floorY - 12, 'right', Math.floor(t * 7) % 4, 2.3, false);
      // Warm Eco glow carried by Knight
      const eo = Math.sin(t * 5) * 2;
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(Math.floor(kx + 12), Math.floor(floorY - 22 + eo), 8, 8);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.floor(kx + 14), Math.floor(floorY - 20 + eo), 4, 4);

      // Aurelio kneeling weakly on the right
      const ax = cx + 28;
      drawMatrix(ctx, AURELIO_KNEEL_MATRIX, ax - 12, floorY - 20, 2.4);
      // Greatsword resting slanted in front of him
      drawPlantedGreatsword(ctx, ax + 24, floorY - 2, 0.35, 0.2);
    } else {
      // Helping light bridge as Aurelio rises
      const bridgeAlpha = Math.max(0, 1 - (t - 2.2) / 1.8);
      if (bridgeAlpha > 0) {
        ctx.fillStyle = `rgba(255,255,255,${bridgeAlpha * 0.65})`;
        ctx.fillRect(Math.floor(cx - 42), Math.floor(floorY - 24), 56, 3);
        // Expanding gentle shock ring
        const rr = (t - 2.2) * 54;
        ctx.strokeStyle = `rgba(255,255,255,${bridgeAlpha * 0.7})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, floorY - 20, rr, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Knight steps slightly closer beside Aurelio
      drawPlayer(ctx, cx - 38 + standP * 6, floorY - 12, 'right', 0, 2.3, false);

      // Aurelio standing tall beside the Knight, bobbing gently
      const ay = floorY - 6 - standP * 4 + Math.sin(t * 1.8) * 0.6;
      drawWorldSprite(ctx, 'aurelio_ow', cx + 32, ay, t, 2.5, true);

      // Greatsword planted upright firmly in the stone between them
      drawPlantedGreatsword(ctx, cx - 2, floorY - 2, 0, 0.4 + Math.sin(t * 2.5) * 0.15);
    }

    drawRisingLanterns(ctx, vw, t, 14);
    drawRainStreaks(ctx, vw, floorY, t, 18, 0.18);
  } else if (endingId === 'latido_eterno') {
    // FINAL II — True Secret Ending: 3 relics awaken the core, rift opens, walk together
    const openP = easeInOut((t - 2.0) / 1.8);
    const riftW = 14 + openP * 124;

    // Open sanctuary doorway shining bright white rain
    const g = ctx.createRadialGradient(cx, floorY - 82, 10, cx, floorY - 70, 210);
    g.addColorStop(0, `rgba(255,255,255,${0.25 + openP * 0.4})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, vw, vh);

    // Pale curving roots framing both sides of the rift
    ctx.fillStyle = '#383838';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(Math.floor(cx - riftW / 2 - 42 + i * 6), 18 + i * 28, 12, 34);
      ctx.fillRect(Math.floor(cx + riftW / 2 + 30 - i * 6), 18 + i * 28, 12, 34);
    }

    // Sanctuary rift light column
    ctx.fillStyle = `rgba(255,255,255,${0.18 + openP * 0.62})`;
    ctx.fillRect(Math.floor(cx - riftW / 2), 20, Math.floor(riftW), floorY - 20);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(Math.floor(cx - riftW / 2 - 3), 20, 3, floorY - 20);
    ctx.fillRect(Math.floor(cx + riftW / 2), 20, 3, floorY - 20);

    drawFloorBand(ctx, vw, vh, floorY, 1);

    // Beat 0: 3 Relics orbit and converge into the Heart of Eco
    if (t < 2.2) {
      const converge = easeInOut(t / 2.0);
      const orbitR = 54 * (1 - converge * 0.85);
      const coreY = floorY - 68;
      const mats = [RELIC_AMULET, RELIC_QUILL, RELIC_KEY];
      for (let i = 0; i < 3; i++) {
        const ang = t * 2.8 + (i * Math.PI * 2) / 3;
        const rx = cx + Math.cos(ang) * orbitR;
        const ry = coreY + Math.sin(ang) * (orbitR * 0.55);
        drawMatrix(ctx, mats[i], rx - 6, ry - 6, 2);
      }
      // Pulse ring when nearly converged
      if (t > 1.4) {
        const hp = (t - 1.4) * 3;
        drawMatrix(ctx, HEART_ECHO, cx - 10, coreY - 8 + Math.sin(t * 9) * 2, 3);
        ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, 1 - hp / 2.2)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, coreY, hp * 48, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Knight & Aurelio looking up from either side
      drawPlayer(ctx, cx - 72, floorY - 12, 'right', 0, 2.3, false);
      drawWorldSprite(ctx, 'aurelio_ow', cx + 72, floorY - 10, t, 2.4, true);
    } else {
      // Beat 1: Heart pulses softly high in the light while both walk into the rift together!
      const walkTogether = easeInOut((t - 2.2) / 3.8);
      const fadeIntoLight = Math.max(0.28, 1 - walkTogether * 0.55);
      const coreY = floorY - 94 + Math.sin(t * 2.2) * 4;
      drawMatrix(ctx, HEART_ECHO, cx - 10, coreY - 8, 3);

      const scale = 2.35 - walkTogether * 0.7;
      const offsetY = walkTogether * 16;
      const walkFrame = walkTogether < 0.96 ? Math.floor(t * 5) % 4 : 0;

      ctx.save();
      ctx.globalAlpha = fadeIntoLight;
      drawPlayer(ctx, cx - 22 + walkTogether * 6, floorY - 12 - offsetY, 'up', walkFrame, scale, false);
      drawWorldSprite(ctx, 'aurelio_ow', cx + 22 - walkTogether * 6, floorY - 10 - offsetY, t, scale + 0.1, true);
      ctx.restore();
    }

    drawRainStreaks(ctx, vw, floorY, t, 38, 0.36);
    drawRisingLanterns(ctx, vw, t, 10);
  } else if (endingId === 'equilibrio_ceniza') {
    // FINAL III — Neutral Ending: Quiet hall, distant empty throne, Knight rests on the bench
    drawHallPillars(ctx, vw, floorY, 0.55);
    drawFloorBand(ctx, vw, vh, floorY, 0.55);

    // Distant silhouette of the empty throne
    ctx.save();
    ctx.globalAlpha = 0.55;
    drawStoneThrone(ctx, cx - 110, floorY, 0.35);
    ctx.restore();

    // Diagonal shaft of pale light illuminating the iron bench
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.moveTo(cx + 12, 0);
    ctx.lineTo(cx + 138, 0);
    ctx.lineTo(cx + 188, floorY);
    ctx.lineTo(cx + 42, floorY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Iron bench on the right side
    const benchX = cx + 106;
    drawBench(ctx, benchX, floorY - 8, t);

    // Beat: Knight walks quietly from the throne side, pauses, then sits on the bench
    if (t < 2.1) {
      const p = easeOut(t / 2.1);
      const kx = cx - 34 + p * (benchX - (cx - 34));
      drawPlayer(ctx, kx, floorY - 12, 'right', Math.floor(t * 6) % 4, 2.3, false);
    } else if (t < 2.8) {
      // Brief look back toward the empty throne
      drawPlayer(ctx, benchX - 2, floorY - 12, 'left', 0, 2.3, false);
    } else {
      // Resting silently on the bench
      drawPlayer(ctx, benchX - 2, floorY - 7, 'down', 0, 2.3, true);
    }

    // Gentle drifting ash through the light shaft
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    for (let i = 0; i < 28; i++) {
      const px = (i * 41 + Math.sin(t * 0.8 + i) * 16) % vw;
      const py = (i * 29 + t * (14 + (i % 4) * 3)) % floorY;
      ctx.fillRect(Math.floor(px), Math.floor(py), 2, 2);
    }
  } else if (endingId === 'juramento_olvidado') {
    // FINAL V — Secret Well Ending: Rejecting the crown, watching the reflection, flower blooms
    // Soft mist glow
    const mist = ctx.createRadialGradient(cx - 88, floorY - 24, 10, cx - 88, floorY - 24, 180);
    mist.addColorStop(0, 'rgba(255,255,255,0.20)');
    mist.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 0, vw, vh);

    // Distant silent forest trunks
    ctx.fillStyle = '#181818';
    for (let i = 0; i < 8; i++) {
      const tx = i * 88 + 14;
      ctx.fillRect(tx, 14, 16 + (i % 3) * 8, floorY - 14);
    }

    drawFloorBand(ctx, vw, vh, floorY, 0.7);

    // Abandoned crown on a low stone plinth on the right
    const plinthX = cx + 106;
    ctx.fillStyle = '#2B2B2B';
    ctx.fillRect(plinthX - 18, floorY - 16, 36, 16);
    ctx.fillStyle = '#707070';
    ctx.fillRect(plinthX - 20, floorY - 18, 40, 3);
    drawMatrix(ctx, CROWN_MATRIX, plinthX - 9, floorY - 26, 2);

    // Stone well on the left
    const wellX = cx - 84;
    const standingByWell = t >= 2.25;
    drawWellProp(ctx, wellX, floorY, t, standingByWell);

    // Knight animation: look briefly at the crown -> turn away -> walk left to the well -> watch reflection
    if (t < 0.9) {
      drawPlayer(ctx, plinthX - 42, floorY - 12, 'right', 0, 2.3, false);
    } else if (t < 2.25) {
      const p = easeOut((t - 0.9) / 1.35);
      const kx = (plinthX - 42) - p * ((plinthX - 42) - (wellX + 54));
      drawPlayer(ctx, kx, floorY - 12, 'left', Math.floor(t * 7) % 4, 2.3, false);
    } else {
      drawPlayer(ctx, wellX + 54, floorY - 12, 'left', 0, 2.3, false);
      // Pale flower blooms gently next to the Knight
      const growT = t - 2.35;
      const stage = growT < 0.8 ? 0 : growT < 1.6 ? 1 : 2;
      const fMat = FLOWER_MATRICES[stage];
      drawMatrix(ctx, fMat, wellX + 74, floorY - fMat.length * 3, 3);
      if (stage === 2) {
        const fg = 0.25 + Math.sin(t * 2.5) * 0.1;
        ctx.fillStyle = `rgba(255,255,255,${fg})`;
        ctx.fillRect(wellX + 70, floorY - 22, 16, 16);
      }
    }

    // Rising pale mist wisps
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let i = 0; i < 16; i++) {
      const mx = (i * 46 + Math.sin(t * 0.6 + i) * 18) % vw;
      const my = floorY - ((t * (12 + (i % 3) * 5) + i * 24) % 160);
      ctx.fillRect(Math.floor(mx), Math.floor(my), 12 + (i % 3) * 8, 2);
    }
  } else if (endingId === 'dlc_vigilia') {
    // DLC FINAL I — Young Aurelio ascends the ancient throne and seals the silence inside himself
    drawHallPillars(ctx, vw, floorY, 0.55);
    drawFloorBand(ctx, vw, vh, floorY, 0.45);
    drawStoneThrone(ctx, cx, floorY, 0.55);

    // Tall silk seal threads descend slowly around the throne
    const sealP = easeOut(t / 3.0);
    ctx.fillStyle = `rgba(255,255,255,${0.25 + sealP * 0.35})`;
    for (let i = -2; i <= 2; i++) {
      const sx = Math.floor(cx + i * 24);
      const sh = Math.floor(sealP * (floorY - 12));
      ctx.fillRect(sx, 0, 1, sh);
    }

    if (t < 2.2) {
      const p = easeOut(t / 2.2);
      const kx = cx - 96 + p * 96;
      const lift = t > 1.3 ? ((t - 1.3) / 0.9) * 26 : 0;
      drawPlayer(ctx, kx, floorY - 12 - lift, 'right', Math.floor(t * 7) % 4, 2.35, false, 'hornet');
    } else {
      drawPlayer(ctx, cx, floorY - 38, 'down', 0, 2.35, true, 'hornet');
      drawPlantedGreatsword(ctx, cx + 52, floorY - 4, 0, 0.45 + Math.sin(t * 2.5) * 0.15);
      // Expanding slow heartbeat ring representing the centuries of vigil
      const rr = ((t - 2.2) * 32) % 110;
      ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, 0.45 - rr / 240)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, floorY - 58, rr, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let i = 0; i < 20; i++) {
      const px = (i * 59 + Math.sin(t * 0.6 + i) * 14) % vw;
      const py = (i * 33 + t * (10 + (i % 3) * 4)) % (floorY + 12);
      ctx.fillRect(Math.floor(px), Math.floor(py), 2, 2);
    }
  } else if (endingId === 'dlc_amanecer') {
    // DLC TRUE ENDING — Queen Alba, Iris & young Aurelio weave silk threads binding the 3 future relics
    const glowP = easeOut(t / 2.8);
    const sunG = ctx.createRadialGradient(cx, floorY - 76, 12, cx, floorY - 76, 175 + glowP * 40);
    sunG.addColorStop(0, `rgba(255,255,255,${0.25 + glowP * 0.35})`);
    sunG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 0, vw, vh);

    drawHallPillars(ctx, vw, floorY, 1);
    drawFloorBand(ctx, vw, vh, floorY, 1);

    // Three shining relics woven gently above them (passing the torch to Ceniza y Eco!)
    const orbitY = floorY - 98 + Math.sin(t * 2) * 4;
    const mats = [RELIC_AMULET, RELIC_QUILL, RELIC_KEY];
    for (let i = 0; i < 3; i++) {
      const rx = cx + (i - 1) * 56;
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(Math.floor(rx + 6), Math.floor(orbitY + 10), 1, floorY - (orbitY + 18));
      drawMatrix(ctx, mats[i], rx, orbitY + Math.sin(t * 2.5 + i) * 4, 2.2);
    }

    // Queen Alba, Iris, Young Mora & Young Víspera standing beside Aurelio
    drawWorldSprite(ctx, 'reina_alba', cx - 64, floorY - 8, t, 2.4, true);
    drawWorldSprite(ctx, 'iris', cx + 64, floorY - 8, t, 2.3, true);
    drawWorldSprite(ctx, 'mora_ow', cx - 122, floorY - 6, t, 2.1, false);
    drawWorldSprite(ctx, 'vesper_ow', cx + 122, floorY - 6, t, 2.1, false);

    // Young Aurelio standing tall center with pulsing Heart of Silk
    drawPlayer(ctx, cx, floorY - 12, 'down', 0, 2.4, false, 'hornet');
    drawMatrix(ctx, HEART_ECHO, cx - 10, floorY - 68 + Math.sin(t * 4) * 2, 2.5);

    drawRisingLanterns(ctx, vw, t, 16);
    drawRainStreaks(ctx, vw, floorY, t, 16, 0.16);
  } else if (endingId === 'dlc_silencio_eterno') {
    // DLC FINAL III — Shattered tower, Aguja Real raised under blowing ash
    drawHallPillars(ctx, vw, floorY, 0.35);
    drawFloorBand(ctx, vw, vh, floorY, 0.35);

    // Diagonal wind & ash streaks
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    for (let i = 0; i < 32; i++) {
      const wx = ((i * 61 - t * (90 + (i % 4) * 25)) % (vw + 60) + (vw + 60)) % (vw + 60) - 30;
      const wy = (i * 23 + t * 20) % floorY;
      ctx.fillRect(Math.floor(wx), Math.floor(wy), 8 + (i % 3) * 4, 1);
    }

    // Broken crown & shattered pillar rubble
    ctx.fillStyle = '#3B3B3B';
    ctx.fillRect(cx + 42, floorY - 14, 24, 14);
    ctx.fillRect(cx + 68, floorY - 8, 16, 8);
    drawMatrix(ctx, CROWN_MATRIX, cx + 48, floorY - 22, 2);

    // Young Aurelio stands firm with tall gleaming Aguja planted ahead
    drawPlayer(ctx, cx - 26, floorY - 12, 'right', 0, 2.45, false, 'hornet');
    drawPlantedGreatsword(ctx, cx + 10, floorY - 2, -0.14, 0.55 + Math.sin(t * 5) * 0.2);
  } else if (endingId === 'dlc2_tinta_libre') {
    // DLC II FINAL I — Liberated Archive: fluttering pages rising under moonlight
    drawHallPillars(ctx, vw, floorY, 0.72);
    drawFloorBand(ctx, vw, vh, floorY, 0.72);
    // Moonlit skylight beam
    const beam = ctx.createLinearGradient(cx, 0, cx, floorY);
    beam.addColorStop(0, 'rgba(255,255,255,0.22)');
    beam.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = beam;
    ctx.fillRect(cx - 88, 0, 176, floorY);
    // Rising ink-white pages
    for (let i = 0; i < 20; i++) {
      const px2 = cx - 180 + ((i * 39 + Math.sin(t + i) * 18) % 360);
      const py2 = floorY - (((t * 28 + i * 27) % (floorY + 20)));
      ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : '#CFCFCF';
      ctx.fillRect(Math.floor(px2), Math.floor(py2), 8, 10);
      ctx.fillStyle = '#222222';
      ctx.fillRect(Math.floor(px2 + 2), Math.floor(py2 + 3), 4, 1);
    }
    drawWorldSprite(ctx, 'vega', cx - 64, floorY - 8, t, 2.25, true);
    drawWorldSprite(ctx, 'archivista_ow', cx + 68, floorY - 8, t, 2.25, false);
    drawPlayer(ctx, cx, floorY - 12, 'down', 0, 2.4, false, 'shade');
    drawRisingLanterns(ctx, vw, t, 10);
  } else if (endingId === 'dlc2_eclipse_eterno') {
    // DLC II FINAL II — Eclipse de Papel: dark eclipse disc & silent throne
    drawHallPillars(ctx, vw, floorY, 0.3);
    drawFloorBand(ctx, vw, vh, floorY, 0.3);
    // Giant monochrome eclipse halo overhead
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, 88, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#050505';
    ctx.beginPath();
    ctx.arc(cx, 88, 39, 0, Math.PI * 2);
    ctx.fill();
    // Fallen pages across floor
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#787878' : '#3C3C3C';
      ctx.fillRect(cx - 170 + i * 26, floorY - 4 + (i % 3), 12, 3);
    }
    drawPlayer(ctx, cx - 10, floorY - 12, 'down', 0, 2.45, false, 'shade');
    drawPlantedGreatsword(ctx, cx + 32, floorY - 2, -0.1, 0.4 + Math.sin(t * 4) * 0.15);
  } else if (endingId === 'dlc2_pagina_cero') {
    // DLC II TRUE ENDING — Página Cero: full starlight skylight, Vega, Vélox, Astrea & Scribe
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, '#2B2B2B');
    sky.addColorStop(1, '#0C0C0C');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, vw, floorY);
    drawHallPillars(ctx, vw, floorY, 0.95);
    drawFloorBand(ctx, vw, vh, floorY, 0.95);
    // Constellation stars
    for (let i = 0; i < 36; i++) {
      const sx2 = (i * 73) % vw;
      const sy2 = (i * 41) % (floorY - 40);
      ctx.fillStyle = Math.sin(t * 3 + i) > 0 ? '#FFFFFF' : '#8A8A8A';
      ctx.fillRect(sx2, sy2, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
    }
    // Glowing Seal of the Archive floating above center
    drawMatrix(ctx, RELIC_QUILL, cx - 12, floorY - 106 + Math.sin(t * 2.4) * 5, 2.6);
    drawWorldSprite(ctx, 'vega', cx - 118, floorY - 8, t, 2.2, true);
    drawWorldSprite(ctx, 'velox_ow', cx - 58, floorY - 8, t, 2.2, true);
    drawWorldSprite(ctx, 'astrea_ow', cx + 58, floorY - 8, t, 2.2, true);
    drawWorldSprite(ctx, 'archivista_ow', cx + 118, floorY - 8, t, 2.2, true);
    drawPlayer(ctx, cx, floorY - 12, 'down', 0, 2.45, false, 'shade');
    drawRisingLanterns(ctx, vw, t, 18);
  }

  // Subtle top vignette for the ending title band
  const topFade = ctx.createLinearGradient(0, 0, 0, 62);
  topFade.addColorStop(0, 'rgba(0,0,0,0.65)');
  topFade.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topFade;
  ctx.fillRect(0, 0, vw, 62);

  // Clean bottom fade beneath the dialogue strip
  const botFade = ctx.createLinearGradient(0, floorY + 18, 0, vh);
  botFade.addColorStop(0, 'rgba(0,0,0,0)');
  botFade.addColorStop(1, 'rgba(0,0,0,0.92)');
  ctx.fillStyle = botFade;
  ctx.fillRect(0, floorY + 18, vw, vh - (floorY + 18));

  ctx.restore();
}
