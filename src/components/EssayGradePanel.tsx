import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Image as ImageIcon,
  Lightbulb,
  Loader2,
  PenTool,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { EssayGradeResult, MathTopic } from '../types/math';
import { MathRenderer } from './MathRenderer';
import { SocraticPanel } from './SocraticPanel';
import { isStaticHostingMode, STANDALONE_AI_UNAVAILABLE_MSG } from '../utils/runtimeEnv';

export interface EssayImageAsset {
  dataUrl: string;
  mimeType: string;
  name: string;
}

const MATH_SNIPPETS: Array<{ label: string; insert: string }> = [
  { label: 'Phân số', insert: '$\\frac{a}{b}$' },
  { label: 'Căn bậc 2', insert: '$\\sqrt{x}$' },
  { label: 'Vectơ', insert: '$\\vec{AB}$' },
  { label: 'Δ', insert: '$\\Delta$' },
  { label: '≥', insert: '$\\ge$' },
  { label: '≤', insert: '$\\le$' },
  { label: '∈', insert: '$\\in$' },
  { label: '⇔', insert: '$\\Leftrightarrow$' },
  { label: '⇒', insert: '$\\Rightarrow$' },
];

export async function prepareEssayImage(file: File): Promise<EssayImageAsset> {
  const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'];
  if (file.type && !validTypes.includes(file.type)) {
    throw new Error('Chỉ hỗ trợ ảnh JPG, PNG, WEBP hoặc HEIC.');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Kích thước ảnh tối đa 15MB.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
    reader.readAsDataURL(file);
  });

  // Auto-compress/resize large images (> 1.2MB or > 1600px) using offscreen canvas
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Decode fallback'));
      el.src = rawDataUrl;
    });

    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const needsResize = scale < 1 || file.size > 1.2 * 1024 * 1024 || file.type === 'image/heic';

    if (!needsResize) {
      return {
        dataUrl: rawDataUrl,
        mimeType: file.type || 'image/jpeg',
        name: file.name || 'bai-lam.jpg',
      };
    }

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return {
        dataUrl: rawDataUrl,
        mimeType: file.type || 'image/jpeg',
        name: file.name || 'bai-lam.jpg',
      };
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const compressedUrl = canvas.toDataURL('image/jpeg', 0.86);
    return {
      dataUrl: compressedUrl,
      mimeType: 'image/jpeg',
      name: file.name || 'bai-lam.jpg',
    };
  } catch {
    return {
      dataUrl: rawDataUrl,
      mimeType: file.type || 'image/jpeg',
      name: file.name || 'bai-lam.jpg',
    };
  }
}

interface EssayInputAreaProps {
  image?: EssayImageAsset;
  text: string;
  isGrading: boolean;
  errorText?: string;
  disabled?: boolean;
  onImageChange: (img: EssayImageAsset | undefined) => void;
  onTextChange: (val: string) => void;
  onError: (msg: string | undefined) => void;
  onGrade: () => void;
}

export const EssayInputArea: React.FC<EssayInputAreaProps> = ({
  image,
  text,
  isGrading,
  errorText,
  disabled = false,
  onImageChange,
  onTextChange,
  onError,
  onGrade,
}) => {
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    onError(undefined);
    try {
      const prepared = await prepareEssayImage(file);
      onImageChange(prepared);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Không thể xử lý ảnh tải lên.');
    }
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = Array.from(e.clipboardData?.items || []);
    const imgItem = items.find((it) => it.type.startsWith('image/'));
    if (imgItem) {
      e.preventDefault();
      const file = imgItem.getAsFile();
      if (file) await handleFile(file);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) await handleFile(file);
  };

  const insertSnippet = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      onTextChange(`${text}${text ? ' ' : ''}${snippet}`);
      return;
    }
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const next = `${text.slice(0, start)}${snippet}${text.slice(end)}`;
    onTextChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  return (
    <div className="space-y-3" onPaste={handlePaste}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left: Photo Upload / Camera / Drag & Drop */}
        <div className="space-y-2.5">
          <input
            ref={uploadInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic"
            className="hidden"
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={disabled || isGrading}
              onClick={() => uploadInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 disabled:opacity-50 transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              Tải ảnh viết tay
            </button>
            <button
              type="button"
              disabled={disabled || isGrading}
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 disabled:opacity-50 transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
              Chụp ảnh
            </button>
          </div>

          {image ? (
            <div className="relative border border-blue-200 rounded-lg overflow-hidden bg-slate-50 p-2">
              <img
                src={image.dataUrl}
                alt="Bài làm viết tay của học sinh"
                className="max-h-56 w-full object-contain rounded"
                referrerPolicy="no-referrer"
              />
              <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                <span className="truncate">{image.name}</span>
                <button
                  type="button"
                  disabled={disabled || isGrading}
                  onClick={() => onImageChange(undefined)}
                  className="inline-flex items-center gap-1 text-rose-600 hover:underline ml-2 shrink-0 disabled:opacity-50"
                >
                  <Trash2 className="w-3 h-3" />
                  Xóa ảnh
                </button>
              </div>
            </div>
          ) : (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => !disabled && !isGrading && uploadInputRef.current?.click()}
              className={`border border-dashed rounded-lg p-5 text-center text-xs flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors min-h-[136px] ${
                dragging
                  ? 'border-blue-600 bg-blue-50 text-blue-800'
                  : 'border-slate-300 text-slate-500 hover:border-blue-400 hover:bg-blue-50/40'
              }`}
            >
              <ImageIcon className="w-5 h-5 text-blue-500" />
              <span className="font-medium text-slate-700">
                Kéo thả ảnh vào đây, bấm để chọn file hoặc nhấn Ctrl+V dán ảnh
              </span>
              <span className="text-[11px] text-slate-400">
                Hỗ trợ JPG, PNG, WEBP · Tự động tối ưu độ nét để AI đọc chữ viết tay
              </span>
            </div>
          )}
        </div>

        {/* Right: Typed steps + math symbol quick bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-medium text-slate-700">
              Hoặc gõ các bước giải / ghi chú thêm:
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            {MATH_SNIPPETS.map((sn) => (
              <button
                key={sn.label}
                type="button"
                disabled={disabled || isGrading}
                onClick={() => insertSnippet(sn.insert)}
                className="px-2 py-1 text-[11px] font-medium rounded border border-blue-200 bg-blue-50/70 text-blue-800 hover:bg-blue-100 disabled:opacity-50 transition-colors"
              >
                {sn.label}
              </button>
            ))}
          </div>
          <textarea
            ref={textareaRef}
            rows={5}
            disabled={disabled || isGrading}
            value={text}
            onChange={(e) => onTextChange(e.target.value)}
            placeholder="Nhập bài làm từng dòng (vd: Dòng 1: Điều kiện x >= 1... Dòng 2: Bình phương hai vế...) hoặc ghi chú thêm cho ảnh viết tay..."
            className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled={disabled || isGrading || (!image && !text.trim())}
          onClick={onGrade}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-50 shadow-xs transition-colors"
        >
          {isGrading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {isGrading ? 'AI đang đọc & chấm từng dòng...' : 'Chấm điểm tự luận bằng AI'}
        </button>

        {!image && !text.trim() && (
          <span className="text-xs text-slate-400">
            Hãy tải ảnh bài viết tay hoặc nhập bài giải để kích hoạt nút chấm AI.
          </span>
        )}
      </div>

      {errorText && (
        <div className="flex items-start gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorText}</span>
        </div>
      )}
    </div>
  );
};

interface EssayGradeResultViewProps {
  result: EssayGradeResult;
  showConverted1Pt?: boolean;
}

export const EssayGradeResultView: React.FC<EssayGradeResultViewProps> = ({
  result,
  showConverted1Pt = false,
}) => {
  const scoreColor =
    result.scoreOutOf10 >= 8.5
      ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
      : result.scoreOutOf10 >= 5
      ? 'text-blue-700 bg-blue-50 border-blue-200'
      : 'text-rose-700 bg-rose-50 border-rose-200';

  return (
    <div className="bg-blue-50/50 border border-blue-200 rounded-xl p-4 sm:p-5 space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4 text-blue-700" />
          <span className="font-bold text-sm text-blue-950">
            Kết quả chấm tự luận chi tiết bằng AI
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`font-mono-num font-bold text-sm px-3 py-1 rounded-lg border ${scoreColor}`}>
            {result.scoreOutOf10} / 10 điểm
          </span>
          {showConverted1Pt && (
            <span className="font-mono-num font-semibold text-xs px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-blue-800">
              Quy đổi đề: {((result.scoreOutOf10 / 10) * 1.0).toFixed(2)} / 1.00đ
            </span>
          )}
        </div>
      </div>

      {result.transcribedWork && (
        <div className="bg-white border border-blue-100 rounded-lg p-3.5 text-slate-800 space-y-1">
          <p className="font-semibold text-blue-950">Nội dung AI đọc được từ bài làm:</p>
          <div className="leading-relaxed">
            <MathRenderer content={result.transcribedWork} />
          </div>
        </div>
      )}

      {result.strengths && result.strengths.length > 0 && (
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-3 text-emerald-950 space-y-1">
          <p className="font-semibold flex items-center gap-1.5 text-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Điểm làm tốt:
          </p>
          <ul className="list-disc pl-5 space-y-0.5">
            {result.strengths.map((st, i) => (
              <li key={i}>
                <MathRenderer content={st} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.lines.length > 0 && (
        <div className="space-y-2">
          <p className="font-semibold text-blue-950">Kiểm tra từng dòng biến đổi:</p>
          {result.lines.map((ln) => (
            <div
              key={ln.lineNumber}
              className={`rounded-lg border p-3 flex flex-col gap-1.5 ${
                ln.status === 'correct'
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : ln.status === 'incorrect'
                  ? 'bg-rose-50/70 border-rose-200'
                  : 'bg-amber-50/70 border-amber-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-num font-bold text-slate-900">
                  Dòng {ln.lineNumber}
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    ln.status === 'correct'
                      ? 'text-emerald-700'
                      : ln.status === 'incorrect'
                      ? 'text-rose-700'
                      : 'text-amber-700'
                  }`}
                >
                  {ln.status === 'correct' ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : ln.status === 'incorrect' ? (
                    <XCircle className="w-3.5 h-3.5" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5" />
                  )}
                  {ln.status === 'correct'
                    ? 'Đúng'
                    : ln.status === 'incorrect'
                    ? 'Sai'
                    : 'Cần bổ sung'}
                </span>
              </div>
              <div className="text-slate-900 bg-white/80 rounded px-2.5 py-1.5 border border-slate-200/70">
                <MathRenderer content={ln.content} />
              </div>
              <div className="text-slate-700 leading-relaxed">
                <MathRenderer content={ln.comment} />
              </div>
            </div>
          ))}
        </div>
      )}

      {result.rubricBreakdown && result.rubricBreakdown.length > 0 && (
        <div className="bg-white border border-blue-100 rounded-lg p-3.5 space-y-2">
          <p className="font-semibold text-blue-950">Bảng phân bổ điểm theo từng bước:</p>
          <div className="divide-y divide-slate-100">
            {result.rubricBreakdown.map((rb, idx) => (
              <div key={idx} className="py-2 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div className="space-y-0.5 flex-1">
                  <div className="font-semibold text-slate-900">
                    <MathRenderer content={rb.criterion} />
                  </div>
                  <div className="text-slate-600">
                    <MathRenderer content={rb.comment} />
                  </div>
                </div>
                <span className="font-mono-num font-bold text-blue-700 shrink-0">
                  {rb.earnedScore} / {rb.maxScore}đ
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white border border-blue-100 rounded-lg p-3.5 text-slate-800 space-y-1">
        <p className="font-semibold text-blue-950">Hướng dẫn sửa chi tiết:</p>
        <div className="leading-relaxed">
          <MathRenderer content={result.detailedGuidance} />
        </div>
      </div>
    </div>
  );
};

interface StandaloneEssayGraderProps {
  chapterTitle: string;
  lessonTitle: string;
  topic: MathTopic;
  onAddXp: (xp: number) => void;
}

export const StandaloneEssayGrader: React.FC<StandaloneEssayGraderProps> = ({
  chapterTitle,
  lessonTitle,
  topic,
  onAddXp,
}) => {
  const [prompt, setPrompt] = useState(
    `Dựa vào kiến thức bài "${topic.title}", hãy nêu và giải một bài toán vận dụng tiêu biểu.`
  );
  const [referenceSolution, setReferenceSolution] = useState('');
  const [gradingRubric, setGradingRubric] = useState('');
  const [showReference, setShowReference] = useState(false);

  const [generatingSample, setGeneratingSample] = useState(false);
  const [sampleError, setSampleError] = useState<string | null>(null);
  const [hasGeneratedSample, setHasGeneratedSample] = useState(false);

  const [image, setImage] = useState<EssayImageAsset | undefined>(undefined);
  const [studentText, setStudentText] = useState('');
  const [isGrading, setIsGrading] = useState(false);
  const [gradeError, setGradeError] = useState<string | undefined>(undefined);
  const [gradeResult, setGradeResult] = useState<EssayGradeResult | null>(null);
  const [xpAwardedForCurrent, setXpAwardedForCurrent] = useState(false);
  const [showSocratic, setShowSocratic] = useState(false);

  const handleGenerateSample = async () => {
    if (isStaticHostingMode()) {
      setSampleError(STANDALONE_AI_UNAVAILABLE_MSG);
      return;
    }
    setGeneratingSample(true);
    setSampleError(null);
    setGradeResult(null);
    setGradeError(undefined);
    setXpAwardedForCurrent(false);
    setShowSocratic(false);

    try {
      const res = await fetch('/api/exam/essay-sample', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicId: topic.id,
          topicTitle: topic.title,
          chapterTitle,
          lessonTitle,
          topicSummary: topic.summary,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không thể sinh bài tự luận mẫu.');
      setPrompt(data.prompt || '');
      setReferenceSolution(data.referenceSolution || '');
      setGradingRubric(data.gradingRubric || '');
      setHasGeneratedSample(true);
      setShowReference(false);
    } catch (err) {
      setSampleError(err instanceof Error ? err.message : 'Lỗi kết nối máy chủ.');
    } finally {
      setGeneratingSample(false);
    }
  };

  const handleGrade = async () => {
    if (!prompt.trim()) {
      setGradeError('Vui lòng nhập đề bài tự luận trước khi chấm.');
      return;
    }
    if (!image && !studentText.trim()) {
      setGradeError('Vui lòng tải ảnh bài làm viết tay hoặc nhập bài giải.');
      return;
    }

    if (isStaticHostingMode()) {
      setGradeError(STANDALONE_AI_UNAVAILABLE_MSG);
      return;
    }

    setIsGrading(true);
    setGradeError(undefined);
    try {
      const res = await fetch('/api/exam/grade-essay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionPrompt: prompt.trim(),
          referenceSolution: referenceSolution.trim(),
          gradingRubric: gradingRubric.trim(),
          topicId: topic.id,
          topicTitle: topic.title,
          studentText,
          imageBase64: image?.dataUrl,
          imageMimeType: image?.mimeType,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không thể chấm bài tự luận.');
      setGradeResult(data);
      if (!xpAwardedForCurrent) {
        onAddXp(data.isFullyCorrect ? 35 : 20);
        setXpAwardedForCurrent(true);
      }
    } catch (err) {
      setGradeError(err instanceof Error ? err.message : 'Lỗi kết nối AI chấm bài.');
    } finally {
      setIsGrading(false);
    }
  };

  return (
    <div className="bg-white border border-blue-100 rounded-xl p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-blue-100 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
            <PenTool className="w-3.5 h-3.5" />
            Phòng chấm bài tự luận bằng AI (Đọc chữ viết tay & Chấm từng dòng)
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            Chấm tự luận tức thì — Chuyên đề: <MathRenderer content={topic.title} />
          </h3>
          <p className="text-xs text-slate-600">
            Bấm tạo nhanh 1 bài tự luận mẫu theo bài học hoặc tự dán đề bài tập về nhà của bạn, sau đó tải ảnh bài giải viết tay để AI nhận xét từng dòng và chấm thang điểm 10.
          </p>
        </div>

        <button
          type="button"
          disabled={generatingSample}
          onClick={handleGenerateSample}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:opacity-60 shadow-xs transition-colors whitespace-nowrap shrink-0"
        >
          {generatingSample ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Đang tạo đề tự luận...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              {hasGeneratedSample ? 'Tạo bài tự luận mẫu khác' : 'Tạo nhanh 1 đề tự luận mẫu'}
            </>
          )}
        </button>
      </div>

      {sampleError && (
        <div className="flex items-start gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{sampleError}</span>
        </div>
      )}

      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-bold text-blue-950 uppercase tracking-wide">
            1. Đề bài tự luận (Có thể chỉnh sửa hoặc dán đề tự chọn)
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSocratic((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              Gợi ý từng bước
            </button>
            {referenceSolution && (
              <button
                type="button"
                onClick={() => setShowReference((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              >
                <BookOpenCheck className="w-3.5 h-3.5" />
                {showReference ? 'Ẩn đáp án mẫu' : 'Xem đáp án mẫu'}
                {showReference ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>
        </div>

        <textarea
          rows={3}
          value={prompt}
          onChange={(e) => {
            setPrompt(e.target.value);
            setGradeResult(null);
            setXpAwardedForCurrent(false);
          }}
          placeholder="Nhập hoặc dán đề bài tự luận tại đây (có thể dùng $...$ cho công thức Toán)..."
          className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {prompt.trim() && (
          <div className="bg-sky-50/60 border border-sky-100 rounded-lg p-3 text-sm text-slate-900">
            <span className="text-[11px] font-semibold text-blue-700 block mb-1">
              Hiển thị đề bài chuẩn công thức:
            </span>
            <MathRenderer content={prompt} />
          </div>
        )}

        {showSocratic && (
          <SocraticPanel
            questionPrompt={prompt}
            topicId={topic.id}
            topicTitle={topic.title}
            onClose={() => setShowSocratic(false)}
            onXpEarn={onAddXp}
          />
        )}

        {showReference && referenceSolution && (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs text-slate-700 space-y-2">
            <p className="font-semibold text-slate-900">Lời giải chuẩn tham khảo:</p>
            <MathRenderer content={referenceSolution} />
            {gradingRubric && (
              <div className="pt-2 border-t border-slate-200 text-slate-600">
                <strong>Biểu điểm tham khảo:</strong> <MathRenderer content={gradingRubric} />
              </div>
            )}
          </div>
        )}
      </div>

      <div className="space-y-2 pt-1">
        <label className="text-xs font-bold text-blue-950 uppercase tracking-wide block">
          2. Tải ảnh bài giải viết tay hoặc nhập bài làm
        </label>
        <EssayInputArea
          image={image}
          text={studentText}
          isGrading={isGrading}
          errorText={gradeError}
          onImageChange={(img) => {
            setImage(img);
            setGradeResult(null);
            setXpAwardedForCurrent(false);
          }}
          onTextChange={(val) => {
            setStudentText(val);
            setGradeResult(null);
            setXpAwardedForCurrent(false);
          }}
          onError={setGradeError}
          onGrade={handleGrade}
        />
      </div>

      {gradeResult && <EssayGradeResultView result={gradeResult} />}
    </div>
  );
};
