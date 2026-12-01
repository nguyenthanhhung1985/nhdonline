import { SimulationKind } from '../../types/math';
import { CANVAS_H, CANVAS_W, drawArrow, drawAxes2D, drawDot, drawRightAngle, drawRoundBox, fmt, fmtSignTerm } from './simHelpers';
import { ModeOption, SimState, SliderSpec } from './simCatalog';

export interface SimUIDescriptor {
  liveFormula: string;
  tip: string;
  sliders: SliderSpec[];
  modes?: ModeOption[];
  modeLabel?: string;
  toggleLabel?: string;
  presetActions?: Array<{ label: string; apply: (prev: SimState) => SimState }>;
}

export const ALGEBRA_GEOMETRY_KINDS = new Set<SimulationKind>([
  'inequality2d',
  'linear_program',
  'trig_halfcircle',
  'triangle_solve',
  'vector_ops',
  'vector_scale',
  'vector_dot',
  'function_var',
  'quadratic',
  'quadratic_sign',
  'radical_eq',
  'line_2d',
  'line_rel_dist',
  'circle_tangent',
  'conic_sections',
]);

// Helper: clip polygon against half-plane a*x + b*y <= c
function clipHalfPlane(poly: Array<[number, number]>, a: number, b: number, c: number): Array<[number, number]> {
  if (poly.length === 0) return [];
  const out: Array<[number, number]> = [];
  const val = (p: [number, number]) => a * p[0] + b * p[1] - c;
  for (let i = 0; i < poly.length; i++) {
    const cur = poly[i];
    const nxt = poly[(i + 1) % poly.length];
    const d1 = val(cur);
    const d2 = val(nxt);
    const in1 = d1 <= 1e-9;
    const in2 = d2 <= 1e-9;
    if (in1 && in2) {
      out.push(nxt);
    } else if (in1 && !in2) {
      const t = d1 / (d1 - d2);
      out.push([cur[0] + t * (nxt[0] - cur[0]), cur[1] + t * (nxt[1] - cur[1])]);
    } else if (!in1 && in2) {
      const t = d1 / (d1 - d2);
      out.push([cur[0] + t * (nxt[0] - cur[0]), cur[1] + t * (nxt[1] - cur[1])]);
      out.push(nxt);
    }
  }
  return out;
}

export function drawAndDescribeAlgebraGeometry(
  ctx: CanvasRenderingContext2D | null,
  kind: SimulationKind,
  s: SimState,
): SimUIDescriptor {
  const ox = CANVAS_W / 2;
  const oy = CANVAS_H / 2;
  const scale = 38;
  const toPx = (x: number, y: number): [number, number] => [ox + x * scale, oy - y * scale];

  switch (kind) {
    case 'inequality2d': {
      // p1=a, p2=b, p3=c, p4=x0, p5=y0, mode: 0:<=, 1:<, 2:>=, 3:>
      const a = s.p1 === 0 && s.p2 === 0 ? 1 : s.p1;
      const b = s.p1 === 0 && s.p2 === 0 ? 1 : s.p2;
      const c = s.p3;
      const x0 = s.p4;
      const y0 = s.p5;
      const ops = ['\\le', '<', '\\ge', '>'];
      const opIdx = Math.min(3, Math.max(0, s.mode));
      const strict = opIdx === 1 || opIdx === 3;
      const isLe = opIdx === 0 || opIdx === 1;
      const lhs0 = a * x0 + b * y0;
      const testOk = isLe ? (strict ? lhs0 < c - 1e-9 : lhs0 <= c + 1e-9) : (strict ? lhs0 > c + 1e-9 : lhs0 >= c - 1e-9);

      if (ctx) {
        // Fill half-plane
        ctx.fillStyle = 'rgba(29, 78, 216, 0.14)';
        for (let px = 0; px < CANVAS_W; px += 4) {
          for (let py = 0; py < CANVAS_H; py += 4) {
            const x = (px + 2 - ox) / scale;
            const y = (oy - (py + 2)) / scale;
            const ok = isLe ? a * x + b * y <= c : a * x + b * y >= c;
            if (ok) ctx.fillRect(px, py, 4, 4);
          }
        }
        drawAxes2D(ctx, ox, oy, scale);

        // Boundary line ax + by = c
        ctx.save();
        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 2.6;
        if (strict) ctx.setLineDash([7, 5]);
        ctx.beginPath();
        if (Math.abs(b) > 0.05) {
          const xL = -ox / scale - 1;
          const xR = ox / scale + 1;
          const [px1, py1] = toPx(xL, (c - a * xL) / b);
          const [px2, py2] = toPx(xR, (c - a * xR) / b);
          ctx.moveTo(px1, py1);
          ctx.lineTo(px2, py2);
        } else {
          const xv = c / a;
          const [px] = toPx(xv, 0);
          ctx.moveTo(px, 0);
          ctx.lineTo(px, CANVAS_H);
        }
        ctx.stroke();
        ctx.restore();

        // Test point M0
        const [mx, my] = toPx(x0, y0);
        drawDot(ctx, mx, my, testOk ? '#059669' : '#e11d48', 6);
        drawRoundBox(ctx, mx + 10, my - 26, 152, 24, 6, testOk ? '#ecfdf5' : '#fff1f2', testOk ? '#6ee7b7' : '#fda4af');
        ctx.fillStyle = testOk ? '#047857' : '#be123c';
        ctx.font = '700 11.5px "Manrope", sans-serif';
        ctx.fillText(`M₀(${fmt(x0, 1)}; ${fmt(y0, 1)}) ${testOk ? '✓ Thuộc' : '✕ Không thuộc'}`, mx + 16, my - 10);
      }

      const lhsStr = `${fmtSignTerm(a, 'x', true)}${fmtSignTerm(b, 'y', a === 0)}`;
      return {
        liveFormula: `$$${lhsStr} ${ops[opIdx]} ${fmt(c, 1)} \\quad \\text{Tại } M_0(${fmt(x0, 1)}; ${fmt(y0, 1)}): ${fmt(lhs0, 1)} ${testOk ? '\\text{ thỏa mãn}' : '\\text{ không thỏa mãn}'}$$`,
        tip: strict
          ? 'Dấu $<$ hoặc $>$: đường thẳng bờ vẽ bằng NÉT ĐỨT (không lấy các điểm nằm trên bờ).'
          : 'Dấu $\\le$ hoặc $\\ge$: đường thẳng bờ vẽ bằng NÉT LIỀN (lấy cả các điểm nằm trên bờ).',
        modeLabel: 'Dấu bất phương trình',
        modes: [
          { value: 0, label: '≤ (nét liền)' },
          { value: 1, label: '< (nét đứt)' },
          { value: 2, label: '≥ (nét liền)' },
          { value: 3, label: '> (nét đứt)' },
        ],
        sliders: [
          { key: 'p1', label: 'Hệ số a (của x)', min: -4, max: 4, step: 0.5 },
          { key: 'p2', label: 'Hệ số b (của y)', min: -4, max: 4, step: 0.5 },
          { key: 'p3', label: 'Hằng số c', min: -6, max: 6, step: 0.5 },
          { key: 'p4', label: 'Hoành độ điểm thử x₀', min: -5, max: 5, step: 0.5 },
          { key: 'p5', label: 'Tung độ điểm thử y₀', min: -4, max: 4, step: 0.5 },
        ],
      };
    }

    case 'linear_program': {
      // System: x >= 0, y >= 0, x + y <= p1, 2x + y <= p2, x + 2y <= p3? Keep 2 clean slanted constraints + x>=0, y>=0:
      // Constraint 1: x + y <= p1 (e.g. 6), Constraint 2: 2x + y <= p2 (e.g. 8), Objective F = p3*x + p4*y, level slider p5 in [0..1]
      const c1 = s.p1;
      const c2 = s.p2;
      const m = s.p3;
      const n = s.p4;
      const findMax = s.mode === 0;

      // First quadrant origin shifted bottom-left for crisp view
      const qOx = 95;
      const qOy = CANVAS_H - 55;
      const qScale = 36;
      const qPx = (x: number, y: number): [number, number] => [qOx + x * qScale, qOy - y * qScale];

      let poly: Array<[number, number]> = [[0, 0], [14, 0], [14, 10], [0, 10]];
      poly = clipHalfPlane(poly, 1, 1, c1);
      poly = clipHalfPlane(poly, 2, 1, c2);

      const vals = poly.map((p) => ({ pt: p, f: m * p[0] + n * p[1] }));
      let opt = vals[0] || { pt: [0, 0] as [number, number], f: 0 };
      for (const v of vals) {
        if (findMax ? v.f > opt.f : v.f < opt.f) opt = v;
      }
      const fMin = Math.min(...vals.map((v) => v.f), 0);
      const fMax = Math.max(...vals.map((v) => v.f), 1);
      const fLevel = fMin + (s.p5 / 10) * (fMax - fMin || 1);

      if (ctx) {
        drawAxes2D(ctx, qOx, qOy, qScale);

        // Fill polygon
        if (poly.length >= 3) {
          ctx.save();
          ctx.fillStyle = 'rgba(37, 99, 235, 0.18)';
          ctx.strokeStyle = '#1d4ed8';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          poly.forEach((p, idx) => {
            const [px, py] = qPx(p[0], p[1]);
            if (idx === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Draw constraint lines
        const drawLine = (a: number, b: number, c: number, color: string, label: string) => {
          ctx.save();
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.6;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          const [px1, py1] = qPx(0, c / b);
          const [px2, py2] = qPx(c / a, 0);
          ctx.moveTo(px1, py1);
          ctx.lineTo(px2, py2);
          ctx.stroke();
          ctx.fillStyle = color;
          ctx.font = '600 11px "Manrope", sans-serif';
          ctx.fillText(label, px2 + 4, py2 - 4);
          ctx.restore();
        };
        drawLine(1, 1, c1, '#0284c7', `x + y = ${fmt(c1, 1)}`);
        drawLine(2, 1, c2, '#0f766e', `2x + y = ${fmt(c2, 1)}`);

        // Objective level line mx + ny = fLevel
        if (Math.abs(m) + Math.abs(n) > 0.05) {
          ctx.save();
          ctx.strokeStyle = '#e11d48';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          if (Math.abs(n) > 0.1) {
            const [lx1, ly1] = qPx(-1, (fLevel - m * -1) / n);
            const [lx2, ly2] = qPx(12, (fLevel - m * 12) / n);
            ctx.moveTo(lx1, ly1);
            ctx.lineTo(lx2, ly2);
          } else {
            const xv = fLevel / m;
            const [lx1, ly1] = qPx(xv, -1);
            const [lx2, ly2] = qPx(xv, 9);
            ctx.moveTo(lx1, ly1);
            ctx.lineTo(lx2, ly2);
          }
          ctx.stroke();
          ctx.restore();
        }

        // Vertices labels
        vals.forEach((v, idx) => {
          const [vx, vy] = qPx(v.pt[0], v.pt[1]);
          const isOpt = Math.abs(v.pt[0] - opt.pt[0]) < 1e-4 && Math.abs(v.pt[1] - opt.pt[1]) < 1e-4;
          drawDot(ctx, vx, vy, isOpt ? '#e11d48' : '#1d4ed8', isOpt ? 6.5 : 4.5);
          const name = String.fromCharCode(65 + idx);
          ctx.fillStyle = isOpt ? '#be123c' : '#1e3a8a';
          ctx.font = isOpt ? '700 11.5px "Manrope", sans-serif' : '600 11px "Manrope", sans-serif';
          ctx.fillText(
            `${name}(${fmt(v.pt[0], 1)}; ${fmt(v.pt[1], 1)}) → F=${fmt(v.f, 1)}${isOpt ? ' ★' : ''}`,
            vx + 8,
            vy - (idx % 2 === 0 ? 8 : -14),
          );
        });
      }

      return {
        liveFormula: `$$\\begin{cases} x \\ge 0, \\; y \\ge 0 \\\\ x + y \\le ${fmt(c1, 1)}, \\; 2x + y \\le ${fmt(c2, 1)} \\end{cases} \\implies ${findMax ? '\\max' : '\\min'} F = ${fmt(opt.f, 1)} \\text{ tại } (${fmt(opt.pt[0], 1)}; ${fmt(opt.pt[1], 1)})$$`,
        tip: 'Khi đường mức màu đỏ $mx + ny = F$ trượt song song qua miền đa giác, GTLN và GTNN luôn đạt tại một trong các đỉnh của đa giác nghiệm.',
        modeLabel: 'Mục tiêu tối ưu',
        modes: [
          { value: 0, label: 'Tìm Max F(x; y)' },
          { value: 1, label: 'Tìm Min F(x; y)' },
        ],
        sliders: [
          { key: 'p1', label: 'Giới hạn x + y ≤ c₁', min: 3, max: 9, step: 0.5 },
          { key: 'p2', label: 'Giới hạn 2x + y ≤ c₂', min: 4, max: 12, step: 0.5 },
          { key: 'p3', label: 'Hệ số m trong F = mx + ny', min: 0, max: 6, step: 1 },
          { key: 'p4', label: 'Hệ số n trong F = mx + ny', min: 0, max: 6, step: 1 },
          { key: 'p5', label: 'Trượt đường mức F (đỏ)', min: 0, max: 10, step: 0.2 },
        ],
      };
    }

    case 'trig_halfcircle': {
      // p1: alpha in [0..180], flag: show supplementary 180 - alpha
      const deg = Math.min(180, Math.max(0, s.p1));
      const rad = (deg * Math.PI) / 180;
      const cosA = Math.cos(rad);
      const sinA = Math.sin(rad);
      const is90 = Math.abs(deg - 90) < 0.8;
      const tanA = is90 ? Infinity : Math.tan(rad);
      const is0or180 = deg < 0.8 || deg > 179.2;
      const cotA = is0or180 ? Infinity : 1 / Math.tan(rad);

      if (ctx) {
        const cx = CANVAS_W / 2;
        const cy = CANVAS_H - 72;
        const R = 210;

        // Grid light
        ctx.strokeStyle = '#eef2f7';
        ctx.lineWidth = 1;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(cx + i * (R / 2), 24);
          ctx.lineTo(cx + i * (R / 2), cy + 36);
          ctx.stroke();
        }

        // Unit semicircle
        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(cx, cy, R, Math.PI, 0, false);
        ctx.stroke();

        // Axes Ox, Oy
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx - R - 45, cy);
        ctx.lineTo(cx + R + 45, cy);
        ctx.moveTo(cx, cy + 32);
        ctx.lineTo(cx, cy - R - 45);
        ctx.stroke();

        ctx.fillStyle = '#475569';
        ctx.font = '12px "JetBrains Mono", monospace';
        ctx.fillText('1', cx + R + 5, cy + 16);
        ctx.fillText('-1', cx - R - 20, cy + 16);
        ctx.fillText('1', cx + 7, cy - R - 8);
        ctx.fillText('O', cx - 14, cy + 16);
        ctx.fillText('x', cx + R + 32, cy - 8);
        ctx.fillText('y', cx + 8, cy - R - 32);

        const mx = cx + R * cosA;
        const my = cy - R * sinA;

        // Supplementary angle 180 - alpha if flag
        if (s.flag && Math.abs(deg - 90) > 2) {
          const sx = cx - R * cosA;
          const sy = my;
          ctx.save();
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = '#0f766e';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(sx, sy);
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx, cy);
          ctx.moveTo(mx, my);
          ctx.lineTo(sx, sy);
          ctx.stroke();
          drawDot(ctx, sx, sy, '#0f766e', 5);
          ctx.fillStyle = '#0f766e';
          ctx.font = '600 11.5px "Manrope", sans-serif';
          ctx.fillText(`M' (${fmt(180 - deg, 0)}°)`, sx + (cosA > 0 ? -74 : 8), sy - 10);
          ctx.restore();
        }

        // Angle arc
        ctx.fillStyle = 'rgba(29, 78, 216, 0.14)';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, 42, 0, -rad, true);
        ctx.closePath();
        ctx.fill();

        // Projection segments (cos on Ox, sin on Oy)
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(mx, cy);
        ctx.moveTo(mx, my);
        ctx.lineTo(cx, my);
        ctx.stroke();
        ctx.restore();

        // Highlight cos and sin along axes
        ctx.strokeStyle = cosA >= 0 ? '#0284c7' : '#e11d48';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(mx, cy);
        ctx.stroke();

        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx, my);
        ctx.stroke();

        // Radius OM
        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(mx, my);
        ctx.stroke();

        drawDot(ctx, mx, my, '#1d4ed8', 6);
        ctx.fillStyle = '#1e3a8a';
        ctx.font = '700 12px "Manrope", sans-serif';
        ctx.fillText(`M(cos α; sin α)`, mx + (cosA >= 0 ? 10 : -110), my - 10);
        ctx.fillStyle = cosA >= 0 ? '#0369a1' : '#be123c';
        ctx.fillText(`cos α = ${fmt(cosA, 3)}`, (cx + mx) / 2 - 36, cy + 26);
        ctx.fillStyle = '#047857';
        ctx.fillText(`sin α = ${fmt(sinA, 3)}`, cx + 10, (cy + my) / 2);
      }

      const tanText = is90 ? '\\text{KXĐ}' : fmt(tanA, 3);
      const cotText = is0or180 ? '\\text{KXĐ}' : fmt(cotA, 3);
      return {
        liveFormula: `$$\\alpha = ${fmt(deg, 0)}^\\circ \\implies \\sin\\alpha = ${fmt(sinA, 3)}, \\; \\cos\\alpha = ${fmt(cosA, 3)}, \\; \\tan\\alpha = ${tanText}, \\; \\cot\\alpha = ${cotText}$$`,
        tip: deg > 90
          ? 'Với góc tù $90^\\circ < \\alpha < 180^\\circ$: hoành độ $x_M = \\cos\\alpha < 0$, còn tung độ $y_M = \\sin\\alpha > 0$.'
          : 'Hai góc bù nhau $\\alpha$ và $180^\\circ - \\alpha$ có cùng tung độ ($\\sin(180^\\circ - \\alpha) = \\sin\\alpha$) và hoành độ đối nhau ($\\cos(180^\\circ - \\alpha) = -\\cos\\alpha$).',
        toggleLabel: 'Hiện điểm đối xứng góc bù M′(180° − α)',
        sliders: [
          { key: 'p1', label: 'Số đo góc α (từ 0° đến 180°)', min: 0, max: 180, step: 1, unit: '°' },
        ],
      };
    }

    case 'triangle_solve': {
      // p1=b, p2=c, p3=angle A (deg), flag=show circumcircle
      const b = s.p1;
      const c = s.p2;
      const Adeg = Math.min(165, Math.max(15, s.p3));
      const Arad = (Adeg * Math.PI) / 180;
      const a = Math.sqrt(Math.max(0.01, b * b + c * c - 2 * b * c * Math.cos(Arad)));
      const S = 0.5 * b * c * Math.sin(Arad);
      const R = a / (2 * Math.sin(Arad));
      const pSemi = (a + b + c) / 2;
      const rIn = S / pSemi;
      const cosB = (a * a + c * c - b * b) / (2 * a * c);
      const Bdeg = (Math.acos(Math.min(1, Math.max(-1, cosB))) * 180) / Math.PI;
      const Cdeg = 180 - Adeg - Bdeg;

      if (ctx) {
        // Coordinates in model space: A at (0,0), C at (b, 0), B at (c*cosA, c*sinA)
        const Ax = 0, Ay = 0;
        const Cx = b, Cy = 0;
        const Bx = c * Math.cos(Arad), By = c * Math.sin(Arad);
        const minX = Math.min(Ax, Bx, Cx);
        const maxX = Math.max(Ax, Bx, Cx);
        const minY = Math.min(Ay, By, Cy);
        const maxY = Math.max(Ay, By, Cy);

        const fitScale = Math.min(280 / Math.max(maxX - minX, 1), 210 / Math.max(maxY - minY, 1), 54);
        const midX = (minX + maxX) / 2;
        const midY = (minY + maxY) / 2;
        const toTriPx = (x: number, y: number): [number, number] => [
          CANVAS_W / 2 + (x - midX) * fitScale,
          CANVAS_H / 2 + 24 - (y - midY) * fitScale,
        ];

        const [pAx, pAy] = toTriPx(Ax, Ay);
        const [pBx, pBy] = toTriPx(Bx, By);
        const [pCx, pCy] = toTriPx(Cx, Cy);

        // Circumcircle
        if (s.flag && R < 15) {
          // Circumcenter of (0,0), (Cx,0), (Bx,By)
          const oxC = b / 2;
          const oyC = (Bx * Bx + By * By - b * Bx) / (2 * By || 0.001);
          const [pOx, pOy] = toTriPx(oxC, oyC);
          ctx.save();
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(pOx, pOy, R * fitScale, 0, Math.PI * 2);
          ctx.stroke();
          drawDot(ctx, pOx, pOy, '#0284c7', 4);
          ctx.fillStyle = '#0284c7';
          ctx.font = '600 11px "Manrope", sans-serif';
          ctx.fillText(`O (R=${fmt(R, 2)})`, pOx + 6, pOy - 6);
          ctx.restore();
        }

        // Altitude BH onto AC
        const [pHx, pHy] = toTriPx(Bx, 0);
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = '#0f766e';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(pBx, pBy);
        ctx.lineTo(pHx, pHy);
        if (Bx < 0 || Bx > b) {
          ctx.moveTo(pHx, pHy);
          ctx.lineTo(Bx < 0 ? pAx : pCx, pAy);
        }
        ctx.stroke();
        ctx.restore();

        // Triangle fill & edges
        ctx.fillStyle = 'rgba(29, 78, 216, 0.10)';
        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(pAx, pAy);
        ctx.lineTo(pBx, pBy);
        ctx.lineTo(pCx, pCy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Angle A arc
        ctx.fillStyle = 'rgba(225, 29, 72, 0.16)';
        ctx.beginPath();
        ctx.moveTo(pAx, pAy);
        ctx.arc(pAx, pAy, 28, 0, -Arad, true);
        ctx.closePath();
        ctx.fill();

        drawDot(ctx, pAx, pAy, '#e11d48', 5);
        drawDot(ctx, pBx, pBy, '#1d4ed8', 5);
        drawDot(ctx, pCx, pCy, '#1d4ed8', 5);

        ctx.fillStyle = '#0f172a';
        ctx.font = '700 13px "Manrope", sans-serif';
        ctx.fillText(`A (${fmt(Adeg, 0)}°)`, pAx - 26, pAy + 20);
        ctx.fillText(`B (${fmt(Bdeg, 1)}°)`, pBx - 18, pBy - 12);
        ctx.fillText(`C (${fmt(Cdeg, 1)}°)`, pCx + 8, pCy + 18);

        ctx.fillStyle = '#1e3a8a';
        ctx.font = '600 11.5px "Manrope", sans-serif';
        ctx.fillText(`b = ${fmt(b, 1)}`, (pAx + pCx) / 2 - 15, pAy + 18);
        ctx.fillText(`c = ${fmt(c, 1)}`, (pAx + pBx) / 2 - 38, (pAy + pBy) / 2);
        ctx.fillText(`a = ${fmt(a, 2)}`, (pBx + pCx) / 2 + 8, (pBy + pCy) / 2);
      }

      return {
        liveFormula: `$$a = \\sqrt{b^2+c^2-2bc\\cos A} = ${fmt(a, 2)}, \\quad R = \\frac{a}{2\\sin A} = ${fmt(R, 2)}, \\quad S = ${fmt(S, 2)}, \\; r = ${fmt(rIn, 2)}$$`,
        tip: Adeg > 90
          ? 'Góc $A > 90^\\circ$ nên $\\cos A < 0$, dẫn tới $a^2 = b^2 + c^2 - 2bc\\cos A > b^2 + c^2$.'
          : Math.abs(Adeg - 90) < 1
          ? 'Khi $A = 90^\\circ$, định lí Côsin trở thành định lí Pytago $a^2 = b^2 + c^2$ và tâm ngoại tiếp $O$ là trung điểm $BC$.'
          : 'Biết 2 cạnh $b, c$ và góc xen giữa $A$: dùng định lí Côsin tính $a$, rồi tính $S = \\frac{1}{2}bc\\sin A$ và $R = \\frac{a}{2\\sin A}$.',
        toggleLabel: 'Hiện đường tròn ngoại tiếp (O; R)',
        sliders: [
          { key: 'p1', label: 'Độ dài cạnh b = AC', min: 2, max: 7, step: 0.2 },
          { key: 'p2', label: 'Độ dài cạnh c = AB', min: 2, max: 7, step: 0.2 },
          { key: 'p3', label: 'Góc A (độ)', min: 20, max: 155, step: 1, unit: '°' },
        ],
      };
    }

    case 'vector_ops': {
      // mode 0: Sum Parallelogram, mode 1: Sum Head-to-tail (3 points), mode 2: Diff u - v
      const ux = s.p1, uy = s.p2;
      const vx = s.p3, vy = s.p4;
      const isDiff = s.mode === 2;
      const rx = isDiff ? ux - vx : ux + vx;
      const ry = isDiff ? uy - vy : uy + vy;

      if (ctx) {
        drawAxes2D(ctx, ox, oy, scale);
        const [uxP, uyP] = toPx(ux, uy);
        const [vxP, vyP] = toPx(vx, vy);
        const [rxP, ryP] = toPx(rx, ry);

        if (s.mode === 0) {
          // Parallelogram
          ctx.save();
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(uxP, uyP);
          ctx.lineTo(rxP, ryP);
          ctx.lineTo(vxP, vyP);
          ctx.stroke();
          ctx.restore();
          drawArrow(ctx, ox, oy, uxP, uyP, '#1d4ed8', 2.5);
          drawArrow(ctx, ox, oy, vxP, vyP, '#0284c7', 2.5);
          drawArrow(ctx, ox, oy, rxP, ryP, '#e11d48', 3);
        } else if (s.mode === 1) {
          // 3-point rule OA + AB = OB
          drawArrow(ctx, ox, oy, uxP, uyP, '#1d4ed8', 2.5);
          drawArrow(ctx, uxP, uyP, rxP, ryP, '#0284c7', 2.5);
          drawArrow(ctx, ox, oy, rxP, ryP, '#e11d48', 3);
          ctx.fillStyle = '#0369a1';
          ctx.font = '700 12px "Manrope", sans-serif';
          ctx.fillText('A', uxP + 6, uyP - 6);
          ctx.fillText('B', rxP + 6, ryP - 6);
        } else {
          // Difference u - v = BA (from tip of v to tip of u, and equivalent from O)
          drawArrow(ctx, ox, oy, uxP, uyP, '#1d4ed8', 2.5);
          drawArrow(ctx, ox, oy, vxP, vyP, '#0284c7', 2.5);
          drawArrow(ctx, vxP, vyP, uxP, uyP, '#e11d48', 2.8);
          drawArrow(ctx, ox, oy, rxP, ryP, '#e11d48', 2, true);
          ctx.fillStyle = '#be123c';
          ctx.font = '700 12px "Manrope", sans-serif';
          ctx.fillText('u⃗ − v⃗ = BA⃗', (vxP + uxP) / 2 + 8, (vyP + uyP) / 2 - 6);
        }

        ctx.fillStyle = '#1e3a8a';
        ctx.font = '700 12px "Manrope", sans-serif';
        ctx.fillText(`u⃗(${fmt(ux, 1)}; ${fmt(uy, 1)})`, uxP + 8, uyP - 8);
        ctx.fillStyle = '#0369a1';
        ctx.fillText(`v⃗(${fmt(vx, 1)}; ${fmt(vy, 1)})`, vxP + 8, vyP + 16);
        if (!isDiff) {
          ctx.fillStyle = '#be123c';
          ctx.fillText(`u⃗+v⃗(${fmt(rx, 1)}; ${fmt(ry, 1)})`, rxP + 8, ryP - 8);
        }
      }

      return {
        liveFormula: isDiff
          ? `$$\\vec{u} - \\vec{v} = \\vec{OA} - \\vec{OB} = \\vec{BA} = (${fmt(rx, 1)}; ${fmt(ry, 1)}), \\quad |\\vec{u}-\\vec{v}| = ${fmt(Math.hypot(rx, ry), 2)}$$`
          : `$$\\vec{u} + \\vec{v} = (${fmt(rx, 1)}; ${fmt(ry, 1)}), \\quad |\\vec{u}+\\vec{v}| = ${fmt(Math.hypot(rx, ry), 2)}$$`,
        tip: s.mode === 0
          ? 'Quy tắc hình bình hành: Hai vectơ chung gốc $\\vec{OA} + \\vec{OB}$ bằng đường chéo $\\vec{OC}$ xuất phát từ gốc chung.'
          : s.mode === 1
          ? 'Quy tắc ba điểm: Đặt điểm đầu $\\vec{v}$ nối vào điểm cuối $\\vec{u}$ thì $\\vec{OA} + \\vec{AB} = \\vec{OB}$.'
          : 'Quy tắc hiệu: $\\vec{OA} - \\vec{OB} = \\vec{BA}$ (mũi tên đi từ ngọn vectơ trừ $\\vec{OB}$ sang ngọn $\\vec{OA}$).',
        modeLabel: 'Phép toán vectơ',
        modes: [
          { value: 0, label: 'Tổng (Hình bình hành)' },
          { value: 1, label: 'Tổng (Nối đuôi 3 điểm)' },
          { value: 2, label: 'Hiệu u⃗ − v⃗ = BA⃗' },
        ],
        sliders: [
          { key: 'p1', label: 'Hoành độ x₁ của u⃗', min: -4, max: 4, step: 0.5 },
          { key: 'p2', label: 'Tung độ y₁ của u⃗', min: -4, max: 4, step: 0.5 },
          { key: 'p3', label: 'Hoành độ x₂ của v⃗', min: -4, max: 4, step: 0.5 },
          { key: 'p4', label: 'Tung độ y₂ của v⃗', min: -4, max: 4, step: 0.5 },
        ],
      };
    }

    case 'vector_scale': {
      // mode 0: k * a_vec, mode 1: Decomposition v = m*a + n*b & collinearity (m+n=1)
      const k = s.p1;
      const ax = s.p2, ay = s.p3;
      const m = s.p4, n = s.p5;
      const bx = -1.5, by = 2.5; // fixed basis b

      if (ctx) {
        drawAxes2D(ctx, ox, oy, scale);
        if (s.mode === 0) {
          const [axP, ayP] = toPx(ax, ay);
          const [kxP, kyP] = toPx(k * ax, k * ay);
          drawArrow(ctx, ox, oy, axP, ayP, '#1d4ed8', 2.8);
          if (Math.abs(k) > 0.05) {
            drawArrow(ctx, ox, oy + 14, kxP, kyP + 14, '#e11d48', 2.8);
          } else {
            drawDot(ctx, ox, oy + 14, '#e11d48', 5);
          }
          ctx.fillStyle = '#1e3a8a';
          ctx.font = '700 12px "Manrope", sans-serif';
          ctx.fillText(`a⃗(${fmt(ax, 1)}; ${fmt(ay, 1)})`, axP + 8, ayP - 8);
          ctx.fillStyle = '#be123c';
          ctx.fillText(`k·a⃗ (${fmt(k, 1)}·a⃗)`, kxP + 8, kyP + 28);
        } else {
          // Basis OA=(ax, ay), OB=(bx, by), point C = m*OA + n*OB
          const cx = m * ax + n * bx;
          const cy = m * ay + n * by;
          const [pAx, pAy] = toPx(ax, ay);
          const [pBx, pBy] = toPx(bx, by);
          const [pCx, pCy] = toPx(cx, cy);
          const [pMax, pMay] = toPx(m * ax, m * ay);
          const [pNbx, pNby] = toPx(n * bx, n * by);

          // Line AB to show collinearity when m + n = 1
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = '#0f766e';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(pAx - (pBx - pAx), pAy - (pBy - pAy));
          ctx.lineTo(pBx + (pBx - pAx), pBy + (pBy - pAy));
          ctx.stroke();

          ctx.strokeStyle = '#94a3b8';
          ctx.beginPath();
          ctx.moveTo(pMax, pMay);
          ctx.lineTo(pCx, pCy);
          ctx.lineTo(pNbx, pNby);
          ctx.stroke();
          ctx.restore();

          drawArrow(ctx, ox, oy, pAx, pAy, '#1d4ed8', 2.3);
          drawArrow(ctx, ox, oy, pBx, pBy, '#0284c7', 2.3);
          drawArrow(ctx, ox, oy, pCx, pCy, '#e11d48', 3);
          drawDot(ctx, pAx, pAy, '#1d4ed8', 4.5);
          drawDot(ctx, pBx, pBy, '#0284c7', 4.5);
          drawDot(ctx, pCx, pCy, '#e11d48', 5.5);

          ctx.fillStyle = '#1e3a8a';
          ctx.font = '700 12px "Manrope", sans-serif';
          ctx.fillText('A', pAx + 6, pAy - 6);
          ctx.fillText('B', pBx - 16, pBy - 6);
          ctx.fillStyle = '#be123c';
          ctx.fillText(`C (m+n=${fmt(m + n, 2)})`, pCx + 8, pCy - 8);
        }
      }

      if (s.mode === 0) {
        const dirText = Math.abs(k) < 0.05 ? '\\text{Vectơ-không } \\vec{0}' : k > 0 ? '\\text{Cùng hướng với } \\vec{a}' : '\\text{Ngược hướng với } \\vec{a}';
        return {
          liveFormula: `$$k\\vec{a} = ${fmt(k, 1)}(${fmt(ax, 1)}; ${fmt(ay, 1)}) = (${fmt(k * ax, 2)}; ${fmt(k * ay, 2)}), \\quad |k\\vec{a}| = ${fmt(Math.abs(k) * Math.hypot(ax, ay), 2)} \\; (${dirText})$$`,
          tip: k < 0
            ? 'Khi $k < 0$: vectơ $k\\vec{a}$ NGƯỢC HƯỚNG với $\\vec{a}$ và có độ dài $|k|\\cdot|\\vec{a}|$.'
            : 'Khi $k > 0$: vectơ $k\\vec{a}$ CÙNG HƯỚNG với $\\vec{a}$. Khi $k = 0$ thì $0\\cdot\\vec{a} = \\vec{0}$.',
          modeLabel: 'Chế độ thí nghiệm',
          modes: [
            { value: 0, label: 'Co giãn k·a⃗' },
            { value: 1, label: 'Thẳng hàng m+n = 1' },
          ],
          sliders: [
            { key: 'p1', label: 'Hệ số thực k', min: -2.5, max: 2.5, step: 0.1 },
            { key: 'p2', label: 'Hoành độ x_a', min: -3, max: 3, step: 0.5 },
            { key: 'p3', label: 'Tung độ y_a', min: -3, max: 3, step: 0.5 },
          ],
        };
      }

      const collinear = Math.abs(m + n - 1) < 0.05;
      return {
        liveFormula: `$$\\vec{OC} = ${fmt(m, 2)}\\vec{OA} + ${fmt(n, 2)}\\vec{OB}, \\quad m + n = ${fmt(m + n, 2)} ${collinear ? '\\implies A, B, C \\text{ thẳng hàng!}' : '\\ne 1'}$$`,
        tip: 'Tính chất quan trọng: Nếu $\\vec{OC} = m\\vec{OA} + n\\vec{OB}$ thì $A, B, C$ thẳng hàng khi và chỉ khi $m + n = 1$ (đặc biệt $m=n=0{,}5$ cho trung điểm $AB$).',
        modeLabel: 'Chế độ thí nghiệm',
        modes: [
          { value: 0, label: 'Co giãn k·a⃗' },
          { value: 1, label: 'Thẳng hàng m+n = 1' },
        ],
        sliders: [
          { key: 'p4', label: 'Hệ số m (của OA⃗)', min: -0.5, max: 1.5, step: 0.05 },
          { key: 'p5', label: 'Hệ số n (của OB⃗)', min: -0.5, max: 1.5, step: 0.05 },
          { key: 'p2', label: 'Hoành độ A', min: 1, max: 4, step: 0.5 },
          { key: 'p3', label: 'Tung độ A', min: -2, max: 3, step: 0.5 },
        ],
      };
    }

    case 'vector_dot': {
      // mode 0: Dot product + orthogonal projection, mode 1: Triangle ABC midpoint I & centroid G
      const x1 = s.p1, y1 = s.p2;
      const x2 = s.p3, y2 = s.p4;
      const dot = x1 * x2 + y1 * y2;
      const lu = Math.hypot(x1, y1);
      const lv = Math.hypot(x2, y2);
      const cosPhi = lu > 0.01 && lv > 0.01 ? Math.min(1, Math.max(-1, dot / (lu * lv))) : 0;
      const phiDeg = (Math.acos(cosPhi) * 180) / Math.PI;
      const isPerp = Math.abs(dot) < 0.05 && lu > 0.1 && lv > 0.1;

      if (ctx) {
        drawAxes2D(ctx, ox, oy, scale);
        if (s.mode === 0) {
          const [uxP, uyP] = toPx(x1, y1);
          const [vxP, vyP] = toPx(x2, y2);

          // Angle arc
          if (lu > 0.2 && lv > 0.2) {
            const a1 = Math.atan2(-y1, x1);
            const a2 = Math.atan2(-y2, x2);
            let diff = a2 - a1;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            ctx.fillStyle = isPerp ? 'rgba(5, 150, 105, 0.18)' : 'rgba(29, 78, 216, 0.14)';
            ctx.beginPath();
            ctx.moveTo(ox, oy);
            ctx.arc(ox, oy, 30, a1, a1 + diff, diff < 0);
            ctx.closePath();
            ctx.fill();
          }

          // Projection of u onto v
          if (lv > 0.2) {
            const t = dot / (lv * lv);
            const projX = t * x2;
            const projY = t * y2;
            const [pxP, pyP] = toPx(projX, projY);
            ctx.save();
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(uxP, uyP);
            ctx.lineTo(pxP, pyP);
            ctx.stroke();
            ctx.restore();
            drawDot(ctx, pxP, pyP, '#0f766e', 4.5);
          }

          drawArrow(ctx, ox, oy, uxP, uyP, '#1d4ed8', 2.8);
          drawArrow(ctx, ox, oy, vxP, vyP, isPerp ? '#059669' : '#0284c7', 2.8);

          ctx.fillStyle = '#1e3a8a';
          ctx.font = '700 12px "Manrope", sans-serif';
          ctx.fillText(`u⃗(${fmt(x1, 1)}; ${fmt(y1, 1)})`, uxP + 8, uyP - 8);
          ctx.fillStyle = isPerp ? '#047857' : '#0369a1';
          ctx.fillText(`v⃗(${fmt(x2, 1)}; ${fmt(y2, 1)})`, vxP + 8, vyP - 8);
        } else {
          // Triangle A(x1,y1), B(x2,y2), C(2,-2)
          const x3 = 2, y3 = -2;
          const ix = (x1 + x2) / 2, iy = (y1 + y2) / 2;
          const gx = (x1 + x2 + x3) / 3, gy = (y1 + y2 + y3) / 3;
          const [pAx, pAy] = toPx(x1, y1);
          const [pBx, pBy] = toPx(x2, y2);
          const [pCx, pCy] = toPx(x3, y3);
          const [pIx, pIy] = toPx(ix, iy);
          const [pGx, pGy] = toPx(gx, gy);

          ctx.fillStyle = 'rgba(29, 78, 216, 0.08)';
          ctx.strokeStyle = '#1d4ed8';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(pAx, pAy);
          ctx.lineTo(pBx, pBy);
          ctx.lineTo(pCx, pCy);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = '#0f766e';
          ctx.beginPath();
          ctx.moveTo(pCx, pCy);
          ctx.lineTo(pIx, pIy);
          ctx.stroke();
          ctx.restore();

          drawDot(ctx, pAx, pAy, '#1d4ed8', 5);
          drawDot(ctx, pBx, pBy, '#1d4ed8', 5);
          drawDot(ctx, pCx, pCy, '#1d4ed8', 5);
          drawDot(ctx, pIx, pIy, '#0f766e', 5);
          drawDot(ctx, pGx, pGy, '#e11d48', 6);

          ctx.fillStyle = '#0f172a';
          ctx.font = '700 12px "Manrope", sans-serif';
          ctx.fillText(`A(${fmt(x1, 1)};${fmt(y1, 1)})`, pAx + 6, pAy - 6);
          ctx.fillText(`B(${fmt(x2, 1)};${fmt(y2, 1)})`, pBx + 6, pBy - 6);
          ctx.fillText(`C(2;-2)`, pCx + 6, pCy + 14);
          ctx.fillStyle = '#0f766e';
          ctx.fillText(`I(${fmt(ix, 2)};${fmt(iy, 2)})`, pIx + 6, pIy - 6);
          ctx.fillStyle = '#be123c';
          ctx.fillText(`G(${fmt(gx, 2)};${fmt(gy, 2)})`, pGx + 8, pGy + 14);
        }
      }

      if (s.mode === 1) {
        const ix = (x1 + x2) / 2, iy = (y1 + y2) / 2;
        const gx = (x1 + x2 + 2) / 3, gy = (y1 + y2 - 2) / 3;
        return {
          liveFormula: `$$I_{AB} = (${fmt(ix, 2)}; ${fmt(iy, 2)}), \\qquad G_{\\triangle ABC} = (${fmt(gx, 2)}; ${fmt(gy, 2)}) \\quad (\\text{với } C(2;-2))$$`,
          tip: 'Tọa độ trung điểm $I$ là trung bình cộng 2 đỉnh; tọa độ trọng tâm $G$ là trung bình cộng 3 đỉnh $\\triangle ABC$.',
          modeLabel: 'Chế độ Oxy',
          modes: [
            { value: 0, label: 'Tích vô hướng & Góc' },
            { value: 1, label: 'Trung điểm I & Trọng tâm G' },
          ],
          sliders: [
            { key: 'p1', label: 'x_A', min: -4, max: 4, step: 0.5 },
            { key: 'p2', label: 'y_A', min: -3, max: 4, step: 0.5 },
            { key: 'p3', label: 'x_B', min: -4, max: 4, step: 0.5 },
            { key: 'p4', label: 'y_B', min: -3, max: 4, step: 0.5 },
          ],
        };
      }

      return {
        liveFormula: `$$\\vec{u}\\cdot\\vec{v} = ${fmt(x1, 1)}\\cdot(${fmt(x2, 1)}) + ${fmt(y1, 1)}\\cdot(${fmt(y2, 1)}) = ${fmt(dot, 2)}, \\quad (\\vec{u}, \\vec{v}) \\approx ${fmt(phiDeg, 1)}^\\circ$$`,
        tip: isPerp
          ? 'Tích vô hướng $\\vec{u}\\cdot\\vec{v} = 0 \\implies \\vec{u} \\perp \\vec{v}$ (góc bằng $90^\\circ$!).'
          : dot > 0
          ? '$\\vec{u}\\cdot\\vec{v} > 0 \\implies$ góc giữa hai vectơ là góc NHỌN ($< 90^\\circ$).'
          : '$\\vec{u}\\cdot\\vec{v} < 0 \\implies$ góc giữa hai vectơ là góc TÙ ($> 90^\\circ$).',
        modeLabel: 'Chế độ Oxy',
        modes: [
          { value: 0, label: 'Tích vô hướng & Góc' },
          { value: 1, label: 'Trung điểm I & Trọng tâm G' },
        ],
        sliders: [
          { key: 'p1', label: 'Hoành độ x₁ của u⃗', min: -4, max: 4, step: 0.5 },
          { key: 'p2', label: 'Tung độ y₁ của u⃗', min: -3, max: 4, step: 0.5 },
          { key: 'p3', label: 'Hoành độ x₂ của v⃗', min: -4, max: 4, step: 0.5 },
          { key: 'p4', label: 'Tung độ y₂ của v⃗', min: -3, max: 4, step: 0.5 },
        ],
      };
    }

    case 'function_var': {
      // mode 0: sqrt(x - m), mode 1: k/(x - m), mode 2: (x - m)^2 + c, mode 3: |x - m| + c
      // p1 = m, p2 = c or k, p3 = x1, p4 = x2 (auto ordered)
      const m = s.p1;
      const cVal = s.p2;
      const fnMode = s.mode;
      const xA = Math.min(s.p3, s.p4);
      const xB = Math.max(s.p3, s.p4);

      const evalFn = (x: number): number | null => {
        if (fnMode === 0) return x >= m - 1e-6 ? Math.sqrt(Math.max(0, x - m)) + cVal : null;
        if (fnMode === 1) return Math.abs(x - m) > 0.08 ? (cVal || 2) / (x - m) : null;
        if (fnMode === 2) return (x - m) * (x - m) + cVal;
        return Math.abs(x - m) + cVal;
      };

      if (ctx) {
        drawAxes2D(ctx, ox, oy, scale);

        // Domain highlight bar along Ox
        ctx.save();
        ctx.strokeStyle = 'rgba(5, 150, 105, 0.45)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        if (fnMode === 0) {
          const [mx] = toPx(m, 0);
          ctx.moveTo(mx, oy);
          ctx.lineTo(CANVAS_W - 16, oy);
        } else {
          ctx.moveTo(16, oy);
          ctx.lineTo(CANVAS_W - 16, oy);
        }
        ctx.stroke();
        ctx.restore();

        // Vertical asymptote / boundary
        if (fnMode === 1) {
          const [mx] = toPx(m, 0);
          ctx.save();
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = '#e11d48';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(mx, 10);
          ctx.lineTo(mx, CANVAS_H - 10);
          ctx.stroke();
          ctx.restore();
        }

        // Plot curve
        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        let started = false;
        for (let px = 0; px <= CANVAS_W; px += 2) {
          const x = (px - ox) / scale;
          const y = evalFn(x);
          if (y !== null && Math.abs(y) < 12) {
            const py = oy - y * scale;
            if (!started) { ctx.moveTo(px, py); started = true; }
            else ctx.lineTo(px, py);
          } else {
            started = false;
          }
        }
        ctx.stroke();

        // Mark endpoint or vertex
        if (fnMode === 0) {
          const [sx, sy] = toPx(m, cVal);
          drawDot(ctx, sx, sy, '#059669', 5.5);
        }

        // Sample points x1 < x2
        const yA = evalFn(xA);
        const yB = evalFn(xB);
        if (yA !== null && yB !== null) {
          const [pxA, pyA] = toPx(xA, yA);
          const [pxB, pyB] = toPx(xB, yB);
          ctx.save();
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = '#64748b';
          ctx.beginPath();
          ctx.moveTo(pxA, oy); ctx.lineTo(pxA, pyA); ctx.lineTo(ox, pyA);
          ctx.moveTo(pxB, oy); ctx.lineTo(pxB, pyB); ctx.lineTo(ox, pyB);
          ctx.stroke();
          ctx.restore();

          drawDot(ctx, pxA, pyA, '#0284c7', 5);
          drawDot(ctx, pxB, pyB, '#e11d48', 5);
          ctx.fillStyle = '#0369a1';
          ctx.font = '700 11.5px "Manrope", sans-serif';
          ctx.fillText(`x₁=${fmt(xA, 1)}`, pxA - 16, oy + 26);
          ctx.fillStyle = '#be123c';
          ctx.fillText(`x₂=${fmt(xB, 1)}`, pxB - 16, oy + 26);
        }
      }

      const fnLatex =
        fnMode === 0
          ? `y = \\sqrt{x ${m >= 0 ? '-' : '+'} ${fmt(Math.abs(m), 1)}} ${cVal >= 0 ? '+' : '-'} ${fmt(Math.abs(cVal), 1)}, \\; D = [${fmt(m, 1)}; +\\infty)`
          : fnMode === 1
          ? `y = \\frac{${fmt(cVal || 2, 1)}}{x ${m >= 0 ? '-' : '+'} ${fmt(Math.abs(m), 1)}}, \\; D = \\mathbb{R}\\setminus\\{${fmt(m, 1)}\\}`
          : fnMode === 2
          ? `y = (x ${m >= 0 ? '-' : '+'} ${fmt(Math.abs(m), 1)})^2 ${cVal >= 0 ? '+' : '-'} ${fmt(Math.abs(cVal), 1)}, \\; D = \\mathbb{R}`
          : `y = |x ${m >= 0 ? '-' : '+'} ${fmt(Math.abs(m), 1)}| ${cVal >= 0 ? '+' : '-'} ${fmt(Math.abs(cVal), 1)}, \\; D = \\mathbb{R}`;

      const yA = evalFn(xA);
      const yB = evalFn(xB);
      const cmp = yA !== null && yB !== null
        ? yB > yA + 1e-4
          ? `f(x_1) < f(x_2) \\text{ (tăng)}`
          : yB < yA - 1e-4
          ? `f(x_1) > f(x_2) \\text{ (giảm)}`
          : `f(x_1) = f(x_2)`
        : `\\text{Ngoài TXĐ}`;

      return {
        liveFormula: `$$${fnLatex} \\quad | \\quad ${cmp}$$`,
        tip: fnMode === 0
          ? 'Hàm căn $\\sqrt{x-m}$ chỉ xác định trên $[m; +\\infty)$ (thanh xanh trên trục $Ox$) và luôn ĐỒNG BIẾN.'
          : fnMode === 1
          ? 'Hàm phân thức gián đoạn tại $x = m$; chú ý $x_1, x_2$ phải cùng nằm trên 1 khoảng xác định khi xét biến thiên.'
          : 'Với $x_1 < x_2$ cùng thuộc một khoảng, nếu đồ thị đi lên ($f(x_1) < f(x_2)$) thì đồng biến; đi xuống ($f(x_1) > f(x_2)$) thì nghịch biến.',
        modeLabel: 'Loại hàm số Lớp 10',
        modes: [
          { value: 0, label: 'Căn √(x − m)' },
          { value: 1, label: 'Phân thức k/(x − m)' },
          { value: 2, label: 'Bậc hai (x − m)² + c' },
          { value: 3, label: 'Trị tuyệt đối |x − m|' },
        ],
        sliders: [
          { key: 'p1', label: 'Tham số dịch ngang m', min: -3, max: 3, step: 0.5 },
          { key: 'p2', label: fnMode === 1 ? 'Hệ số tử k' : 'Dịch đứng c', min: -3, max: 3, step: 0.5 },
          { key: 'p3', label: 'Điểm so sánh x₁', min: -4, max: 4, step: 0.2 },
          { key: 'p4', label: 'Điểm so sánh x₂', min: -4, max: 4, step: 0.2 },
        ],
      };
    }

    case 'quadratic': {
      // y = ax^2 + bx + c + intersection y = m
      const a = Math.abs(s.p1) < 0.2 ? (s.p1 >= 0 ? 0.5 : -0.5) : s.p1;
      const b = s.p2;
      const c = s.p3;
      const mLine = s.p4;
      const xv = -b / (2 * a);
      const yv = a * xv * xv + b * xv + c;
      const delta = b * b - 4 * a * (c - mLine);

      if (ctx) {
        drawAxes2D(ctx, ox, oy, scale);

        // Horizontal line y = m
        const [, mPy] = toPx(0, mLine);
        ctx.save();
        ctx.setLineDash([6, 4]);
        ctx.strokeStyle = '#0f766e';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(12, mPy);
        ctx.lineTo(CANVAS_W - 12, mPy);
        ctx.stroke();
        ctx.fillStyle = '#0f766e';
        ctx.font = '600 11.5px "Manrope", sans-serif';
        ctx.fillText(`y = ${fmt(mLine, 1)}`, CANVAS_W - 72, mPy - 6);
        ctx.restore();

        // Parabola
        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        let started = false;
        for (let px = 0; px <= CANVAS_W; px += 2) {
          const x = (px - ox) / scale;
          const y = a * x * x + b * x + c;
          const py = oy - y * scale;
          if (py > -100 && py < CANVAS_H + 100) {
            if (!started) { ctx.moveTo(px, py); started = true; }
            else ctx.lineTo(px, py);
          } else started = false;
        }
        ctx.stroke();

        // Symmetry axis
        const [vx, vy] = toPx(xv, yv);
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(vx, 12);
        ctx.lineTo(vx, CANVAS_H - 12);
        ctx.stroke();
        ctx.restore();

        drawDot(ctx, vx, vy, '#1d4ed8', 6);
        ctx.fillStyle = '#1e3a8a';
        ctx.font = '700 12px "Manrope", sans-serif';
        ctx.fillText(`I(${fmt(xv, 2)}; ${fmt(yv, 2)})`, vx + 8, vy + (a > 0 ? 18 : -10));

        // Intersection points with y = m
        if (delta >= 0) {
          const r1 = (-b - Math.sqrt(delta)) / (2 * a);
          const r2 = (-b + Math.sqrt(delta)) / (2 * a);
          const [r1x, r1y] = toPx(r1, mLine);
          const [r2x, r2y] = toPx(r2, mLine);
          drawDot(ctx, r1x, r1y, '#e11d48', 5);
          if (delta > 1e-4) drawDot(ctx, r2x, r2y, '#e11d48', 5);
        }
      }

      const eqStr = `y = ${fmtSignTerm(a, 'x^2', true)}${fmtSignTerm(b, 'x')}${fmtSignTerm(c, '')}`;
      return {
        liveFormula: `$$${eqStr} \\quad | \\quad I\\left(${fmt(xv, 2)}; ${fmt(yv, 2)}\\right), \\; \\text{giao với } y = ${fmt(mLine, 1)}: ${delta > 1e-4 ? '2 \\text{ điểm}' : Math.abs(delta) <= 1e-4 ? '1 \\text{ điểm (tiếp xúc)}' : '0 \\text{ điểm}'}$$`,
        tip: a > 0
          ? `Hệ số $a > 0$: bề lõm quay lên, hàm số đạt GTNN $= ${fmt(yv, 2)}$ tại $x = ${fmt(xv, 2)}$.`
          : `Hệ số $a < 0$: bề lõm quay xuống, hàm số đạt GTLN $= ${fmt(yv, 2)}$ tại $x = ${fmt(xv, 2)}$.`,
        sliders: [
          { key: 'p1', label: 'Hệ số a (≠ 0)', min: -2.5, max: 2.5, step: 0.5 },
          { key: 'p2', label: 'Hệ số b', min: -5, max: 5, step: 0.5 },
          { key: 'p3', label: 'Hệ số c (giao Oy)', min: -4, max: 4, step: 0.5 },
          { key: 'p4', label: 'Đường thẳng tương giao y = m', min: -4, max: 4, step: 0.25 },
        ],
      };
    }

    case 'quadratic_sign': {
      // Sign of f(x) = ax^2 + bx + c + sign table along bottom
      const a = Math.abs(s.p1) < 0.2 ? (s.p1 >= 0 ? 0.5 : -0.5) : s.p1;
      const b = s.p2;
      const c = s.p3;
      const delta = b * b - 4 * a * c;
      const plotOy = oy - 36; // Leave space at bottom for Bảng xét dấu

      const toSignPx = (x: number, y: number): [number, number] => [ox + x * scale, plotOy - y * scale];

      if (ctx) {
        // Shade positive / negative intervals under curve
        for (let px = 12; px < CANVAS_W - 12; px += 4) {
          const x = (px + 2 - ox) / scale;
          const y = a * x * x + b * x + c;
          const py = plotOy - y * scale;
          if (py > 12 && py < CANVAS_H - 96) {
            ctx.fillStyle = y >= 0 ? 'rgba(29, 78, 216, 0.14)' : 'rgba(225, 29, 72, 0.14)';
            const top = Math.min(plotOy, py);
            const h = Math.abs(plotOy - py);
            ctx.fillRect(px, top, 4, h);
          }
        }

        drawAxes2D(ctx, ox, plotOy, scale, CANVAS_W, CANVAS_H - 92);

        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        let started = false;
        for (let px = 0; px <= CANVAS_W; px += 2) {
          const x = (px - ox) / scale;
          const y = a * x * x + b * x + c;
          const py = plotOy - y * scale;
          if (py > -40 && py < CANVAS_H - 84) {
            if (!started) { ctx.moveTo(px, py); started = true; }
            else ctx.lineTo(px, py);
          } else started = false;
        }
        ctx.stroke();

        // Bottom sign chart ("Trục xét dấu")
        drawRoundBox(ctx, 18, CANVAS_H - 82, CANVAS_W - 36, 70, 10, '#f8fafc', '#cbd5e1');
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 12px "Manrope", sans-serif';
        ctx.fillText('Trục xét dấu f(x):', 32, CANVAS_H - 58);

        const barY = CANVAS_H - 34;
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(46, barY);
        ctx.lineTo(CANVAS_W - 46, barY);
        ctx.stroke();

        const signStr = (v: number) => (v > 0 ? '+' : '−');
        const signColor = (v: number) => (v > 0 ? '#1d4ed8' : '#e11d48');

        if (delta > 1e-4) {
          const sq = Math.sqrt(delta);
          const x1 = Math.min((-b - sq) / (2 * a), (-b + sq) / (2 * a));
          const x2 = Math.max((-b - sq) / (2 * a), (-b + sq) / (2 * a));
          const [rx1] = toSignPx(x1, 0);
          const [rx2] = toSignPx(x2, 0);
          drawDot(ctx, rx1, plotOy, '#e11d48', 5);
          drawDot(ctx, rx2, plotOy, '#e11d48', 5);

          const c1 = Math.max(95, Math.min(CANVAS_W - 180, rx1));
          const c2 = Math.max(c1 + 70, Math.min(CANVAS_W - 95, rx2));
          ctx.font = '700 14px "JetBrains Mono", monospace';
          ctx.fillStyle = signColor(a);
          ctx.fillText(signStr(a), (46 + c1) / 2, barY - 10);
          ctx.fillText(signStr(a), (c2 + CANVAS_W - 46) / 2, barY - 10);
          ctx.fillStyle = signColor(-a);
          ctx.fillText(signStr(-a), (c1 + c2) / 2, barY - 10);

          drawDot(ctx, c1, barY, '#0f172a', 4);
          drawDot(ctx, c2, barY, '#0f172a', 4);
          ctx.fillStyle = '#334155';
          ctx.font = '600 11px "JetBrains Mono", monospace';
          ctx.fillText(`x₁=${fmt(x1, 2)}`, c1 - 24, barY + 16);
          ctx.fillText(`x₂=${fmt(x2, 2)}`, c2 - 24, barY + 16);
        } else if (Math.abs(delta) <= 1e-4) {
          const x0 = -b / (2 * a);
          const [rx0] = toSignPx(x0, 0);
          drawDot(ctx, rx0, plotOy, '#e11d48', 5);
          const cx0 = CANVAS_W / 2;
          ctx.font = '700 14px "JetBrains Mono", monospace';
          ctx.fillStyle = signColor(a);
          ctx.fillText(signStr(a), (46 + cx0) / 2, barY - 10);
          ctx.fillText(signStr(a), (cx0 + CANVAS_W - 46) / 2, barY - 10);
          drawDot(ctx, cx0, barY, '#0f172a', 4);
          ctx.fillStyle = '#334155';
          ctx.font = '600 11px "JetBrains Mono", monospace';
          ctx.fillText(`x₀=${fmt(x0, 2)} (nghiệm kép)`, cx0 - 52, barY + 16);
        } else {
          ctx.font = '700 14px "JetBrains Mono", monospace';
          ctx.fillStyle = signColor(a);
          ctx.fillText(`${signStr(a)}  (cùng dấu a = ${fmt(a, 1)} trên toàn ℝ)`, CANVAS_W / 2 - 120, barY - 10);
        }
      }

      const eqStr = `f(x) = ${fmtSignTerm(a, 'x^2', true)}${fmtSignTerm(b, 'x')}${fmtSignTerm(c, '')}`;
      return {
        liveFormula: `$$${eqStr}, \\quad \\Delta = ${fmt(delta, 2)} ${delta > 1e-4 ? '> 0 \\text{ (trong trái, ngoài cùng)}' : Math.abs(delta) <= 1e-4 ? '= 0 \\text{ (cùng dấu } a \\text{ trừ } x_0)' : '< 0 \\text{ (luôn cùng dấu } a)'}$$`,
        tip: delta < 0
          ? `$\\Delta < 0$: Parabol không cắt $Ox$ nên $f(x)$ luôn cùng dấu hệ số $a$ với mọi $x \\in \\mathbb{R}$.`
          : delta > 0
          ? '$\\Delta > 0$: Ghi nhớ quy tắc "TRONG TRÁI — NGOÀI CÙNG" (trong khoảng $(x_1; x_2)$ trái dấu $a$, ngoài khoảng cùng dấu $a$).'
          : '$\\Delta = 0$: Tam thức cùng dấu $a$ tại mọi $x \\ne -\\frac{b}{2a}$ và bằng $0$ tại nghiệm kép.',
        sliders: [
          { key: 'p1', label: 'Hệ số a', min: -2.5, max: 2.5, step: 0.5 },
          { key: 'p2', label: 'Hệ số b', min: -5, max: 5, step: 0.5 },
          { key: 'p3', label: 'Hệ số c', min: -4, max: 5, step: 0.5 },
        ],
      };
    }

    case 'radical_eq': {
      // sqrt(x^2 + bx + c) = px + q (mode 0) or sqrt(x^2 + bx + c) = sqrt(px + q) (mode 1)
      const b = s.p1, c = s.p2, p = s.p3, q = s.p4;
      const isTwoRoots = s.mode === 1;

      const f1 = (x: number) => x * x + b * x + c;
      const g = (x: number) => p * x + q;

      // Solve x^2 + bx + c = (px+q)^2 = p^2 x^2 + 2pq x + q^2 => (1-p^2)x^2 + (b-2pq)x + (c-q^2)=0
      const candidates: Array<{ x: number; valid: boolean }> = [];
      if (!isTwoRoots) {
        const A = 1 - p * p;
        const B = b - 2 * p * q;
        const C = c - q * q;
        if (Math.abs(A) < 1e-6) {
          if (Math.abs(B) > 1e-6) {
            const x = -C / B;
            candidates.push({ x, valid: g(x) >= -1e-6 && f1(x) >= -1e-6 });
          }
        } else {
          const d = B * B - 4 * A * C;
          if (d >= 0) {
            const x1 = (-B - Math.sqrt(d)) / (2 * A);
            const x2 = (-B + Math.sqrt(d)) / (2 * A);
            candidates.push({ x: x1, valid: g(x1) >= -1e-6 && f1(x1) >= -1e-6 });
            if (d > 1e-5) candidates.push({ x: x2, valid: g(x2) >= -1e-6 && f1(x2) >= -1e-6 });
          }
        }
      } else {
        // x^2 + (b-p)x + (c-q) = 0
        const B = b - p;
        const C = c - q;
        const d = B * B - 4 * C;
        if (d >= 0) {
          const x1 = (-B - Math.sqrt(d)) / 2;
          const x2 = (-B + Math.sqrt(d)) / 2;
          candidates.push({ x: x1, valid: g(x1) >= -1e-6 && f1(x1) >= -1e-6 });
          if (d > 1e-5) candidates.push({ x: x2, valid: g(x2) >= -1e-6 && f1(x2) >= -1e-6 });
        }
      }

      if (ctx) {
        drawAxes2D(ctx, ox, oy + 40, scale);
        const toRadPx = (x: number, y: number): [number, number] => [ox + x * scale, oy + 40 - y * scale];

        // Plot y = sqrt(x^2 + bx + c)
        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        let st = false;
        for (let px = 0; px <= CANVAS_W; px += 2) {
          const x = (px - ox) / scale;
          const radIn = f1(x);
          if (radIn >= 0) {
            const y = Math.sqrt(radIn);
            const [, py] = toRadPx(x, y);
            if (!st) { ctx.moveTo(px, py); st = true; }
            else ctx.lineTo(px, py);
          } else st = false;
        }
        ctx.stroke();

        // Plot RHS
        if (!isTwoRoots) {
          // Solid where px+q >= 0, dashed ghost where px+q < 0
          for (let px = 0; px < CANVAS_W; px += 2) {
            const x1 = (px - ox) / scale;
            const x2 = (px + 2 - ox) / scale;
            const y1 = g(x1);
            const y2 = g(x2);
            const [p1x, p1y] = toRadPx(x1, y1);
            const [p2x, p2y] = toRadPx(x2, y2);
            ctx.save();
            ctx.strokeStyle = y1 >= 0 ? '#059669' : '#94a3b8';
            ctx.lineWidth = y1 >= 0 ? 2.5 : 1.5;
            if (y1 < 0) ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(p1x, p1y);
            ctx.lineTo(p2x, p2y);
            ctx.stroke();
            ctx.restore();
          }
        } else {
          ctx.strokeStyle = '#059669';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          let st2 = false;
          for (let px = 0; px <= CANVAS_W; px += 2) {
            const x = (px - ox) / scale;
            const rIn = g(x);
            if (rIn >= 0) {
              const [, py] = toRadPx(x, Math.sqrt(rIn));
              if (!st2) { ctx.moveTo(px, py); st2 = true; }
              else ctx.lineTo(px, py);
            } else st2 = false;
          }
          ctx.stroke();
        }

        // Mark candidate roots
        candidates.forEach((cand) => {
          const yVal = isTwoRoots ? (cand.valid ? Math.sqrt(Math.max(0, f1(cand.x))) : 0) : g(cand.x);
          const [rx, ry] = toRadPx(cand.x, yVal);
          drawDot(ctx, rx, ry, cand.valid ? '#059669' : '#e11d48', 6);
          ctx.fillStyle = cand.valid ? '#047857' : '#be123c';
          ctx.font = '700 11.5px "Manrope", sans-serif';
          ctx.fillText(
            cand.valid ? `✓ x=${fmt(cand.x, 2)}` : `✕ Ngoại lai (${fmt(cand.x, 2)})`,
            rx + 8,
            ry - 8,
          );
        });
      }

      const validRoots = candidates.filter((cnd) => cnd.valid);
      const eqLatex = isTwoRoots
        ? `\\sqrt{x^2 ${fmtSignTerm(b, 'x')}${fmtSignTerm(c, '')}} = \\sqrt{${fmtSignTerm(p, 'x', true)}${fmtSignTerm(q, '')}}`
        : `\\sqrt{x^2 ${fmtSignTerm(b, 'x')}${fmtSignTerm(c, '')}} = ${fmtSignTerm(p, 'x', true)}${fmtSignTerm(q, '')}`;

      return {
        liveFormula: `$$${eqLatex} \\implies ${validRoots.length ? `S = \\{${validRoots.map((r) => fmt(r.x, 2)).join('; ')}\\}` : 'S = \\emptyset'}$$`,
        tip: isTwoRoots
          ? 'Với $\\sqrt{f(x)} = \\sqrt{g(x)}$: sau khi giải $f(x) = g(x)$, chỉ giữ nghiệm thỏa mãn $f(x) \\ge 0$ (hoặc $g(x) \\ge 0$).'
          : 'Đoạn nét đứt xám là phần $px + q < 0$: dù bình phương hai vế có tạo ra nghiệm thì vẫn là NGHIỆM NGOẠI LAI (chấm đỏ) và bị loại!',
        modeLabel: 'Dạng phương trình căn',
        modes: [
          { value: 0, label: '√f(x) = px + q' },
          { value: 1, label: '√f(x) = √g(x)' },
        ],
        sliders: [
          { key: 'p1', label: 'Hệ số b', min: -4, max: 4, step: 0.5 },
          { key: 'p2', label: 'Hệ số c', min: -3, max: 5, step: 0.5 },
          { key: 'p3', label: 'Hệ số p', min: -2, max: 2, step: 0.5 },
          { key: 'p4', label: 'Hệ số q', min: -3, max: 4, step: 0.5 },
        ],
      };
    }

    case 'line_2d': {
      // ax + by + c = 0, parameter t moves point M(t) along line
      const a = s.p1 === 0 && s.p2 === 0 ? 1 : s.p1;
      const b = s.p1 === 0 && s.p2 === 0 ? -1 : s.p2;
      const c = s.p3;
      const tParam = s.p4;

      // Base point M0 closest to origin
      const denom = a * a + b * b;
      const x0 = (-a * c) / denom;
      const y0 = (-b * c) / denom;
      // Direction vector u = (-b, a)
      const u1 = -b, u2 = a;
      const mx = x0 + u1 * tParam;
      const my = y0 + u2 * tParam;

      if (ctx) {
        drawAxes2D(ctx, ox, oy, scale);

        // Line ax + by + c = 0
        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        const [lx1, ly1] = toPx(x0 - u1 * 5, y0 - u2 * 5);
        const [lx2, ly2] = toPx(x0 + u1 * 5, y0 + u2 * 5);
        ctx.moveTo(lx1, ly1);
        ctx.lineTo(lx2, ly2);
        ctx.stroke();

        // Point M0 and moving M(t)
        const [p0x, p0y] = toPx(x0, y0);
        const [pMx, pMy] = toPx(mx, my);

        // Normal vector n(a, b) from M0 (scaled for clear visual)
        const nLen = Math.hypot(a, b);
        const visScale = 1.6 / nLen;
        const [pNx, pNy] = toPx(x0 + a * visScale, y0 + b * visScale);
        const [pUx, pUy] = toPx(x0 + u1 * visScale, y0 + u2 * visScale);

        drawArrow(ctx, p0x, p0y, pNx, pNy, '#e11d48', 2.4);
        drawArrow(ctx, p0x, p0y, pUx, pUy, '#0f766e', 2.4);
        drawRightAngle(ctx, p0x, p0y, pNx - p0x, pNy - p0y, pUx - p0x, pUy - p0y, 9, '#475569');

        drawDot(ctx, p0x, p0y, '#1d4ed8', 5);
        drawDot(ctx, pMx, pMy, '#d97706', 6);

        ctx.fillStyle = '#be123c';
        ctx.font = '700 12px "Manrope", sans-serif';
        ctx.fillText(`n⃗(${fmt(a, 1)}; ${fmt(b, 1)})`, pNx + 6, pNy - 6);
        ctx.fillStyle = '#0f766e';
        ctx.fillText(`u⃗(${fmt(u1, 1)}; ${fmt(u2, 1)})`, pUx + 6, pUy + 14);
        ctx.fillStyle = '#b45309';
        ctx.fillText(`M(${fmt(mx, 2)}; ${fmt(my, 2)})`, pMx + 8, pMy - 8);
      }

      const eqLine = `${fmtSignTerm(a, 'x', true)}${fmtSignTerm(b, 'y', a === 0)}${fmtSignTerm(c, '')} = 0`;
      return {
        liveFormula: `$$\\Delta: ${eqLine} \\iff \\begin{cases} x = ${fmt(x0, 2)} ${fmtSignTerm(u1, 't')} \\\\ y = ${fmt(y0, 2)} ${fmtSignTerm(u2, 't')} \\end{cases}, \\quad \\vec{n}\\cdot\\vec{u} = 0$$`,
        tip: 'Vectơ pháp tuyến $\\vec{n}(a; b)$ luôn VUÔNG GÓC với đường thẳng và vuông góc với vectơ chỉ phương $\\vec{u}(-b; a)$.',
        sliders: [
          { key: 'p1', label: 'Hệ số a (x của VTPT n⃗)', min: -3, max: 3, step: 0.5 },
          { key: 'p2', label: 'Hệ số b (y của VTPT n⃗)', min: -3, max: 3, step: 0.5 },
          { key: 'p3', label: 'Hằng số tự do c', min: -5, max: 5, step: 0.5 },
          { key: 'p4', label: 'Tham số t của điểm M(t)', min: -1.5, max: 1.5, step: 0.1 },
        ],
      };
    }

    case 'line_rel_dist': {
      // Delta 1: p1*x + p2*y + 1 = 0, Delta 2: p3*x + 2*y - 2 = 0, Point M0(p4, p5)
      const a1 = s.p1 === 0 && s.p2 === 0 ? 1 : s.p1;
      const b1 = s.p1 === 0 && s.p2 === 0 ? -1 : s.p2;
      const c1 = 1;
      const a2 = s.p3;
      const b2 = 2;
      const c2 = -2;
      const x0 = s.p4;
      const y0 = s.p5;

      const det = a1 * b2 - a2 * b1;
      const isParallel = Math.abs(det) < 1e-4;
      const isCoincident = isParallel && Math.abs(a1 * c2 - a2 * c1) < 1e-4 && Math.abs(b1 * c2 - b2 * c1) < 1e-4;
      const dotN = a1 * a2 + b1 * b2;
      const cosPhi = Math.abs(dotN) / (Math.hypot(a1, b1) * Math.hypot(a2, b2));
      const angleDeg = (Math.acos(Math.min(1, cosPhi)) * 180) / Math.PI;
      const dist = Math.abs(a1 * x0 + b1 * y0 + c1) / Math.hypot(a1, b1);

      if (ctx) {
        drawAxes2D(ctx, ox, oy, scale);

        const drawInfiniteLine = (a: number, b: number, c: number, color: string, label: string, offsetLabel: number) => {
          ctx.strokeStyle = color;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          if (Math.abs(b) > 0.1) {
            const [lx1, ly1] = toPx(-9, (-c - a * -9) / b);
            const [lx2, ly2] = toPx(9, (-c - a * 9) / b);
            ctx.moveTo(lx1, ly1);
            ctx.lineTo(lx2, ly2);
          } else {
            const xv = -c / a;
            const [lx] = toPx(xv, 0);
            ctx.moveTo(lx, 0);
            ctx.lineTo(lx, CANVAS_H);
          }
          ctx.stroke();
          ctx.fillStyle = color;
          ctx.font = '700 12px "Manrope", sans-serif';
          ctx.fillText(label, 24, offsetLabel);
        };

        drawInfiniteLine(a1, b1, c1, '#1d4ed8', 'Δ₁', 28);
        drawInfiniteLine(a2, b2, c2, '#0f766e', 'Δ₂', 48);

        // Foot H of M0 onto Delta1
        const t = (a1 * x0 + b1 * y0 + c1) / (a1 * a1 + b1 * b1);
        const hx = x0 - a1 * t;
        const hy = y0 - b1 * t;
        const [mPx, mPy] = toPx(x0, y0);
        const [hPx, hPy] = toPx(hx, hy);

        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#e11d48';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(mPx, mPy);
        ctx.lineTo(hPx, hPy);
        ctx.stroke();
        ctx.restore();

        drawDot(ctx, mPx, mPy, '#e11d48', 5.5);
        drawDot(ctx, hPx, hPy, '#1d4ed8', 4.5);
        ctx.fillStyle = '#be123c';
        ctx.font = '700 12px "Manrope", sans-serif';
        ctx.fillText(`M₀(${fmt(x0, 1)}; ${fmt(y0, 1)})`, mPx + 8, mPy - 8);
        ctx.fillText(`d = ${fmt(dist, 2)}`, (mPx + hPx) / 2 + 6, (mPy + hPy) / 2);

        if (!isParallel) {
          const ix = (b1 * c2 - b2 * c1) / det;
          const iy = (c1 * a2 - c2 * a1) / det;
          const [iPx, iPy] = toPx(ix, iy);
          drawDot(ctx, iPx, iPy, '#d97706', 5);
        }
      }

      const relText = isCoincident
        ? '\\Delta_1 \\equiv \\Delta_2 \\text{ (Trùng nhau)}'
        : isParallel
        ? '\\Delta_1 \\parallel \\Delta_2 \\text{ (Song song)}'
        : Math.abs(dotN) < 1e-4
        ? '\\Delta_1 \\perp \\Delta_2 \\text{ (Vuông góc } 90^\\circ)'
        : `\\text{Cắt nhau, } (\\Delta_1, \\Delta_2) \\approx ${fmt(angleDeg, 1)}^\\circ`;

      return {
        liveFormula: `$$${relText} \\quad | \\quad d(M_0; \\Delta_1) = ${fmt(dist, 2)}$$`,
        tip: 'Góc giữa hai đường thẳng luôn thuộc $[0^\\circ; 90^\\circ]$ nên công thức cos có trị tuyệt đối ở tử. Khoảng cách $d(M_0; \\Delta_1)$ bằng độ dài đoạn vuông góc $M_0H$.',
        presetActions: [
          { label: 'Song song', apply: (p) => ({ ...p, p1: 1, p2: 1, p3: 2 }) },
          { label: 'Vuông góc', apply: (p) => ({ ...p, p1: 2, p2: -1, p3: 1 }) },
        ],
        sliders: [
          { key: 'p1', label: 'Hệ số a₁ (của Δ₁)', min: -3, max: 3, step: 0.5 },
          { key: 'p2', label: 'Hệ số b₁ (của Δ₁)', min: -3, max: 3, step: 0.5 },
          { key: 'p3', label: 'Hệ số a₂ (của Δ₂: a₂x + 2y − 2 = 0)', min: -4, max: 4, step: 0.5 },
          { key: 'p4', label: 'Hoành độ điểm M₀', min: -4, max: 4, step: 0.5 },
          { key: 'p5', label: 'Tung độ điểm M₀', min: -3, max: 3, step: 0.5 },
        ],
      };
    }

    case 'circle_tangent': {
      // mode 0: Tangent at M0 on circle (theta = p4 deg), mode 1: Line x + y = c (p5) vs circle
      const a = s.p1, b = s.p2, R = s.p3, thetaDeg = s.p4, lineC = s.p5;
      const rad = (thetaDeg * Math.PI) / 180;
      const x0 = a + R * Math.cos(rad);
      const y0 = b + R * Math.sin(rad);

      if (ctx) {
        drawAxes2D(ctx, ox, oy, scale);
        const [ix, iy] = toPx(a, b);

        // Circle
        ctx.fillStyle = 'rgba(29, 78, 216, 0.08)';
        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(ix, iy, R * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        drawDot(ctx, ix, iy, '#1d4ed8', 5);
        ctx.fillStyle = '#1e3a8a';
        ctx.font = '700 12px "Manrope", sans-serif';
        ctx.fillText(`I(${fmt(a, 1)}; ${fmt(b, 1)})`, ix + 8, iy + 14);

        if (s.mode === 0) {
          const [mx, my] = toPx(x0, y0);
          // Radius IM0
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(ix, iy);
          ctx.lineTo(mx, my);
          ctx.stroke();

          // Tangent line perpendicular to IM0
          const tx = -Math.sin(rad), ty = Math.cos(rad);
          const [t1x, t1y] = toPx(x0 - tx * 5, y0 - ty * 5);
          const [t2x, t2y] = toPx(x0 + tx * 5, y0 + ty * 5);
          ctx.strokeStyle = '#e11d48';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(t1x, t1y);
          ctx.lineTo(t2x, t2y);
          ctx.stroke();

          drawRightAngle(ctx, mx, my, ix - mx, iy - my, t2x - mx, t2y - my, 10, '#be123c');
          drawDot(ctx, mx, my, '#e11d48', 6);
          ctx.fillStyle = '#be123c';
          ctx.fillText(`M₀(${fmt(x0, 2)}; ${fmt(y0, 2)})`, mx + 8, my - 8);
        } else {
          // Line x + y = lineC
          const [l1x, l1y] = toPx(-6, lineC + 6);
          const [l2x, l2y] = toPx(6, lineC - 6);
          ctx.strokeStyle = '#e11d48';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(l1x, l1y);
          ctx.lineTo(l2x, l2y);
          ctx.stroke();

          const tFoot = (a + b - lineC) / 2;
          const [hx, hy] = toPx(a - tFoot, b - tFoot);
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = '#0f766e';
          ctx.beginPath();
          ctx.moveTo(ix, iy);
          ctx.lineTo(hx, hy);
          ctx.stroke();
          ctx.restore();
          drawDot(ctx, hx, hy, '#0f766e', 5);
        }
      }

      const dLine = Math.abs(a + b - lineC) / Math.SQRT2;
      if (s.mode === 1) {
        const rel = Math.abs(dLine - R) < 0.08
          ? 'd(I; \\Delta) = R \\implies \\text{Tiếp xúc}'
          : dLine < R
          ? 'd(I; \\Delta) < R \\implies \\text{Cắt tại 2 điểm}'
          : 'd(I; \\Delta) > R \\implies \\text{Không giao nhau}';
        return {
          liveFormula: `$$(x - ${fmt(a, 1)})^2 + (y - ${fmt(b, 1)})^2 = ${fmt(R * R, 2)}, \\quad d(I; \\Delta) = ${fmt(dLine, 2)}, \\; ${rel}$$`,
          tip: 'Đường thẳng $\\Delta$ tiếp xúc với đường tròn $(I; R)$ khi và chỉ khi khoảng cách từ tâm $I$ đến $\\Delta$ đúng bằng bán kính $R$.',
          modeLabel: 'Chế độ đường tròn',
          modes: [
            { value: 0, label: 'Tiếp tuyến tại M₀' },
            { value: 1, label: 'Vị trí tương đối d(I; Δ)' },
          ],
          sliders: [
            { key: 'p1', label: 'Hoành độ tâm a', min: -3, max: 3, step: 0.5 },
            { key: 'p2', label: 'Tung độ tâm b', min: -2, max: 2, step: 0.5 },
            { key: 'p3', label: 'Bán kính R', min: 1, max: 4, step: 0.25 },
            { key: 'p5', label: 'Tham số c của Δ: x + y = c', min: -6, max: 8, step: 0.2 },
          ],
        };
      }

      return {
        liveFormula: `$$(x ${a >= 0 ? '-' : '+'} ${fmt(Math.abs(a), 1)})^2 + (y ${b >= 0 ? '-' : '+'} ${fmt(Math.abs(b), 1)})^2 = ${fmt(R * R, 2)}, \\quad \\text{Tiếp tuyến tại } M_0(${fmt(x0, 2)}; ${fmt(y0, 2)})$$`,
        tip: 'Tiếp tuyến tại $M_0(x_0; y_0) \\in (C)$ đi qua $M_0$ và nhận $\\vec{IM_0} = (x_0 - a; y_0 - b)$ làm vectơ pháp tuyến.',
        modeLabel: 'Chế độ đường tròn',
        modes: [
          { value: 0, label: 'Tiếp tuyến tại M₀' },
          { value: 1, label: 'Vị trí tương đối d(I; Δ)' },
        ],
        sliders: [
          { key: 'p1', label: 'Hoành độ tâm a', min: -3, max: 3, step: 0.5 },
          { key: 'p2', label: 'Tung độ tâm b', min: -2, max: 2, step: 0.5 },
          { key: 'p3', label: 'Bán kính R', min: 1, max: 4, step: 0.25 },
          { key: 'p4', label: 'Vị trí tiếp điểm M₀ (góc θ)', min: 0, max: 360, step: 5, unit: '°' },
        ],
      };
    }

    case 'conic_sections': {
      // mode 0: Elip (a>b), mode 1: Hypebol, mode 2: Parabol y^2 = 2px
      const conicMode = s.mode;
      const a = conicMode === 0 ? Math.max(s.p1, s.p2 + 0.5) : s.p1;
      const b = s.p2;
      const pVal = s.p4;
      const deg = s.p3;
      const rad = (deg * Math.PI) / 180;

      if (ctx) {
        drawAxes2D(ctx, ox, oy, scale);

        if (conicMode === 0) {
          // Elip
          const c = Math.sqrt(Math.max(0, a * a - b * b));
          ctx.fillStyle = 'rgba(29, 78, 216, 0.08)';
          ctx.strokeStyle = '#1d4ed8';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.ellipse(ox, oy, a * scale, b * scale, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          const [f1x, f1y] = toPx(-c, 0);
          const [f2x, f2y] = toPx(c, 0);
          drawDot(ctx, f1x, f1y, '#0f766e', 5);
          drawDot(ctx, f2x, f2y, '#0f766e', 5);
          ctx.fillStyle = '#0f766e';
          ctx.font = '700 11.5px "Manrope", sans-serif';
          ctx.fillText('F₁', f1x - 16, f1y + 16);
          ctx.fillText('F₂', f2x + 6, f2y + 16);

          const mx = a * Math.cos(rad), my = b * Math.sin(rad);
          const [pMx, pMy] = toPx(mx, my);
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = '#e11d48';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(f1x, f1y); ctx.lineTo(pMx, pMy); ctx.lineTo(f2x, f2y);
          ctx.stroke();
          ctx.restore();
          drawDot(ctx, pMx, pMy, '#e11d48', 6);
          ctx.fillStyle = '#be123c';
          ctx.fillText(`M(${fmt(mx, 1)}; ${fmt(my, 1)})`, pMx + 8, pMy - 8);
        } else if (conicMode === 1) {
          // Hyperbola: x = ±a cosh u, y = b sinh u
          const c = Math.sqrt(a * a + b * b);
          // Asymptotes y = ±(b/a)x
          ctx.save();
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 1.4;
          const [a1x, a1y] = toPx(-7, (-b / a) * -7);
          const [a2x, a2y] = toPx(7, (-b / a) * 7);
          const [a3x, a3y] = toPx(-7, (b / a) * -7);
          const [a4x, a4y] = toPx(7, (b / a) * 7);
          ctx.beginPath();
          ctx.moveTo(a1x, a1y); ctx.lineTo(a2x, a2y);
          ctx.moveTo(a3x, a3y); ctx.lineTo(a4x, a4y);
          ctx.stroke();
          ctx.restore();

          // Two branches
          ctx.strokeStyle = '#1d4ed8';
          ctx.lineWidth = 2.6;
          [-1, 1].forEach((sign) => {
            ctx.beginPath();
            for (let u = -1.7; u <= 1.7; u += 0.05) {
              const x = sign * a * Math.cosh(u);
              const y = b * Math.sinh(u);
              const [px, py] = toPx(x, y);
              if (u === -1.7) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          });

          const [f1x, f1y] = toPx(-c, 0);
          const [f2x, f2y] = toPx(c, 0);
          drawDot(ctx, f1x, f1y, '#0f766e', 5);
          drawDot(ctx, f2x, f2y, '#0f766e', 5);
          ctx.fillStyle = '#0f766e';
          ctx.font = '700 11.5px "Manrope", sans-serif';
          ctx.fillText('F₁', f1x - 16, f1y + 16);
          ctx.fillText('F₂', f2x + 6, f2y + 16);

          const uParam = ((deg % 360) - 180) / 150;
          const mx = a * Math.cosh(uParam), my = b * Math.sinh(uParam);
          const [pMx, pMy] = toPx(mx, my);
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = '#e11d48';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(f1x, f1y); ctx.lineTo(pMx, pMy); ctx.lineTo(f2x, f2y);
          ctx.stroke();
          ctx.restore();
          drawDot(ctx, pMx, pMy, '#e11d48', 6);
        } else {
          // Parabol y^2 = 2px
          const fx = pVal / 2;
          const [d1x] = toPx(-fx, 0);
          ctx.save();
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(d1x, 12);
          ctx.lineTo(d1x, CANVAS_H - 12);
          ctx.stroke();
          ctx.fillStyle = '#0284c7';
          ctx.font = '600 11.5px "Manrope", sans-serif';
          ctx.fillText(`Δ: x = -${fmt(fx, 2)}`, d1x - 74, 30);
          ctx.restore();

          ctx.strokeStyle = '#1d4ed8';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          for (let y = -4.5; y <= 4.5; y += 0.08) {
            const x = (y * y) / (2 * pVal);
            const [px, py] = toPx(x, y);
            if (y === -4.5) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();

          const [pFx, pFy] = toPx(fx, 0);
          drawDot(ctx, pFx, pFy, '#0f766e', 5.5);
          ctx.fillStyle = '#0f766e';
          ctx.font = '700 11.5px "Manrope", sans-serif';
          ctx.fillText(`F(${fmt(fx, 2)}; 0)`, pFx + 6, pFy + 16);

          const my = 3.2 * Math.sin(rad);
          const mx = (my * my) / (2 * pVal);
          const [pMx, pMy] = toPx(mx, my);
          const [pHx] = toPx(-fx, my);
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = '#e11d48';
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.moveTo(pFx, pFy); ctx.lineTo(pMx, pMy); ctx.lineTo(pHx, pMy);
          ctx.stroke();
          ctx.restore();
          drawDot(ctx, pMx, pMy, '#e11d48', 6);
          drawDot(ctx, pHx, pMy, '#0284c7', 4.5);
        }
      }

      if (conicMode === 0) {
        const c = Math.sqrt(Math.max(0, a * a - b * b));
        return {
          liveFormula: `$$\\frac{x^2}{${fmt(a * a, 2)}} + \\frac{y^2}{${fmt(b * b, 2)}} = 1 \\implies c = ${fmt(c, 2)}, \\; MF_1 + MF_2 = 2a = ${fmt(2 * a, 1)}$$`,
          tip: 'Mọi điểm $M$ thuộc Elip luôn có tổng khoảng cách tới hai tiêu điểm không đổi: $MF_1 + MF_2 = 2a$ (với $c^2 = a^2 - b^2$).',
          modeLabel: 'Chọn đường Conic',
          modes: [
            { value: 0, label: 'Elip (E)' },
            { value: 1, label: 'Hypebol (H)' },
            { value: 2, label: 'Parabol (P)' },
          ],
          sliders: [
            { key: 'p1', label: 'Bán trục lớn a', min: 2, max: 5.5, step: 0.25 },
            { key: 'p2', label: 'Bán trục nhỏ b', min: 1, max: 4.5, step: 0.25 },
            { key: 'p3', label: 'Vị trí điểm M (góc)', min: 0, max: 360, step: 5, unit: '°' },
          ],
        };
      }

      if (conicMode === 1) {
        const c = Math.sqrt(a * a + b * b);
        return {
          liveFormula: `$$\\frac{x^2}{${fmt(a * a, 2)}} - \\frac{y^2}{${fmt(b * b, 2)}} = 1 \\implies c = ${fmt(c, 2)}, \\; |MF_1 - MF_2| = 2a = ${fmt(2 * a, 1)}$$`,
          tip: 'Với Hypebol: $c^2 = a^2 + b^2$ ($c > a$), hai đường tiệm cận là $y = \\pm \\frac{b}{a}x$, và $|MF_1 - MF_2| = 2a$.',
          modeLabel: 'Chọn đường Conic',
          modes: [
            { value: 0, label: 'Elip (E)' },
            { value: 1, label: 'Hypebol (H)' },
            { value: 2, label: 'Parabol (P)' },
          ],
          sliders: [
            { key: 'p1', label: 'Bán trục thực a', min: 1.5, max: 4, step: 0.25 },
            { key: 'p2', label: 'Bán trục ảo b', min: 1, max: 3.5, step: 0.25 },
            { key: 'p3', label: 'Di chuyển điểm M', min: 30, max: 330, step: 5 },
          ],
        };
      }

      return {
        liveFormula: `$$y^2 = ${fmt(2 * pVal, 2)}x \\quad (p = ${fmt(pVal, 2)}) \\implies F\\left(${fmt(pVal / 2, 2)}; 0\\right), \\; \\Delta: x = -${fmt(pVal / 2, 2)}, \\; MF = d(M; \\Delta)$$`,
        tip: 'Parabol chính tắc $y^2 = 2px$ ($p > 0$) là tập hợp các điểm cách đều tiêu điểm $F\\left(\\frac{p}{2}; 0\\right)$ và đường chuẩn $x = -\\frac{p}{2}$.',
        modeLabel: 'Chọn đường Conic',
        modes: [
          { value: 0, label: 'Elip (E)' },
          { value: 1, label: 'Hypebol (H)' },
          { value: 2, label: 'Parabol (P)' },
        ],
        sliders: [
          { key: 'p4', label: 'Tham số tiêu p', min: 0.8, max: 4, step: 0.2 },
          { key: 'p3', label: 'Di chuyển điểm M trên Parabol', min: 0, max: 360, step: 5 },
        ],
      };
    }

    default:
      return { liveFormula: '', tip: '', sliders: [] };
  }
}
