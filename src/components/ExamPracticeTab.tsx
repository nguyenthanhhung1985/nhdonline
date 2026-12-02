import React, { useState } from 'react';
import {
  Sparkles,
  Lock,
  Unlock,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Send,
  RotateCcw,
  RefreshCw,
  Loader2,
  AlertCircle,
  Award,
  FileCheck2,
  PenTool,
  ClipboardCheck,
} from 'lucide-react';
import {
  EssayGradeResult,
  ExamPaper,
  GradeNumber,
  MathTopic,
  StudentProfile,
} from '../types/math';
import { MathRenderer } from './MathRenderer';
import { SocraticPanel } from './SocraticPanel';
import { SimilarQuestionModal } from './SimilarQuestionModal';
import {
  EssayGradeResultView,
  EssayImageAsset,
  EssayInputArea,
  StandaloneEssayGrader,
} from './EssayGradePanel';
import { submitExamReportToFirestore } from '../services/firestoreService';
import { isStaticHostingMode, STANDALONE_AI_UNAVAILABLE_MSG } from '../utils/runtimeEnv';

function launchCelebrationConfetti(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return;
  }
  const colors = ['#1d4ed8', '#0284c7', '#10b981', '#f59e0b', '#ec4899'];
  const particles = Array.from({ length: 90 }, (_, i) => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
    const speed = 6 + Math.random() * 10;
    return {
      x: canvas.width / 2,
      y: canvas.height * 0.6,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 5 + Math.random() * 5,
      color: colors[i % colors.length],
      alpha: 1,
    };
  });
  let frame = 0;
  const tick = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    for (const p of particles) {
      p.vy += 0.25;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= 0.014;
      if (p.alpha > 0) {
        alive = true;
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size * 0.6);
      }
    }
    if (alive && frame++ < 110) {
      requestAnimationFrame(tick);
    } else {
      canvas.remove();
    }
  };
  requestAnimationFrame(tick);
}

interface ExamPracticeTabProps {
  student: StudentProfile;
  grade: GradeNumber;
  chapterTitle: string;
  lessonTitle: string;
  topic: MathTopic;
  customWebhookUrl?: string;
  onUpdateMastery: (topicId: string, topicTitle: string, grade: GradeNumber, score: number) => void;
  onAddXp: (xp: number) => void;
}

type SectionFilter = 'all' | 'A' | 'B' | 'C' | 'D';

function computePartBRawPoints(correctCount: number): number {
  if (correctCount === 1) return 0.1;
  if (correctCount === 2) return 0.25;
  if (correctCount === 3) return 0.5;
  if (correctCount === 4) return 1.0;
  return 0;
}

function normalizeShortAnswer(val: string): string {
  return val.trim().replace(',', '.').replace(/\s+/g, '').toLowerCase();
}

export const ExamPracticeTab: React.FC<ExamPracticeTabProps> = ({
  student,
  grade,
  chapterTitle,
  lessonTitle,
  topic,
  customWebhookUrl,
  onUpdateMastery,
  onAddXp,
}) => {
  const [practiceMode, setPracticeMode] = useState<'exam' | 'essay_studio'>('exam');
  const [exam, setExam] = useState<ExamPaper | null>(null);
  const [loadingExam, setLoadingExam] = useState(false);
  const [examError, setExamError] = useState<string | null>(null);
  const [variationSeed, setVariationSeed] = useState(1);

  // Answers state
  const [answersA, setAnswersA] = useState<Record<string, number>>({});
  const [answersB, setAnswersB] = useState<Record<string, Record<string, boolean | null>>>({});
  const [answersC, setAnswersC] = useState<Record<string, string>>({});
  const [essayTexts, setEssayTexts] = useState<Record<string, string>>({});
  const [essayImages, setEssayImages] = useState<Record<string, EssayImageAsset>>({});
  const [essayGrades, setEssayGrades] = useState<Record<string, EssayGradeResult>>({});
  const [gradingEssayId, setGradingEssayId] = useState<string | null>(null);
  const [essayErrors, setEssayErrors] = useState<Record<string, string>>({});

  // Interactive helpers state
  const [openSocraticId, setOpenSocraticId] = useState<string | null>(null);
  const [openSimilarId, setOpenSimilarId] = useState<string | null>(null);
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>('all');

  // Submission & scoring state
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [scoreReport, setScoreReport] = useState<{
    totalScore: number;
    partAScore: number;
    partACorrect: number;
    partBScore: number;
    partBRaw: number;
    partCScore: number;
    partCCorrect: number;
    partDScore: number;
    wrongIds: string[];
    webhookStatusText: string;
  } | null>(null);

  const topicMastery = student.masteryByTopic[topic.id];
  const isNewExamUnlocked = Boolean(topicMastery?.unlockedNewExam);

  const generateExam = async (nextSeed: number) => {
    setLoadingExam(true);
    setExamError(null);
    setSubmitted(false);
    setScoreReport(null);
    setAnswersA({});
    setAnswersB({});
    setAnswersC({});
    setEssayTexts({});
    setEssayImages({});
    setEssayGrades({});
    setEssayErrors({});
    setOpenSocraticId(null);
    setOpenSimilarId(null);

    if (isStaticHostingMode()) {
      setExamError(STANDALONE_AI_UNAVAILABLE_MSG);
      setLoadingExam(false);
      return;
    }

    try {
      const res = await fetch('/api/exam/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade,
          chapterTitle,
          lessonTitle,
          topicTitle: topic.title,
          topicId: topic.id,
          topicSummary: topic.summary,
          theorems: topic.theorems,
          quickMethods: topic.quickMethods,
          commonMistakes: topic.commonMistakes,
          variationSeed: nextSeed,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Không thể tạo bộ đề 21 câu.');
      setExam(json);
      setVariationSeed(nextSeed);
    } catch (err) {
      setExamError(err instanceof Error ? err.message : 'Lỗi kết nối máy chủ.');
    } finally {
      setLoadingExam(false);
    }
  };

  const clearStaleEssayGrade = (qId: string) => {
    setEssayGrades((p) => {
      if (!p[qId]) return p;
      const copy = { ...p };
      delete copy[qId];
      return copy;
    });
  };

  const gradeSingleEssay = async (qId: string): Promise<EssayGradeResult | null> => {
    if (!exam) return null;
    const q = exam.partD.find((item) => item.id === qId);
    if (!q) return null;
    const img = essayImages[qId];
    const txt = essayTexts[qId] || '';
    if (!img && !txt.trim()) {
      setEssayErrors((p) => ({
        ...p,
        [qId]: 'Vui lòng tải ảnh bài làm viết tay hoặc nhập bài giải trước khi chấm.',
      }));
      return null;
    }

    if (isStaticHostingMode()) {
      setEssayErrors((p) => ({
        ...p,
        [qId]: STANDALONE_AI_UNAVAILABLE_MSG,
      }));
      return null;
    }

    setGradingEssayId(qId);
    setEssayErrors((p) => {
      const copy = { ...p };
      delete copy[qId];
      return copy;
    });

    try {
      const res = await fetch('/api/exam/grade-essay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionPrompt: q.prompt,
          referenceSolution: q.referenceSolution,
          gradingRubric: q.gradingRubric,
          topicId: topic.id,
          topicTitle: topic.title,
          studentText: txt,
          imageBase64: img?.dataUrl,
          imageMimeType: img?.mimeType,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không thể chấm bài tự luận.');
      setEssayGrades((p) => ({ ...p, [qId]: data }));
      return data;
    } catch (err) {
      setEssayErrors((p) => ({
        ...p,
        [qId]: err instanceof Error ? err.message : 'Lỗi chấm bài tự luận.',
      }));
      return null;
    } finally {
      setGradingEssayId(null);
    }
  };

  const handleSubmitExam = async () => {
    if (!exam || submitting) return;
    setSubmitting(true);

    try {
      // Grade any Part D items that have content but haven't been graded yet
      const currentEssayGrades = { ...essayGrades };
      for (const q of exam.partD) {
        const hasWork = Boolean(essayImages[q.id] || (essayTexts[q.id] || '').trim());
        if (hasWork && !currentEssayGrades[q.id]) {
          const graded = await gradeSingleEssay(q.id);
          if (graded) currentEssayGrades[q.id] = graded;
        }
      }

      const wrongIds: string[] = [];

      // Part A: 12 questions * 0.25đ = 3.00đ
      let partACorrect = 0;
      exam.partA.forEach((q) => {
        if (answersA[q.id] === q.correctIndex) {
          partACorrect += 1;
        } else {
          wrongIds.push(`Câu A${q.index}`);
        }
      });
      const partAScore = partACorrect * 0.25;

      // Part B: 2 questions, each 0.1/0.25/0.5/1.0 directly (max 2.00đ)
      let partBRaw = 0;
      exam.partB.forEach((q) => {
        const ans = answersB[q.id] || {};
        let rightItems = 0;
        q.items.forEach((it) => {
          if (ans[it.key] === it.isTrue) rightItems += 1;
        });
        const qPts = computePartBRawPoints(rightItems);
        partBRaw += qPts;
        if (rightItems < 4) {
          wrongIds.push(`Câu B${q.index} (${rightItems}/4 ý)`);
        }
      });
      const partBScore = Number(partBRaw.toFixed(2));

      // Part C: 4 questions * 0.50đ = 2.00đ
      let partCCorrect = 0;
      exam.partC.forEach((q) => {
        const userAns = normalizeShortAnswer(answersC[q.id] || '');
        const validSet = new Set([
          normalizeShortAnswer(q.correctAnswer),
          ...q.acceptedForms.map(normalizeShortAnswer),
        ]);
        if (userAns && validSet.has(userAns)) {
          partCCorrect += 1;
        } else {
          wrongIds.push(`Câu C${q.index}`);
        }
      });
      const partCScore = partCCorrect * 0.5;

      // Part D: 3 questions, each up to 1.00đ = 3.00đ
      let partDScore = 0;
      exam.partD.forEach((q) => {
        const g = currentEssayGrades[q.id];
        if (g) {
          const pts = (g.scoreOutOf10 / 10) * 1.0;
          partDScore += pts;
          if (g.scoreOutOf10 < 10) {
            wrongIds.push(`Câu D${q.index} (${g.scoreOutOf10}/10)`);
          }
        } else {
          wrongIds.push(`Câu D${q.index} (chưa làm)`);
        }
      });

      const totalScore = Math.min(
        10,
        Number((partAScore + partBScore + partCScore + partDScore).toFixed(2))
      );

      // Update mastery & XP
      onUpdateMastery(topic.id, topic.title, grade, totalScore);
      const earnedXp = Math.round(totalScore * 20) + (totalScore === 10 ? 500 : 20);
      onAddXp(earnedXp);

      if (totalScore === 10) {
        launchCelebrationConfetti();
      }

      // Save report to Firestore for Admin Dashboard + send POST report to Google Sheets Webhook
      try {
        await submitExamReportToFirestore({
          studentName: student.name,
          studentClass: student.className,
          topicId: topic.id,
          topicTitle: topic.title,
          grade,
          totalScore,
          partAScore: Number(partAScore.toFixed(2)),
          partBScore: Number(partBScore.toFixed(2)),
          partCScore: Number(partCScore.toFixed(2)),
          partDScore: Number(partDScore.toFixed(2)),
          wrongQuestions: wrongIds,
        });
      } catch {
        // Non-blocking: local score & webhook still proceed
      }

      let webhookStatusText = 'Đã lưu vào bảng điểm Quản trị viên & gửi báo cáo về Google Sheet giáo viên.';
      if (isStaticHostingMode()) {
        webhookStatusText = 'Đã lưu kết quả (chế độ tĩnh không gọi Webhook ngoài).';
      } else {
        try {
          const webhookRes = await fetch('/api/report/webhook', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentName: student.name,
            studentClass: student.className,
            topic: `Lớp ${grade} · ${topic.title}`,
            score: totalScore,
            wrongQuestions: wrongIds,
            webhookUrl: customWebhookUrl || undefined,
            details: {
              partAScore: Number(partAScore.toFixed(2)),
              partBScore: Number(partBScore.toFixed(2)),
              partBRawPoints: Number(partBRaw.toFixed(2)),
              partCScore: Number(partCScore.toFixed(2)),
              partDScore: Number(partDScore.toFixed(2)),
              totalQuestions: 21,
              submittedAt: new Date().toISOString(),
            },
          }),
        });
        const wJson = await webhookRes.json();
        if (wJson.forwarded) {
          webhookStatusText = 'Đã đồng bộ bảng điểm Quản trị viên & gửi báo cáo thành công về Webhook Giáo viên.';
        } else {
          webhookStatusText = 'Đã đồng bộ bảng điểm Quản trị viên & gửi POST tới Webhook Giáo viên.';
        }
        } catch {
          webhookStatusText = 'Đã đồng bộ bảng điểm Quản trị viên (lỗi mạng khi gửi Webhook ngoài).';
        }
      }

      setScoreReport({
        totalScore,
        partAScore: Number(partAScore.toFixed(2)),
        partACorrect,
        partBScore: Number(partBScore.toFixed(2)),
        partBRaw: Number(partBRaw.toFixed(2)),
        partCScore: Number(partCScore.toFixed(2)),
        partCCorrect,
        partDScore: Number(partDScore.toFixed(2)),
        wrongIds,
        webhookStatusText,
      });
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetrySameExam = () => {
    setSubmitted(false);
    setScoreReport(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRequestNewExam = () => {
    if (!isNewExamUnlocked) return;
    generateExam(variationSeed + 1);
  };

  const modeSwitcher = (
    <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-blue-100 rounded-xl p-2 shadow-xs">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setPracticeMode('exam')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
            practiceMode === 'exam'
              ? 'bg-blue-700 text-white shadow-xs'
              : 'text-slate-600 hover:bg-blue-50 hover:text-blue-900'
          }`}
        >
          <ClipboardCheck className="w-3.5 h-3.5" />
          Bộ đề 21 câu (Thang 10đ)
        </button>
        <button
          type="button"
          onClick={() => setPracticeMode('essay_studio')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
            practiceMode === 'essay_studio'
              ? 'bg-blue-700 text-white shadow-xs'
              : 'text-slate-600 hover:bg-blue-50 hover:text-blue-900'
          }`}
        >
          <PenTool className="w-3.5 h-3.5" />
          Chấm bài tự luận bằng AI (Tức thì)
        </button>
      </div>
      <span className="text-[11px] text-slate-500 px-2 hidden sm:inline">
        Hỗ trợ đọc ảnh bài giải viết tay & chấm chi tiết từng dòng
      </span>
    </div>
  );

  if (practiceMode === 'essay_studio') {
    return (
      <div className="space-y-4">
        {modeSwitcher}
        <StandaloneEssayGrader
          chapterTitle={chapterTitle}
          lessonTitle={lessonTitle}
          topic={topic}
          onAddXp={onAddXp}
        />
      </div>
    );
  }

  // Pre-start screen
  if (!exam && !loadingExam) {
    return (
      <div className="space-y-4">
        {modeSwitcher}
        <div className="bg-white border border-blue-100 rounded-xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <h3 className="text-xl font-bold text-slate-900">
                Đề luyện tập 21 câu (Thang 10 điểm chuẩn Bộ GD&ĐT)
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Hệ thống AI sẽ biên soạn bộ đề riêng cho bài{' '}
                <span className="font-semibold text-blue-800">
                  <MathRenderer content={topic.title} />
                </span>
                , tự động chấm điểm tổng 10.00, gợi ý Socratic từng bước và chấm ảnh bài giải viết tay.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setPracticeMode('essay_studio')}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 font-semibold text-sm hover:bg-blue-100 transition-colors whitespace-nowrap"
              >
                <PenTool className="w-4 h-4" />
                Chấm tự luận AI ngay
              </button>
              <button
                type="button"
                onClick={() => generateExam(variationSeed)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-700 text-white font-semibold text-sm hover:bg-blue-800 shadow-sm transition-colors whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                Bắt đầu làm bài
              </button>
            </div>
          </div>

          {examError && (
            <div className="flex items-start gap-2.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-4 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
              <div>
                <p className="font-semibold">Không thể tạo đề thi</p>
                <p className="mt-0.5">{examError}</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            <StructureCard
              code="Phần A"
              title="Trắc nghiệm 4 lựa chọn"
              detail="12 câu · Mức độ Biết"
              points="3.00 điểm (0.25đ/câu)"
            />
            <StructureCard
              code="Phần B"
              title="Trắc nghiệm Đúng / Sai"
              detail="2 câu × 4 ý · Biết & Hiểu"
              points="2.00 điểm (1.00đ/câu)"
            />
            <StructureCard
              code="Phần C"
              title="Trả lời ngắn"
              detail="4 câu · Hiểu & Vận dụng"
              points="2.00 điểm (0.50đ/câu)"
            />
            <StructureCard
              code="Phần D"
              title="Tự luận viết tay"
              detail="3 câu · Vận dụng (AI chấm)"
              points="3.00 điểm (1.00đ/câu)"
            />
          </div>
        </div>
      </div>
    );
  }

  if (loadingExam) {
    return (
      <div className="space-y-4">
        {modeSwitcher}
        <div className="bg-white border border-blue-100 rounded-xl p-10 text-center space-y-4">
          <Loader2 className="w-9 h-9 text-blue-700 animate-spin mx-auto" />
          <div className="space-y-1">
            <h4 className="text-base font-bold text-slate-900">
              Đang biên soạn bộ đề 21 câu (10 điểm) theo chuẩn SGK Kết nối tri thức...
            </h4>
            <p className="text-sm text-slate-500">
              Đang tổng hợp 12 câu Phần A (Biết), 2 câu Đúng/Sai Phần B (Biết & Hiểu), 4 câu Phần C (Hiểu & Vận dụng) và 3 câu Tự luận Phần D (Vận dụng).
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!exam) return null;

  const answeredCountA = Object.keys(answersA).length;
  const answeredCountB = exam.partB.filter((q) => {
    const a = answersB[q.id];
    return a && ['a', 'b', 'c', 'd'].every((k) => a[k] === true || a[k] === false);
  }).length;
  const answeredCountC = exam.partC.filter((q) => (answersC[q.id] || '').trim().length > 0).length;
  const answeredCountD = exam.partD.filter(
    (q) => Boolean(essayImages[q.id] || (essayTexts[q.id] || '').trim())
  ).length;
  const totalCompleted = answeredCountA + answeredCountB + answeredCountC + answeredCountD;

  return (
    <div className="space-y-6">
      {modeSwitcher}
      {/* Top Exam Action & Lock Rule Bar */}
      <div className="bg-white border border-blue-100 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-blue-800">Đề số #{exam.variationSeed}</span>
            <span aria-hidden="true">·</span>
            <span>21 câu · Tổng 10.00 điểm</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">Đã hoàn thành: {totalCompleted}/21 câu</span>
          </div>
          <p className="text-sm font-semibold text-slate-900">
            <MathRenderer content={exam.topicTitle} />
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Quy tắc Đạt 10/10 mới được đổi đề */}
          <div className="relative group">
            <button
              type="button"
              onClick={handleRequestNewExam}
              disabled={!isNewExamUnlocked}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                isNewExamUnlocked
                  ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                  : 'bg-slate-100 text-slate-500 border-slate-200 cursor-not-allowed'
              }`}
              title={
                isNewExamUnlocked
                  ? 'Bạn đã đạt 10/10! Bấm để sinh đề thử thách mới.'
                  : 'Đạt điểm tối đa 10/10 để mở khóa đề thử thách mới'
              }
            >
              {isNewExamUnlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              Đổi đề mới
            </button>
          </div>

          {!isNewExamUnlocked && (
            <span className="text-xs text-amber-700 font-medium">
              Đạt điểm tối đa 10/10 để mở khóa đề thử thách mới
            </span>
          )}

          {submitted && (
            <button
              type="button"
              onClick={handleRetrySameExam}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Làm lại đề này
            </button>
          )}
        </div>
      </div>

      {/* Score & Mastery Summary Banner after Submission */}
      {submitted && scoreReport && (
        <div
          className={`rounded-xl border p-5 sm:p-6 space-y-4 ${
            scoreReport.totalScore === 10
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-blue-50/70 border-blue-200'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Award
                  className={`w-6 h-6 ${
                    scoreReport.totalScore === 10 ? 'text-emerald-600' : 'text-blue-700'
                  }`}
                />
                <h4 className="text-lg font-bold text-slate-900">
                  {scoreReport.totalScore === 10
                    ? 'Xuất sắc! Bạn đã đạt trọn vẹn 10.00 / 10 điểm!'
                    : 'Kết quả bài làm — Tiếp tục hoàn thiện để đạt 10/10'}
                </h4>
              </div>
              <p className="text-sm text-slate-700">
                {scoreReport.totalScore === 10
                  ? 'Nút "Đổi đề mới" đã được mở khóa và bạn nhận thêm +500 XP thưởng chinh phục!'
                  : 'Hãy xem giải thích ở các câu chưa đúng, luyện câu tương tự và bấm "Làm lại đề này" để đạt 10/10.'}
              </p>
            </div>

            <div className="bg-white border border-blue-100 rounded-xl px-5 py-3 text-center shrink-0">
              <div className="text-xs text-slate-500 font-medium">Tổng điểm quy đổi</div>
              <div className="text-3xl font-extrabold font-mono-num text-blue-700">
                {scoreReport.totalScore.toFixed(2)}
                <span className="text-base font-semibold text-slate-400"> / 10</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="bg-white border border-slate-200 rounded-lg p-3">
              <div className="text-slate-500">Phần A (12 câu × 0.25đ)</div>
              <div className="font-mono-num text-sm font-bold text-slate-900 mt-0.5">
                {scoreReport.partAScore.toFixed(2)} / 3.00đ ({scoreReport.partACorrect}/12 câu)
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-3">
              <div className="text-slate-500">Phần B (2 câu Đúng/Sai)</div>
              <div className="font-mono-num text-sm font-bold text-slate-900 mt-0.5">
                {scoreReport.partBScore.toFixed(2)} / 2.00đ
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-3">
              <div className="text-slate-500">Phần C (4 câu × 0.50đ)</div>
              <div className="font-mono-num text-sm font-bold text-slate-900 mt-0.5">
                {scoreReport.partCScore.toFixed(2)} / 2.00đ ({scoreReport.partCCorrect}/4 câu)
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-3">
              <div className="text-slate-500">Phần D (3 câu × 1.00đ)</div>
              <div className="font-mono-num text-sm font-bold text-slate-900 mt-0.5">
                {scoreReport.partDScore.toFixed(2)} / 3.00đ
              </div>
            </div>
          </div>

          {/* Mastery Progress Bar */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>
                Mức độ thành thạo dạng bài: <MathRenderer content={topic.title} />
              </span>
              <span className="font-mono-num text-blue-700">
                {Math.round((topicMastery?.bestScore ?? scoreReport.totalScore) * 10)}%
              </span>
            </div>
            <div className="h-2.5 w-full bg-white rounded-full overflow-hidden border border-blue-200">
              <div
                className={`h-full transition-all duration-500 ${
                  scoreReport.totalScore === 10 ? 'bg-emerald-500' : 'bg-blue-600'
                }`}
                style={{
                  width: `${Math.min(100, Math.round((topicMastery?.bestScore ?? scoreReport.totalScore) * 10))}%`,
                }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600 pt-1">
            <FileCheck2 className="w-4 h-4 text-blue-700 shrink-0" />
            <span>{scoreReport.webhookStatusText}</span>
          </div>
        </div>
      )}

      {/* Section Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
        {(
          [
            ['all', 'Tất cả (21 câu)'],
            ['A', `Phần A (${answeredCountA}/12)`],
            ['B', `Phần B (${answeredCountB}/2)`],
            ['C', `Phần C (${answeredCountC}/4)`],
            ['D', `Phần D (${answeredCountD}/3)`],
          ] as Array<[SectionFilter, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSectionFilter(key)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              sectionFilter === key
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* PART A */}
      {(sectionFilter === 'all' || sectionFilter === 'A') && (
        <section className="space-y-4">
          <div className="border-b border-blue-100 pb-2">
            <h4 className="text-base font-bold text-blue-950">
              Phần A. Trắc nghiệm nhiều phương án lựa chọn (12 câu × 0.25đ = 3.00 điểm)
            </h4>
            <p className="text-xs text-slate-500">Mức độ Biết · Chọn 1 đáp án đúng nhất.</p>
          </div>

          {exam.partA.map((q) => {
            const chosen = answersA[q.id];
            const isRight = submitted && chosen === q.correctIndex;
            const isWrong = submitted && chosen !== q.correctIndex;

            return (
              <div key={q.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono-num font-bold text-blue-700">Câu A{q.index}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.level}</span>
                    {submitted && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className={`font-semibold inline-flex items-center gap-1 ${isRight ? 'text-emerald-700' : 'text-rose-700'}`}>
                          {isRight ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                          {isRight ? 'Đúng (+0.25đ)' : 'Chưa đúng'}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setOpenSocraticId((cur) => (cur === q.id ? null : q.id))}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors whitespace-nowrap"
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      Gợi ý từng bước
                    </button>
                    {isWrong && (
                      <button
                        type="button"
                        onClick={() => setOpenSimilarId((cur) => (cur === q.id ? null : q.id))}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 transition-colors whitespace-nowrap"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Luyện câu tương tự
                      </button>
                    )}
                  </div>
                </div>

                <div className="text-sm text-slate-900 font-medium">
                  <MathRenderer content={q.prompt} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, idx) => {
                    const letter = ['A', 'B', 'C', 'D'][idx];
                    const selected = chosen === idx;
                    const showRight = submitted && idx === q.correctIndex;
                    const showWrong = submitted && selected && idx !== q.correctIndex;

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswersA((p) => ({ ...p, [q.id]: idx }))}
                        className={`text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors flex items-start gap-2.5 ${
                          showRight
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                            : showWrong
                            ? 'bg-rose-50 border-rose-400 text-rose-950'
                            : selected
                            ? 'bg-blue-50 border-blue-600 text-blue-950 font-medium'
                            : 'bg-slate-50/50 border-slate-200 hover:border-blue-300 hover:bg-white'
                        }`}
                      >
                        <span className="font-mono-num font-bold text-blue-700 shrink-0">{letter}.</span>
                        <MathRenderer content={opt} />
                      </button>
                    );
                  })}
                </div>

                {openSocraticId === q.id && (
                  <SocraticPanel
                    questionPrompt={q.prompt}
                    topicId={topic.id}
                    topicTitle={topic.title}
                    onClose={() => setOpenSocraticId(null)}
                    onXpEarn={onAddXp}
                  />
                )}

                {submitted && (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs text-slate-700">
                    <p className="font-semibold text-slate-900 mb-1">
                      Đáp án đúng: {['A', 'B', 'C', 'D'][q.correctIndex]} · Lời giải:
                    </p>
                    <MathRenderer content={q.explanation} />
                  </div>
                )}

                {openSimilarId === q.id && (
                  <SimilarQuestionModal
                    topicId={topic.id}
                    topicTitle={topic.title}
                    grade={grade}
                    originalQuestion={q.prompt}
                    questionType="mcq"
                    onClose={() => setOpenSimilarId(null)}
                    onMastered={() => onAddXp(30)}
                  />
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* PART B */}
      {(sectionFilter === 'all' || sectionFilter === 'B') && (
        <section className="space-y-4">
          <div className="border-b border-blue-100 pb-2">
            <h4 className="text-base font-bold text-blue-950">
              Phần B. Trắc nghiệm Đúng / Sai tương tác (2 câu × 1.00đ = 2.00 điểm)
            </h4>
            <p className="text-xs text-slate-500">
              Mức độ Biết và Hiểu · Mỗi câu gồm 4 ý a, b, c, d. Thang điểm Bộ GD&ĐT: Đúng 1 ý = 0.10đ · 2 ý = 0.25đ · 3 ý = 0.50đ · 4 ý = 1.00đ.
            </p>
          </div>

          {exam.partB.map((q) => {
            const ans = answersB[q.id] || {};
            let rightCount = 0;
            q.items.forEach((it) => {
              if (ans[it.key] === it.isTrue) rightCount += 1;
            });
            const rawPts = computePartBRawPoints(rightCount);
            const isWrong = submitted && rightCount < 4;

            return (
              <div key={q.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono-num font-bold text-blue-700">Câu B{q.index}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.level}</span>
                    {submitted && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className={`font-semibold ${rightCount === 4 ? 'text-emerald-700' : 'text-amber-700'}`}>
                          Đúng {rightCount}/4 ý (+{rawPts.toFixed(2)}đ)
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setOpenSocraticId((cur) => (cur === q.id ? null : q.id))}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors whitespace-nowrap"
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      Gợi ý từng bước
                    </button>
                    {isWrong && (
                      <button
                        type="button"
                        onClick={() => setOpenSimilarId((cur) => (cur === q.id ? null : q.id))}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 transition-colors whitespace-nowrap"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Luyện câu tương tự
                      </button>
                    )}
                  </div>
                </div>

                <div className="text-sm text-slate-900 font-medium">
                  <MathRenderer content={q.prompt} />
                </div>

                <div className="space-y-2">
                  {q.items.map((item) => {
                    const picked = ans[item.key];
                    const itemCorrect = submitted && picked === item.isTrue;
                    const itemWrong = submitted && picked !== item.isTrue;
                    return (
                      <div
                        key={item.key}
                        className={`rounded-lg border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm ${
                          itemCorrect
                            ? 'bg-emerald-50/70 border-emerald-300'
                            : itemWrong
                            ? 'bg-rose-50/70 border-rose-300'
                            : 'bg-slate-50/50 border-slate-200'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <span className="font-mono-num font-bold text-blue-700 shrink-0">{item.key})</span>
                          <MathRenderer content={item.statement} />
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={submitted}
                            onClick={() =>
                              setAnswersB((p) => ({
                                ...p,
                                [q.id]: { ...(p[q.id] || {}), [item.key]: true },
                              }))
                            }
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                              picked === true
                                ? 'bg-blue-700 text-white border-blue-700'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                            }`}
                          >
                            Đúng
                          </button>
                          <button
                            type="button"
                            disabled={submitted}
                            onClick={() =>
                              setAnswersB((p) => ({
                                ...p,
                                [q.id]: { ...(p[q.id] || {}), [item.key]: false },
                              }))
                            }
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                              picked === false
                                ? 'bg-blue-700 text-white border-blue-700'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                            }`}
                          >
                            Sai
                          </button>
                          {submitted && (
                            <span className="text-xs font-semibold text-slate-600 ml-1">
                              (Đáp án: {item.isTrue ? 'Đúng' : 'Sai'})
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {openSocraticId === q.id && (
                  <SocraticPanel
                    questionPrompt={`${q.prompt}\n${q.items.map((i) => `${i.key}) ${i.statement}`).join('\n')}`}
                    topicId={topic.id}
                    topicTitle={topic.title}
                    onClose={() => setOpenSocraticId(null)}
                    onXpEarn={onAddXp}
                  />
                )}

                {submitted && (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs text-slate-700">
                    <p className="font-semibold text-slate-900 mb-1">Giải thích chi tiết 4 mệnh đề:</p>
                    <MathRenderer content={q.explanation} />
                  </div>
                )}

                {openSimilarId === q.id && (
                  <SimilarQuestionModal
                    topicId={topic.id}
                    topicTitle={topic.title}
                    grade={grade}
                    originalQuestion={`${q.prompt}\n${q.items.map((i) => `${i.key}) ${i.statement}`).join('\n')}`}
                    questionType="truefalse"
                    onClose={() => setOpenSimilarId(null)}
                    onMastered={() => onAddXp(30)}
                  />
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* PART C */}
      {(sectionFilter === 'all' || sectionFilter === 'C') && (
        <section className="space-y-4">
          <div className="border-b border-blue-100 pb-2">
            <h4 className="text-base font-bold text-blue-950">
              Phần C. Trắc nghiệm trả lời ngắn tương tác (4 câu × 0.50đ = 2.00 điểm)
            </h4>
            <p className="text-xs text-slate-500">Mức độ Hiểu và Vận dụng · Nhập đáp án số chính xác (vd: -3, 2.5 hoặc 3/4).</p>
          </div>

          {exam.partC.map((q) => {
            const val = answersC[q.id] || '';
            const validSet = new Set([
              normalizeShortAnswer(q.correctAnswer),
              ...q.acceptedForms.map(normalizeShortAnswer),
            ]);
            const isRight = submitted && Boolean(normalizeShortAnswer(val)) && validSet.has(normalizeShortAnswer(val));
            const isWrong = submitted && !isRight;

            return (
              <div key={q.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono-num font-bold text-blue-700">Câu C{q.index}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.level}</span>
                    {submitted && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className={`font-semibold inline-flex items-center gap-1 ${isRight ? 'text-emerald-700' : 'text-rose-700'}`}>
                          {isRight ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                          {isRight ? (
                            'Đúng (+0.50đ)'
                          ) : (
                            <>
                              Chưa đúng (Đáp số: <MathRenderer content={q.correctAnswer} />)
                            </>
                          )}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setOpenSocraticId((cur) => (cur === q.id ? null : q.id))}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors whitespace-nowrap"
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      Gợi ý từng bước
                    </button>
                    {isWrong && (
                      <button
                        type="button"
                        onClick={() => setOpenSimilarId((cur) => (cur === q.id ? null : q.id))}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 transition-colors whitespace-nowrap"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Luyện câu tương tự
                      </button>
                    )}
                  </div>
                </div>

                <div className="text-sm text-slate-900 font-medium">
                  <MathRenderer content={q.prompt} />
                </div>

                <div className="flex items-center gap-3 max-w-md">
                  <label className="text-xs font-semibold text-slate-600 shrink-0">Đáp số:</label>
                  <input
                    type="text"
                    disabled={submitted}
                    value={val}
                    onChange={(e) => setAnswersC((p) => ({ ...p, [q.id]: e.target.value }))}
                    placeholder="Nhập kết quả..."
                    className={`flex-1 rounded-lg border px-3.5 py-2 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      isRight
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                        : isWrong
                        ? 'bg-rose-50 border-rose-400 text-rose-950'
                        : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                  {q.unit && (
                    <span className="text-xs text-slate-500">
                      <MathRenderer content={q.unit} />
                    </span>
                  )}
                </div>

                {openSocraticId === q.id && (
                  <SocraticPanel
                    questionPrompt={q.prompt}
                    topicId={topic.id}
                    topicTitle={topic.title}
                    onClose={() => setOpenSocraticId(null)}
                    onXpEarn={onAddXp}
                  />
                )}

                {submitted && (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs text-slate-700">
                    <p className="font-semibold text-slate-900 mb-1">
                      Đáp số chuẩn:{' '}
                      <span className="font-mono-num text-blue-700">
                        <MathRenderer content={q.correctAnswer} />
                      </span>{' '}
                      · Hướng dẫn giải:
                    </p>
                    <MathRenderer content={q.explanation} />
                  </div>
                )}

                {openSimilarId === q.id && (
                  <SimilarQuestionModal
                    topicId={topic.id}
                    topicTitle={topic.title}
                    grade={grade}
                    originalQuestion={q.prompt}
                    questionType="short"
                    onClose={() => setOpenSimilarId(null)}
                    onMastered={() => onAddXp(30)}
                  />
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* PART D */}
      {(sectionFilter === 'all' || sectionFilter === 'D') && (
        <section className="space-y-4">
          <div className="border-b border-blue-100 pb-2">
            <h4 className="text-base font-bold text-blue-950">
              Phần D. Tự luận trình bày bài giải (3 câu × 1.00đ = 3.00 điểm)
            </h4>
            <p className="text-xs text-slate-500">
              Mức độ Vận dụng · Làm bài ra giấy rồi bấm "Tải ảnh bài làm viết tay" — AI đọc chữ viết tay, chỉ rõ đúng/sai từng dòng và chấm điểm.
            </p>
          </div>

          {exam.partD.map((q) => {
            const img = essayImages[q.id];
            const gradeRes = essayGrades[q.id];
            const isGrading = gradingEssayId === q.id;
            const errText = essayErrors[q.id];
            const isWrong = submitted && (!gradeRes || gradeRes.scoreOutOf10 < 10);

            return (
              <div key={q.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono-num font-bold text-blue-700">Câu D{q.index}</span>
                    <span aria-hidden="true">·</span>
                    <span>Tự luận Vận dụng</span>
                    {gradeRes && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className={`font-semibold ${gradeRes.scoreOutOf10 >= 8 ? 'text-emerald-700' : 'text-amber-700'}`}>
                          Điểm AI: {((gradeRes.scoreOutOf10 / 10) * 1.0).toFixed(2)}/1.00đ ({gradeRes.scoreOutOf10}/10)
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setOpenSocraticId((cur) => (cur === q.id ? null : q.id))}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors whitespace-nowrap"
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      Gợi ý từng bước
                    </button>
                    {isWrong && (
                      <button
                        type="button"
                        onClick={() => setOpenSimilarId((cur) => (cur === q.id ? null : q.id))}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 transition-colors whitespace-nowrap"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Luyện câu tương tự
                      </button>
                    )}
                  </div>
                </div>

                <div className="text-sm text-slate-900 font-medium">
                  <MathRenderer content={q.prompt} />
                </div>

                <EssayInputArea
                  image={img}
                  text={essayTexts[q.id] || ''}
                  isGrading={isGrading}
                  errorText={errText}
                  disabled={submitted}
                  onImageChange={(nextImg) => {
                    setEssayImages((p) => {
                      const copy = { ...p };
                      if (nextImg) copy[q.id] = nextImg;
                      else delete copy[q.id];
                      return copy;
                    });
                    clearStaleEssayGrade(q.id);
                  }}
                  onTextChange={(val) => {
                    setEssayTexts((p) => ({ ...p, [q.id]: val }));
                    clearStaleEssayGrade(q.id);
                  }}
                  onError={(msg) =>
                    setEssayErrors((p) => {
                      const copy = { ...p };
                      if (msg) copy[q.id] = msg;
                      else delete copy[q.id];
                      return copy;
                    })
                  }
                  onGrade={() => gradeSingleEssay(q.id)}
                />

                {gradeRes && <EssayGradeResultView result={gradeRes} showConverted1Pt />}

                {openSocraticId === q.id && (
                  <SocraticPanel
                    questionPrompt={q.prompt}
                    topicId={topic.id}
                    topicTitle={topic.title}
                    onClose={() => setOpenSocraticId(null)}
                    onXpEarn={onAddXp}
                  />
                )}

                {submitted && (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs text-slate-700 space-y-2">
                    <p className="font-semibold text-slate-900">Lời giải chuẩn tham khảo:</p>
                    <MathRenderer content={q.referenceSolution} />
                    <div className="text-slate-500 pt-1 border-t border-slate-200">
                      <strong>Biểu điểm:</strong> <MathRenderer content={q.gradingRubric} />
                    </div>
                  </div>
                )}

                {openSimilarId === q.id && (
                  <SimilarQuestionModal
                    topicId={topic.id}
                    topicTitle={topic.title}
                    grade={grade}
                    originalQuestion={q.prompt}
                    questionType="essay"
                    onClose={() => setOpenSimilarId(null)}
                    onMastered={() => onAddXp(30)}
                  />
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* Submit Exam Footer */}
      {!submitted && (
        <div className="sticky bottom-4 z-10 bg-white/95 backdrop-blur border border-blue-200 rounded-xl p-4 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-600">
            Đã hoàn thành{' '}
            <span className="font-mono-num font-bold text-blue-700">{totalCompleted}/21</span> câu hỏi (tổng 10.00 điểm).
            Bấm Nộp bài để tính tổng điểm và gửi báo cáo về giáo viên.
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmitExam}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 w-full sm:w-auto"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Đang chấm bài & gửi báo cáo...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Nộp bài & Chấm điểm
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

const StructureCard: React.FC<{
  code: string;
  title: string;
  detail: string;
  points: string;
}> = ({ code, title, detail, points }) => (
  <div className="bg-slate-50 border border-blue-100 rounded-xl p-4 space-y-1">
    <div className="text-xs font-mono-num font-bold text-blue-700">{code}</div>
    <div className="text-sm font-bold text-slate-900">{title}</div>
    <div className="text-xs text-slate-600">{detail}</div>
    <div className="text-xs font-semibold text-blue-800 pt-1">{points}</div>
  </div>
);
