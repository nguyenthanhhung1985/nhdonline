import React, { useState, useEffect } from 'react';
import { Lightbulb, Send, CheckCircle2, AlertCircle, X, Loader2 } from 'lucide-react';
import { SocraticResponse, SocraticTurn } from '../types/math';
import { MathRenderer } from './MathRenderer';
import { isStaticHostingMode, STANDALONE_AI_UNAVAILABLE_MSG } from '../utils/runtimeEnv';

interface SocraticPanelProps {
  questionPrompt: string;
  topicId?: string;
  topicTitle: string;
  onClose: () => void;
  onXpEarn?: (xp: number) => void;
}

export const SocraticPanel: React.FC<SocraticPanelProps> = ({
  questionPrompt,
  topicId,
  topicTitle,
  onClose,
  onXpEarn,
}) => {
  const [step, setStep] = useState(1);
  const [maxSteps, setMaxSteps] = useState(3);
  const [turns, setTurns] = useState<SocraticTurn[]>([]);
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchStep1 = async () => {
      if (isStaticHostingMode()) {
        if (active) setError(STANDALONE_AI_UNAVAILABLE_MSG);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/exam/socratic', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            questionPrompt,
            topicId,
            topicTitle,
            currentStep: 1,
            history: [],
            studentReply: '',
          }),
        });
        const data: SocraticResponse & { error?: string } = await res.json();
        if (!res.ok) throw new Error(data.error || 'Không thể tải gợi ý Socratic.');
        if (!active) return;
        setStep(data.stepNumber || 1);
        setMaxSteps(data.maxSteps || 3);
        setTurns([
          {
            role: 'tutor',
            text: `${data.aiMessage ? data.aiMessage + '\n' : ''}${data.hintQuestion}`,
            step: data.stepNumber || 1,
          },
        ]);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Lỗi kết nối gia sư AI.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchStep1();
    return () => {
      active = false;
    };
  }, [questionPrompt, topicId, topicTitle]);

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim() || loading) return;

    const studentMsg = reply.trim();
    const updatedTurns: SocraticTurn[] = [
      ...turns,
      { role: 'student', text: studentMsg, step },
    ];
    setTurns(updatedTurns);
    setReply('');
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/exam/socratic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionPrompt,
          topicId,
          topicTitle,
          currentStep: step,
          history: updatedTurns,
          studentReply: studentMsg,
        }),
      });
      const data: SocraticResponse & { error?: string } = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lỗi phản hồi từ gia sư AI.');

      if (data.isStepCorrect) {
        onXpEarn?.(15);
      }
      setStep(data.stepNumber || step);
      setMaxSteps(data.maxSteps || 3);
      setIsReady(Boolean(data.isReadyToConclude));

      const tutorCombined = data.hintQuestion
        ? `${data.aiMessage}\n\n${data.hintQuestion}`
        : data.aiMessage;

      setTurns((prev) => [
        ...prev,
        { role: 'tutor', text: tutorCombined, step: data.stepNumber || step },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi kết nối gia sư AI.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-3 bg-blue-50/70 border border-blue-200 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-blue-700 shrink-0" />
          <span className="text-sm font-semibold text-blue-950">
            Gia sư Socratic · Bước {step}/{maxSteps}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-md text-slate-500 hover:text-slate-800 hover:bg-blue-100 transition-colors"
          aria-label="Đóng gợi ý"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Step progress bar */}
      <div className="flex items-center gap-1.5">
        {Array.from({ length: maxSteps }, (_, i) => i + 1).map((s) => (
          <div
            key={s}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              s < step || isReady
                ? 'bg-emerald-500'
                : s === step
                ? 'bg-blue-600'
                : 'bg-blue-200'
            }`}
          />
        ))}
      </div>

      {/* Conversation turns */}
      <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
        {turns.map((t, idx) => (
          <div
            key={idx}
            className={`rounded-lg px-3 py-2 text-sm ${
              t.role === 'tutor'
                ? 'bg-white border border-blue-100 text-slate-800'
                : 'bg-blue-700 text-white ml-6'
            }`}
          >
            <div className={`text-[11px] font-semibold mb-0.5 ${t.role === 'tutor' ? 'text-blue-700' : 'text-blue-100'}`}>
              {t.role === 'tutor' ? `Gợi ý Bước ${t.step}` : 'Câu trả lời của bạn'}
            </div>
            <MathRenderer content={t.text} className={t.role === 'student' ? 'text-white' : ''} />
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-blue-700 py-1">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Gia sư đang phân tích bước giải của bạn...</span>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {isReady ? (
        <div className="flex items-center gap-2 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Bạn đã hoàn thành các bước dẫn dắt! Hãy chọn hoặc điền kết quả cuối cùng ở câu hỏi nhé.</span>
        </div>
      ) : (
        <form onSubmit={handleSubmitReply} className="flex items-center gap-2">
          <input
            type="text"
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder={`Nhập câu trả lời cho Bước ${step} (vd: a > 0, đỉnh I(1; -2) hoặc Δ > 0)...`}
            className="flex-1 bg-white border border-blue-200 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !reply.trim()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            Trả lời
          </button>
        </form>
      )}
    </div>
  );
};
