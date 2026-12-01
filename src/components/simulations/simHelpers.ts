export const CANVAS_W = 660;
export const CANVAS_H = 400;

export function fmt(n: number, digits = 2): string {
  if (!Number.isFinite(n)) return '0';
  const rounded = Math.round(n * Math.pow(10, digits)) / Math.pow(10, digits);
  const clean = Math.abs(rounded) < 1e-9 ? 0 : rounded;
  return Number.isInteger(clean) ? String(clean) : clean.toFixed(digits).replace(/\.?0+$/, '');
}

export function fmtSignTerm(coeff: number, varName: string, isFirst = false): string {
  const c = Math.round(coeff * 100) / 100;
  if (Math.abs(c) < 1e-9) return '';
  if (isFirst) {
    if (c === 1 && varName) return varName;
    if (c === -1 && varName) return `-${varName}`;
    return `${fmt(c)}${varName}`;
  }
  const sign = c > 0 ? ' + ' : ' - ';
  const absC = Math.abs(c);
  if (absC === 1 && varName) return `${sign}${varName}`;
  return `${sign}${fmt(absC)}${varName}`;
}

export function fact(n: number): number {
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

export function comb(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  if (k === 0 || k === n) return 1;
  const kk = Math.min(k, n - k);
  let res = 1;
  for (let i = 1; i <= kk; i++) {
    res = (res * (n - kk + i)) / i;
  }
  return Math.round(res);
}

export function perm(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let res = 1;
  for (let i = 0; i < k; i++) res *= n - i;
  return res;
}

export function drawAxes2D(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  scale: number,
  width = CANVAS_W,
  height = CANVAS_H,
  xLabel = 'x',
  yLabel = 'y',
) {
  ctx.strokeStyle = '#eef2f7';
  ctx.lineWidth = 1;
  for (let x = ox % scale; x < width; x += scale) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = oy % scale; y < height; y += scale) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(12, oy);
  ctx.lineTo(width - 12, oy);
  ctx.moveTo(ox, height - 12);
  ctx.lineTo(ox, 12);
  ctx.stroke();

  // Arrow heads
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.moveTo(width - 10, oy);
  ctx.lineTo(width - 17, oy - 3.5);
  ctx.lineTo(width - 17, oy + 3.5);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(ox, 10);
  ctx.lineTo(ox - 3.5, 17);
  ctx.lineTo(ox + 3.5, 17);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#64748b';
  ctx.font = '11px "JetBrains Mono", monospace';
  for (let i = -10; i <= 10; i++) {
    if (i === 0) continue;
    const px = ox + i * scale;
    if (px > 24 && px < width - 26) {
      ctx.fillText(String(i), px - (i < 0 ? 7 : 3), oy + 14);
    }
    const py = oy - i * scale;
    if (py > 20 && py < height - 16) {
      ctx.fillText(String(i), ox + 6, py + 4);
    }
  }
  ctx.fillStyle = '#0f172a';
  ctx.font = 'italic 13px "Manrope", sans-serif';
  ctx.fillText(xLabel, width - 22, oy - 8);
  ctx.fillText(yLabel, ox + 10, 22);
  ctx.fillText('O', ox - 14, oy + 14);
}

export function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  lineWidth = 2.4,
  dashed = false,
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  if (dashed) ctx.setLineDash([5, 4]);

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.setLineDash([]);
  const angle = Math.atan2(dy, dx);
  const head = 9;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 7), y2 - head * Math.sin(angle - Math.PI / 7));
  ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 7), y2 - head * Math.sin(angle + Math.PI / 7));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawDot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  fill: string,
  radius = 5,
  stroke = '#ffffff',
) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export function drawRightAngle(
  ctx: CanvasRenderingContext2D,
  vx: number,
  vy: number,
  ux: number,
  uy: number,
  wx: number,
  wy: number,
  size = 10,
  color = '#64748b',
) {
  const lu = Math.hypot(ux, uy) || 1;
  const lw = Math.hypot(wx, wy) || 1;
  const u1x = (ux / lu) * size;
  const u1y = (uy / lu) * size;
  const w1x = (wx / lw) * size;
  const w1y = (wy / lw) * size;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(vx + u1x, vy + u1y);
  ctx.lineTo(vx + u1x + w1x, vy + u1y + w1y);
  ctx.lineTo(vx + w1x, vy + w1y);
  ctx.stroke();
  ctx.restore();
}

export function drawRoundBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string,
) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }
  ctx.restore();
}
