import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Delete,
  ExternalLink,
  HelpCircle,
  Link2,
  PlayCircle,
  RotateCcw,
  Search,
  Sparkles,
  Video,
} from 'lucide-react';
import { getCalculatorGuide } from '../data/calculatorGuides';
import { CalculatorModeKey, MathTopic } from '../types/math';
import { MathRenderer } from './MathRenderer';

interface CalculatorGuideTabProps {
  topic: MathTopic;
  savedUrl?: string;
  onSaveUrl: (topicId: string, url: string) => void;
  onPracticeSuccess: (topicId: string) => void;
}

function parseYouTubeEmbedUrl(raw: string): string | null {
  const input = raw.trim();
  if (!input) return null;
  try {
    const parsed = new URL(input);
    const host = parsed.hostname.replace(/^www\./, '');
    let videoId = '';
    if (host === 'youtu.be') {
      videoId = parsed.pathname.slice(1).split('/')[0];
    } else if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/embed/')[1]?.split('/')[0] || '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/shorts/')[1]?.split('/')[0] || '';
      } else {
        videoId = parsed.searchParams.get('v') || '';
      }
    }
    if (!videoId || !/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) return null;
    return `https://www.youtube.com/embed/${videoId}?rel=0`;
  } catch {
    return null;
  }
}

/* ============================================================================
 * Safe Recursive-Descent Math Evaluator (No eval / Function)
 * Supports: + - * / ^ ! P C sqrt abs sin cos tan fact nCr nPr pi e x Ans
 * ============================================================================ */

function factorial(n: number): number {
  if (!Number.isFinite(n) || n < 0 || Math.abs(n - Math.round(n)) > 1e-9 || n > 170) {
    return NaN;
  }
  const intN = Math.round(n);
  let res = 1;
  for (let i = 2; i <= intN; i++) res *= i;
  return res;
}

function nPrCalc(n: number, r: number): number {
  if (
    !Number.isFinite(n) ||
    !Number.isFinite(r) ||
    Math.abs(n - Math.round(n)) > 1e-9 ||
    Math.abs(r - Math.round(r)) > 1e-9
  ) {
    return NaN;
  }
  const nn = Math.round(n);
  const rr = Math.round(r);
  if (nn < 0 || rr < 0 || rr > nn || nn > 170) return NaN;
  let res = 1;
  for (let i = 0; i < rr; i++) res *= nn - i;
  return res;
}

function nCrCalc(n: number, r: number): number {
  if (
    !Number.isFinite(n) ||
    !Number.isFinite(r) ||
    Math.abs(n - Math.round(n)) > 1e-9 ||
    Math.abs(r - Math.round(r)) > 1e-9
  ) {
    return NaN;
  }
  const nn = Math.round(n);
  let rr = Math.round(r);
  if (nn < 0 || rr < 0 || rr > nn || nn > 170) return NaN;
  if (rr > nn - rr) rr = nn - rr;
  let res = 1;
  for (let i = 1; i <= rr; i++) {
    res = (res * (nn - rr + i)) / i;
  }
  return Math.round(res);
}

type Token =
  | { type: 'num'; val: number }
  | { type: 'ident'; val: string }
  | { type: 'op'; val: string }
  | { type: 'paren'; val: '(' | ')' }
  | { type: 'comma' };

function tokenizeMath(raw: string): Token[] {
  const s = raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/√/g, 'sqrt')
    .replace(/²/g, '^2')
    .replace(/,/g, (m, offset, str) => {
      // Distinguish function comma vs decimal comma inside numbers if clear, keep comma for fn args
      const prev = str[offset - 1] || '';
      const next = str[offset + 1] || '';
      if (/\d/.test(prev) && /\d/.test(next)) {
        // Check if inside nCr( or nPr(
        const before = str.slice(0, offset);
        const lastOpen = Math.max(before.lastIndexOf('nCr('), before.lastIndexOf('nPr('));
        const lastClose = before.lastIndexOf(')');
        if (lastOpen > lastClose) return m;
        return '.';
      }
      return m;
    });

  const tokens: Token[] = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/\d|\./.test(ch)) {
      let numStr = '';
      while (i < s.length && /[\d.]/.test(s[i])) {
        numStr += s[i++];
      }
      const val = Number(numStr);
      if (!Number.isFinite(val)) throw new Error('Syntax');
      tokens.push({ type: 'num', val });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      // Special infix P and C in Casio notation like 6P2 or 10C3 or xC2
      if ((ch === 'P' || ch === 'C') && (i + 1 >= s.length || !/[a-zA-Z]/.test(s[i + 1]))) {
        tokens.push({ type: 'op', val: ch });
        i++;
        continue;
      }
      let id = '';
      while (i < s.length && /[a-zA-Z]/.test(s[i])) {
        // If trailing C or P before digit? e.g. xC2 -> stop before C if single letter x
        if (id.length === 1 && (s[i] === 'C' || s[i] === 'P') && (i + 1 >= s.length || !/[a-zA-Z]/.test(s[i + 1]))) {
          break;
        }
        id += s[i++];
      }
      tokens.push({ type: 'ident', val: id });
      continue;
    }
    if (ch === '(' || ch === ')') {
      tokens.push({ type: 'paren', val: ch });
      i++;
      continue;
    }
    if (ch === ',') {
      tokens.push({ type: 'comma' });
      i++;
      continue;
    }
    if ('+-*/^!'.includes(ch)) {
      tokens.push({ type: 'op', val: ch });
      i++;
      continue;
    }
    throw new Error('Syntax');
  }

  // Insert implicit multiplication (e.g., 2x, 2(3+1), (x+1)(x-1), 2sin(30))
  const expanded: Token[] = [];
  for (let j = 0; j < tokens.length; j++) {
    const curr = tokens[j];
    const prev = expanded[expanded.length - 1];
    if (prev) {
      const prevIsValue =
        prev.type === 'num' ||
        (prev.type === 'paren' && prev.val === ')') ||
        (prev.type === 'op' && prev.val === '!') ||
        (prev.type === 'ident' &&
          !['sin', 'cos', 'tan', 'sqrt', 'abs', 'fact', 'nCr', 'nPr'].includes(prev.val));
      const currStartsValue =
        curr.type === 'num' ||
        curr.type === 'ident' ||
        (curr.type === 'paren' && curr.val === '(');
      if (prevIsValue && currStartsValue) {
        expanded.push({ type: 'op', val: '*' });
      }
    }
    expanded.push(curr);
  }
  return expanded;
}

function evaluateMathExpr(
  expr: string,
  options: { x?: number; ans?: number; angleUnit: 'DEG' | 'RAD' }
): number {
  const tokens = tokenizeMath(expr);
  if (tokens.length === 0) return NaN;
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseAddSub(): number {
    let left = parseMulDiv();
    while (peek()?.type === 'op' && (peek() as { type: 'op'; val: string }).val.match(/^[+-]$/)) {
      const op = (consume() as { type: 'op'; val: string }).val;
      const right = parseMulDiv();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseMulDiv(): number {
    let left = parseUnary();
    while (peek()?.type === 'op' && (peek() as { type: 'op'; val: string }).val.match(/^[*/]$/)) {
      const op = (consume() as { type: 'op'; val: string }).val;
      const right = parseUnary();
      if (op === '*') left *= right;
      else {
        if (Math.abs(right) < 1e-15) return NaN;
        left /= right;
      }
    }
    return left;
  }

  function parseUnary(): number {
    if (peek()?.type === 'op' && (peek() as { type: 'op'; val: string }).val === '-') {
      consume();
      return -parseUnary();
    }
    if (peek()?.type === 'op' && (peek() as { type: 'op'; val: string }).val === '+') {
      consume();
      return parseUnary();
    }
    return parsePow();
  }

  function parsePow(): number {
    const base = parseCombPerm();
    if (peek()?.type === 'op' && (peek() as { type: 'op'; val: string }).val === '^') {
      consume();
      const exp = parseUnary();
      return Math.pow(base, exp);
    }
    return base;
  }

  function parseCombPerm(): number {
    let left = parsePostfix();
    while (peek()?.type === 'op' && (peek() as { type: 'op'; val: string }).val.match(/^[CP]$/)) {
      const op = (consume() as { type: 'op'; val: string }).val;
      const right = parsePostfix();
      left = op === 'C' ? nCrCalc(left, right) : nPrCalc(left, right);
    }
    return left;
  }

  function parsePostfix(): number {
    let val = parsePrimary();
    while (peek()?.type === 'op' && (peek() as { type: 'op'; val: string }).val === '!') {
      consume();
      val = factorial(val);
    }
    return val;
  }

  function parsePrimary(): number {
    const t = peek();
    if (!t) throw new Error('Unexpected end');
    if (t.type === 'num') {
      consume();
      return t.val;
    }
    if (t.type === 'paren' && t.val === '(') {
      consume();
      const val = parseAddSub();
      const close = peek();
      if (!close || close.type !== 'paren' || close.val !== ')') throw new Error('Paren');
      consume();
      return val;
    }
    if (t.type === 'ident') {
      consume();
      const lower = t.val.toLowerCase();
      if (lower === 'pi') return Math.PI;
      if (lower === 'e') return Math.E;
      if (lower === 'x') return options.x ?? NaN;
      if (lower === 'ans') return options.ans ?? 0;

      // Function call
      const next = peek();
      if (!next || next.type !== 'paren' || next.val !== '(') {
        throw new Error('Expected (');
      }
      consume(); // '('
      const args: number[] = [parseAddSub()];
      while (peek()?.type === 'comma') {
        consume();
        args.push(parseAddSub());
      }
      const close = peek();
      if (!close || close.type !== 'paren' || close.val !== ')') throw new Error('Paren');
      consume();

      const toRad = (deg: number) => (options.angleUnit === 'DEG' ? (deg * Math.PI) / 180 : deg);
      switch (lower) {
        case 'sqrt':
          return args[0] < -1e-12 ? NaN : Math.sqrt(Math.max(0, args[0]));
        case 'abs':
          return Math.abs(args[0]);
        case 'sin':
          return Math.sin(toRad(args[0]));
        case 'cos':
          return Math.cos(toRad(args[0]));
        case 'tan': {
          const rad = toRad(args[0]);
          if (Math.abs(Math.cos(rad)) < 1e-12) return NaN;
          return Math.tan(rad);
        }
        case 'fact':
          return factorial(args[0]);
        case 'ncr':
          return args.length >= 2 ? nCrCalc(args[0], args[1]) : NaN;
        case 'npr':
          return args.length >= 2 ? nPrCalc(args[0], args[1]) : NaN;
        default:
          throw new Error('Unknown fn');
      }
    }
    throw new Error('Unexpected token');
  }

  const out = parseAddSub();
  if (pos < tokens.length) throw new Error('Trailing token');
  return out;
}

function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return 'Math ERROR';
  if (Math.abs(n) < 1e-12) return '0';
  const rounded = Math.round(n * 1e10) / 1e10;
  return Number.isInteger(rounded) ? String(rounded) : String(Number(rounded.toFixed(6)));
}

function toFractionString(val: number): string | null {
  if (!Number.isFinite(val)) return null;
  if (Math.abs(val - Math.round(val)) < 1e-9) return String(Math.round(val));
  const sign = val < 0 ? -1 : 1;
  const x = Math.abs(val);
  let bestNum = 1;
  let bestDen = 1;
  let bestErr = Math.abs(x - 1);
  for (let den = 1; den <= 500; den++) {
    const num = Math.round(x * den);
    const err = Math.abs(x - num / den);
    if (err < bestErr) {
      bestErr = err;
      bestNum = num;
      bestDen = den;
      if (err < 1e-9) break;
    }
  }
  if (bestErr > 1e-7) return null;
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const g = gcd(bestNum, bestDen);
  return `${sign < 0 ? '-' : ''}${bestNum / g}/${bestDen / g}`;
}

function normalizeAnswer(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, '').replace(/,/g, '.');
}

function KeyCap({ label }: { label: string }) {
  const isShift = label === 'SHIFT' || label === 'ALPHA';
  const isAction = label === 'MENU' || label === 'OPTN' || label === 'CALC' || label === 'STO';
  const isClear = label === 'AC' || label === 'DEL';
  const isEq = label === '=';

  const cls = isShift
    ? 'bg-amber-100 text-amber-900 border-amber-300'
    : isAction
    ? 'bg-blue-100 text-blue-900 border-blue-300'
    : isClear
    ? 'bg-rose-100 text-rose-900 border-rose-300'
    : isEq
    ? 'bg-blue-700 text-white border-blue-800'
    : 'bg-slate-100 text-slate-800 border-slate-300';

  return (
    <kbd
      className={`inline-flex items-center justify-center px-2 py-1 rounded-md border text-[11px] font-bold font-mono-num shadow-2xs ${cls}`}
    >
      {label}
    </kbd>
  );
}

export const CalculatorGuideTab: React.FC<CalculatorGuideTabProps> = ({
  topic,
  savedUrl = '',
  onSaveUrl,
  onPracticeSuccess,
}) => {
  const guide = useMemo(() => getCalculatorGuide(topic.id), [topic.id]);

  // Video state
  const isCustomVideo = Boolean(savedUrl.trim());
  const effectiveUrl = savedUrl.trim() || guide.defaultVideoUrl;
  const embedUrl = parseYouTubeEmbedUrl(effectiveUrl);
  const [urlInput, setUrlInput] = useState(savedUrl);
  const [urlError, setUrlError] = useState('');
  const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    guide.videoSearchQuery
  )}`;

  // Calculator Simulator states
  const [mode, setMode] = useState<CalculatorModeKey>(guide.modeKey);
  const [angleUnit, setAngleUnit] = useState<'DEG' | 'RAD'>(
    guide.practiceTask.prefillPreset?.angleUnit || 'DEG'
  );

  // CALC mode
  const [calcExpr, setCalcExpr] = useState('');
  const [calcX, setCalcX] = useState('0');
  const [calcAns, setCalcAns] = useState(0);
  const [calcOutput, setCalcOutput] = useState('0');
  const [showFraction, setShowFraction] = useState(true);

  // EQN mode
  const [eqnSubMode, setEqnSubMode] = useState<'SYS2' | 'SYS3' | 'QUAD'>('SYS2');
  const [sys2, setSys2] = useState({ a1: '2', b1: '1', c1: '8', a2: '1', b2: '2', c2: '7' });
  const [sys3, setSys3] = useState({
    a1: '2', b1: '4', c1: '-1', d1: '5',
    a2: '10', b2: '4', c2: '-1', d2: '29',
    a3: '2', b3: '-6', c3: '-1', d3: '10',
  });
  const [quadEq, setQuadEq] = useState({ a: '1', b: '-5', c: '6' });

  // INEQ mode
  const [ineq, setIneq] = useState({ a: '-1', b: '5', c: '-6', sign: '>=' as '>' | '<' | '>=' | '<=' });

  // TABLE mode
  const [tblExpr, setTblExpr] = useState('x^2 - 4*x + 5');
  const [tblStart, setTblStart] = useState('0');
  const [tblEnd, setTblEnd] = useState('5');
  const [tblStep, setTblStep] = useState('1');

  // VECTOR mode (Oxy 2D)
  const [vctA, setVctA] = useState({ x: '1', y: '2' });
  const [vctB, setVctB] = useState({ x: '3', y: '-1' });

  // STATS mode (1-Variable)
  const [statsDataInput, setStatsDataInput] = useState('2, 4, 6, 8, 10');
  const [statsFreqEnabled, setStatsFreqEnabled] = useState(false);
  const [statsFreqInput, setStatsFreqInput] = useState('1, 1, 1, 1, 1');

  // Direct Student Practice state
  const [studentAnswer, setStudentAnswer] = useState('');
  const [practiceStatus, setPracticeStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  // Reset per topic
  useEffect(() => {
    setUrlInput(savedUrl);
    setUrlError('');
    setMode(guide.modeKey);
    setAngleUnit(guide.practiceTask.prefillPreset?.angleUnit || 'DEG');
    setCalcExpr('');
    setCalcX('0');
    setCalcOutput('0');
    setStudentAnswer('');
    setPracticeStatus('idle');
    setShowHint(false);
    setShowSolution(false);
  }, [topic.id, savedUrl, guide]);

  const handleSaveUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) {
      onSaveUrl(topic.id, '');
      setUrlError('');
      return;
    }
    if (!parseYouTubeEmbedUrl(urlInput)) {
      setUrlError('Liên kết YouTube chưa hợp lệ (ví dụ: https://www.youtube.com/watch?v=...).');
      return;
    }
    setUrlError('');
    onSaveUrl(topic.id, urlInput.trim());
  };

  const handleEvaluateCalc = () => {
    if (!calcExpr.trim()) {
      setCalcOutput('0');
      return;
    }
    try {
      const xNum = Number(calcX.replace(',', '.'));
      const val = evaluateMathExpr(calcExpr, {
        x: Number.isFinite(xNum) ? xNum : 0,
        ans: calcAns,
        angleUnit,
      });
      if (!Number.isFinite(val)) {
        setCalcOutput('Math ERROR');
      } else {
        setCalcAns(val);
        setCalcOutput(formatNumber(val));
      }
    } catch {
      setCalcOutput('Syntax ERROR');
    }
  };

  const appendKey = (token: string) => {
    setCalcExpr((prev) => prev + token);
  };

  // EQN Results
  const eqnResult = useMemo(() => {
    if (eqnSubMode === 'SYS2') {
      const a1 = Number(sys2.a1), b1 = Number(sys2.b1), c1 = Number(sys2.c1);
      const a2 = Number(sys2.a2), b2 = Number(sys2.b2), c2 = Number(sys2.c2);
      if ([a1, b1, c1, a2, b2, c2].some((v) => !Number.isFinite(v))) {
        return { lines: ['Nhập đủ các hệ số hợp lệ.'] };
      }
      const D = a1 * b2 - a2 * b1;
      const Dx = c1 * b2 - c2 * b1;
      const Dy = a1 * c2 - a2 * c1;
      if (Math.abs(D) < 1e-12) {
        if (Math.abs(Dx) < 1e-12 && Math.abs(Dy) < 1e-12) {
          return { lines: ['Infinite Sol (Hệ vô số nghiệm / Trùng nhau)'] };
        }
        return { lines: ['No Solution (Hệ vô nghiệm / Song song)'] };
      }
      const x = Dx / D;
      const y = Dy / D;
      const fx = toFractionString(x);
      const fy = toFractionString(y);
      return {
        lines: [
          `x = ${formatNumber(x)}${fx && fx !== formatNumber(x) ? `  (${fx})` : ''}`,
          `y = ${formatNumber(y)}${fy && fy !== formatNumber(y) ? `  (${fy})` : ''}`,
        ],
      };
    }

    if (eqnSubMode === 'SYS3') {
      const m = [
        [Number(sys3.a1), Number(sys3.b1), Number(sys3.c1), Number(sys3.d1)],
        [Number(sys3.a2), Number(sys3.b2), Number(sys3.c2), Number(sys3.d2)],
        [Number(sys3.a3), Number(sys3.b3), Number(sys3.c3), Number(sys3.d3)],
      ];
      if (m.flat().some((v) => !Number.isFinite(v))) {
        return { lines: ['Nhập đủ 12 hệ số hợp lệ.'] };
      }
      const det3 = (k: number[][]) =>
        k[0][0] * (k[1][1] * k[2][2] - k[1][2] * k[2][1]) -
        k[0][1] * (k[1][0] * k[2][2] - k[1][2] * k[2][0]) +
        k[0][2] * (k[1][0] * k[2][1] - k[1][1] * k[2][0]);
      const D = det3(m);
      const Dx = det3([
        [m[0][3], m[0][1], m[0][2]],
        [m[1][3], m[1][1], m[1][2]],
        [m[2][3], m[2][1], m[2][2]],
      ]);
      const Dy = det3([
        [m[0][0], m[0][3], m[0][2]],
        [m[1][0], m[1][3], m[1][2]],
        [m[2][0], m[2][3], m[2][2]],
      ]);
      const Dz = det3([
        [m[0][0], m[0][1], m[0][3]],
        [m[1][0], m[1][1], m[1][3]],
        [m[2][0], m[2][1], m[2][3]],
      ]);
      if (Math.abs(D) < 1e-12) {
        return { lines: ['No Solution / Infinite Sol (D = 0)'] };
      }
      const x = Dx / D;
      const y = Dy / D;
      const z = Dz / D;
      return {
        lines: [
          `x = ${formatNumber(x)}  (${toFractionString(x) || ''})`,
          `y = ${formatNumber(y)}  (${toFractionString(y) || ''})`,
          `z = ${formatNumber(z)}  (${toFractionString(z) || ''})`,
        ],
      };
    }

    // QUAD
    const a = Number(quadEq.a), b = Number(quadEq.b), c = Number(quadEq.c);
    if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c) || Math.abs(a) < 1e-12) {
      return { lines: ['Hệ số a phải khác 0 đối với PT bậc 2.'] };
    }
    const delta = b * b - 4 * a * c;
    const vx = -b / (2 * a);
    const vy = a * vx * vx + b * vx + c;
    const extLabel = a > 0 ? 'Minimum (Đỉnh cực tiểu)' : 'Maximum (Đỉnh cực đại)';
    if (delta > 1e-12) {
      const x1 = (-b + Math.sqrt(delta)) / (2 * a);
      const x2 = (-b - Math.sqrt(delta)) / (2 * a);
      return {
        lines: [
          `x1 = ${formatNumber(x1)} | x2 = ${formatNumber(x2)}`,
          `${extLabel}: x = ${formatNumber(vx)}, y = ${formatNumber(vy)}`,
        ],
      };
    }
    if (Math.abs(delta) <= 1e-12) {
      return {
        lines: [
          `Nghiệm kép x = ${formatNumber(vx)}`,
          `${extLabel}: x = ${formatNumber(vx)}, y = ${formatNumber(vy)}`,
        ],
      };
    }
    const imag = Math.sqrt(-delta) / (2 * Math.abs(a));
    return {
      lines: [
        `Vô nghiệm thực (Nghiệm phức Casio: ${formatNumber(vx)} ± ${formatNumber(imag)}i)`,
        `${extLabel}: x = ${formatNumber(vx)}, y = ${formatNumber(vy)}`,
      ],
    };
  }, [eqnSubMode, sys2, sys3, quadEq]);

  // INEQ Results
  const ineqResult = useMemo(() => {
    const a = Number(ineq.a), b = Number(ineq.b), c = Number(ineq.c);
    if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c) || Math.abs(a) < 1e-12) {
      return 'Hệ số a phải khác 0 để xét bất phương trình bậc 2.';
    }
    const strict = ineq.sign === '>' || ineq.sign === '<';
    const wantPositive = ineq.sign === '>' || ineq.sign === '>=';
    const delta = b * b - 4 * a * c;
    const eqSign = strict ? '<' : '≤';

    if (delta < -1e-12) {
      const alwaysPositive = a > 0;
      return alwaysPositive === wantPositive
        ? 'All Real Numbers  (Nghiệm đúng ∀x ∈ ℝ)'
        : 'No Solution  (Vô nghiệm, S = ∅)';
    }

    if (Math.abs(delta) <= 1e-12) {
      const x0 = -b / (2 * a);
      const rx = formatNumber(x0);
      if (a > 0) {
        if (ineq.sign === '>') return `x ≠ ${rx}  (ℝ \\ {${rx}})`;
        if (ineq.sign === '>=') return 'All Real Numbers  (∀x ∈ ℝ)';
        if (ineq.sign === '<') return 'No Solution  (S = ∅)';
        return `x = ${rx}`;
      } else {
        if (ineq.sign === '<') return `x ≠ ${rx}  (ℝ \\ {${rx}})`;
        if (ineq.sign === '<=') return 'All Real Numbers  (∀x ∈ ℝ)';
        if (ineq.sign === '>') return 'No Solution  (S = ∅)';
        return `x = ${rx}`;
      }
    }

    const r1 = (-b - Math.sqrt(delta)) / (2 * a);
    const r2 = (-b + Math.sqrt(delta)) / (2 * a);
    const xMin = formatNumber(Math.min(r1, r2));
    const xMax = formatNumber(Math.max(r1, r2));
    const inside = (a > 0 && !wantPositive) || (a < 0 && wantPositive);
    if (inside) {
      return `${xMin} ${eqSign} x ${eqSign} ${xMax}`;
    }
    return `x ${eqSign} ${xMin},  ${xMax} ${eqSign} x`;
  }, [ineq]);

  // TABLE Results
  const tableRows = useMemo(() => {
    const s = Number(tblStart), e = Number(tblEnd), step = Number(tblStep);
    if (!Number.isFinite(s) || !Number.isFinite(e) || !Number.isFinite(step) || step <= 0) {
      return [];
    }
    const rows: { x: string; fx: string }[] = [];
    for (let i = 0; i < 41; i++) {
      const xVal = s + i * step;
      if (xVal > e + 1e-9) break;
      let fxStr = 'ERROR';
      try {
        const y = evaluateMathExpr(tblExpr, { x: xVal, ans: 0, angleUnit });
        fxStr = Number.isFinite(y) ? formatNumber(y) : 'Math ERROR';
      } catch {
        fxStr = 'Syntax ERROR';
      }
      rows.push({ x: formatNumber(xVal), fx: fxStr });
    }
    return rows;
  }, [tblExpr, tblStart, tblEnd, tblStep, angleUnit]);

  // VECTOR Results
  const vectorResult = useMemo(() => {
    const ax = Number(vctA.x), ay = Number(vctA.y);
    const bx = Number(vctB.x), by = Number(vctB.y);
    if (![ax, ay, bx, by].every(Number.isFinite)) return null;
    const normA = Math.hypot(ax, ay);
    const normB = Math.hypot(bx, by);
    const sum = [ax + bx, ay + by];
    const diff = [ax - bx, ay - by];
    const dot = ax * bx + ay * by;
    const cosPhi = normA > 1e-12 && normB > 1e-12 ? Math.max(-1, Math.min(1, dot / (normA * normB))) : NaN;
    const angleRad = Number.isFinite(cosPhi) ? Math.acos(cosPhi) : NaN;
    const angleOut = Number.isFinite(angleRad)
      ? angleUnit === 'DEG'
        ? `${formatNumber((angleRad * 180) / Math.PI)}°`
        : `${formatNumber(angleRad)} rad`
      : 'Không xác định';

    return {
      normA: formatNumber(normA),
      normB: formatNumber(normB),
      sumVec: `(${formatNumber(sum[0])}; ${formatNumber(sum[1])})`,
      normSum: formatNumber(Math.hypot(sum[0], sum[1])),
      diffVec: `(${formatNumber(diff[0])}; ${formatNumber(diff[1])})`,
      normDiff: formatNumber(Math.hypot(diff[0], diff[1])),
      dot: formatNumber(dot),
      angleOut,
    };
  }, [vctA, vctB, angleUnit]);

  // STATS Results
  const statsResult = useMemo(() => {
    const values = statsDataInput
      .split(/[\s,;]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));
    if (values.length === 0) return null;

    const freqs = statsFreqEnabled
      ? statsFreqInput
          .split(/[\s,;]+/)
          .map((s) => Math.max(0, Math.round(Number(s.trim()))))
      : [];

    const expanded: number[] = [];
    values.forEach((v, idx) => {
      const f = statsFreqEnabled ? (Number.isFinite(freqs[idx]) ? freqs[idx] : 1) : 1;
      for (let k = 0; k < Math.min(f, 500); k++) expanded.push(v);
    });
    if (expanded.length === 0) return null;

    const sorted = [...expanded].sort((a, b) => a - b);
    const n = sorted.length;
    const mean = sorted.reduce((acc, v) => acc + v, 0) / n;
    const variancePop = sorted.reduce((acc, v) => acc + (v - mean) ** 2, 0) / n;
    const sdPop = Math.sqrt(variancePop);
    const varianceSample = n > 1 ? sorted.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (n - 1) : NaN;

    const medianOf = (arr: number[]) => {
      const m = arr.length;
      if (m === 0) return NaN;
      const mid = Math.floor(m / 2);
      return m % 2 === 1 ? arr[mid] : (arr[mid - 1] + arr[mid]) / 2;
    };

    const q2 = medianOf(sorted);
    const half = Math.floor(n / 2);
    const lowerHalf = sorted.slice(0, half);
    const upperHalf = n % 2 === 0 ? sorted.slice(half) : sorted.slice(half + 1);
    const q1 = n === 1 ? sorted[0] : medianOf(lowerHalf);
    const q3 = n === 1 ? sorted[0] : medianOf(upperHalf);

    return {
      n,
      mean: formatNumber(mean),
      sigma2: formatNumber(variancePop),
      sigma: formatNumber(sdPop),
      s2: formatNumber(varianceSample),
      min: formatNumber(sorted[0]),
      q1: formatNumber(q1),
      med: formatNumber(q2),
      q3: formatNumber(q3),
      max: formatNumber(sorted[n - 1]),
      iqr: formatNumber(q3 - q1),
    };
  }, [statsDataInput, statsFreqEnabled, statsFreqInput]);

  const handleCheckPractice = (e: React.FormEvent) => {
    e.preventDefault();
    const norm = normalizeAnswer(studentAnswer);
    if (!norm) return;
    const matched = guide.practiceTask.acceptedAnswers.some(
      (ans) => normalizeAnswer(ans) === norm
    );
    if (matched) {
      setPracticeStatus('correct');
      onPracticeSuccess(topic.id);
    } else {
      setPracticeStatus('wrong');
    }
  };

  return (
    <div className="space-y-6">
      {/* Row 1: Video Guide (Left 7 cols) & Worked Example + Key Sequence (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-blue-100 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-blue-700 shrink-0" />
                <h3 className="text-sm font-bold text-slate-900">
                  {isCustomVideo
                    ? 'Video hướng dẫn Casio tùy chỉnh của Giáo viên'
                    : 'Video hướng dẫn sử dụng máy tính cầm tay chuẩn bài học'}
                </h3>
              </div>
              <p className="text-xs text-blue-800 font-medium truncate">
                {isCustomVideo ? 'Video do giáo viên gắn cho bài này' : guide.defaultVideoTitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={effectiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Mở YouTube
              </a>
              <a
                href={youtubeSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-blue-700 whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5" />
                Tìm thêm video Casio
              </a>
              {isCustomVideo && (
                <button
                  type="button"
                  onClick={() => {
                    setUrlInput('');
                    setUrlError('');
                    onSaveUrl(topic.id, '');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Khôi phục video mặc định
                </button>
              )}
            </div>
          </div>

          {embedUrl ? (
            <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 aspect-video">
              <iframe
                key={embedUrl}
                src={embedUrl}
                title={guide.defaultVideoTitle}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="w-full aspect-video rounded-xl border border-blue-100 bg-slate-900 text-white p-6 flex flex-col items-center justify-center text-center space-y-3">
              <PlayCircle className="w-12 h-12 text-sky-300" />
              <p className="text-sm font-bold">{guide.defaultVideoTitle}</p>
            </div>
          )}

          <div className="bg-blue-50/70 border border-blue-100 rounded-lg px-3.5 py-2.5 text-xs text-slate-700">
            <strong className="text-blue-900">Kỹ năng trọng tâm ({guide.casioModel}): </strong>
            <MathRenderer content={guide.videoNote} />
          </div>

          <form onSubmit={handleSaveUrl} className="space-y-2 pt-1 border-t border-slate-100">
            <label className="text-xs font-semibold text-slate-700 block">
              Tùy chọn Giáo viên: Gắn link YouTube hướng dẫn bấm máy riêng cho bài này
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    setUrlError('');
                  }}
                  placeholder="Dán link YouTube hướng dẫn Casio khác..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                Lưu & Phát video
              </button>
            </div>
            {urlError && <p className="text-xs text-rose-600">{urlError}</p>}
          </form>
        </div>

        {/* Right: Worked Example + Step-by-Step Casio Procedure */}
        <div className="lg:col-span-5 bg-white border border-blue-100 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200 text-[11px] font-bold text-blue-800">
                <Calculator className="w-3.5 h-3.5" />
                {guide.modeLabel}
              </div>
              <h3 className="text-sm font-bold text-slate-900 pt-1">
                Ví dụ minh họa chuẩn SGK Toán 10 KNTT
              </h3>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2">
            <p className="text-xs font-bold text-slate-900">
              <MathRenderer content={guide.workedExampleTitle} />
            </p>
            <p className="text-xs text-slate-700 leading-relaxed">
              <MathRenderer content={guide.workedExamplePrompt} />
            </p>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-bold text-slate-700">Chuỗi phím bấm Casio fx-580VN X:</p>
            <div className="flex flex-wrap gap-1.5">
              {guide.keySequence.map((k, idx) => (
                <KeyCap key={idx} label={k} />
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {guide.steps.map((st, idx) => (
              <div key={idx} className="border border-slate-200 rounded-lg p-3 space-y-1.5 bg-white">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-blue-900 font-mono-num">
                    Bước {idx + 1}: {st.stepTitle}
                  </span>
                </div>
                <div className="bg-[#dce7dc] border border-slate-400 rounded-md px-2.5 py-1.5 text-xs font-mono-num font-bold text-slate-900">
                  {st.screenText}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <MathRenderer content={st.explanation} />
                </p>
              </div>
            ))}
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-xs text-emerald-950">
            <strong className="text-emerald-900">Kết luận từ máy tính: </strong>
            <MathRenderer content={guide.workedExampleResult} />
          </div>
        </div>
      </div>

      {/* Row 2: Two-Zone Interactive Sandbox — Virtual Casio Simulator + Direct Student Practice */}
      <div className="bg-white border border-blue-100 rounded-xl p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="space-y-0.5">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-blue-700" />
              Khu vực Thực hành trực tiếp trên Máy tính cầm tay Casio fx-580VN X
            </h3>
            <p className="text-xs text-slate-500">
              Học sinh tự thao tác chuyển chế độ, nhập dữ liệu, bấm phím trực tiếp trên máy ảo và kiểm tra đáp số bài tập ngay bên cạnh.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setMode(guide.practiceTask.recommendedMode);
              if (guide.practiceTask.prefillPreset?.angleUnit) {
                setAngleUnit(guide.practiceTask.prefillPreset.angleUnit);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-800 hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Mở đúng chế độ bài tập ({guide.practiceTask.recommendedMode})
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Interactive Virtual Casio fx-580VN X (7 cols) */}
          <div className="lg:col-span-7 bg-slate-900 border border-slate-700 rounded-xl p-4 sm:p-5 text-white space-y-4">
            {/* Casio Header & Mode Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold tracking-wider text-slate-100 uppercase">
                  CASIO fx-580VN X
                </span>
                <span className="text-[11px] font-mono-num px-2 py-0.5 rounded-md bg-slate-800 border border-slate-600 text-sky-300">
                  {mode}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAngleUnit('DEG')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold font-mono-num border transition-colors ${
                    angleUnit === 'DEG'
                      ? 'bg-sky-600 border-sky-400 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  [D] DEG
                </button>
                <button
                  type="button"
                  onClick={() => setAngleUnit('RAD')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold font-mono-num border transition-colors ${
                    angleUnit === 'RAD'
                      ? 'bg-amber-600 border-amber-400 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  [R] RAD
                </button>
              </div>
            </div>

            {/* Casio MENU Mode Selector */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {(
                [
                  { id: 'CALC', label: '1: CALC' },
                  { id: 'VECTOR', label: '5: VECTOR' },
                  { id: 'STATS', label: '6: STATS' },
                  { id: 'TABLE', label: '8: TABLE' },
                  { id: 'EQN', label: '9: EQN' },
                  { id: 'INEQ', label: 'A: INEQ' },
                ] as { id: CalculatorModeKey; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={`px-2 py-1.5 rounded-md text-[11px] font-bold font-mono-num border transition-colors whitespace-nowrap ${
                    mode === item.id
                      ? 'bg-blue-600 border-sky-400 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* MODE 1: CALC */}
            {mode === 'CALC' && (
              <div className="space-y-3">
                {/* LCD Screen */}
                <div className="bg-[#dce7dc] border-2 border-slate-600 rounded-lg p-3 text-slate-900 space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-mono-num font-bold text-slate-600 border-b border-slate-400/50 pb-1">
                    <span>[{angleUnit === 'DEG' ? 'D' : 'R'}]  MATH  CALC</span>
                    <span>Ans = {formatNumber(calcAns)}</span>
                  </div>
                  <input
                    type="text"
                    value={calcExpr}
                    onChange={(e) => setCalcExpr(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleEvaluateCalc();
                      }
                    }}
                    placeholder="Gõ biểu thức hoặc bấm phím bên dưới (VD: nCr(5,2)*nCr(4,1)/nCr(9,3))"
                    className="w-full bg-transparent text-sm font-mono-num font-bold text-slate-950 placeholder:text-slate-500 focus:outline-none"
                  />
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-400/50">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono-num">
                      <span className="font-bold text-slate-700">x =</span>
                      <input
                        type="text"
                        value={calcX}
                        onChange={(e) => setCalcX(e.target.value)}
                        className="w-16 px-1.5 py-0.5 rounded bg-white/80 border border-slate-400 text-slate-900 font-bold"
                      />
                    </div>
                    <div className="text-right font-mono-num">
                      <span className="text-lg font-extrabold text-slate-950">{calcOutput}</span>
                      {showFraction &&
                        calcOutput !== '0' &&
                        !calcOutput.includes('ERROR') &&
                        (() => {
                          const frac = toFractionString(Number(calcOutput));
                          return frac && frac !== calcOutput ? (
                            <span className="ml-2 text-xs font-bold text-blue-900">({frac})</span>
                          ) : null;
                        })()}
                    </div>
                  </div>
                </div>

                {/* Scientific Function Row */}
                <div className="grid grid-cols-6 gap-1.5 text-xs font-mono-num">
                  {[
                    { label: 'sin(', ins: 'sin(' },
                    { label: 'cos(', ins: 'cos(' },
                    { label: 'tan(', ins: 'tan(' },
                    { label: '√(', ins: 'sqrt(' },
                    { label: 'x²', ins: '^2' },
                    { label: '^', ins: '^' },
                    { label: 'x!', ins: '!' },
                    { label: 'nPr', ins: 'P' },
                    { label: 'nCr', ins: 'C' },
                    { label: 'Abs(', ins: 'abs(' },
                    { label: 'x', ins: 'x' },
                    { label: 'S⇔D', action: 'sd' as const },
                  ].map((btn) => (
                    <button
                      key={btn.label}
                      type="button"
                      onClick={() => {
                        if (btn.action === 'sd') setShowFraction((v) => !v);
                        else if (btn.ins) appendKey(btn.ins);
                      }}
                      className="py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sky-200 font-bold transition-colors"
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>

                {/* Main Keypad */}
                <div className="grid grid-cols-5 gap-1.5 text-sm font-mono-num">
                  {[
                    { label: '7', ins: '7' },
                    { label: '8', ins: '8' },
                    { label: '9', ins: '9' },
                    { label: 'DEL', action: 'del' as const, cls: 'bg-rose-900/70 border-rose-700 text-rose-100' },
                    { label: 'AC', action: 'ac' as const, cls: 'bg-rose-700 border-rose-500 text-white' },
                    { label: '4', ins: '4' },
                    { label: '5', ins: '5' },
                    { label: '6', ins: '6' },
                    { label: '×', ins: '*' },
                    { label: '÷', ins: '/' },
                    { label: '1', ins: '1' },
                    { label: '2', ins: '2' },
                    { label: '3', ins: '3' },
                    { label: '+', ins: '+' },
                    { label: '-', ins: '-' },
                    { label: '0', ins: '0' },
                    { label: '.', ins: '.' },
                    { label: '(', ins: '(' },
                    { label: ')', ins: ')' },
                    { label: '=', action: 'eq' as const, cls: 'bg-blue-600 hover:bg-blue-500 border-sky-400 text-white font-extrabold' },
                  ].map((btn) => (
                    <button
                      key={btn.label}
                      type="button"
                      onClick={() => {
                        if (btn.action === 'del') setCalcExpr((p) => p.slice(0, -1));
                        else if (btn.action === 'ac') {
                          setCalcExpr('');
                          setCalcOutput('0');
                        } else if (btn.action === 'eq') handleEvaluateCalc();
                        else if (btn.ins) appendKey(btn.ins);
                      }}
                      className={`py-2 rounded-md border font-bold transition-colors flex items-center justify-center ${
                        btn.cls || 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-white'
                      }`}
                    >
                      {btn.label === 'DEL' ? <Delete className="w-4 h-4" /> : btn.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* MODE 9: EQN */}
            {mode === 'EQN' && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'SYS2' as const, label: 'Hệ 2 ẩn (ax+by=c)' },
                    { id: 'SYS3' as const, label: 'Hệ 3 ẩn (Tìm Parabol / Đ.tròn)' },
                    { id: 'QUAD' as const, label: 'PT bậc 2 & Đỉnh Parabol' },
                  ].map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setEqnSubMode(sub.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold border ${
                        eqnSubMode === sub.id
                          ? 'bg-sky-700 border-sky-400 text-white'
                          : 'bg-slate-800 border-slate-700 text-slate-300'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>

                {eqnSubMode === 'SYS2' && (
                  <div className="space-y-2 text-xs font-mono-num">
                    <div className="grid grid-cols-6 gap-2 items-center">
                      <input value={sys2.a1} onChange={(e) => setSys2({ ...sys2, a1: e.target.value })} className="px-2 py-1.5 rounded bg-slate-800 border border-slate-600 text-white" />
                      <span className="text-slate-300">x +</span>
                      <input value={sys2.b1} onChange={(e) => setSys2({ ...sys2, b1: e.target.value })} className="px-2 py-1.5 rounded bg-slate-800 border border-slate-600 text-white" />
                      <span className="text-slate-300">y =</span>
                      <input value={sys2.c1} onChange={(e) => setSys2({ ...sys2, c1: e.target.value })} className="col-span-2 px-2 py-1.5 rounded bg-slate-800 border border-slate-600 text-white" />
                    </div>
                    <div className="grid grid-cols-6 gap-2 items-center">
                      <input value={sys2.a2} onChange={(e) => setSys2({ ...sys2, a2: e.target.value })} className="px-2 py-1.5 rounded bg-slate-800 border border-slate-600 text-white" />
                      <span className="text-slate-300">x +</span>
                      <input value={sys2.b2} onChange={(e) => setSys2({ ...sys2, b2: e.target.value })} className="px-2 py-1.5 rounded bg-slate-800 border border-slate-600 text-white" />
                      <span className="text-slate-300">y =</span>
                      <input value={sys2.c2} onChange={(e) => setSys2({ ...sys2, c2: e.target.value })} className="col-span-2 px-2 py-1.5 rounded bg-slate-800 border border-slate-600 text-white" />
                    </div>
                  </div>
                )}

                {eqnSubMode === 'SYS3' && (
                  <div className="space-y-2 text-xs font-mono-num">
                    {[1, 2, 3].map((row) => (
                      <div key={row} className="grid grid-cols-4 gap-2">
                        {(['a', 'b', 'c', 'd'] as const).map((col) => {
                          const key = `${col}${row}` as keyof typeof sys3;
                          return (
                            <input
                              key={key}
                              value={sys3[key]}
                              onChange={(e) => setSys3({ ...sys3, [key]: e.target.value })}
                              placeholder={key}
                              className="px-2 py-1.5 rounded bg-slate-800 border border-slate-600 text-white"
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}

                {eqnSubMode === 'QUAD' && (
                  <div className="grid grid-cols-3 gap-3 text-xs font-mono-num">
                    {(['a', 'b', 'c'] as const).map((k) => (
                      <label key={k} className="space-y-1 block">
                        <span className="text-slate-300">Hệ số {k}:</span>
                        <input
                          value={quadEq[k]}
                          onChange={(e) => setQuadEq({ ...quadEq, [k]: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded bg-slate-800 border border-slate-600 text-white"
                        />
                      </label>
                    ))}
                  </div>
                )}

                <div className="bg-[#dce7dc] border-2 border-slate-600 rounded-lg p-3 text-slate-900 font-mono-num text-xs space-y-1">
                  <div className="text-[10px] font-bold text-slate-600">MÀN HÌNH KẾT QUẢ CASIO (EQN)</div>
                  {eqnResult.lines.map((line, i) => (
                    <div key={i} className="font-extrabold text-sm">
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MODE A: INEQ */}
            {mode === 'INEQ' && (
              <div className="space-y-3">
                <div className="grid grid-cols-4 gap-2 text-xs font-mono-num">
                  {(['a', 'b', 'c'] as const).map((k) => (
                    <label key={k} className="space-y-1 block">
                      <span className="text-slate-300">Hệ số {k}:</span>
                      <input
                        value={ineq[k]}
                        onChange={(e) => setIneq({ ...ineq, [k]: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded bg-slate-800 border border-slate-600 text-white"
                      />
                    </label>
                  ))}
                  <label className="space-y-1 block">
                    <span className="text-slate-300">Chiều BPT:</span>
                    <select
                      value={ineq.sign}
                      onChange={(e) => setIneq({ ...ineq, sign: e.target.value as typeof ineq.sign })}
                      className="w-full px-2 py-1.5 rounded bg-slate-800 border border-slate-600 text-white"
                    >
                      <option value=">">&gt; 0</option>
                      <option value="<">&lt; 0</option>
                      <option value=">=">≥ 0</option>
                      <option value="<=">≤ 0</option>
                    </select>
                  </label>
                </div>

                <div className="bg-[#dce7dc] border-2 border-slate-600 rounded-lg p-3 text-slate-900 font-mono-num space-y-1">
                  <div className="text-[10px] font-bold text-slate-600">
                    TẬP NGHIỆM ({ineq.a}x² + {ineq.b}x + {ineq.c} {ineq.sign} 0)
                  </div>
                  <div className="text-base font-extrabold">{ineqResult}</div>
                </div>
              </div>
            )}

            {/* MODE 8: TABLE */}
            {mode === 'TABLE' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs font-mono-num">
                  <label className="sm:col-span-4 space-y-1 block">
                    <span className="text-slate-300">Hàm số f(x):</span>
                    <input
                      value={tblExpr}
                      onChange={(e) => setTblExpr(e.target.value)}
                      placeholder="VD: 2^x + 15 hoặc nCr(5,x)*(-2)^x"
                      className="w-full px-2.5 py-1.5 rounded bg-slate-800 border border-slate-600 text-white"
                    />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-slate-300">Start:</span>
                    <input
                      value={tblStart}
                      onChange={(e) => setTblStart(e.target.value)}
                      className="w-full px-2 py-1.5 rounded bg-slate-800 border border-slate-600 text-white"
                    />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-slate-300">End:</span>
                    <input
                      value={tblEnd}
                      onChange={(e) => setTblEnd(e.target.value)}
                      className="w-full px-2 py-1.5 rounded bg-slate-800 border border-slate-600 text-white"
                    />
                  </label>
                  <label className="space-y-1 block sm:col-span-2">
                    <span className="text-slate-300">Step (Bước nhảy):</span>
                    <input
                      value={tblStep}
                      onChange={(e) => setTblStep(e.target.value)}
                      className="w-full px-2 py-1.5 rounded bg-slate-800 border border-slate-600 text-white"
                    />
                  </label>
                </div>

                <div className="bg-[#dce7dc] border-2 border-slate-600 rounded-lg overflow-hidden text-slate-900 font-mono-num max-h-52 overflow-y-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-300/70 border-b border-slate-400">
                      <tr>
                        <th className="py-1.5 px-3 text-left">x</th>
                        <th className="py-1.5 px-3 text-right">f(x)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tableRows.map((row, idx) => (
                        <tr key={idx} className="border-b border-slate-400/40 last:border-0">
                          <td className="py-1 px-3 font-bold">{row.x}</td>
                          <td className="py-1 px-3 text-right font-extrabold">{row.fx}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* MODE 5: VECTOR */}
            {mode === 'VECTOR' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3 text-xs font-mono-num">
                  <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 space-y-2">
                    <div className="font-bold text-sky-300">VctA (2 chiều Oxy)</div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={vctA.x}
                        onChange={(e) => setVctA({ ...vctA, x: e.target.value })}
                        placeholder="xA"
                        className="px-2 py-1.5 rounded bg-slate-900 border border-slate-600 text-white"
                      />
                      <input
                        value={vctA.y}
                        onChange={(e) => setVctA({ ...vctA, y: e.target.value })}
                        placeholder="yA"
                        className="px-2 py-1.5 rounded bg-slate-900 border border-slate-600 text-white"
                      />
                    </div>
                  </div>
                  <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 space-y-2">
                    <div className="font-bold text-sky-300">VctB (2 chiều Oxy)</div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={vctB.x}
                        onChange={(e) => setVctB({ ...vctB, x: e.target.value })}
                        placeholder="xB"
                        className="px-2 py-1.5 rounded bg-slate-900 border border-slate-600 text-white"
                      />
                      <input
                        value={vctB.y}
                        onChange={(e) => setVctB({ ...vctB, y: e.target.value })}
                        placeholder="yB"
                        className="px-2 py-1.5 rounded bg-slate-900 border border-slate-600 text-white"
                      />
                    </div>
                  </div>
                </div>

                {vectorResult && (
                  <div className="bg-[#dce7dc] border-2 border-slate-600 rounded-lg p-3 text-slate-900 font-mono-num text-xs grid grid-cols-2 gap-2">
                    <div>|a| = <strong>{vectorResult.normA}</strong></div>
                    <div>|b| = <strong>{vectorResult.normB}</strong></div>
                    <div>a + b = <strong>{vectorResult.sumVec}</strong></div>
                    <div>|a + b| = <strong>{vectorResult.normSum}</strong></div>
                    <div>a - b = <strong>{vectorResult.diffVec}</strong></div>
                    <div>|a - b| = <strong>{vectorResult.normDiff}</strong></div>
                    <div>a • b (Dot) = <strong>{vectorResult.dot}</strong></div>
                    <div>Angle(a, b) = <strong>{vectorResult.angleOut}</strong></div>
                  </div>
                )}
              </div>
            )}

            {/* MODE 6: STATS */}
            {mode === 'STATS' && (
              <div className="space-y-3 text-xs font-mono-num">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300">Dãy giá trị x (cách nhau bằng dấu phẩy hoặc khoảng trắng):</span>
                    <button
                      type="button"
                      onClick={() => setStatsFreqEnabled((v) => !v)}
                      className={`px-2 py-1 rounded border text-[11px] font-bold ${
                        statsFreqEnabled
                          ? 'bg-sky-700 border-sky-400 text-white'
                          : 'bg-slate-800 border-slate-600 text-slate-300'
                      }`}
                    >
                      FREQ: {statsFreqEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                  <input
                    value={statsDataInput}
                    onChange={(e) => setStatsDataInput(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded bg-slate-800 border border-slate-600 text-white"
                  />
                  {statsFreqEnabled && (
                    <input
                      value={statsFreqInput}
                      onChange={(e) => setStatsFreqInput(e.target.value)}
                      placeholder="Nhập cột tần số FREQ tương ứng..."
                      className="w-full px-2.5 py-1.5 rounded bg-slate-800 border border-slate-600 text-white"
                    />
                  )}
                </div>

                {statsResult && (
                  <div className="bg-[#dce7dc] border-2 border-slate-600 rounded-lg p-3 text-slate-900 grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <div>n = <strong>{statsResult.n}</strong></div>
                    <div>x̄ = <strong>{statsResult.mean}</strong></div>
                    <div>σ²x (SGK 10) = <strong>{statsResult.sigma2}</strong></div>
                    <div>σx (SGK 10) = <strong>{statsResult.sigma}</strong></div>
                    <div>Q₁ = <strong>{statsResult.q1}</strong></div>
                    <div>Med (Q₂) = <strong>{statsResult.med}</strong></div>
                    <div>Q₃ = <strong>{statsResult.q3}</strong></div>
                    <div>ΔQ = <strong>{statsResult.iqr}</strong></div>
                    <div className="text-rose-800">s²x (tránh nhầm) = {statsResult.s2}</div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Direct Hands-On Practice Verification Panel (5 cols) */}
          <div className="lg:col-span-5 bg-blue-50/60 border border-blue-200 rounded-xl p-5 space-y-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-700 text-white text-[11px] font-bold">
                Thực hành trực tiếp · +15 XP
              </div>
              <h4 className="text-sm font-bold text-slate-900 pt-1">
                {guide.practiceTask.title}
              </h4>
            </div>

            <div className="bg-white border border-blue-100 rounded-lg p-3.5 text-xs text-slate-800 leading-relaxed">
              <MathRenderer content={guide.practiceTask.prompt} />
            </div>

            <form onSubmit={handleCheckPractice} className="space-y-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-slate-700 block">
                  <MathRenderer content={guide.practiceTask.answerLabel} />
                </span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={studentAnswer}
                    onChange={(e) => {
                      setStudentAnswer(e.target.value);
                      if (practiceStatus !== 'idle') setPracticeStatus('idle');
                    }}
                    placeholder={guide.practiceTask.placeholder}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono-num font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    Kiểm tra
                  </button>
                </div>
              </label>

              {practiceStatus === 'correct' && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-xs text-emerald-900 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Chính xác!</strong> Bạn đã thao tác máy tính cầm tay chuẩn xác (+15 XP).
                  </div>
                </div>
              )}

              {practiceStatus === 'wrong' && (
                <div className="bg-rose-50 border border-rose-200 rounded-lg p-3 text-xs text-rose-900 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    Kết quả chưa khớp. Hãy kiểm tra lại đơn vị góc (`DEG`/`RAD`), dấu ngoặc hoặc chế độ phím bấm bên trái.
                  </div>
                </div>
              )}
            </form>

            <div className="flex flex-wrap gap-2 pt-1 border-t border-blue-200/70">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-blue-200 text-xs font-semibold text-blue-800 hover:bg-blue-50"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {showHint ? 'Ẩn gợi ý' : 'Gợi ý phím bấm'}
              </button>
              <button
                type="button"
                onClick={() => setShowSolution((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {showSolution ? 'Ẩn lời giải bấm máy' : 'Xem lời giải chi tiết'}
              </button>
            </div>

            {showHint && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-950 leading-relaxed">
                <strong className="text-amber-900">Gợi ý: </strong>
                <MathRenderer content={guide.practiceTask.hint} />
              </div>
            )}

            {showSolution && (
              <div className="bg-white border border-emerald-200 rounded-lg p-3 text-xs text-slate-800 leading-relaxed">
                <strong className="text-emerald-800">Cách bấm chuẩn: </strong>
                <MathRenderer content={guide.practiceTask.solutionSteps} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row 3: Lesson-Specific Calculator Mistakes */}
      <div className="bg-white border border-amber-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Những lỗi sai thường gặp khi dùng máy tính cầm tay ở bài học này
            </h3>
            <p className="text-xs text-slate-500">
              Nắm rõ các bẫy thao tác phím và cách đọc kết quả sai để không mất điểm đáng tiếc.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {guide.mistakes.map((err, idx) => (
            <div
              key={idx}
              className="border border-amber-200 bg-amber-50/40 rounded-xl p-4 space-y-2.5 text-xs"
            >
              <div className="font-bold text-amber-950 leading-snug">
                <span className="font-mono-num text-amber-700 mr-1">#{idx + 1}</span>
                <MathRenderer content={err.mistake} />
              </div>
              <div className="bg-white border border-rose-200 rounded-lg p-2.5 text-rose-900 leading-relaxed">
                <strong className="text-rose-700 block mb-0.5">Biểu hiện sai trên máy:</strong>
                <MathRenderer content={err.symptom} />
              </div>
              <div className="bg-white border border-emerald-200 rounded-lg p-2.5 text-emerald-950 leading-relaxed">
                <strong className="text-emerald-800 block mb-0.5">Cách khắc phục chuẩn:</strong>
                <MathRenderer content={err.fix} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
