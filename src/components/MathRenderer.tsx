import React, { useMemo } from 'react';
import katex from 'katex';

interface MathRendererProps {
  content: string;
  className?: string;
  block?: boolean;
}

type Segment =
  | { type: 'text'; value: string }
  | { type: 'inline'; value: string }
  | { type: 'display'; value: string };

const KATEX_MACROS: Record<string, string> = {
  '\\R': '\\mathbb{R}',
  '\\N': '\\mathbb{N}',
  '\\Z': '\\mathbb{Z}',
  '\\Q': '\\mathbb{Q}',
  '\\degree': '^\\circ',
  '\\tg': '\\tan',
  '\\cotg': '\\cot',
  '\\arctg': '\\arctan',
};

const KNOWN_CMD_DOUBLE_ESCAPE_RE =
  /\\\\(frac|dfrac|tfrac|sqrt|vec|overrightarrow|widehat|overline|underline|Delta|delta|alpha|beta|gamma|theta|varphi|phi|pi|sigma|Omega|omega|mathbb|text|mathrm|mathbf|begin|end|sin|cos|tan|cot|log|ln|lim|sum|prod|int|le|leq|ge|geq|ne|neq|approx|equiv|in|notin|subset|subseteq|supset|cup|cap|setminus|emptyset|varnothing|infty|forall|exists|Rightarrow|Leftarrow|Leftrightarrow|iff|implies|to|cdot|times|pm|mp|left|right|dots|cdots|ldots|circ)\b/g;

function preprocessMathInput(raw: string): string {
  if (!raw) return '';
  let text = String(raw).replace(/\r\n/g, '\n');

  // Fix over-escaped LaTeX command names often emitted in JSON responses
  text = text.replace(KNOWN_CMD_DOUBLE_ESCAPE_RE, '\\$1');

  // Wrap standalone \begin{cases}...\end{cases} or \begin{aligned}...\end{aligned} that aren't already inside $...$ or $$...$$
  text = text.replace(
    /(^|[^$])(\\begin\{(?:cases|aligned|pmatrix|bmatrix)\}[\s\S]*?\\end\{(?:cases|aligned|pmatrix|bmatrix)\})([^$]|$)/g,
    (_, pre, env, post) => `${pre}$$${env}$$${post}`
  );

  return text;
}

// Wrap orphaned LaTeX commands inside plain prose segments (e.g. \frac{1}{2}, \vec{AB}, \le, \mathbb{R})
function autoWrapOrphanLatexInText(text: string): Segment[] {
  const orphanRe =
    /(\\(?:frac|dfrac|tfrac)\{[^{}]*\}\{[^{}]*\}|\\(?:sqrt|vec|overrightarrow|widehat|overline|mathbb)\{[^{}]*\}|\\(?:Delta|alpha|beta|gamma|theta|Omega|omega|pi|infty|forall|exists|Rightarrow|Leftrightarrow|iff|implies|le|leq|ge|geq|ne|neq|approx|equiv|in|notin|subset|cup|cap|setminus|emptyset|cdot|times|pm)\b)/g;

  const out: Segment[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = orphanRe.exec(text)) !== null) {
    if (m.index > last) {
      out.push({ type: 'text', value: text.slice(last, m.index) });
    }
    out.push({ type: 'inline', value: m[0] });
    last = orphanRe.lastIndex;
  }
  if (last < text.length) {
    out.push({ type: 'text', value: text.slice(last) });
  }
  return out;
}

function parseMathSegments(input: string): Segment[] {
  if (!input) return [];
  const normalized = preprocessMathInput(input);
  const segments: Segment[] = [];

  // Match $$...$$, \[...\], \(...\), or $...$ (single-$ avoids spanning blank lines or escaped \$)
  const regex = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$(?:\\.|[^$\n])+(?:\n(?!\n)(?:\\.|[^$\n])+)*\$)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(normalized)) !== null) {
    if (match.index > lastIndex) {
      const prose = normalized.slice(lastIndex, match.index);
      segments.push(...autoWrapOrphanLatexInText(prose));
    }
    const raw = match[0];
    if (raw.startsWith('$$') && raw.endsWith('$$')) {
      segments.push({ type: 'display', value: raw.slice(2, -2).trim() });
    } else if (raw.startsWith('\\[') && raw.endsWith('\\]')) {
      segments.push({ type: 'display', value: raw.slice(2, -2).trim() });
    } else if (raw.startsWith('\\(') && raw.endsWith('\\)')) {
      segments.push({ type: 'inline', value: raw.slice(2, -2).trim() });
    } else if (raw.startsWith('$') && raw.endsWith('$')) {
      const inner = raw.slice(1, -1).trim();
      if (inner) {
        segments.push({ type: 'inline', value: inner });
      }
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < normalized.length) {
    segments.push(...autoWrapOrphanLatexInText(normalized.slice(lastIndex)));
  }
  return segments;
}

function repairLatexExpression(expr: string): string {
  let fixed = expr
    .replace(/°/g, '^\\circ')
    .replace(/(^|[^\\])%/g, '$1\\%')
    .replace(/[–—]/g, '-')
    .replace(/“|”/g, '"')
    .replace(/‘|’/g, "'")
    .trim();

  // Balance curly braces if model omitted closing }
  let openBraces = 0;
  for (let i = 0; i < fixed.length; i++) {
    if (fixed[i] === '\\' && (fixed[i + 1] === '{' || fixed[i + 1] === '}')) {
      i++;
      continue;
    }
    if (fixed[i] === '{') openBraces++;
    else if (fixed[i] === '}' && openBraces > 0) openBraces--;
  }
  if (openBraces > 0) {
    fixed += '}'.repeat(openBraces);
  }
  return fixed;
}

function formatReadableFallback(expr: string): string {
  return expr
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)')
    .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
    .replace(/\\vec\{([^{}]+)\}/g, '$1⃗')
    .replace(/\\mathbb\{R\}/g, 'ℝ')
    .replace(/\\mathbb\{N\}/g, 'ℕ')
    .replace(/\\mathbb\{Z\}/g, 'ℤ')
    .replace(/\\le\b|\\leq\b/g, '≤')
    .replace(/\\ge\b|\\geq\b/g, '≥')
    .replace(/\\ne\b|\\neq\b/g, '≠')
    .replace(/\\approx\b/g, '≈')
    .replace(/\\in\b/g, '∈')
    .replace(/\\notin\b/g, '∉')
    .replace(/\\subset\b/g, '⊂')
    .replace(/\\cup\b/g, '∪')
    .replace(/\\cap\b/g, '∩')
    .replace(/\\setminus\b/g, '\\')
    .replace(/\\emptyset\b/g, '∅')
    .replace(/\\infty\b/g, '∞')
    .replace(/\\forall\b/g, '∀')
    .replace(/\\exists\b/g, '∃')
    .replace(/\\Rightarrow\b|\\implies\b/g, '⇒')
    .replace(/\\Leftrightarrow\b|\\iff\b/g, '⇔')
    .replace(/\\cdot\b/g, '·')
    .replace(/\\times\b/g, '×')
    .replace(/\\pm\b/g, '±')
    .replace(/\\Delta\b/g, 'Δ')
    .replace(/\\alpha\b/g, 'α')
    .replace(/\\beta\b/g, 'β')
    .replace(/\\Omega\b/g, 'Ω')
    .replace(/\^\\circ/g, '°')
    .replace(/\\text\{([^{}]*)\}/g, '$1')
    .replace(/\\(left|right)\b/g, '')
    .trim();
}

function renderKatexSafe(expr: string, displayMode: boolean): { html: string | null; fallbackText: string } {
  const opts = {
    displayMode,
    throwOnError: true,
    strict: false,
    trust: false,
    macros: KATEX_MACROS,
  };
  try {
    return { html: katex.renderToString(expr, opts), fallbackText: '' };
  } catch {
    try {
      const repaired = repairLatexExpression(expr);
      return { html: katex.renderToString(repaired, opts), fallbackText: '' };
    } catch {
      return { html: null, fallbackText: formatReadableFallback(expr) };
    }
  }
}

function renderFormattedText(text: string, keyPrefix: string): React.ReactNode[] {
  // Replace escaped \$ with $
  const cleaned = text.replace(/\\\$/g, '$');
  const lines = cleaned.split('\n');
  const nodes: React.ReactNode[] = [];

  lines.forEach((line, lineIdx) => {
    const tokenParts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    tokenParts.forEach((part, partIdx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        nodes.push(
          <strong key={`${keyPrefix}-${lineIdx}-${partIdx}`} className="font-semibold text-slate-900">
            {part.slice(2, -2)}
          </strong>
        );
      } else if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
        nodes.push(
          <code
            key={`${keyPrefix}-${lineIdx}-${partIdx}`}
            className="mx-0.5 px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono-num text-[0.88em] font-semibold text-blue-900"
          >
            {part.slice(1, -1)}
          </code>
        );
      } else if (part) {
        nodes.push(
          <React.Fragment key={`${keyPrefix}-${lineIdx}-${partIdx}`}>
            {part}
          </React.Fragment>
        );
      }
    });
    if (lineIdx < lines.length - 1) {
      nodes.push(<br key={`${keyPrefix}-br-${lineIdx}`} />);
    }
  });

  return nodes;
}

export const MathRenderer: React.FC<MathRendererProps> = ({ content = '', className = '', block = false }) => {
  const segments = useMemo(() => {
    const safeContent = typeof content === 'string' ? content : String(content ?? '');
    if (block && !safeContent.includes('$') && !safeContent.includes('\\(') && !safeContent.includes('\\[')) {
      return [{ type: 'display' as const, value: preprocessMathInput(safeContent) }];
    }
    return parseMathSegments(safeContent);
  }, [content, block]);

  return (
    <span className={`math-prose leading-relaxed ${className}`}>
      {segments.map((seg, idx) => {
        if (seg.type === 'text') {
          return <React.Fragment key={idx}>{renderFormattedText(seg.value, `t-${idx}`)}</React.Fragment>;
        }
        const { html, fallbackText } = renderKatexSafe(seg.value, seg.type === 'display');
        if (!html) {
          return (
            <span key={idx} className="font-medium text-blue-900">
              {fallbackText}
            </span>
          );
        }
        if (seg.type === 'display') {
          return (
            <span
              key={idx}
              className="block my-2 overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        return (
          <span
            key={idx}
            className="inline align-baseline mx-0.5"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
    </span>
  );
};
