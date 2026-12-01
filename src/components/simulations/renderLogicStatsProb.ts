import { SimulationKind } from '../../types/math';
import { CANVAS_H, CANVAS_W, comb, drawAxes2D, drawDot, drawRoundBox, fact, fmt, fmtSignTerm, perm } from './simHelpers';
import { SimState } from './simCatalog';
import { SimUIDescriptor } from './renderAlgebraGeometry';

export interface LogicStatsProbDescriptor extends SimUIDescriptor {
  trialActions?: Array<{ label: string; run: (prev: SimState) => SimState }>;
}

export function drawAndDescribeLogicStatsProb(
  ctx: CanvasRenderingContext2D | null,
  kind: SimulationKind,
  s: SimState,
): LogicStatsProbDescriptor {
  switch (kind) {
    case 'logic_truth': {
      // mode 0: Truth table & implication P=>Q, P<=>Q (p1: P in {0,1}, p2: Q in {0,1})
      // mode 1: Quantifiers ∀x, ∃x on x^2 + 2x + k > 0 (p3: k in [-2, 4])
      const P = s.p1 >= 0.5;
      const Q = s.p2 >= 0.5;
      const k = s.p3;

      if (ctx) {
        if (s.mode === 0) {
          // Truth table visual on left + Venn implication on right
          const cols = ['P', 'Q', '¬P', 'P ⇒ Q', 'Q ⇒ P', 'P ⇔ Q'];
          const rows: Array<[boolean, boolean]> = [
            [true, true],
            [true, false],
            [false, true],
            [false, false],
          ];
          const tableX = 24, tableY = 38, colW = 66, rowH = 52;

          // Header
          drawRoundBox(ctx, tableX, tableY, colW * cols.length, 42, 8, '#eff6ff', '#bfdbfe');
          ctx.fillStyle = '#1e3a8a';
          ctx.font = '700 12.5px "Manrope", sans-serif';
          cols.forEach((c, idx) => {
            ctx.fillText(c, tableX + idx * colW + 14, tableY + 26);
          });

          rows.forEach(([rP, rQ], rIdx) => {
            const ry = tableY + 48 + rIdx * (rowH + 6);
            const active = rP === P && rQ === Q;
            drawRoundBox(
              ctx,
              tableX,
              ry,
              colW * cols.length,
              rowH,
              8,
              active ? '#dbeafe' : '#f8fafc',
              active ? '#1d4ed8' : '#e2e8f0',
            );

            const vals = [!rP, !rP || rQ, !rQ || rP, rP === rQ];
            const rowBools = [rP, rQ, ...vals];
            rowBools.forEach((val, cIdx) => {
              const cx = tableX + cIdx * colW + 18;
              ctx.fillStyle = val ? '#047857' : '#be123c';
              ctx.font = active ? '700 13px "Manrope", sans-serif' : '600 12px "Manrope", sans-serif';
              ctx.fillText(val ? 'Đúng' : 'Sai', cx, ry + 31);
            });
          });

          // Right side: Logic relation card
          drawRoundBox(ctx, 438, 38, 198, 276, 12, '#f8fafc', '#cbd5e1');
          ctx.fillStyle = '#0f172a';
          ctx.font = '700 13px "Manrope", sans-serif';
          ctx.fillText('Đánh giá trạng thái hiện tại', 454, 66);

          const pImpQ = !P || Q;
          const pIffQ = P === Q;
          ctx.font = '600 12px "Manrope", sans-serif';
          ctx.fillStyle = '#1e3a8a';
          ctx.fillText(`• P = ${P ? 'ĐÚNG (1)' : 'SAI (0)'}`, 454, 102);
          ctx.fillText(`• Q = ${Q ? 'ĐÚNG (1)' : 'SAI (0)'}`, 454, 128);

          drawRoundBox(ctx, 454, 152, 166, 52, 8, pImpQ ? '#ecfdf5' : '#fff1f2', pImpQ ? '#6ee7b7' : '#fda4af');
          ctx.fillStyle = pImpQ ? '#047857' : '#be123c';
          ctx.font = '700 12.5px "Manrope", sans-serif';
          ctx.fillText(`P ⇒ Q : ${pImpQ ? 'ĐÚNG' : 'SAI'}`, 468, 183);

          drawRoundBox(ctx, 454, 218, 166, 52, 8, pIffQ ? '#ecfdf5' : '#fff1f2', pIffQ ? '#6ee7b7' : '#fda4af');
          ctx.fillStyle = pIffQ ? '#047857' : '#be123c';
          ctx.fillText(`P ⇔ Q : ${pIffQ ? 'ĐÚNG' : 'SAI'}`, 468, 249);
        } else {
          // Quantifier visual: P(x): x^2 + 2x + k > 0
          const ox = CANVAS_W / 2;
          const oy = CANVAS_H / 2 + 45;
          const scale = 42;
          drawAxes2D(ctx, ox, oy, scale);

          ctx.strokeStyle = '#1d4ed8';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          let st = false;
          for (let px = 0; px <= CANVAS_W; px += 2) {
            const x = (px - ox) / scale;
            const y = x * x + 2 * x + k;
            const py = oy - y * scale;
            if (py > -80 && py < CANVAS_H + 80) {
              if (!st) { ctx.moveTo(px, py); st = true; }
              else ctx.lineTo(px, py);
            } else st = false;
          }
          ctx.stroke();

          // Vertex (-1, k - 1)
          const vx = ox + -1 * scale;
          const vy = oy - (k - 1) * scale;
          drawDot(ctx, vx, vy, k > 1 ? '#059669' : '#e11d48', 6);
          ctx.fillStyle = k > 1 ? '#047857' : '#be123c';
          ctx.font = '700 12px "Manrope", sans-serif';
          ctx.fillText(`Đỉnh (-1; ${fmt(k - 1, 1)})`, vx + 8, vy + 18);

          drawRoundBox(ctx, 22, 18, 305, 64, 10, '#f8fafc', '#cbd5e1');
          ctx.fillStyle = '#0f172a';
          ctx.font = '700 12px "Manrope", sans-serif';
          ctx.fillText(`∀x ∈ ℝ, x² + 2x + ${fmt(k, 1)} > 0 : ${k > 1 ? 'ĐÚNG (Min > 0)' : 'SAI (có phần ≤ 0)'}`, 34, 42);
          ctx.fillStyle = '#047857';
          ctx.fillText(`∃x ∈ ℝ, x² + 2x + ${fmt(k, 1)} > 0 : ĐÚNG (ví dụ x = 2)`, 34, 66);
        }
      }

      if (s.mode === 0) {
        const pImpQ = !P || Q;
        const pIffQ = P === Q;
        return {
          liveFormula: `$$P = \\text{${P ? 'Đúng' : 'Sai'}}, \\; Q = \\text{${Q ? 'Đúng' : 'Sai'}} \\implies (P \\Rightarrow Q) \\text{ là } \\textbf{${pImpQ ? 'Đúng' : 'Sai'}}, \\; (P \\Leftrightarrow Q) \\text{ là } \\textbf{${pIffQ ? 'Đúng' : 'Sai'}}$$`,
          tip: 'Mệnh đề kéo theo $P \\Rightarrow Q$ CHỈ SAI trong duy nhất một trường hợp: $P$ đúng và $Q$ sai!',
          modeLabel: 'Chế độ Mệnh đề',
          modes: [
            { value: 0, label: 'Bảng chân trị P, Q' },
            { value: 1, label: 'Lượng từ ∀, ∃ trên ℝ' },
          ],
          presetActions: [
            { label: `Đổi P (${P ? 'Đúng → Sai' : 'Sai → Đúng'})`, apply: (p) => ({ ...p, p1: p.p1 >= 0.5 ? 0 : 1 }) },
            { label: `Đổi Q (${Q ? 'Đúng → Sai' : 'Sai → Đúng'})`, apply: (p) => ({ ...p, p2: p.p2 >= 0.5 ? 0 : 1 }) },
          ],
          sliders: [],
        };
      }

      return {
        liveFormula: `$$P(x): x^2 + 2x + ${fmt(k, 1)} > 0 \\implies (\\forall x \\in \\mathbb{R}, P(x)) \\text{ ${k > 1 ? 'Đúng' : 'Sai'}}, \\; (\\exists x \\in \\mathbb{R}, P(x)) \\text{ Đúng}$$`,
        tip: 'Để bác bỏ $\\forall x \\in \\mathbb{R}, P(x)$ khi $k \\le 1$, chỉ cần 1 phản ví dụ như $x = -1$ (lúc đó $(-1)^2 + 2(-1) + k = k - 1 \\le 0$).',
        modeLabel: 'Chế độ Mệnh đề',
        modes: [
          { value: 0, label: 'Bảng chân trị P, Q' },
          { value: 1, label: 'Lượng từ ∀, ∃ trên ℝ' },
        ],
        sliders: [
          { key: 'p3', label: 'Tham số k trong x² + 2x + k > 0', min: -2, max: 4, step: 0.5 },
        ],
      };
    }

    case 'set_venn': {
      // A = [a1; a2] (or (a1; a2) if !flag), B = [b1; b2], mode: 0:A∩B, 1:A∪B, 2:A\B, 3:B\A, 4:C_R(A)
      const a1 = Math.min(s.p1, s.p2 - 0.5);
      const a2 = Math.max(s.p2, a1 + 0.5);
      const b1 = Math.min(s.p3, s.p4 - 0.5);
      const b2 = Math.max(s.p4, b1 + 0.5);
      const aClosed = s.flag;
      const op = s.mode;

      // Compute intervals for result
      type Seg = { l: number; r: number; lc: boolean; rc: boolean; lInf?: boolean; rInf?: boolean };
      const segs: Seg[] = [];

      if (op === 0) {
        // A ∩ B
        const l = Math.max(a1, b1);
        const r = Math.min(a2, b2);
        const lc = l === a1 && l === b1 ? aClosed : l === a1 ? aClosed : true;
        const rc = r === a2 && r === b2 ? aClosed : r === a2 ? aClosed : true;
        if (l < r || (Math.abs(l - r) < 1e-6 && lc && rc)) segs.push({ l, r, lc, rc });
      } else if (op === 1) {
        // A ∪ B
        if (a2 < b1 || b2 < a1 || (Math.abs(a2 - b1) < 1e-6 && !aClosed) || (Math.abs(b2 - a1) < 1e-6 && !aClosed)) {
          if (a1 < b1) {
            segs.push({ l: a1, r: a2, lc: aClosed, rc: aClosed });
            segs.push({ l: b1, r: b2, lc: true, rc: true });
          } else {
            segs.push({ l: b1, r: b2, lc: true, rc: true });
            segs.push({ l: a1, r: a2, lc: aClosed, rc: aClosed });
          }
        } else {
          const l = Math.min(a1, b1);
          const r = Math.max(a2, b2);
          const lc = l === a1 && l === b1 ? true : l === a1 ? aClosed : true;
          const rc = r === a2 && r === b2 ? true : r === a2 ? aClosed : true;
          segs.push({ l, r, lc, rc });
        }
      } else if (op === 2) {
        // A \ B
        if (b1 > a1) segs.push({ l: a1, r: Math.min(a2, b1), lc: aClosed, rc: b1 > a2 ? aClosed : false });
        if (b2 < a2) segs.push({ l: Math.max(a1, b2), r: a2, lc: b2 < a1 ? aClosed : false, rc: aClosed });
      } else if (op === 3) {
        // B \ A
        if (a1 > b1) segs.push({ l: b1, r: Math.min(b2, a1), lc: true, rc: a1 > b2 ? true : !aClosed });
        if (a2 < b2) segs.push({ l: Math.max(b1, a2), r: b2, lc: a2 < b1 ? true : !aClosed, rc: true });
      } else {
        // C_R(A) = (-inf; a1) or ] and (a2; +inf)
        segs.push({ l: -7, r: a1, lc: false, rc: !aClosed, lInf: true });
        segs.push({ l: a2, r: 7, lc: !aClosed, rc: false, rInf: true });
      }

      if (ctx) {
        // Left part: 3 number lines (-6 to 6)
        const lx1 = 36, lx2 = 430;
        const mapX = (v: number) => lx1 + ((v - -6.5) / 13) * (lx2 - lx1);

        const drawLineAxis = (y: number, label: string) => {
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(lx1, y);
          ctx.lineTo(lx2, y);
          ctx.stroke();
          ctx.fillStyle = '#0f172a';
          ctx.font = '700 12px "Manrope", sans-serif';
          ctx.fillText(label, 14, y + 4);
          ctx.font = '10.5px "JetBrains Mono", monospace';
          ctx.fillStyle = '#64748b';
          for (let t = -6; t <= 6; t += 2) {
            const tx = mapX(t);
            ctx.beginPath();
            ctx.moveTo(tx, y - 4);
            ctx.lineTo(tx, y + 4);
            ctx.stroke();
            ctx.fillText(String(t), tx - (t < 0 ? 7 : 3), y + 17);
          }
        };

        const drawInterval = (y: number, seg: Seg, color: string) => {
          const pxL = mapX(Math.max(-6.4, seg.l));
          const pxR = mapX(Math.min(6.4, seg.r));
          ctx.strokeStyle = color;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(pxL, y);
          ctx.lineTo(pxR, y);
          ctx.stroke();
          if (!seg.lInf) drawDot(ctx, pxL, y, seg.lc ? color : '#ffffff', 5.5, color);
          if (!seg.rInf) drawDot(ctx, pxR, y, seg.rc ? color : '#ffffff', 5.5, color);
        };

        drawLineAxis(80, 'A');
        drawInterval(80, { l: a1, r: a2, lc: aClosed, rc: aClosed }, '#1d4ed8');

        drawLineAxis(175, 'B');
        drawInterval(175, { l: b1, r: b2, lc: true, rc: true }, '#0284c7');

        const opTitles = ['A ∩ B', 'A ∪ B', 'A \\ B', 'B \\ A', 'C_ℝ(A)'];
        drawLineAxis(285, 'KQ');
        segs.forEach((sg) => drawInterval(285, sg, '#e11d48'));
        ctx.fillStyle = '#be123c';
        ctx.font = '700 12.5px "Manrope", sans-serif';
        ctx.fillText(`Kết quả: ${opTitles[op]}`, 36, 255);

        // Right part: Venn diagram visualization
        drawRoundBox(ctx, 446, 30, 194, 325, 12, '#f8fafc', '#cbd5e1');
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 12px "Manrope", sans-serif';
        ctx.fillText('Biểu đồ Ven minh họa', 476, 56);

        const cAx = 515, cAy = 175, rV = 52;
        const cBx = 572, cBy = 175;
        ctx.save();
        // Shade based on op
        ctx.fillStyle = 'rgba(225, 29, 72, 0.22)';
        if (op === 4) {
          ctx.fillRect(460, 78, 166, 192);
          ctx.globalCompositeOperation = 'destination-out';
          ctx.beginPath(); ctx.arc(cAx, cAy, rV, 0, Math.PI * 2); ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
        } else if (op === 1) {
          ctx.beginPath(); ctx.arc(cAx, cAy, rV, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(cBx, cBy, rV, 0, Math.PI * 2); ctx.fill();
        } else if (op === 2) {
          ctx.beginPath(); ctx.arc(cAx, cAy, rV, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath(); ctx.arc(cBx, cBy, rV, 0, Math.PI * 2); ctx.fill();
        } else if (op === 3) {
          ctx.beginPath(); ctx.arc(cBx, cBy, rV, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath(); ctx.arc(cAx, cAy, rV, 0, Math.PI * 2); ctx.fill();
        } else if (op === 0) {
          ctx.beginPath();
          ctx.arc(cAx, cAy, rV, 0, Math.PI * 2);
          ctx.clip();
          ctx.beginPath();
          ctx.arc(cBx, cBy, rV, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cAx, cAy, rV, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cBx, cBy, rV, 0, Math.PI * 2); ctx.stroke();

        ctx.fillStyle = '#1e3a8a'; ctx.font = '700 13px "Manrope", sans-serif';
        ctx.fillText('A', cAx - 36, cAy - 48);
        ctx.fillStyle = '#0369a1';
        ctx.fillText('B', cBx + 28, cBy - 48);
        ctx.fillStyle = '#475569'; ctx.font = '500 11px "Manrope", sans-serif';
        ctx.fillText('Chấm đặc ● = lấy đầu mút', 466, 316);
        ctx.fillText('Chấm rỗng ○ = bỏ đầu mút', 466, 336);
      }

      const fmtSeg = (sg: Seg) =>
        `${sg.lInf ? '(-\\infty' : sg.lc ? `[${fmt(sg.l, 1)}` : `(${fmt(sg.l, 1)}`}; ${sg.rInf ? '+\\infty)' : sg.rc ? `${fmt(sg.r, 1)}]` : `${fmt(sg.r, 1)})`}`;
      const resLatex = segs.length === 0 ? '\\emptyset' : segs.map(fmtSeg).join(' \\cup ');
      const aStr = `${aClosed ? '[' : '('}${fmt(a1, 1)}; ${fmt(a2, 1)}${aClosed ? ']' : ')'}`;
      const bStr = `[${fmt(b1, 1)}; ${fmt(b2, 1)}]`;
      const opSyms = ['A \\cap B', 'A \\cup B', 'A \\setminus B', 'B \\setminus A', 'C_{\\mathbb{R}}A'];

      return {
        liveFormula: `$$A = ${aStr}, \\; B = ${bStr} \\implies ${opSyms[op]} = ${resLatex}$$`,
        tip: op === 2
          ? 'Khi tính $A \\setminus B$, những điểm nằm trên biên của $B$ (nếu $B$ chứa điểm đó) sẽ bị LOẠI khỏi kết quả nên ngoặc đổi từ $[$ thành $($.'
          : 'Mẹo trục số: Chấm tròn ĐẶC tương ứng ngoặc vuông $[ \\, ]$ (lấy điểm mút); chấm tròn RỖNG tương ứng ngoặc tròn $( \\, )$ (không lấy điểm mút).',
        modeLabel: 'Phép toán tập hợp',
        modes: [
          { value: 0, label: 'A ∩ B' },
          { value: 1, label: 'A ∪ B' },
          { value: 2, label: 'A \\ B' },
          { value: 3, label: 'B \\ A' },
          { value: 4, label: 'Phần bù C_ℝ(A)' },
        ],
        toggleLabel: `Đầu mút tập A: ${aClosed ? 'Đoạn [ ; ]' : 'Khoảng ( ; )'}`,
        sliders: [
          { key: 'p1', label: 'Đầu trái tập A', min: -5, max: 3, step: 0.5 },
          { key: 'p2', label: 'Đầu phải tập A', min: -2, max: 5, step: 0.5 },
          { key: 'p3', label: 'Đầu trái tập B', min: -5, max: 4, step: 0.5 },
          { key: 'p4', label: 'Đầu phải tập B', min: -2, max: 6, step: 0.5 },
        ],
      };
    }

    case 'approx_error': {
      // p1 = a_bar (true value), p2 = approx a, p3 = accuracy bound d
      const aBar = s.p1;
      const a = s.p2;
      const d = s.p3;
      const absErr = Math.abs(aBar - a);
      const relErr = a !== 0 ? (absErr / Math.abs(a)) * 100 : 0;
      const boundRel = a !== 0 ? (d / Math.abs(a)) * 100 : 0;

      // Find rounding place for d: e.g. d = 0.02 -> 10^-2 -> round to 10^-1 (1 decimal)
      const order = Math.floor(Math.log10(d));
      const roundDecimals = Math.max(0, -(order + 1));
      const roundedVal = Number(aBar.toFixed(roundDecimals));

      if (ctx) {
        const yLine = 175;
        const leftVal = Math.min(a - d, aBar) - d * 0.6;
        const rightVal = Math.max(a + d, aBar) + d * 0.6;
        const span = Math.max(rightVal - leftVal, 0.01);
        const mapX = (v: number) => 60 + ((v - leftVal) / span) * (CANVAS_W - 120);

        drawRoundBox(ctx, 24, 24, CANVAS_W - 48, 72, 10, '#eff6ff', '#bfdbfe');
        ctx.fillStyle = '#1e3a8a';
        ctx.font = '700 13px "Manrope", sans-serif';
        ctx.fillText(`Khoảng tin cậy [a − d ; a + d] = [${fmt(a - d, 4)} ; ${fmt(a + d, 4)}]`, 40, 50);
        ctx.fillStyle = absErr <= d ? '#047857' : '#be123c';
        ctx.font = '600 12px "Manrope", sans-serif';
        ctx.fillText(
          absErr <= d
            ? `✓ Giá trị đúng ā = ${fmt(aBar, 4)} nằm TRONG khoảng độ chính xác d = ${fmt(d, 3)}`
            : `✕ Sai số |ā − a| = ${fmt(absErr, 4)} vượt quá độ chính xác d = ${fmt(d, 3)}`,
          40,
          76,
        );

        // Number line
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(45, yLine);
        ctx.lineTo(CANVAS_W - 45, yLine);
        ctx.stroke();

        // Interval [a-d, a+d]
        const pxL = mapX(a - d);
        const pxR = mapX(a + d);
        const pxA = mapX(a);
        const pxBar = mapX(aBar);

        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(pxL, yLine);
        ctx.lineTo(pxR, yLine);
        ctx.stroke();

        drawDot(ctx, pxL, yLine, '#1d4ed8', 5.5);
        drawDot(ctx, pxR, yLine, '#1d4ed8', 5.5);
        drawDot(ctx, pxA, yLine, '#0284c7', 6);
        drawDot(ctx, pxBar, yLine - 34, absErr <= d ? '#059669' : '#e11d48', 7);

        // Dashed drop from aBar
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = absErr <= d ? '#059669' : '#e11d48';
        ctx.beginPath();
        ctx.moveTo(pxBar, yLine - 34);
        ctx.lineTo(pxBar, yLine);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#0f172a';
        ctx.font = '700 12px "Manrope", sans-serif';
        ctx.fillText(`a−d=${fmt(a - d, 3)}`, pxL - 28, yLine + 24);
        ctx.fillText(`a=${fmt(a, 3)}`, pxA - 18, yLine + 24);
        ctx.fillText(`a+d=${fmt(a + d, 3)}`, pxR - 28, yLine + 24);
        ctx.fillStyle = absErr <= d ? '#047857' : '#be123c';
        ctx.fillText(`Số đúng ā=${fmt(aBar, 4)}`, pxBar - 44, yLine - 48);

        // Bottom rounding summary
        drawRoundBox(ctx, 24, 248, CANVAS_W - 48, 118, 12, '#f8fafc', '#cbd5e1');
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 13px "Manrope", sans-serif';
        ctx.fillText('Quy tắc quy tròn số theo độ chính xác d:', 40, 278);
        ctx.fillStyle = '#334155';
        ctx.font = '500 12.5px "Manrope", sans-serif';
        ctx.fillText(`• Độ chính xác d = ${fmt(d, 3)} có chữ số khác 0 đầu tiên ở hàng 10^(${order}).`, 40, 306);
        ctx.fillStyle = '#1d4ed8';
        ctx.font = '700 12.5px "Manrope", sans-serif';
        ctx.fillText(`• Quy tròn số đúng ā đến hàng cao hơn 1 bậc (làm tròn ${roundDecimals} chữ số thập phân) → ${roundedVal}`, 40, 334);
      }

      return {
        liveFormula: `$$\\Delta_a = |\\overline{a} - a| = ${fmt(absErr, 4)}, \\quad \\delta_a = \\frac{\\Delta_a}{|a|} \\approx ${fmt(relErr, 2)}\\% \\le ${fmt(boundRel, 2)}\\%$$`,
        tip: 'Quy tắc vàng: Nếu độ chính xác $d$ ở hàng phần trăm ($0{,}01 \\dots 0{,}09$) thì quy tròn $a$ đến hàng PHẦN CHỤC (cao hơn 1 bậc).',
        presetActions: [
          { label: 'Số π ≈ 3,14', apply: (p) => ({ ...p, p1: 3.1416, p2: 3.14, p3: 0.005 }) },
          { label: '√2 ≈ 1,414', apply: (p) => ({ ...p, p1: 1.4142, p2: 1.41, p3: 0.01 }) },
        ],
        sliders: [
          { key: 'p1', label: 'Giá trị đúng ā', min: 1.0, max: 5.0, step: 0.005 },
          { key: 'p2', label: 'Số gần đúng a', min: 1.0, max: 5.0, step: 0.01 },
          { key: 'p3', label: 'Độ chính xác d', min: 0.005, max: 0.25, step: 0.005 },
        ],
      };
    }

    case 'stats_center': {
      // 7 data points: fixed 6 points + adjustable outlier p5 + shift p1..p4
      const raw = [4, s.p1, s.p2, 8, s.p3, s.p4, s.p5];
      const sorted = [...raw].sort((x, y) => x - y);
      const n = sorted.length;
      const mean = sorted.reduce((acc, v) => acc + v, 0) / n;
      const q2 = sorted[3]; // median of 7 items
      const q1 = sorted[1]; // median of lower 3 items [0,1,2]
      const q3 = sorted[5]; // median of upper 3 items [4,5,6]
      const minV = sorted[0];
      const maxV = sorted[n - 1];

      if (ctx) {
        const minAxis = 0, maxAxis = Math.max(20, Math.ceil(maxV + 2));
        const mapX = (v: number) => 48 + ((v - minAxis) / (maxAxis - minAxis)) * (CANVAS_W - 96);

        // Dot plot section
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 12.5px "Manrope", sans-serif';
        ctx.fillText('Phân bố các giá trị mẫu (đã sắp xếp không giảm):', 36, 36);

        const dotY = 128;
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(48, dotY);
        ctx.lineTo(CANVAS_W - 48, dotY);
        ctx.stroke();

        for (let t = 0; t <= maxAxis; t += 2) {
          const tx = mapX(t);
          ctx.fillStyle = '#64748b';
          ctx.font = '10.5px "JetBrains Mono", monospace';
          ctx.fillText(String(t), tx - 4, dotY + 18);
        }

        // Stack identical dots vertically
        const counts = new Map<number, number>();
        sorted.forEach((v) => {
          const r = Math.round(v * 2) / 2;
          const cnt = counts.get(r) || 0;
          counts.set(r, cnt + 1);
          drawDot(ctx, mapX(v), dotY - 12 - cnt * 14, v >= q3 + 1.5 * (q3 - q1) ? '#e11d48' : '#1d4ed8', 6);
        });

        // Mean vs Median comparison vertical markers
        const meanX = mapX(mean);
        const medX = mapX(q2);
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(meanX, 55);
        ctx.lineTo(meanX, 340);
        ctx.stroke();

        ctx.strokeStyle = '#059669';
        ctx.beginPath();
        ctx.moveTo(medX, 55);
        ctx.lineTo(medX, 340);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#b45309';
        ctx.font = '700 12px "Manrope", sans-serif';
        ctx.fillText(`x̄ = ${fmt(mean, 2)}`, meanX + 5, 68);
        ctx.fillStyle = '#047857';
        ctx.fillText(`Mₑ = Q₂ = ${fmt(q2, 1)}`, medX + 5, 86);

        // Boxplot section
        const boxY = 235, boxH = 54;
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 12.5px "Manrope", sans-serif';
        ctx.fillText('Biểu đồ hộp (Min — Q₁ — Q₂ — Q₃ — Max):', 36, 192);

        const xMin = mapX(minV), xQ1 = mapX(q1), xQ2 = mapX(q2), xQ3 = mapX(q3), xMax = mapX(maxV);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(xMin, boxY + boxH / 2); ctx.lineTo(xQ1, boxY + boxH / 2);
        ctx.moveTo(xQ3, boxY + boxH / 2); ctx.lineTo(xMax, boxY + boxH / 2);
        ctx.moveTo(xMin, boxY + 12); ctx.lineTo(xMin, boxY + boxH - 12);
        ctx.moveTo(xMax, boxY + 12); ctx.lineTo(xMax, boxY + boxH - 12);
        ctx.stroke();

        drawRoundBox(ctx, xQ1, boxY, Math.max(4, xQ3 - xQ1), boxH, 4, 'rgba(29, 78, 216, 0.16)', '#1d4ed8');
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(xQ2, boxY);
        ctx.lineTo(xQ2, boxY + boxH);
        ctx.stroke();

        ctx.fillStyle = '#1e3a8a';
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillText(`Min=${fmt(minV, 1)}`, xMin - 16, boxY + boxH + 20);
        ctx.fillText(`Q₁=${fmt(q1, 1)}`, xQ1 - 14, boxY - 8);
        ctx.fillText(`Q₂=${fmt(q2, 1)}`, xQ2 - 14, boxY + boxH + 20);
        ctx.fillText(`Q₃=${fmt(q3, 1)}`, xQ3 - 14, boxY - 8);
        ctx.fillText(`Max=${fmt(maxV, 1)}`, xMax - 20, boxY + boxH + 20);
      }

      return {
        liveFormula: `$$\\overline{x} = ${fmt(mean, 2)}, \\quad Q_1 = ${fmt(q1, 1)}, \\; M_e = Q_2 = ${fmt(q2, 1)}, \\; Q_3 = ${fmt(q3, 1)}$$`,
        tip: 'Hãy kéo thanh trượt x₇ lên $18$–$22$: bạn sẽ thấy số trung bình $\\overline{x}$ bị kéo lệch đi rất mạnh, trong khi trung vị $M_e = Q_2$ gần như không đổi!',
        sliders: [
          { key: 'p1', label: 'Giá trị x₂', min: 2, max: 10, step: 0.5 },
          { key: 'p2', label: 'Giá trị x₃', min: 4, max: 11, step: 0.5 },
          { key: 'p3', label: 'Giá trị x₅', min: 6, max: 12, step: 0.5 },
          { key: 'p5', label: 'Giá trị ngoại lệ x₇', min: 5, max: 22, step: 0.5 },
        ],
      };
    }

    case 'stats_spread': {
      // Base centered values around 10 with spread scale p1, plus test value x* = p2
      const spread = s.p1;
      const xStar = s.p2;
      const baseOffsets = [-3, -2, -1, 0, 1, 2, 3];
      const data = [...baseOffsets.map((d) => 10 + d * spread), xStar];
      const sorted = [...data].sort((a, b) => a - b);
      const n = data.length;
      const mean = data.reduce((acc, v) => acc + v, 0) / n;
      const variance = data.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / n;
      const stdDev = Math.sqrt(variance);
      const R = sorted[n - 1] - sorted[0];
      // 8 elements -> Q1 = avg(sorted[1], sorted[2]), Q3 = avg(sorted[5], sorted[6])
      const q1 = (sorted[1] + sorted[2]) / 2;
      const q3 = (sorted[5] + sorted[6]) / 2;
      const dQ = q3 - q1;
      const lowFence = q1 - 1.5 * dQ;
      const highFence = q3 + 1.5 * dQ;
      const isOutlier = xStar < lowFence || xStar > highFence;

      if (ctx) {
        const yBase = 215;
        const barW = 46;
        const startX = 72;
        const maxVal = Math.max(22, xStar + 2);
        const mapY = (v: number) => 330 - (v / maxVal) * 240;

        // Fence zone
        const fyTop = mapY(highFence);
        const fyBot = mapY(Math.max(0, lowFence));
        ctx.fillStyle = 'rgba(5, 150, 105, 0.08)';
        ctx.fillRect(42, fyTop, CANVAS_W - 84, Math.max(4, fyBot - fyTop));

        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(42, fyTop); ctx.lineTo(CANVAS_W - 42, fyTop);
        ctx.stroke();
        ctx.fillStyle = '#047857';
        ctx.font = '600 11px "Manrope", sans-serif';
        ctx.fillText(`Ngưỡng trên Q₃ + 1,5ΔQ = ${fmt(highFence, 2)}`, 48, fyTop - 6);

        // Mean horizontal line
        const meanY = mapY(mean);
        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(42, meanY); ctx.lineTo(CANVAS_W - 42, meanY);
        ctx.stroke();
        ctx.fillStyle = '#1e3a8a';
        ctx.fillText(`x̄ = ${fmt(mean, 2)}`, CANVAS_W - 115, meanY - 6);
        ctx.restore();

        // Bars & deviations from mean
        data.forEach((v, idx) => {
          const bx = startX + idx * (barW + 22);
          const by = mapY(v);
          const isLast = idx === data.length - 1;
          const bad = isLast && isOutlier;
          drawRoundBox(
            ctx,
            bx,
            by,
            barW,
            330 - by,
            6,
            bad ? '#fda4af' : isLast ? '#bae6fd' : '#dbeafe',
            bad ? '#e11d48' : '#1d4ed8',
          );
          ctx.fillStyle = '#0f172a';
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.fillText(fmt(v, 1), bx + 8, by - 6);
          ctx.fillStyle = '#64748b';
          ctx.fillText(isLast ? 'x*' : `x${idx + 1}`, bx + 14, 348);
        });

        drawRoundBox(ctx, 36, 18, CANVAS_W - 72, 42, 8, isOutlier ? '#fff1f2' : '#ecfdf5', isOutlier ? '#fda4af' : '#6ee7b7');
        ctx.fillStyle = isOutlier ? '#be123c' : '#047857';
        ctx.font = '700 12.5px "Manrope", sans-serif';
        ctx.fillText(
          isOutlier
            ? `⚠ Giá trị x* = ${fmt(xStar, 1)} là GIÁ TRỊ BẤT THƯỜNG (vượt ngoài [${fmt(lowFence, 1)}; ${fmt(highFence, 1)}])`
            : `✓ Giá trị x* = ${fmt(xStar, 1)} bình thường (nằm trong [${fmt(lowFence, 1)}; ${fmt(highFence, 1)}])`,
          52,
          44,
        );
        void yBase;
      }

      return {
        liveFormula: `$$R = ${fmt(R, 2)}, \\; \\Delta_Q = ${fmt(dQ, 2)}, \\; s^2 = ${fmt(variance, 2)}, \\; s = \\sqrt{s^2} = ${fmt(stdDev, 2)}$$`,
        tip: 'Độ lệch chuẩn $s$ càng nhỏ thì các số liệu càng tập trung gần mức trung bình (ổn định hơn). Công thức phát hiện ngoại lệ: $x > Q_3 + 1{,}5\\Delta_Q$ hoặc $x < Q_1 - 1{,}5\\Delta_Q$.',
        sliders: [
          { key: 'p1', label: 'Độ phân tán cơ sở của mẫu', min: 0.2, max: 2.5, step: 0.1 },
          { key: 'p2', label: 'Giá trị kiểm tra ngoại lệ x*', min: 2, max: 22, step: 0.5 },
        ],
      };
    }

    case 'counting_tree': {
      // mode 0: Quy tắc nhân (n1 * n2 * n3), mode 1: Quy tắc cộng (n1 + n2)
      const n1 = Math.round(s.p1);
      const n2 = Math.round(s.p2);
      const n3 = Math.round(s.p3);
      const isAdd = s.mode === 1;
      const total = isAdd ? n1 + n2 : n1 * n2 * n3;

      if (ctx) {
        if (!isAdd) {
          // Multiplication rule tree: Root -> n1 -> n2 -> n3
          const x0 = 64, x1 = 215, x2 = 405, x3 = 580;
          const yRoot = CANVAS_H / 2;

          // Root node
          drawRoundBox(ctx, 18, yRoot - 18, 72, 36, 8, '#1d4ed8', '#1e40af');
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 12px "Manrope", sans-serif';
          ctx.fillText('Bắt đầu', 31, yRoot + 4);

          const h1 = (CANVAS_H - 52) / n1;
          let leafIdx = 0;
          for (let i = 0; i < n1; i++) {
            const y1 = 26 + h1 * (i + 0.5);
            ctx.strokeStyle = '#93c5fd';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x0 + 26, yRoot);
            ctx.lineTo(x1 - 18, y1);
            ctx.stroke();

            const h2 = h1 / n2;
            for (let j = 0; j < n2; j++) {
              const y2 = y1 - h1 / 2 + h2 * (j + 0.5);
              ctx.strokeStyle = '#38bdf8';
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.moveTo(x1 + 18, y1);
              ctx.lineTo(x2 - 16, y2);
              ctx.stroke();

              const h3 = h2 / n3;
              for (let k = 0; k < n3; k++) {
                const y3 = y2 - h2 / 2 + h3 * (k + 0.5);
                leafIdx++;
                ctx.strokeStyle = '#cbd5e1';
                ctx.lineWidth = 1.1;
                ctx.beginPath();
                ctx.moveTo(x2 + 16, y2);
                ctx.lineTo(x3 - 10, y3);
                ctx.stroke();

                drawDot(ctx, x3, y3, '#059669', 4);
                if (total <= 18) {
                  ctx.fillStyle = '#047857';
                  ctx.font = '600 10px "JetBrains Mono", monospace';
                  ctx.fillText(`#${leafIdx}`, x3 + 8, y3 + 3);
                }
              }

              drawRoundBox(ctx, x2 - 16, y2 - 10, 32, 20, 6, '#e0f2fe', '#0284c7');
              ctx.fillStyle = '#0369a1';
              ctx.font = '700 10.5px "JetBrains Mono", monospace';
              ctx.fillText(`B${j + 1}`, x2 - 8, y2 + 4);
            }

            drawRoundBox(ctx, x1 - 20, y1 - 12, 40, 24, 6, '#dbeafe', '#1d4ed8');
            ctx.fillStyle = '#1e3a8a';
            ctx.font = '700 11px "JetBrains Mono", monospace';
            ctx.fillText(`A${i + 1}`, x1 - 8, y1 + 4);
          }

          ctx.fillStyle = '#0f172a';
          ctx.font = '700 12px "Manrope", sans-serif';
          ctx.fillText(`Bước 1 (${n1})`, x1 - 30, 18);
          ctx.fillText(`Bước 2 (${n2})`, x2 - 30, 18);
          ctx.fillText(`Bước 3 (${n3}) → ${total} nhánh`, x3 - 65, 18);
        } else {
          // Addition rule: Disjoint branches Option A (n1) OR Option B (n2)
          drawRoundBox(ctx, 24, 176, 98, 44, 10, '#1d4ed8', '#1e40af');
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 12px "Manrope", sans-serif';
          ctx.fillText('Chọn 1 việc', 38, 202);

          // Group 1 (Top)
          drawRoundBox(ctx, 185, 42, 435, 140, 12, '#eff6ff', '#93c5fd');
          ctx.fillStyle = '#1e3a8a';
          ctx.font = '700 12.5px "Manrope", sans-serif';
          ctx.fillText(`Phương án 1: ${n1} cách độc lập`, 204, 68);
          for (let i = 0; i < n1; i++) {
            drawRoundBox(ctx, 204 + i * 95, 92, 82, 58, 8, '#ffffff', '#1d4ed8');
            ctx.fillStyle = '#1d4ed8';
            ctx.font = '700 12px "Manrope", sans-serif';
            ctx.fillText(`Cách 1.${i + 1}`, 219 + i * 95, 126);
          }

          // Group 2 (Bottom)
          drawRoundBox(ctx, 185, 214, 435, 140, 12, '#ecfdf5', '#6ee7b7');
          ctx.fillStyle = '#047857';
          ctx.font = '700 12.5px "Manrope", sans-serif';
          ctx.fillText(`Phương án 2: ${n2} cách độc lập`, 204, 240);
          for (let j = 0; j < n2; j++) {
            drawRoundBox(ctx, 204 + j * 95, 264, 82, 58, 8, '#ffffff', '#059669');
            ctx.fillStyle = '#059669';
            ctx.font = '700 12px "Manrope", sans-serif';
            ctx.fillText(`Cách 2.${j + 1}`, 219 + j * 95, 298);
          }

          ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(122, 190); ctx.lineTo(185, 112); ctx.stroke();
          ctx.strokeStyle = '#059669';
          ctx.beginPath(); ctx.moveTo(122, 206); ctx.lineTo(185, 284); ctx.stroke();
        }
      }

      return {
        liveFormula: isAdd
          ? `$$\\text{Quy tắc cộng: } N = ${n1} + ${n2} = ${total} \\text{ (phương án rời nhau)}$$`
          : `$$\\text{Quy tắc nhân: } N = ${n1} \\times ${n2} \\times ${n3} = ${total} \\text{ (công đoạn liên tiếp)}$$`,
        tip: isAdd
          ? 'Dùng QUY TẮC CỘNG khi công việc hoàn thành ngay sau khi chọn MỘT trong các phương án độc lập.'
          : 'Dùng QUY TẮC NHÂN khi phải thực hiện ĐỒNG THỜI các công đoạn nối tiếp nhau mới xong công việc.',
        modeLabel: 'Quy tắc đếm',
        modes: [
          { value: 0, label: 'Quy tắc nhân (Sơ đồ cây)' },
          { value: 1, label: 'Quy tắc cộng (Chia trường hợp)' },
        ],
        sliders: isAdd
          ? [
              { key: 'p1', label: 'Số cách phương án 1 (n₁)', min: 1, max: 4, step: 1 },
              { key: 'p2', label: 'Số cách phương án 2 (n₂)', min: 1, max: 4, step: 1 },
            ]
          : [
              { key: 'p1', label: 'Số nhánh Bước 1 (n₁)', min: 2, max: 4, step: 1 },
              { key: 'p2', label: 'Số nhánh Bước 2 (n₂)', min: 2, max: 3, step: 1 },
              { key: 'p3', label: 'Số nhánh Bước 3 (n₃)', min: 1, max: 3, step: 1 },
            ],
      };
    }

    case 'combinatorics_lab': {
      // p1 = n (2..5), p2 = k (1..n), mode: 0:P_n, 1:A_n^k, 2:C_n^k
      const n = Math.min(5, Math.max(2, Math.round(s.p1)));
      const k = Math.min(n, Math.max(1, Math.round(s.p2)));
      const mode = s.mode;
      const pVal = fact(n);
      const aVal = perm(n, k);
      const cVal = comb(n, k);
      const colors = ['#1d4ed8', '#0284c7', '#059669', '#d97706', '#e11d48'];
      const items = Array.from({ length: n }, (_, i) => i + 1);

      // Generate sample configurations (up to 12)
      const samples: number[][] = [];
      if (mode === 0) {
        const genP = (cur: number[]) => {
          if (samples.length >= 12) return;
          if (cur.length === n) { samples.push(cur); return; }
          for (const x of items) if (!cur.includes(x)) genP([...cur, x]);
        };
        genP([]);
      } else if (mode === 1) {
        const genA = (cur: number[]) => {
          if (samples.length >= 12) return;
          if (cur.length === k) { samples.push(cur); return; }
          for (const x of items) if (!cur.includes(x)) genA([...cur, x]);
        };
        genA([]);
      } else {
        const genC = (start: number, cur: number[]) => {
          if (samples.length >= 12) return;
          if (cur.length === k) { samples.push(cur); return; }
          for (let i = start; i < items.length; i++) genC(i + 1, [...cur, items[i]]);
        };
        genC(0, []);
      }

      if (ctx) {
        // Top strip: n distinct items
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 12.5px "Manrope", sans-serif';
        ctx.fillText(`Tập gốc có n = ${n} phần tử phân biệt:`, 26, 34);
        items.forEach((it, idx) => {
          const cx = 300 + idx * 42;
          drawDot(ctx, cx, 30, colors[idx], 13);
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 12px "JetBrains Mono", monospace';
          ctx.fillText(String(it), cx - 4, 34);
        });

        // Sample configurations grid
        const activeCount = mode === 0 ? pVal : mode === 1 ? aVal : cVal;
        ctx.fillStyle = '#1e3a8a';
        ctx.font = '700 12px "Manrope", sans-serif';
        ctx.fillText(
          `Minh họa cấu hình (${mode === 2 ? 'KHÔNG phân biệt thứ tự { }' : 'CÓ phân biệt thứ tự ( )'} · tổng ${activeCount} cấu hình):`,
          26,
          74,
        );

        samples.forEach((cfg, idx) => {
          const col = idx % 3;
          const row = Math.floor(idx / 3);
          const bx = 26 + col * 206;
          const by = 92 + row * 48;
          drawRoundBox(ctx, bx, by, 194, 40, 8, '#f8fafc', '#cbd5e1');
          cfg.forEach((num, pIdx) => {
            drawDot(ctx, bx + 26 + pIdx * 30, by + 20, colors[num - 1], 10);
            ctx.fillStyle = '#ffffff';
            ctx.font = '700 10.5px "JetBrains Mono", monospace';
            ctx.fillText(String(num), bx + 22 + pIdx * 30, by + 24);
          });
        });

        // Bottom comparison bars P_n vs A_n^k vs C_n^k
        drawRoundBox(ctx, 26, 294, CANVAS_W - 52, 88, 10, '#eff6ff', '#bfdbfe');
        const maxBar = Math.max(pVal, aVal, cVal, 1);
        const bars = [
          { label: `Tổ hợp C_${n}^${k} = ${cVal}`, val: cVal, color: '#059669', y: 306 },
          { label: `Chỉnh hợp A_${n}^${k} = ${aVal}`, val: aVal, color: '#0284c7', y: 332 },
          { label: `Hoán vị P_${n} = ${pVal}`, val: pVal, color: '#1d4ed8', y: 358 },
        ];
        bars.forEach((b) => {
          ctx.fillStyle = '#0f172a';
          ctx.font = '700 11.5px "Manrope", sans-serif';
          ctx.fillText(b.label, 42, b.y + 12);
          const w = Math.max(8, (b.val / maxBar) * 380);
          drawRoundBox(ctx, 224, b.y + 1, w, 14, 4, b.color);
        });
      }

      return {
        liveFormula:
          mode === 0
            ? `$$P_{${n}} = ${n}! = ${pVal} \\quad (\\text{sắp xếp toàn bộ } ${n} \\text{ phần tử})$$`
            : mode === 1
            ? `$$A_{${n}}^{${k}} = \\frac{${n}!}{(${n}-${k})!} = ${aVal} \\quad (\\text{chọn } ${k} \\text{ từ } ${n}, \\text{ CÓ thứ tự})$$`
            : `$$C_{${n}}^{${k}} = \\frac{${n}!}{${k}!(${n}-${k})!} = ${cVal} \\quad (\\text{chọn } ${k} \\text{ từ } ${n}, \\text{ KHÔNG thứ tự})$$`,
        tip: 'Chú ý mối liên hệ cốt lõi: $A_n^k = k!\\cdot C_n^k$. Chọn $k$ phần tử không thứ tự có $C_n^k$ cách, sau đó hoán vị $k$ phần tử đó có thêm $k!$ cách!',
        modeLabel: 'Loại cấu hình tổ hợp',
        modes: [
          { value: 0, label: 'Hoán vị Pₙ' },
          { value: 1, label: 'Chỉnh hợp Aₙᵏ' },
          { value: 2, label: 'Tổ hợp Cₙᵏ' },
        ],
        sliders: [
          { key: 'p1', label: 'Số phần tử tập gốc n', min: 2, max: 5, step: 1 },
          { key: 'p2', label: 'Số phần tử được chọn k', min: 1, max: n, step: 1 },
        ],
      };
    }

    case 'newton_pascal': {
      // p1 = n (1..5), p2 = k highlight (0..n), p3 = a coeff, p4 = b coeff in (ax + b)^n
      const n = Math.min(5, Math.max(1, Math.round(s.p1)));
      const k = Math.min(n, Math.max(0, Math.round(s.p2)));
      const aC = s.p3 || 1;
      const bC = s.p4;

      if (ctx) {
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 13px "Manrope", sans-serif';
        ctx.fillText(`Tam giác Pascal (trọng tâm SGK Toán 10: n = 4, 5) — Đang chọn hàng n = ${n}, k = ${k}`, 28, 30);

        const startY = 58;
        const rowH = 42;
        for (let r = 0; r <= n; r++) {
          const y = startY + r * rowH;
          const cellW = 68;
          const rowStartX = CANVAS_W / 2 - ((r + 1) * cellW) / 2;

          ctx.fillStyle = r === n ? '#1d4ed8' : '#64748b';
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.fillText(`n=${r}`, 26, y + 20);

          for (let j = 0; j <= r; j++) {
            const val = comb(r, j);
            const cx = rowStartX + j * cellW;
            const isTarget = r === n && j === k;
            const isParent = r === n - 1 && (j === k - 1 || j === k);
            const isActiveRow = r === n;

            drawRoundBox(
              ctx,
              cx + 4,
              y,
              cellW - 8,
              32,
              8,
              isTarget ? '#e11d48' : isParent ? '#fef3c7' : isActiveRow ? '#dbeafe' : '#f8fafc',
              isTarget ? '#be123c' : isParent ? '#d97706' : isActiveRow ? '#1d4ed8' : '#cbd5e1',
            );
            ctx.fillStyle = isTarget ? '#ffffff' : isActiveRow ? '#1e3a8a' : '#334155';
            ctx.font = '700 13px "JetBrains Mono", monospace';
            const txt = String(val);
            ctx.fillText(txt, cx + cellW / 2 - txt.length * 4, y + 21);
          }
        }

        // General term T_{k+1} box at bottom
        const cnk = comb(n, k);
        const termCoeff = cnk * Math.pow(aC, n - k) * Math.pow(bC, k);
        const xPow = n - k;
        drawRoundBox(ctx, 26, 316, CANVAS_W - 52, 68, 10, '#eff6ff', '#93c5fd');
        ctx.fillStyle = '#1e3a8a';
        ctx.font = '700 12.5px "Manrope", sans-serif';
        ctx.fillText(
          `Số hạng thứ ${k + 1} (ứng với k = ${k}):  T_${k + 1} = C_${n}^${k} · (${fmt(aC, 0)}x)^${xPow} · (${fmt(bC, 0)})^${k} = ${fmt(termCoeff, 0)}${xPow > 0 ? (xPow === 1 ? 'x' : `x^${xPow}`) : ''}`,
          42,
          344,
        );
        ctx.fillStyle = '#047857';
        ctx.font = '600 12px "Manrope", sans-serif';
        const sumCoeff = Math.pow(aC + bC, n);
        ctx.fillText(`Tổng tất cả các hệ số (thay x = 1): P(1) = (${fmt(aC, 0)} + ${fmt(bC, 0)})^${n} = ${fmt(sumCoeff, 0)}`, 42, 368);
      }

      // Build expansion preview string
      const terms: string[] = [];
      for (let j = 0; j <= n; j++) {
        const coeff = comb(n, j) * Math.pow(aC, n - j) * Math.pow(bC, j);
        const pow = n - j;
        const xStr = pow === 0 ? '' : pow === 1 ? 'x' : `x^${pow}`;
        terms.push(fmtSignTerm(coeff, xStr, j === 0) || (j === 0 ? '0' : ''));
      }
      const expansion = terms.join('').replace(/^ \+ /, '');

      return {
        liveFormula: `$$(${fmtSignTerm(aC, 'x', true)}${fmtSignTerm(bC, '')})^{${n}} = ${expansion}$$`,
        tip: 'Quy tắc Pascal: Mỗi số ở hàng dưới bằng tổng 2 số kề nhau ngay phía trên nó ($C_{n-1}^{k-1} + C_{n-1}^k = C_n^k$). Số hạng thứ $k+1$ ứng với chỉ số $C_n^k$.',
        sliders: [
          { key: 'p1', label: 'Bậc n của nhị thức (SGK: 4, 5)', min: 1, max: 5, step: 1 },
          { key: 'p2', label: 'Chỉ số k của số hạng T_{k+1}', min: 0, max: n, step: 1 },
          { key: 'p3', label: 'Hệ số a trong (ax + b)ⁿ', min: 1, max: 3, step: 1 },
          { key: 'p4', label: 'Hệ số b trong (ax + b)ⁿ', min: -3, max: 3, step: 1 },
        ],
      };
    }

    case 'prob_coin_dice': {
      // mode 0: Tung 2 đồng xu (4 outcomes, event: ít nhất 1 S),
      // mode 1: Tung 3 đồng xu (8 outcomes, event: đúng 2 S),
      // mode 2: Tung 2 xúc xắc (36 outcomes, event: tổng >= 8)
      const exp = s.mode;
      const nOmega = exp === 0 ? 4 : exp === 1 ? 8 : 36;
      const nA = exp === 0 ? 3 : exp === 1 ? 3 : 15; // 2 dice sum>=8: 5+4+3+2+1 = 15
      const theoP = nA / nOmega;
      const empP = s.trialsTotal > 0 ? s.trialsHit / s.trialsTotal : 0;

      if (ctx) {
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 13px "Manrope", sans-serif';
        ctx.fillText(
          exp === 0
            ? 'Không gian mẫu Ω (2 đồng xu · n(Ω)=4) — Biến cố A: "Có ít nhất 1 mặt Sấp (S)"'
            : exp === 1
            ? 'Không gian mẫu Ω (3 đồng xu · n(Ω)=8) — Biến cố A: "Có đúng 2 mặt Sấp (S)"'
            : 'Không gian mẫu Ω (2 xúc xắc · n(Ω)=36) — Biến cố A: "Tổng số chấm ≥ 8"',
          24,
          30,
        );

        // Left: Sample space grid
        if (exp === 0 || exp === 1) {
          const list = exp === 0
            ? ['SS', 'SN', 'NS', 'NN']
            : ['SSS', 'SSN', 'SNS', 'NSS', 'SNN', 'NSN', 'NNS', 'NNN'];
          const isHit = (o: string) =>
            exp === 0 ? o.includes('S') : o.split('').filter((c) => c === 'S').length === 2;
          list.forEach((o, idx) => {
            const col = idx % 2;
            const row = Math.floor(idx / 2);
            const bx = 28 + col * 145;
            const by = 54 + row * 68;
            const hit = isHit(o);
            drawRoundBox(ctx, bx, by, 132, 54, 10, hit ? '#dbeafe' : '#f8fafc', hit ? '#1d4ed8' : '#cbd5e1');
            ctx.fillStyle = hit ? '#1e3a8a' : '#64748b';
            ctx.font = '700 14px "JetBrains Mono", monospace';
            ctx.fillText(o, bx + 48, by + 26);
            ctx.font = '600 10.5px "Manrope", sans-serif';
            ctx.fillText(hit ? '✓ Thuộc A' : 'Ngoài A', bx + 38, by + 44);
          });
        } else {
          // 6x6 grid for 2 dice
          const cell = 42;
          for (let d1 = 1; d1 <= 6; d1++) {
            for (let d2 = 1; d2 <= 6; d2++) {
              const gx = 32 + (d2 - 1) * cell;
              const gy = 50 + (d1 - 1) * cell;
              const hit = d1 + d2 >= 8;
              drawRoundBox(ctx, gx, gy, cell - 4, cell - 4, 6, hit ? '#dbeafe' : '#f8fafc', hit ? '#1d4ed8' : '#cbd5e1');
              ctx.fillStyle = hit ? '#1e3a8a' : '#64748b';
              ctx.font = '700 11px "JetBrains Mono", monospace';
              ctx.fillText(`${d1 + d2}`, gx + 12, gy + 23);
            }
          }
        }

        // Right panel: Theory vs Empirical convergence
        drawRoundBox(ctx, 336, 48, 300, 326, 12, '#f8fafc', '#cbd5e1');
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 13px "Manrope", sans-serif';
        ctx.fillText('So sánh Lý thuyết & Thực nghiệm', 354, 76);

        // Bars
        ctx.fillStyle = '#1e3a8a';
        ctx.font = '700 12px "Manrope", sans-serif';
        ctx.fillText(`Xác suất cổ điển P(A) = ${nA}/${nOmega} ≈ ${fmt(theoP, 3)}`, 354, 114);
        drawRoundBox(ctx, 354, 124, 260, 18, 6, '#e2e8f0');
        drawRoundBox(ctx, 354, 124, Math.max(6, 260 * theoP), 18, 6, '#1d4ed8');

        ctx.fillStyle = '#047857';
        ctx.fillText(
          s.trialsTotal > 0
            ? `Tần suất thực nghiệm (${s.trialsHit}/${s.trialsTotal}) ≈ ${fmt(empP, 3)}`
            : 'Tần suất thực nghiệm: Chưa tung thử',
          354,
          172,
        );
        drawRoundBox(ctx, 354, 182, 260, 18, 6, '#e2e8f0');
        if (s.trialsTotal > 0) {
          drawRoundBox(ctx, 354, 182, Math.max(4, 260 * empP), 18, 6, '#059669');
        }

        // Last sample badge
        drawRoundBox(ctx, 354, 224, 260, 130, 10, '#ffffff', '#e2e8f0');
        ctx.fillStyle = '#334155';
        ctx.font = '700 12px "Manrope", sans-serif';
        ctx.fillText('Kết quả lần thử gần nhất:', 370, 250);
        ctx.fillStyle = '#1d4ed8';
        ctx.font = '700 18px "JetBrains Mono", monospace';
        ctx.fillText(s.lastSample.length ? s.lastSample.join(' · ') : 'Bấm nút "Thử" bên phải', 370, 290);
        ctx.fillStyle = '#64748b';
        ctx.font = '500 11px "Manrope", sans-serif';
        ctx.fillText('Số lần thử càng lớn, tần suất càng tiến sát P(A).', 366, 336);
      }

      const runTrials = (count: number) => (prev: SimState): SimState => {
        let hit = 0;
        let last: string[] = [];
        for (let i = 0; i < count; i++) {
          if (exp === 0) {
            const c1 = Math.random() < 0.5 ? 'S' : 'N';
            const c2 = Math.random() < 0.5 ? 'S' : 'N';
            if (c1 === 'S' || c2 === 'S') hit++;
            last = [c1 + c2, c1 === 'S' || c2 === 'S' ? '✓ Thuộc A' : '✕ Ngoài A'];
          } else if (exp === 1) {
            const arr = [0, 1, 2].map(() => (Math.random() < 0.5 ? 'S' : 'N'));
            const sCnt = arr.filter((c) => c === 'S').length;
            if (sCnt === 2) hit++;
            last = [arr.join(''), sCnt === 2 ? '✓ Thuộc A' : '✕ Ngoài A'];
          } else {
            const d1 = 1 + Math.floor(Math.random() * 6);
            const d2 = 1 + Math.floor(Math.random() * 6);
            if (d1 + d2 >= 8) hit++;
            last = [`(${d1}; ${d2}) Tổng=${d1 + d2}`, d1 + d2 >= 8 ? '✓ Thuộc A' : '✕'];
          }
        }
        return {
          ...prev,
          trialsTotal: prev.trialsTotal + count,
          trialsHit: prev.trialsHit + hit,
          lastSample: last,
        };
      };

      return {
        liveFormula: `$$P(A) = \\frac{n(A)}{n(\\Omega)} = \\frac{${nA}}{${nOmega}} \\approx ${fmt(theoP, 4)}${s.trialsTotal > 0 ? ` \\quad | \\quad f_n(A) = \\frac{${s.trialsHit}}{${s.trialsTotal}} \\approx ${fmt(empP, 4)}` : ''}$$`,
        tip: 'Khi số lần lặp phép thử càng lớn ($50, 500$ lần...), tần suất xuất hiện biến cố $A$ hội tụ dần về xác suất cổ điển $P(A) = \\frac{n(A)}{n(\\Omega)}$.',
        modeLabel: 'Phép thử ngẫu nhiên',
        modes: [
          { value: 0, label: '2 đồng xu' },
          { value: 1, label: '3 đồng xu' },
          { value: 2, label: '2 xúc xắc' },
        ],
        trialActions: [
          { label: 'Thử 1 lần', run: runTrials(1) },
          { label: 'Thử 50 lần', run: runTrials(50) },
          { label: 'Thử 500 lần', run: runTrials(500) },
          { label: 'Xóa lịch sử', run: (p) => ({ ...p, trialsTotal: 0, trialsHit: 0, lastSample: [] }) },
        ],
        sliders: [],
      };
    }

    case 'prob_urn': {
      // p1 = red balls r (2..7), p2 = blue balls b (2..7), p3 = draw k (2..min(5, r+b))
      // mode 0: "Ít nhất 1 bi đỏ" (Complementary 1 - C_b^k / C_N^k)
      // mode 1: "Đúng 1 bi đỏ" (C_r^1 * C_b^(k-1) / C_N^k)
      // mode 2: "Cùng một màu" ((C_r^k + C_b^k) / C_N^k)
      const r = Math.round(s.p1);
      const b = Math.round(s.p2);
      const N = r + b;
      const k = Math.min(Math.min(5, N), Math.max(2, Math.round(s.p3)));
      const nOmega = comb(N, k);
      const nComp = comb(b, k);
      const nA =
        s.mode === 0
          ? nOmega - nComp
          : s.mode === 1
          ? comb(r, 1) * comb(b, k - 1)
          : comb(r, k) + comb(b, k);
      const pA = nOmega > 0 ? nA / nOmega : 0;
      const empP = s.trialsTotal > 0 ? s.trialsHit / s.trialsTotal : 0;

      if (ctx) {
        // Left: Urn with red & blue balls
        drawRoundBox(ctx, 26, 26, 264, 344, 14, '#f8fafc', '#cbd5e1');
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 13px "Manrope", sans-serif';
        ctx.fillText(`Hộp bi: ${r} Đỏ + ${b} Xanh (N = ${N})`, 46, 54);
        ctx.fillStyle = '#475569';
        ctx.font = '600 12px "Manrope", sans-serif';
        ctx.fillText(`Chọn ngẫu nhiên k = ${k} viên bi`, 46, 76);

        // Draw balls in rows of 5
        for (let i = 0; i < N; i++) {
          const col = i % 5;
          const row = Math.floor(i / 5);
          const bx = 58 + col * 48;
          const by = 114 + row * 48;
          const isRed = i < r;
          drawDot(ctx, bx, by, isRed ? '#e11d48' : '#1d4ed8', 15);
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.fillText(isRed ? `Đ${i + 1}` : `X${i - r + 1}`, bx - 7, by + 4);
        }

        // Last sample drawn
        if (s.lastSample.length > 0) {
          ctx.fillStyle = '#0f172a';
          ctx.font = '700 12px "Manrope", sans-serif';
          ctx.fillText(`Lần rút gần nhất: ${s.lastSample.join(', ')}`, 42, 348);
        }

        // Right: Probability breakdown P(A) + P(A_bar) = 1
        drawRoundBox(ctx, 310, 26, 326, 344, 14, '#ffffff', '#cbd5e1');
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 13px "Manrope", sans-serif';
        ctx.fillText('Phân tích Tổ hợp & Biến cố đối', 330, 56);

        ctx.fillStyle = '#334155';
        ctx.font = '600 12px "Manrope", sans-serif';
        ctx.fillText(`• Không gian mẫu: n(Ω) = C_${N}^${k} = ${nOmega}`, 330, 92);
        if (s.mode === 0) {
          ctx.fillStyle = '#be123c';
          ctx.fillText(`• Biến cố đối Ā (0 bi đỏ): C_${b}^${k} = ${nComp}`, 330, 118);
          ctx.fillStyle = '#1d4ed8';
          ctx.fillText(`• n(A) = ${nOmega} − ${nComp} = ${nA}`, 330, 144);
        } else {
          ctx.fillStyle = '#1d4ed8';
          ctx.fillText(`• Số kết quả thuận lợi: n(A) = ${nA}`, 330, 118);
        }

        // Stacked bar P(A) vs P(A_bar)
        const barW = 280;
        const hitW = Math.round(barW * pA);
        drawRoundBox(ctx, 330, 174, barW, 28, 6, '#ffe4e6', '#fda4af');
        if (hitW > 0) drawRoundBox(ctx, 330, 174, Math.max(8, hitW), 28, 6, '#1d4ed8');
        ctx.fillStyle = '#1e3a8a';
        ctx.font = '700 12px "Manrope", sans-serif';
        ctx.fillText(`P(A) = ${fmt(pA * 100, 1)}%`, 330, 222);
        ctx.fillStyle = '#be123c';
        ctx.fillText(`P(Ā) = ${fmt((1 - pA) * 100, 1)}%`, 495, 222);

        // Empirical box
        drawRoundBox(ctx, 330, 250, 284, 96, 10, '#f8fafc', '#e2e8f0');
        ctx.fillStyle = '#047857';
        ctx.font = '700 12.5px "Manrope", sans-serif';
        ctx.fillText(
          s.trialsTotal > 0
            ? `Thực nghiệm: ${s.trialsHit}/${s.trialsTotal} lần đạt A (${fmt(empP * 100, 1)}%)`
            : 'Bấm "Rút thử" để kiểm chứng xác suất!',
          344,
          286,
        );
        ctx.fillStyle = '#64748b';
        ctx.font = '500 11px "Manrope", sans-serif';
        ctx.fillText(`Lý thuyết: P(A) = ${nA}/${nOmega} ≈ ${fmt(pA, 4)}`, 344, 316);
      }

      const runUrn = (count: number) => (prev: SimState): SimState => {
        let hit = 0;
        let last: string[] = [];
        for (let t = 0; t < count; t++) {
          const bag: string[] = Array.from({ length: N }, (_, i) => (i < r ? 'Đ' : 'X'));
          for (let i = bag.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [bag[i], bag[j]] = [bag[j], bag[i]];
          }
          const drawn = bag.slice(0, k);
          const redCnt = drawn.filter((x) => x === 'Đ').length;
          const ok =
            s.mode === 0
              ? redCnt >= 1
              : s.mode === 1
              ? redCnt === 1
              : redCnt === k || redCnt === 0;
          if (ok) hit++;
          last = drawn;
        }
        return {
          ...prev,
          trialsTotal: prev.trialsTotal + count,
          trialsHit: prev.trialsHit + hit,
          lastSample: last,
        };
      };

      const formulaLatex =
        s.mode === 0
          ? `$$P(A) = 1 - \\frac{C_{${b}}^{${k}}}{C_{${N}}^{${k}}} = 1 - \\frac{${nComp}}{${nOmega}} = \\frac{${nA}}{${nOmega}} \\approx ${fmt(pA, 4)}$$`
          : s.mode === 1
          ? `$$P(A) = \\frac{C_{${r}}^{1}\\cdot C_{${b}}^{${k - 1}}}{C_{${N}}^{${k}}} = \\frac{${nA}}{${nOmega}} \\approx ${fmt(pA, 4)}$$`
          : `$$P(A) = \\frac{C_{${r}}^{${k}} + C_{${b}}^{${k}}}{C_{${N}}^{${k}}} = \\frac{${nA}}{${nOmega}} \\approx ${fmt(pA, 4)}$$`;

      return {
        liveFormula: formulaLatex,
        tip: s.mode === 0
          ? 'Khi gặp cụm từ "CÓ ÍT NHẤT 1 bi đỏ", xét biến cố đối $\\overline{A}$ ("không có bi đỏ nào, toàn bi xanh") luôn nhanh và ít sai sót nhất!'
          : 'Luôn kiểm tra tổng số phần tử được chọn ở tử số ($1 + (k-1) = k$) phải khớp đúng với số bi rút $k$.',
        modeLabel: 'Biến cố cần tính',
        modes: [
          { value: 0, label: 'Ít nhất 1 bi đỏ' },
          { value: 1, label: 'Đúng 1 bi đỏ' },
          { value: 2, label: 'Cùng 1 màu' },
        ],
        trialActions: [
          { label: 'Rút thử 1 lần', run: runUrn(1) },
          { label: 'Rút thử 100 lần', run: runUrn(100) },
          { label: 'Đặt lại', run: (p) => ({ ...p, trialsTotal: 0, trialsHit: 0, lastSample: [] }) },
        ],
        sliders: [
          { key: 'p1', label: 'Số bi Đỏ (r)', min: 2, max: 7, step: 1 },
          { key: 'p2', label: 'Số bi Xanh (b)', min: 2, max: 7, step: 1 },
          { key: 'p3', label: 'Số bi rút ra (k)', min: 2, max: Math.min(5, N), step: 1 },
        ],
      };
    }

    default:
      return { liveFormula: '', tip: '', sliders: [] };
  }
}
