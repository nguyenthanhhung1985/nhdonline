import React, { useEffect, useState } from 'react';
import { RefreshCw, CheckCircle2, XCircle, Loader2, X, AlertCircle } from 'lucide-react';
import { GradeNumber, SimilarQuestionData } from '../types/math';
import { MathRenderer } from './MathRenderer';
import { isStaticHostingMode, STANDALONE_AI_UNAVAILABLE_MSG } from '../utils/runtimeEnv';

interface SimilarQuestionModalProps {
  topicId?: string;
  topicTitle: string;
  grade: GradeNumber;
  originalQuestion: string;
  questionType: 'mcq' | 'short' | 'truefalse' | 'essay';
  onClose: () => void;
  onMastered?: () => void;
}

export const SimilarQuestionModal: React.FC<SimilarQuestionModalProps> = ({
  topicId,
  topicTitle,
  grade,
  originalQuestion,
  questionType,
  onClose,
  onMastered,
}) => {
  const [data, setData] = useState<SimilarQuestionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [shortInput, setShortInput] = useState('');
  const [tfAnswers, setTfAnswers] = useState<Record<string, boolean | null>>({
    a: null,
    b: null,
    c: null,
    d: null,
  });
  const [checked, setChecked] = useState(false);

  const fetchSimilar = async () => {
    setLoading(true);
    setError(null);
    setChecked(false);
    setSelectedIdx(null);
    setShortInput('');
    setTfAnswers({ a: null, b: null, c: null, d: null });

    if (isStaticHostingMode()) {
      setError(STANDALONE_AI_UNAVAILABLE_MSG);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/exam/similar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicId,
          topicTitle,
          grade,
          originalQuestion,
          questionType,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Không thể sinh câu tương tự.');
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi sinh câu tương tự.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSimilar();
  }, [originalQuestion, questionType]);

  const checkShortAnswerMatch = (input: string, q: SimilarQuestionData): boolean => {
    const norm = (s: string) => s.trim().replace(',', '.').replace(/\s+/g, '').toLowerCase();
    const user = norm(input);
    if (!user) return false;
    const valid = new Set([norm(q.correctAnswer || ''), ...(q.acceptedForms || []).map(norm)]);
    return valid.has(user);
  };

  const isCorrect = (() => {
    if (!data || !checked) return false;
    if (data.questionType === 'mcq') {
      return selectedIdx === data.correctIndex;
    }
    if (data.questionType === 'short') {
      return checkShortAnswerMatch(shortInput, data);
    }
    if (data.questionType === 'truefalse' && data.items) {
      return data.items.every((it) => tfAnswers[it.key] === it.isTrue);
    }
    return true;
  })();

  const handleCheck = () => {
    setChecked(true);
    if (data) {
      let ok = false;
      if (data.questionType === 'mcq') ok = selectedIdx === data.correctIndex;
      else if (data.questionType === 'short') {
        ok = checkShortAnswerMatch(shortInput, data);
      } else if (data.questionType === 'truefalse' && data.items) {
        ok = data.items.every((it) => tfAnswers[it.key] === it.isTrue);
      } else ok = true;
      if (ok) onMastered?.();
    }
  };

  return (
    <div className="mt-3 bg-sky-50/70 border border-sky-200 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-blue-950">
          Luyện câu tương tự (Số liệu mới)
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchSimilar}
            disabled={loading}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-white border border-sky-200 text-blue-700 hover:bg-sky-100 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Câu khác
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-slate-500 hover:text-slate-800 hover:bg-sky-100"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {loading && (
        <div className="flex items-center gap-2 py-4 text-sm text-blue-700">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Hệ thống AI đang tạo bài toán tương tự mới...</span>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && data && (
        <div className="space-y-3">
          <div className="bg-white border border-sky-100 rounded-lg p-3.5 text-sm text-slate-900">
            <MathRenderer content={data.prompt} />
          </div>

          {data.questionType === 'mcq' && data.options && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {data.options.map((opt, idx) => {
                const letter = ['A', 'B', 'C', 'D'][idx];
                const isSelected = selectedIdx === idx;
                const isRightOption = checked && idx === data.correctIndex;
                const isWrongSelected = checked && isSelected && idx !== data.correctIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={checked}
                    onClick={() => setSelectedIdx(idx)}
                    className={`text-left px-3 py-2.5 rounded-lg border text-sm transition-colors flex items-start gap-2 ${
                      isRightOption
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                        : isWrongSelected
                        ? 'bg-rose-50 border-rose-400 text-rose-950'
                        : isSelected
                        ? 'bg-blue-50 border-blue-600 text-blue-950 font-medium'
                        : 'bg-white border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <span className="font-mono-num font-bold text-blue-700 shrink-0">{letter}.</span>
                    <MathRenderer content={opt} />
                  </button>
                );
              })}
            </div>
          )}

          {data.questionType === 'truefalse' && data.items && (
            <div className="space-y-2">
              {data.items.map((item) => (
                <div
                  key={item.key}
                  className="bg-white border border-slate-200 rounded-lg p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                >
                  <div className="flex items-start gap-2">
                    <span className="font-mono-num font-bold text-blue-700">{item.key})</span>
                    <MathRenderer content={item.statement} />
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={checked}
                      onClick={() => setTfAnswers((p) => ({ ...p, [item.key]: true }))}
                      className={`px-3 py-1 rounded text-xs font-semibold border ${
                        tfAnswers[item.key] === true
                          ? 'bg-blue-700 text-white border-blue-700'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      Đúng
                    </button>
                    <button
                      type="button"
                      disabled={checked}
                      onClick={() => setTfAnswers((p) => ({ ...p, [item.key]: false }))}
                      className={`px-3 py-1 rounded text-xs font-semibold border ${
                        tfAnswers[item.key] === false
                          ? 'bg-blue-700 text-white border-blue-700'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      Sai
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {data.questionType === 'short' && (
            <div className="flex items-center gap-2">
              <input
                type="text"
                disabled={checked}
                value={shortInput}
                onChange={(e) => setShortInput(e.target.value)}
                placeholder="Nhập đáp số của bạn (vd: 12 hoặc -3.5)..."
                className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          {!checked ? (
            <button
              type="button"
              onClick={handleCheck}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-700 text-white hover:bg-blue-800 transition-colors"
            >
              Kiểm tra đáp án
            </button>
          ) : (
            <div className="space-y-2">
              {data.questionType !== 'essay' && (
                <div
                  className={`flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-lg border ${
                    isCorrect
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border-rose-200 text-rose-800'
                  }`}
                >
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Chính xác! Bạn đã khắc phục được lỗ hổng kiến thức này (+30 XP).</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-rose-600" />
                      <span>
                        Chưa đúng.{' '}
                        {data.questionType === 'short' && (
                          <>
                            Đáp án chuẩn: <MathRenderer content={data.correctAnswer || ''} />.
                          </>
                        )}
                      </span>
                    </>
                  )}
                </div>
              )}
              <div className="bg-white border border-slate-200 rounded-lg p-3 text-xs text-slate-700">
                <p className="font-semibold text-slate-900 mb-1">Lời giải chi tiết:</p>
                <MathRenderer content={data.explanation} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
