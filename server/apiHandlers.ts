import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { Schema } from '@google/genai';
import type { IncomingMessage } from 'http';
import { KNTT_10_SYLLABUS } from './kntt10Syllabus.ts';

const MODEL_NAME = 'gemini-4-hydrogen';
const FALLBACK_MODEL_NAME = 'gemini-3.1-flash-lite';
const TEACHER_WEBHOOK_URL =
  'https://docs.google.com/spreadsheets/d/1ROsI0DKHWoItQYy4rdTfc7FT8YYu1Ff-cUk6a-lzrW0/edit?usp=drivesdk';

export interface ApiResult {
  status: number;
  body: Record<string, unknown>;
}

export interface ApiRequestLike {
  method?: string;
  body?: unknown;
  [Symbol.asyncIterator]?: () => AsyncIterator<Buffer | string>;
}

export interface ApiResponseLike {
  status: (code: number) => ApiResponseLike;
  json: (data: unknown) => void;
  setHeader?: (name: string, value: string) => void;
  end?: (chunk?: string) => void;
}

const teacherReportsLog: Array<Record<string, unknown>> = [];

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isTransientOverload(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED')
  );
}

async function withRetry<T>(fn: (modelName: string) => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn(MODEL_NAME);
    } catch (err) {
      lastError = err;
      if (!isTransientOverload(err)) {
        throw err;
      }
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 900 * attempt + Math.floor(Math.random() * 400)));
      }
    }
  }
  if (isTransientOverload(lastError)) {
    try {
      return await fn(FALLBACK_MODEL_NAME);
    } catch (fallbackErr) {
      lastError = fallbackErr;
    }
  }
  throw lastError;
}

function formatApiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('MISSING_GEMINI_API_KEY')) {
    return {
      status: 503,
      message:
        'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Hãy thêm biến môi trường GEMINI_API_KEY trong Vercel (Settings > Environment Variables) hoặc Secrets.',
    };
  }
  if (msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID') || msg.includes('403')) {
    return {
      status: 403,
      message: 'Khóa API Gemini không hợp lệ hoặc chưa có quyền truy cập. Hãy kiểm tra lại biến GEMINI_API_KEY.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'Hệ thống AI đang tạm thời quá tải hạn mức (429). Vui lòng thử lại sau vài giây.',
    };
  }
  if (msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('high demand')) {
    return {
      status: 503,
      message: 'Hệ thống AI đang có lưu lượng truy cập cao tạm thời (503). Vui lòng bấm thử lại sau vài giây.',
    };
  }
  return {
    status: 500,
    message: `Lỗi kết nối hệ thống AI sinh đề: ${msg}`,
  };
}

const KNOWN_CMD_DOUBLE_ESCAPE_RE =
  /\\\\(frac|dfrac|tfrac|sqrt|vec|overrightarrow|widehat|overline|underline|Delta|delta|alpha|beta|gamma|theta|varphi|phi|pi|sigma|Omega|omega|mathbb|text|mathrm|mathbf|begin|end|sin|cos|tan|cot|log|ln|lim|sum|prod|int|le|leq|ge|geq|ne|neq|approx|equiv|in|notin|subset|subseteq|supset|cup|cap|setminus|emptyset|varnothing|infty|forall|exists|Rightarrow|Leftarrow|Leftrightarrow|iff|implies|to|cdot|times|pm|mp|left|right|dots|cdots|ldots|circ)\b/g;

function sanitizeMathText(raw: unknown): string {
  const s = String(raw ?? '').replace(/\r\n/g, '\n');
  return s.replace(KNOWN_CMD_DOUBLE_ESCAPE_RE, '\\$1').trim();
}

function cleanOptionText(raw: string): string {
  return sanitizeMathText(raw).replace(/^[A-Da-d][.):]\s+/, '').trim();
}

function enrichAcceptedShortForms(correctAnswer: string, existingForms: string[]): string[] {
  const set = new Set<string>();
  const addVariants = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return;
    set.add(trimmed);
    set.add(trimmed.replace(',', '.'));
    set.add(trimmed.replace('.', ','));
    const fracMatch = trimmed.match(/^(-?\d+)\s*\/\s*(\d+)$/);
    if (fracMatch) {
      const num = Number(fracMatch[1]);
      const den = Number(fracMatch[2]);
      if (den !== 0) {
        const dec = num / den;
        if (Number.isInteger(dec)) {
          set.add(String(dec));
        } else {
          const r2 = String(Number(dec.toFixed(2)));
          set.add(r2);
          set.add(r2.replace('.', ','));
        }
      }
    }
  };
  addVariants(correctAnswer);
  existingForms.forEach(addVariants);
  return Array.from(set);
}

const MATH_SYSTEM_INSTRUCTION = `Bạn là chuyên gia ra đề và giáo viên Toán THPT giàu kinh nghiệm tại Việt Nam, bám sát TUYỆT ĐỐI chương trình SGK Toán 10 bộ "Kết nối tri thức với cuộc sống" (Chương trình GDPT 2018 & cấu trúc đề thi 2025).

QUY TẮC CHUẨN KIẾN THỨC & ĐỘ CHÍNH XÁC TOÁN HỌC:
1. Bám sát 100% phạm vi kiến thức của đúng Bài học và Lớp 10 đang chọn. TUYỆT ĐỐI KHÔNG dùng kiến thức vượt lớp (không dùng đạo hàm, giới hạn, tích phân, phương trình lượng giác lớp 11, mẫu số liệu ghép nhóm lớp 11, xác suất có điều kiện/Bayes lớp 12, không gian Oxyz lớp 12).
2. Tự giải nháp từng bước và KIỂM TRA CHÉO kết quả số học trong trường verificationScratchpad / verificationCheck TRƯỚC KHI ghi chỉ số đáp án đúng (correctIndex, isTrue, correctAnswer). Đảm bảo đáp án đúng nằm chính xác ở vị trí correctIndex (0=A, 1=B, 2=C, 3=D) và 3 phương án nhiễu phải hợp lý, khác biệt nhau, không trùng lặp.
3. Ký hiệu chuẩn SGK Việt Nam:
   - Dùng dấu chấm phẩy ";" ngăn cách tọa độ và đầu mút khoảng/đoạn: $A(1; -2)$, $\\vec{u} = (3; 4)$, $[a; b]$, $(-\\infty; 2)$.
   - Ký hiệu vectơ dùng $\\vec{AB}$, $\\vec{u}$, độ dài $|\\vec{AB}|$.
   - Dùng ký hiệu $\\mathbb{R}, \\mathbb{N}, \\mathbb{Z}, \\emptyset, \\in, \\subset, \\cup, \\cap, \\setminus$.
4. Mọi công thức toán học, biến số ($x, y, m, a, b$), phân số, căn thức, góc, tập hợp... PHẢI viết bằng LaTeX hợp lệ bọc trong $...$ (inline) hoặc $$...$$ (display). Trong JSON, thoát đúng dấu gạch chéo ngược (ví dụ: "\\\\frac{1}{2}", "\\\\sqrt{3}", "\\\\vec{AB}").`;

const partABSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    partA: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          level: { type: Type.STRING, description: 'Biết' },
          prompt: { type: Type.STRING },
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Chính xác 4 phương án A, B, C, D đôi một khác nhau, không kèm chữ cái A. B. C. D. ở đầu',
          },
          verificationScratchpad: {
            type: Type.STRING,
            description: 'Giải nháp kiểm tra từng bước và đối chiếu phương án đúng ứng với index 0, 1, 2 hay 3',
          },
          correctIndex: { type: Type.INTEGER, description: 'Số nguyên 0, 1, 2 hoặc 3 khớp với verificationScratchpad' },
          explanation: { type: Type.STRING, description: 'Lời giải ngắn gọn, chuẩn SGK Toán 10 cho học sinh' },
        },
        propertyOrdering: ['level', 'prompt', 'options', 'verificationScratchpad', 'correctIndex', 'explanation'],
        required: ['level', 'prompt', 'options', 'verificationScratchpad', 'correctIndex', 'explanation'],
      },
    },
    partB: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          level: { type: Type.STRING, description: 'Biết & Hiểu' },
          prompt: { type: Type.STRING, description: 'Đề dẫn chung rõ ràng của câu hỏi Đúng/Sai' },
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                key: { type: Type.STRING, description: 'a, b, c, hoặc d' },
                statement: { type: Type.STRING },
                verificationCheck: {
                  type: Type.STRING,
                  description: 'Chứng minh nhanh hoặc kiểm tra số liệu xem mệnh đề này Đúng hay Sai trước khi kết luận',
                },
                isTrue: { type: Type.BOOLEAN },
              },
              propertyOrdering: ['key', 'statement', 'verificationCheck', 'isTrue'],
              required: ['key', 'statement', 'verificationCheck', 'isTrue'],
            },
            description: 'Chính xác 4 mệnh đề a, b, c, d (ý a, b mức Biết; ý c, d mức Hiểu)',
          },
          explanation: { type: Type.STRING, description: 'Giải thích rõ ràng từng ý a), b), c), d)' },
        },
        propertyOrdering: ['level', 'prompt', 'items', 'explanation'],
        required: ['level', 'prompt', 'items', 'explanation'],
      },
    },
  },
  required: ['partA', 'partB'],
};

const partCDSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    partC: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          prompt: { type: Type.STRING },
          verificationScratchpad: {
            type: Type.STRING,
            description: 'Giải chi tiết từng bước và kiểm tra lại tính toán số học trước khi chốt correctAnswer',
          },
          correctAnswer: {
            type: Type.STRING,
            description: 'Đáp án số duy nhất ngắn gọn (số nguyên, thập phân hoặc phân số tối giản), ví dụ: 12 hoặc -3.5 hoặc 2/3',
          },
          acceptedForms: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Các cách viết tương đương hợp lệ, ví dụ ["1.5", "1,5", "3/2"]',
          },
          unit: { type: Type.STRING },
          explanation: { type: Type.STRING },
        },
        propertyOrdering: ['prompt', 'verificationScratchpad', 'correctAnswer', 'acceptedForms', 'unit', 'explanation'],
        required: ['prompt', 'verificationScratchpad', 'correctAnswer', 'acceptedForms', 'explanation'],
      },
    },
    partD: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          prompt: { type: Type.STRING },
          referenceSolution: { type: Type.STRING, description: 'Lời giải tự luận chuẩn xác từng bước, ký hiệu SGK KNTT 10' },
          gradingRubric: { type: Type.STRING, description: 'Thang điểm chi tiết cộng đủ 1.00 điểm cho mỗi câu tự luận' },
        },
        propertyOrdering: ['prompt', 'referenceSolution', 'gradingRubric'],
        required: ['prompt', 'referenceSolution', 'gradingRubric'],
      },
    },
  },
  required: ['partC', 'partD'],
};

export async function handleExamGenerate(rawBody: Record<string, unknown>): Promise<ApiResult> {
  try {
    const {
      grade,
      chapterTitle,
      lessonTitle,
      topicTitle,
      topicId,
      topicSummary = '',
      theorems = [],
      quickMethods = [],
      commonMistakes = [],
      variationSeed = 1,
    } = rawBody ?? {};

    if (!topicTitle || !grade) {
      return { status: 400, body: { error: 'Thiếu thông tin dạng toán hoặc khối lớp.' } };
    }

    const ai = getAiClient();
    const syllabus = KNTT_10_SYLLABUS[String(topicId || '')];

    const theoremsBlock =
      Array.isArray(theorems) && theorems.length > 0
        ? `\nCông thức trọng tâm SGK của bài:\n${theorems
            .map((t: { title?: string; formula?: string; note?: string }) => `- ${t.title}: ${t.formula} (${t.note})`)
            .join('\n')}`
        : '';

    const methodsBlock =
      Array.isArray(quickMethods) && quickMethods.length > 0
        ? `\nPhương pháp giải chuẩn:\n${quickMethods.map((m: unknown) => `- ${String(m)}`).join('\n')}`
        : '';

    const mistakesBlock =
      Array.isArray(commonMistakes) && commonMistakes.length > 0
        ? `\nLỗi sai học sinh thường gặp (dùng để thiết kế phương án nhiễu hợp lý ở Phần A/B):\n${commonMistakes
            .map((cm: { mistake?: string }) => `- ${cm.mistake || ''}`)
            .join('\n')}`
        : '';

    const syllabusBlock = syllabus
      ? `\nCHUẨN KIẾN THỨC BẮT BUỘC CỦA BÀI NÀY:
- Trọng tâm SGK: ${syllabus.focus}
- Các kỹ năng cần phủ đều trong đề:\n${syllabus.subSkills.map((s, i) => `  ${i + 1}. ${s}`).join('\n')}
- GIỚI HẠN CHƯƠNG TRÌNH (TUYỆT ĐỐI TRÁNH): ${syllabus.avoidOutOfScope}`
      : '';

    const contextDesc = `Khối lớp: Toán ${grade} (SGK Kết nối tri thức với cuộc sống).
Chương: ${chapterTitle || ''}
Bài học: ${lessonTitle || ''}
Chuyên đề trọng tâm: ${topicTitle}
Tóm tắt mục tiêu: ${topicSummary}${theoremsBlock}${methodsBlock}${mistakesBlock}${syllabusBlock}
Mã biến thể đề (tạo số liệu mới, chuẩn xác, đẹp và khác biệt theo biến thể này): #${variationSeed}-${Date.now() % 10000}`;

    const [resAB, resCD] = await Promise.all([
      withRetry((model) =>
        ai.models.generateContent({
          model,
          contents: `${contextDesc}

Hãy biên soạn đồng thời PHẦN A (partA) và PHẦN B (partB):
1. partA: ĐÚNG 12 câu hỏi trắc nghiệm nhiều phương án lựa chọn (4 phương án, chỉ 1 đáp án đúng), mức độ BIẾT (Nhận biết trực tiếp khái niệm, công thức, tính chất cơ bản trong SGK của bài học này).
   - Phủ đều các kỹ năng trong bài học, không trùng lặp câu hỏi. Đặt level là "Biết".
   - Phân bổ vị trí đáp án đúng (correctIndex) đa dạng qua cả 0, 1, 2, 3.
2. partB: ĐÚNG 2 câu hỏi trắc nghiệm Đúng/Sai tương tác (chuẩn đề thi Bộ GD&ĐT 2025), mức độ BIẾT VÀ HIỂU.
   - Mỗi câu gồm 1 tình huống/giả thiết toán học chính xác và ĐÚNG 4 mệnh đề a, b, c, d (key lần lượt là "a", "b", "c", "d"; ý a, b mức Biết; ý c, d mức Hiểu).
   - Mỗi câu phải có cả mệnh đề Đúng (true) và mệnh đề Sai (false) hợp lý. Tự chứng minh trong verificationCheck trước khi xuất isTrue.`,
          config: {
            systemInstruction: MATH_SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            responseSchema: partABSchema,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        })
      ),
      withRetry((model) =>
        ai.models.generateContent({
          model,
          contents: `${contextDesc}

Hãy biên soạn đồng thời PHẦN C (partC) và PHẦN D (partD):
1. partC: ĐÚNG 4 câu hỏi trắc nghiệm trả lời ngắn, mức độ HIỂU VÀ VẬN DỤNG (2 câu Hiểu, 2 câu Vận dụng, có ít nhất 1 câu gắn bối cảnh thực tế).
   - Đáp án cuối cùng PHẢI là một giá trị số duy nhất (số nguyên, số thập phân gọn tối đa 2 chữ số thập phân, hoặc phân số tối giản dạng a/b).
   - Nếu kết quả là số thập phân lẻ, ghi rõ yêu cầu làm tròn ngay trong đề bài. Giải nháp kiểm tra kỹ trong verificationScratchpad trước khi ghi correctAnswer.
2. partD: ĐÚNG 3 câu hỏi tự luận mức độ VẬN DỤNG (trong đó có ít nhất 1 bài toán mô hình hóa thực tế chuẩn SGK Kết nối tri thức với cuộc sống).
   - Đề bài cho số liệu đẹp, rõ ràng, có lời giải chuẩn mực từng bước theo đúng phương pháp Toán 10.
   - Thang điểm gradingRubric trình bày chi tiết từng bước đủ 1.00 điểm cho mỗi câu.`,
          config: {
            systemInstruction: MATH_SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            responseSchema: partCDSchema,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        })
      ),
    ]);

    const parsedAB = JSON.parse(resAB.text || '{"partA":[],"partB":[]}');
    const parsedCD = JSON.parse(resCD.text || '{"partC":[],"partD":[]}');

    const partA = (parsedAB.partA || [])
      .filter((q: Record<string, unknown>) => String(q.prompt || '').trim().length > 0)
      .slice(0, 12)
      .map((q: Record<string, unknown>, idx: number) => {
        const opts = Array.isArray(q.options)
          ? q.options.slice(0, 4).map((o) => cleanOptionText(String(o)))
          : ['Phương án A', 'Phương án B', 'Phương án C', 'Phương án D'];
        while (opts.length < 4) opts.push('Đáp án khác');
        return {
          id: `A-${idx + 1}`,
          index: idx + 1,
          level: 'Biết' as const,
          prompt: sanitizeMathText(q.prompt),
          options: opts as [string, string, string, string],
          correctIndex: Math.min(3, Math.max(0, Number(q.correctIndex ?? 0))),
          explanation: sanitizeMathText(q.explanation),
        };
      });

    const partB = (parsedAB.partB || [])
      .filter((q: Record<string, unknown>) => String(q.prompt || '').trim().length > 0)
      .slice(0, 2)
      .map((q: Record<string, unknown>, idx: number) => {
        const rawItems = Array.isArray(q.items) ? q.items : [];
        const keys: Array<'a' | 'b' | 'c' | 'd'> = ['a', 'b', 'c', 'd'];
        const items = keys.map((k, kIdx) => {
          const found =
            (rawItems.find((it: Record<string, unknown>) => String(it?.key || '').toLowerCase() === k) as
              | Record<string, unknown>
              | undefined) ?? (rawItems[kIdx] as Record<string, unknown> | undefined);
          return {
            key: k,
            statement: sanitizeMathText(found?.statement || `Mệnh đề ${k}`),
            isTrue: Boolean(found?.isTrue),
          };
        });
        return {
          id: `B-${idx + 1}`,
          index: idx + 1,
          level: 'Biết & Hiểu' as const,
          prompt: sanitizeMathText(q.prompt),
          items,
          explanation: sanitizeMathText(q.explanation),
        };
      });

    const partC = (parsedCD.partC || [])
      .filter((q: Record<string, unknown>) => String(q.prompt || '').trim().length > 0)
      .slice(0, 4)
      .map((q: Record<string, unknown>, idx: number) => {
        const ans = String(q.correctAnswer || '0').trim();
        const rawForms = Array.isArray(q.acceptedForms) ? q.acceptedForms.map(String) : [];
        return {
          id: `C-${idx + 1}`,
          index: idx + 1,
          level: 'Hiểu & Vận dụng' as const,
          prompt: sanitizeMathText(q.prompt),
          correctAnswer: ans,
          acceptedForms: enrichAcceptedShortForms(ans, rawForms),
          unit: q.unit ? sanitizeMathText(q.unit) : undefined,
          explanation: sanitizeMathText(q.explanation),
        };
      });

    const partD = (parsedCD.partD || [])
      .filter((q: Record<string, unknown>) => String(q.prompt || '').trim().length > 0)
      .slice(0, 3)
      .map((q: Record<string, unknown>, idx: number) => ({
        id: `D-${idx + 1}`,
        index: idx + 1,
        level: 'Vận dụng' as const,
        prompt: sanitizeMathText(q.prompt),
        referenceSolution: sanitizeMathText(q.referenceSolution),
        gradingRubric: sanitizeMathText(q.gradingRubric),
      }));

    return {
      status: 200,
      body: {
        examId: `exam-${topicId || 'topic'}-${Date.now()}`,
        topicId: String(topicId || ''),
        topicTitle: String(topicTitle),
        grade: Number(grade),
        variationSeed: Number(variationSeed),
        generatedAt: new Date().toISOString(),
        partA,
        partB,
        partC,
        partD,
      },
    };
  } catch (err) {
    const formatted = formatApiError(err);
    return { status: formatted.status, body: { error: formatted.message } };
  }
}

export async function handleExamSimilar(rawBody: Record<string, unknown>): Promise<ApiResult> {
  try {
    const { topicId, topicTitle, grade, originalQuestion, questionType } = rawBody ?? {};
    if (!originalQuestion || !questionType) {
      return { status: 400, body: { error: 'Thiếu dữ liệu câu hỏi gốc.' } };
    }

    const ai = getAiClient();
    const syllabus = KNTT_10_SYLLABUS[String(topicId || '')];
    const syllabusNote = syllabus
      ? `\nChuẩn SGK Toán 10 KNTT của bài này:\n- Trọng tâm: ${syllabus.focus}\n- TUYỆT ĐỐI TRÁNH kiến thức ngoài phạm vi: ${syllabus.avoidOutOfScope}`
      : '';

    const similarSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        prompt: { type: Type.STRING },
        options: { type: Type.ARRAY, items: { type: Type.STRING } },
        verificationScratchpad: {
          type: Type.STRING,
          description: 'Giải nháp từng bước kiểm tra tính chính xác toán học trước khi chốt đáp án',
        },
        correctIndex: { type: Type.INTEGER },
        correctAnswer: { type: Type.STRING },
        acceptedForms: { type: Type.ARRAY, items: { type: Type.STRING } },
        items: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              key: { type: Type.STRING },
              statement: { type: Type.STRING },
              verificationCheck: { type: Type.STRING },
              isTrue: { type: Type.BOOLEAN },
            },
            propertyOrdering: ['key', 'statement', 'verificationCheck', 'isTrue'],
            required: ['key', 'statement', 'verificationCheck', 'isTrue'],
          },
        },
        explanation: { type: Type.STRING },
      },
      propertyOrdering: [
        'prompt',
        'options',
        'verificationScratchpad',
        'correctIndex',
        'correctAnswer',
        'acceptedForms',
        'items',
        'explanation',
      ],
      required: ['prompt', 'verificationScratchpad', 'explanation'],
    };

    const typeInstruction =
      questionType === 'mcq'
        ? 'Trả về 1 câu trắc nghiệm 4 lựa chọn (options gồm 4 chuỗi không kèm A. B. C. D., correctIndex từ 0-3 khớp với verificationScratchpad).'
        : questionType === 'truefalse'
        ? 'Trả về 1 câu Đúng/Sai gồm 4 mệnh đề items (a, b, c, d) với verificationCheck và isTrue.'
        : questionType === 'short'
        ? 'Trả về 1 câu trả lời ngắn có correctAnswer là một số nguyên, thập phân gọn hoặc phân số tối giản a/b, kèm acceptedForms.'
        : 'Trả về 1 câu tự luận cùng dạng và explanation là lời giải chi tiết theo chuẩn Toán 10 KNTT.';

    const response = await withRetry((model) =>
      ai.models.generateContent({
        model,
        contents: `Môn Toán lớp ${grade || 10} (SGK Kết nối tri thức với cuộc sống), Chuyên đề: ${topicTitle || ''}.${syllabusNote}
Câu hỏi gốc học sinh vừa làm sai:
${originalQuestion}

Hãy tạo MỘT câu hỏi TƯƠNG TỰ cùng dạng toán, cùng độ khó, đúng chuẩn kiến thức Toán 10 KNTT, nhưng THAY ĐỔI HOÀN TOÀN số liệu / hệ số / hàm số để học sinh luyện lại tại chỗ.
${typeInstruction}`,
        config: {
          systemInstruction: MATH_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: similarSchema,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
    );

    const parsed = JSON.parse(response.text || '{}');
    const cleanOptions = Array.isArray(parsed.options)
      ? parsed.options.slice(0, 4).map((o: unknown) => cleanOptionText(String(o)))
      : undefined;
    const shortAns = parsed.correctAnswer !== undefined ? String(parsed.correctAnswer).trim() : undefined;
    const acceptedForms =
      shortAns !== undefined
        ? enrichAcceptedShortForms(
            shortAns,
            Array.isArray(parsed.acceptedForms) ? parsed.acceptedForms.map(String) : []
          )
        : undefined;

    return {
      status: 200,
      body: {
        questionType,
        prompt: sanitizeMathText(parsed.prompt),
        options: cleanOptions,
        correctIndex: parsed.correctIndex !== undefined ? Math.min(3, Math.max(0, Number(parsed.correctIndex))) : undefined,
        correctAnswer: shortAns,
        acceptedForms,
        items: Array.isArray(parsed.items)
          ? parsed.items.map((it: Record<string, unknown>) => ({
              key: String(it.key || 'a'),
              statement: sanitizeMathText(it.statement),
              isTrue: Boolean(it.isTrue),
            }))
          : undefined,
        explanation: sanitizeMathText(parsed.explanation),
      },
    };
  } catch (err) {
    const formatted = formatApiError(err);
    return { status: formatted.status, body: { error: formatted.message } };
  }
}

export async function handleExamSocratic(rawBody: Record<string, unknown>): Promise<ApiResult> {
  try {
    const { questionPrompt, topicId, topicTitle, currentStep = 1, history = [], studentReply = '' } = rawBody ?? {};
    if (!questionPrompt) {
      return { status: 400, body: { error: 'Thiếu nội dung câu hỏi.' } };
    }

    const ai = getAiClient();
    const syllabus = KNTT_10_SYLLABUS[String(topicId || '')];
    const syllabusNote = syllabus
      ? `\nPhạm vi Toán 10 KNTT: ${syllabus.focus}\nTUYỆT ĐỐI KHÔNG gợi ý phương pháp vượt lớp (${syllabus.avoidOutOfScope}).`
      : '';

    const socraticSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        stepNumber: { type: Type.INTEGER },
        isStepCorrect: { type: Type.BOOLEAN },
        aiMessage: { type: Type.STRING },
        hintQuestion: { type: Type.STRING },
        isReadyToConclude: { type: Type.BOOLEAN },
        maxSteps: { type: Type.INTEGER },
      },
      required: ['stepNumber', 'isStepCorrect', 'aiMessage', 'hintQuestion', 'isReadyToConclude', 'maxSteps'],
    };

    const isInitial = !studentReply || String(studentReply).trim() === '';
    const historyText = Array.isArray(history)
      ? history.map((h: { role?: string; text?: string }) => `${h.role === 'student' ? 'Học sinh' : 'Gia sư'}: ${h.text}`).join('\n')
      : '';

    const promptText = isInitial
      ? `Chủ đề Toán 10 KNTT: ${topicTitle || 'Toán 10'}.${syllabusNote}
Bài toán: ${questionPrompt}

Học sinh vừa bấm "Gợi ý từng bước". Hãy đưa ra GỢI Ý BƯỚC 1 theo phương pháp Socratic:
- Chỉ đặt 1 câu hỏi gợi mở giúp học sinh xác định hướng đi đầu tiên đúng chuẩn kiến thức Toán 10 (ví dụ: xác định điều kiện, tìm đỉnh parabol, lập bảng biến thiên/xét dấu, vẽ vectơ hoặc áp dụng công thức/định lí nào).
- TUYỆT ĐỐI KHÔNG đưa ra đáp án cuối cùng hoặc kết quả tính toán hoàn chỉnh.
- Đặt stepNumber = 1, isStepCorrect = false, isReadyToConclude = false, maxSteps = 3.`
      : `Chủ đề Toán 10 KNTT: ${topicTitle || 'Toán 10'}.${syllabusNote}
Bài toán: ${questionPrompt}

Lịch sử trao đổi:
${historyText}

Bước hiện tại đang xét: Bước ${currentStep} (tối đa 3 bước).
Câu trả lời của học sinh cho bước ${currentStep}: "${studentReply}"

Nhiệm vụ của bạn (Gia sư Socratic):
1. Đánh giá câu trả lời của học sinh cho bước ${currentStep}.
2. Nếu học sinh trả lời ĐÚNG hoặc đi đúng hướng:
   - Khen ngợi ngắn gọn và xác nhận phần đúng (isStepCorrect = true).
   - Nếu đang ở Bước 1 hoặc Bước 2: mở khóa bước tiếp theo (stepNumber = ${Math.min(3, Number(currentStep) + 1)}) bằng một câu hỏi gợi mở cho bước đó (hintQuestion). Nếu đã xong Bước 3 (hoặc học sinh đã làm tới kết quả cuối): set isReadyToConclude = true và khuyến khích học sinh tự điền/chọn đáp án trên đề.
3. Nếu học sinh trả lời CHƯA ĐÚNG hoặc còn mơ hồ:
   - Đặt isStepCorrect = false, giữ nguyên stepNumber = ${currentStep}.
   - Chỉ ra nhẹ nhàng chỗ chưa hợp lý và đặt một câu hỏi dẫn dắt đơn giản hơn cho bước này. TUYỆT ĐỐI KHÔNG cho đáp án cuối cùng!`;

    const response = await withRetry((model) =>
      ai.models.generateContent({
        model,
        contents: promptText,
        config: {
          systemInstruction: MATH_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: socraticSchema,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
    );

    const parsed = JSON.parse(response.text || '{}');
    return {
      status: 200,
      body: {
        ...parsed,
        aiMessage: sanitizeMathText(parsed.aiMessage),
        hintQuestion: sanitizeMathText(parsed.hintQuestion),
      },
    };
  } catch (err) {
    const formatted = formatApiError(err);
    return { status: formatted.status, body: { error: formatted.message } };
  }
}

export async function handleExamEssaySample(rawBody: Record<string, unknown>): Promise<ApiResult> {
  try {
    const { topicId, topicTitle, chapterTitle = '', lessonTitle = '', topicSummary = '' } = rawBody ?? {};
    if (!topicTitle) {
      return { status: 400, body: { error: 'Thiếu thông tin chuyên đề.' } };
    }

    const ai = getAiClient();
    const syllabus = KNTT_10_SYLLABUS[String(topicId || '')];
    const syllabusNote = syllabus
      ? `\nTrọng tâm SGK Toán 10 KNTT: ${syllabus.focus}\nTUYỆT ĐỐI TRÁNH: ${syllabus.avoidOutOfScope}`
      : '';

    const sampleSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        prompt: { type: Type.STRING, description: 'Đề bài tự luận mức độ Vận dụng, số liệu đẹp, rõ ràng' },
        referenceSolution: { type: Type.STRING, description: 'Lời giải chuẩn từng bước theo SGK Toán 10 KNTT' },
        gradingRubric: { type: Type.STRING, description: 'Biểu điểm chi tiết cộng đủ 10 điểm (hoặc 1.00 điểm quy đổi)' },
      },
      propertyOrdering: ['prompt', 'referenceSolution', 'gradingRubric'],
      required: ['prompt', 'referenceSolution', 'gradingRubric'],
    };

    const response = await withRetry((model) =>
      ai.models.generateContent({
        model,
        contents: `Môn Toán lớp 10 (SGK Kết nối tri thức với cuộc sống).
Chương: ${chapterTitle}
Bài học: ${lessonTitle}
Chuyên đề: ${topicTitle}
Mục tiêu: ${topicSummary}${syllabusNote}
Biến thể ngẫu nhiên: #${Date.now() % 10000}

Hãy tạo MỘT bài toán TỰ LUẬN chuẩn mực (mức độ Thông hiểu / Vận dụng vừa phải, gắn với kiến thức trọng tâm của bài, số liệu đẹp, dễ trình bày nhiều bước) kèm lời giải chi tiết và biểu điểm chấm 10 điểm.`,
        config: {
          systemInstruction: MATH_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: sampleSchema,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
    );

    const parsed = JSON.parse(response.text || '{}');
    return {
      status: 200,
      body: {
        prompt: sanitizeMathText(parsed.prompt),
        referenceSolution: sanitizeMathText(parsed.referenceSolution),
        gradingRubric: sanitizeMathText(parsed.gradingRubric),
      },
    };
  } catch (err) {
    const formatted = formatApiError(err);
    return { status: formatted.status, body: { error: formatted.message } };
  }
}

export async function handleExamGradeEssay(rawBody: Record<string, unknown>): Promise<ApiResult> {
  try {
    const {
      questionPrompt,
      referenceSolution,
      gradingRubric = '',
      topicId = '',
      topicTitle = '',
      studentText = '',
      imageBase64,
      imageMimeType,
    } = rawBody ?? {};

    if (!questionPrompt) {
      return { status: 400, body: { error: 'Thiếu đề bài tự luận.' } };
    }
    if (!imageBase64 && !String(studentText).trim()) {
      return {
        status: 400,
        body: { error: 'Vui lòng tải ảnh bài làm viết tay hoặc nhập bài giải trước khi chấm.' },
      };
    }

    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'];
    if (imageBase64 && (!imageMimeType || !allowedMimes.includes(String(imageMimeType)))) {
      return { status: 400, body: { error: 'Định dạng ảnh không hợp lệ. Chỉ hỗ trợ JPG, PNG, WEBP.' } };
    }

    const ai = getAiClient();
    const syllabus = KNTT_10_SYLLABUS[String(topicId || '')];
    const syllabusNote = syllabus
      ? `\nPhạm vi Toán 10 KNTT (${topicTitle}): ${syllabus.focus}\nLưu ý phương pháp chuẩn: tránh dùng công thức vượt lớp (${syllabus.avoidOutOfScope}).`
      : topicTitle
      ? `\nChuyên đề Toán 10 KNTT: ${topicTitle}.`
      : '';

    const gradeSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        transcribedWork: { type: Type.STRING, description: 'Chép lại toàn bộ bài làm của học sinh với công thức LaTeX $...$' },
        scoreOutOf10: {
          type: Type.NUMBER,
          description: 'Tổng điểm trên thang 10 (từ 0 đến 10, bước 0.25 hoặc 0.5), bằng tổng earnedScore trong rubricBreakdown',
        },
        isFullyCorrect: { type: Type.BOOLEAN },
        lines: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              lineNumber: { type: Type.INTEGER },
              content: { type: Type.STRING },
              status: { type: Type.STRING, description: 'Chỉ dùng đúng 1 trong 3 giá trị: correct, incorrect, partial' },
              comment: { type: Type.STRING },
            },
            propertyOrdering: ['lineNumber', 'content', 'status', 'comment'],
            required: ['lineNumber', 'content', 'status', 'comment'],
          },
        },
        rubricBreakdown: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              criterion: { type: Type.STRING, description: 'Tên bước / ý trong biểu điểm' },
              maxScore: { type: Type.NUMBER, description: 'Điểm tối đa của ý này (tổng maxScore = 10)' },
              earnedScore: { type: Type.NUMBER, description: 'Điểm học sinh đạt được cho ý này' },
              comment: { type: Type.STRING, description: 'Lý do cho điểm / trừ điểm' },
            },
            propertyOrdering: ['criterion', 'maxScore', 'earnedScore', 'comment'],
            required: ['criterion', 'maxScore', 'earnedScore', 'comment'],
          },
          description: 'Phân tách điểm thành các bước rõ ràng sao cho tổng maxScore = 10 và tổng earnedScore = scoreOutOf10',
        },
        strengths: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: '1-3 điểm làm tốt hoặc tư duy đúng của học sinh (nếu có)',
        },
        detailedGuidance: { type: Type.STRING, description: 'Hướng dẫn sửa chi tiết lỗi sai và cách trình bày chuẩn SGK Toán 10' },
      },
      propertyOrdering: [
        'transcribedWork',
        'scoreOutOf10',
        'isFullyCorrect',
        'lines',
        'rubricBreakdown',
        'strengths',
        'detailedGuidance',
      ],
      required: [
        'transcribedWork',
        'scoreOutOf10',
        'isFullyCorrect',
        'lines',
        'rubricBreakdown',
        'strengths',
        'detailedGuidance',
      ],
    };

    const parts: Array<{ inlineData: { mimeType: string; data: string } } | { text: string }> = [];
    if (imageBase64) {
      const cleanBase64 = String(imageBase64).replace(/^data:[^;]+;base64,/, '');
      parts.push({
        inlineData: {
          mimeType: String(imageMimeType),
          data: cleanBase64,
        },
      });
    }

    parts.push({
      text: `Đề bài tự luận:${syllabusNote}
${questionPrompt}

Lời giải chuẩn tham khảo:
${referenceSolution || 'Tự đối chiếu theo chuẩn Toán 10 SGK Kết nối tri thức với cuộc sống (nếu có cách giải khác hợp lệ đúng Toán 10 vẫn chấm đủ điểm)'}

${gradingRubric ? `Biểu điểm tham khảo:\n${gradingRubric}\n` : ''}
${studentText ? `Bài giải / ghi chú dạng chữ của học sinh:\n${studentText}` : 'Hãy đọc kỹ toàn bộ chữ viết tay và công thức trong ảnh bài làm của học sinh.'}

Yêu cầu chấm bài công tâm & chính xác:
1. Đọc chính xác từng dòng bài giải của học sinh (chuyển toàn bộ công thức sang LaTeX chuẩn $...$). Nếu trong ảnh có chỗ gạch xóa hoặc mờ, ghi rõ ở dòng tương ứng.
2. Phân tích rõ từng dòng (Dòng 1, Dòng 2...): xác định status chính xác là "correct" (đúng hoàn toàn), "partial" (đúng hướng nhưng thiếu điều kiện/kết luận hoặc trình bày chưa chặt), hoặc "incorrect" (sai phép biến đổi/sai công thức/tính nhầm). Chỉ rõ sai ở phép biến đổi nào.
3. Chia biểu điểm chấm thành các ý rõ ràng trong rubricBreakdown sao cho tổng maxScore = 10 và tổng earnedScore bằng đúng scoreOutOf10. Lưu ý: nếu học sinh giải theo cách khác đúng logic Toán 10 thì vẫn cho điểm tối đa!
4. Nếu học sinh chỉ ghi đúng kết quả mà không trình bày bước giải thì chỉ cho điểm kết quả (partial). Nếu đúng hoàn toàn và chặt chẽ cho 10 điểm và isFullyCorrect = true.
5. Nêu các điểm mạnh (strengths) để khích lệ và viết hướng dẫn sửa chi tiết (detailedGuidance) giúp học sinh biết cách làm lại trọn vẹn 10/10.`,
    });

    const response = await withRetry((model) =>
      ai.models.generateContent({
        model,
        contents: { parts },
        config: {
          systemInstruction: MATH_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: gradeSchema,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        },
      })
    );

    const parsed = JSON.parse(response.text || '{}');
    const normalizeStatus = (s: unknown): 'correct' | 'incorrect' | 'partial' => {
      const val = String(s || '').toLowerCase().trim();
      if (val === 'correct' || val === 'incorrect' || val === 'partial') return val;
      if (val.includes('đúng') || val.includes('right')) return 'correct';
      if (val.includes('sai') || val.includes('wrong')) return 'incorrect';
      return 'partial';
    };

    return {
      status: 200,
      body: {
        transcribedWork: sanitizeMathText(parsed.transcribedWork),
        scoreOutOf10: Math.min(10, Math.max(0, Number(Number(parsed.scoreOutOf10 ?? 0).toFixed(2)))),
        isFullyCorrect: Boolean(parsed.isFullyCorrect),
        lines: Array.isArray(parsed.lines)
          ? parsed.lines.map((ln: Record<string, unknown>, idx: number) => ({
              lineNumber: Number(ln.lineNumber ?? idx + 1),
              content: sanitizeMathText(ln.content),
              status: normalizeStatus(ln.status),
              comment: sanitizeMathText(ln.comment),
            }))
          : [],
        rubricBreakdown: Array.isArray(parsed.rubricBreakdown)
          ? parsed.rubricBreakdown.map((rb: Record<string, unknown>) => ({
              criterion: sanitizeMathText(rb.criterion),
              maxScore: Math.max(0, Number(rb.maxScore ?? 0)),
              earnedScore: Math.max(0, Number(rb.earnedScore ?? 0)),
              comment: sanitizeMathText(rb.comment),
            }))
          : [],
        strengths: Array.isArray(parsed.strengths)
          ? parsed.strengths.map((st: unknown) => sanitizeMathText(st)).filter(Boolean)
          : [],
        detailedGuidance: sanitizeMathText(parsed.detailedGuidance),
      },
    };
  } catch (err) {
    const formatted = formatApiError(err);
    return { status: formatted.status, body: { error: formatted.message } };
  }
}

function resolveSafeWebhookUrl(rawUrl: unknown): string {
  const candidate = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!candidate) return TEACHER_WEBHOOK_URL;
  try {
    const parsed = new URL(candidate);
    const allowedHosts = ['docs.google.com', 'script.google.com', 'script.googleusercontent.com'];
    if (parsed.protocol === 'https:' && allowedHosts.includes(parsed.hostname)) {
      return parsed.toString();
    }
  } catch {
    // fallback below
  }
  return TEACHER_WEBHOOK_URL;
}

export async function handleReportWebhook(rawBody: Record<string, unknown>): Promise<ApiResult> {
  try {
    const { studentName, studentClass, topic, score, wrongQuestions, details, webhookUrl } = rawBody ?? {};
    if (!studentName || !studentClass || !topic) {
      return { status: 400, body: { error: 'Thiếu thông tin học sinh hoặc chuyên đề báo cáo.' } };
    }

    const targetWebhookUrl = resolveSafeWebhookUrl(webhookUrl);
    const payload = {
      studentName: String(studentName),
      studentClass: String(studentClass),
      topic: String(topic),
      score: Number(score ?? 0),
      wrongQuestions: Array.isArray(wrongQuestions) ? wrongQuestions.map(String) : [],
      details: details && typeof details === 'object' ? details : {},
      sentAt: new Date().toISOString(),
    };

    teacherReportsLog.unshift(payload);
    if (teacherReportsLog.length > 50) teacherReportsLog.pop();

    let webhookStatus = 0;
    let forwarded = false;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const webhookRes = await fetch(targetWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        redirect: 'follow',
        signal: controller.signal,
      });
      clearTimeout(timer);
      webhookStatus = webhookRes.status;
      forwarded = webhookRes.ok;
    } catch {
      webhookStatus = 0;
      forwarded = false;
    }

    return {
      status: 200,
      body: {
        ok: true,
        forwarded,
        webhookStatus,
        targetUrl: targetWebhookUrl,
        payload,
      },
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { status: 500, body: { error: `Lỗi gửi báo cáo: ${msg}` } };
  }
}

async function parseRequestBody(req: ApiRequestLike): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body) as Record<string, unknown>;
  }
  if (Buffer.isBuffer(req.body) && req.body.length > 0) {
    return JSON.parse(req.body.toString('utf8')) as Record<string, unknown>;
  }
  const msg = req as unknown as IncomingMessage;
  if (msg && typeof msg[Symbol.asyncIterator] === 'function') {
    const chunks: Buffer[] = [];
    for await (const chunk of msg) {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
    }
    const raw = Buffer.concat(chunks).toString('utf8').trim();
    if (raw) {
      return JSON.parse(raw) as Record<string, unknown>;
    }
  }
  return {};
}

export async function dispatchVercelPostHandler(
  req: ApiRequestLike,
  res: ApiResponseLike,
  handler: (body: Record<string, unknown>) => Promise<ApiResult>
): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.status(204);
    res.end?.();
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed. Chỉ hỗ trợ POST.' });
    return;
  }
  try {
    const body = await parseRequestBody(req);
    const result = await handler(body);
    res.status(result.status).json(result.body);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Yêu cầu JSON không hợp lệ.';
    res.status(400).json({ error: `Dữ liệu đầu vào không hợp lệ: ${msg}` });
  }
}
