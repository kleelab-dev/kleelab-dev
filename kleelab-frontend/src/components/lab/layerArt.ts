/**
 * The six layers of the build scene, drawn with the 2D canvas API and used as
 * textures. Everything is drawn in white so the material colour can tint it
 * (chalk when done, sun yellow while that stage is the one happening now).
 *
 * Layout is shared: the browser bar sits in the top band (drawn by "Going
 * live"), the page content below it (drawn by "Build"). When the stack
 * flattens at the end, those two plus the hand-over stamp line up into one
 * finished site.
 */

export const ART_W = 1024;
export const ART_H = 640;

const PAD = 36;
const TOP = 110; // content starts below the browser bar band

type Ctx = CanvasRenderingContext2D;

/** next/font hashes family names, so read the real ones from the CSS variables. */
const FONTS = { mono: 'ui-monospace, monospace', display: 'system-ui, sans-serif' };

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function bar(ctx: Ctx, x: number, y: number, w: number, h = 12, alpha = 0.55) {
  ctx.save();
  ctx.globalAlpha = alpha;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.restore();
}

function frame(ctx: Ctx, dashed = false) {
  ctx.save();
  ctx.lineWidth = 3;
  if (dashed) ctx.setLineDash([14, 10]);
  roundRect(ctx, 6, 6, ART_W - 12, ART_H - 12, 28);
  ctx.stroke();
  ctx.restore();
  // Registration ticks at the corners, like a print.
  ctx.save();
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.7;
  for (const [x, y, dx, dy] of [
    [6, 6, 1, 1],
    [ART_W - 6, 6, -1, 1],
    [6, ART_H - 6, 1, -1],
    [ART_W - 6, ART_H - 6, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x - dx * 22, y);
    ctx.lineTo(x - dx * 6, y);
    ctx.moveTo(x, y - dy * 22);
    ctx.lineTo(x, y - dy * 6);
    ctx.stroke();
  }
  ctx.restore();
}

function label(ctx: Ctx, text: string, x: number, y: number, size = 20, alpha = 0.8) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `500 ${size}px ${FONTS.mono}`;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function cross(ctx: Ctx, x: number, y: number, w: number, h: number) {
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y + h);
  ctx.moveTo(x + w, y);
  ctx.lineTo(x, y + h);
  ctx.stroke();
  ctx.restore();
}

function tick(ctx: Ctx, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + s * 0.38, y + s * 0.4);
  ctx.lineTo(x + s, y - s * 0.45);
  ctx.stroke();
}

/** 01 · Planning — the written plan: notes, a checklist, a sticky note. */
function planning(ctx: Ctx) {
  frame(ctx, true);
  label(ctx, 'PLAN v1 · WHAT WE WILL BUILD', PAD + 12, 62, 20);
  const widths = [520, 460, 560, 380, 500, 300];
  widths.forEach((w, i) => bar(ctx, PAD + 12, 120 + i * 44, w, 12, 0.45));
  ctx.lineWidth = 3;
  [0, 1, 2].forEach((i) => {
    const y = 420 + i * 52;
    ctx.strokeRect(PAD + 12, y, 28, 28);
    if (i < 2) tick(ctx, PAD + 17, y + 14, 18);
    bar(ctx, PAD + 60, y + 8, 240 + i * 50, 12, 0.5);
  });
  // Sticky note, a little crooked.
  ctx.save();
  ctx.translate(780, 300);
  ctx.rotate(-0.06);
  ctx.globalAlpha = 0.16;
  ctx.fillRect(-120, -110, 240, 220);
  ctx.globalAlpha = 1;
  ctx.strokeRect(-120, -110, 240, 220);
  label(ctx, 'FIXED PRICE', -92, -60, 22, 1);
  bar(ctx, -92, -26, 170, 10, 0.6);
  bar(ctx, -92, 2, 130, 10, 0.6);
  label(ctx, 'DATES AGREED', -92, 70, 18, 0.9);
  ctx.restore();
}

/** 02 · Design — the wireframe: boxes with crosses where pictures will go. */
function design(ctx: Ctx) {
  frame(ctx);
  ctx.lineWidth = 2.5;
  // nav
  roundRect(ctx, PAD, TOP, ART_W - PAD * 2, 50, 12);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PAD + 30, TOP + 25, 12, 0, Math.PI * 2);
  ctx.stroke();
  [0, 1, 2].forEach((i) => bar(ctx, ART_W - PAD - 300 + i * 95, TOP + 19, 70, 12, 0.5));
  // hero: text left, image right
  bar(ctx, PAD + 10, TOP + 100, 380, 26, 0.55);
  bar(ctx, PAD + 10, TOP + 140, 300, 26, 0.55);
  bar(ctx, PAD + 10, TOP + 190, 340, 10, 0.4);
  bar(ctx, PAD + 10, TOP + 210, 280, 10, 0.4);
  roundRect(ctx, PAD + 10, TOP + 245, 150, 44, 22);
  ctx.stroke();
  roundRect(ctx, 560, TOP + 90, 392, 200, 14);
  ctx.stroke();
  cross(ctx, 560, TOP + 90, 392, 200);
  // cards
  [0, 1, 2].forEach((i) => {
    const x = PAD + i * 320;
    roundRect(ctx, x, TOP + 320, 296, 160, 14);
    ctx.stroke();
    cross(ctx, x, TOP + 320, 296, 90);
  });
  label(ctx, 'WIREFRAME · ROUND 2', ART_W - 290, ART_H - 22, 18, 0.7);
}

/** 03 · Build — the same layout, now solid. */
function build(ctx: Ctx) {
  ctx.lineWidth = 2;
  ctx.save();
  ctx.globalAlpha = 0.14;
  roundRect(ctx, PAD, TOP, ART_W - PAD * 2, 50, 12);
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(PAD + 30, TOP + 25, 12, 0, Math.PI * 2);
  ctx.fill();
  [0, 1, 2].forEach((i) => bar(ctx, ART_W - PAD - 300 + i * 95, TOP + 19, 70, 12, 0.8));
  bar(ctx, PAD + 10, TOP + 100, 380, 26, 1);
  bar(ctx, PAD + 10, TOP + 140, 300, 26, 1);
  bar(ctx, PAD + 10, TOP + 190, 340, 10, 0.6);
  bar(ctx, PAD + 10, TOP + 210, 280, 10, 0.6);
  roundRect(ctx, PAD + 10, TOP + 245, 150, 44, 22);
  ctx.fill();
  // image: layered hills, a sun
  ctx.save();
  roundRect(ctx, 560, TOP + 90, 392, 200, 14);
  ctx.clip();
  ctx.globalAlpha = 0.18;
  ctx.fillRect(560, TOP + 90, 392, 200);
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.moveTo(560, TOP + 290);
  ctx.bezierCurveTo(660, TOP + 180, 760, TOP + 260, 952, TOP + 170);
  ctx.lineTo(952, TOP + 290);
  ctx.fill();
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.arc(860, TOP + 140, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  [0, 1, 2].forEach((i) => {
    const x = PAD + i * 320;
    ctx.save();
    ctx.globalAlpha = 0.12;
    roundRect(ctx, x, TOP + 320, 296, 160, 14);
    ctx.fill();
    ctx.restore();
    roundRect(ctx, x, TOP + 320, 296, 160, 14);
    ctx.stroke();
    bar(ctx, x + 20, TOP + 350, 150, 16, 0.9);
    bar(ctx, x + 20, TOP + 382, 240, 9, 0.5);
    bar(ctx, x + 20, TOP + 400, 200, 9, 0.5);
    label(ctx, '→', x + 250, TOP + 462, 24, 0.9);
  });
}

/** 04 · Testing — red-pen marks, but in chalk: circles, ticks, a cursor. */
function testing(ctx: Ctx) {
  frame(ctx, true);
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  for (const [x, y, r] of [
    [PAD + 95, TOP + 267, 70],
    [756, TOP + 190, 130],
    [PAD + 448, TOP + 400, 90],
  ]) {
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.lineWidth = 5;
  tick(ctx, PAD + 175, TOP + 240, 34);
  tick(ctx, 900, TOP + 70, 34);
  tick(ctx, PAD + 555, TOP + 360, 34);
  // cursor arrow
  ctx.save();
  ctx.translate(430, TOP + 230);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 44);
  ctx.lineTo(12, 33);
  ctx.lineTo(22, 54);
  ctx.lineTo(30, 50);
  ctx.lineTo(20, 30);
  ctx.lineTo(36, 30);
  ctx.closePath();
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
  label(ctx, 'PHONE ✓  TABLET ✓  DESKTOP ✓', PAD + 12, ART_H - 26, 20, 0.85);
  label(ctx, '12 / 12 FIXED', ART_W - 220, 62, 20, 0.85);
}

/** 05 · Going live — the browser bar with your address in it. */
function live(ctx: Ctx) {
  frame(ctx);
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(6, 84);
  ctx.lineTo(ART_W - 6, 84);
  ctx.stroke();
  [0, 1, 2].forEach((i) => {
    ctx.beginPath();
    ctx.arc(46 + i * 30, 45, 9, 0, Math.PI * 2);
    if (i === 0) ctx.fill();
    else ctx.stroke();
  });
  roundRect(ctx, 180, 24, 560, 42, 21);
  ctx.stroke();
  // padlock
  ctx.save();
  ctx.translate(206, 45);
  ctx.strokeRect(-8, -3, 16, 12);
  ctx.beginPath();
  ctx.arc(0, -4, 6, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
  label(ctx, 'https://your-name.com', 230, 52, 20, 1);
  // "live" signal
  ctx.beginPath();
  ctx.arc(ART_W - 110, 45, 7, 0, Math.PI * 2);
  ctx.fill();
  label(ctx, 'LIVE', ART_W - 92, 52, 18, 1);
}

/** 06 · Hand-over — the stamp. */
function handover(ctx: Ctx) {
  ctx.save();
  ctx.translate(ART_W - 190, ART_H - 104);
  ctx.rotate(-0.12);
  ctx.lineWidth = 4;
  roundRect(ctx, -140, -52, 280, 104, 14);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  roundRect(ctx, -130, -42, 260, 84, 10);
  ctx.stroke();
  ctx.font = `800 50px ${FONTS.display}`;
  ctx.textAlign = 'center';
  ctx.fillText('YOURS', 0, 8);
  ctx.font = `500 14px ${FONTS.mono}`;
  ctx.fillText('CODE · ACCOUNTS · DOMAIN', 0, 32);
  ctx.restore();
}

export const LAYER_ART = [planning, design, build, testing, live, handover];

/** Draw one layer onto a fresh canvas, ready to become a texture. */
export function drawLayer(index: number) {
  const css = getComputedStyle(document.documentElement);
  const mono = css.getPropertyValue('--font-mono').trim();
  const display = css.getPropertyValue('--font-display').trim();
  if (mono) FONTS.mono = `${mono}, ui-monospace, monospace`;
  if (display) FONTS.display = `${display}, system-ui, sans-serif`;
  const canvas = document.createElement('canvas');
  canvas.width = ART_W;
  canvas.height = ART_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = '#ffffff';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  LAYER_ART[index](ctx);
  return canvas;
}
