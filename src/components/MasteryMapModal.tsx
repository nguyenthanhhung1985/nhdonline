import React from 'react';
import { Award, TrendingUp, ArrowRight, X, Unlock, Lock } from 'lucide-react';
import { CURRICULUM, getAllTopics } from '../data/curriculum';
import { StudentProfile } from '../types/math';
import { MathRenderer } from './MathRenderer';

interface MasteryMapModalProps {
  student: StudentProfile;
  onSelectTopic: (topicId: string) => void;
  onClose: () => void;
}

export function getRankInfo(xp: number): {
  title: string;
  nextTitle: string | null;
  progressPercent: number;
} {
  if (xp >= 1500) {
    return { title: 'Bậc thầy Toán học', nextTitle: null, progressPercent: 100 };
  }
  if (xp >= 500) {
    return {
      title: 'Chuyên gia Giải toán',
      nextTitle: 'Bậc thầy Toán học (1,500 XP)',
      progressPercent: Math.round(((xp - 500) / 1000) * 100),
    };
  }
  return {
    title: 'Tập sự Toán học',
    nextTitle: 'Chuyên gia Giải toán (500 XP)',
    progressPercent: Math.round((xp / 500) * 100),
  };
}

export const MasteryMapModal: React.FC<MasteryMapModalProps> = ({
  student,
  onSelectTopic,
  onClose,
}) => {
  const allTopics = getAllTopics();
  const chapters = CURRICULUM[0]?.chapters || [];
  const rank = getRankInfo(student.xp);

  const practicedCount = allTopics.filter((t) => student.masteryByTopic[t.topic.id]).length;
  const unlockedCount = allTopics.filter((t) => student.masteryByTopic[t.topic.id]?.unlockedNewExam).length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-blue-100 rounded-2xl w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <TrendingUp className="w-5 h-5 text-blue-700" />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Bản đồ lỗ hổng & Tiến độ Toán 10
              </h3>
              <p className="text-xs text-slate-500">
                {student.name} · Lớp {student.className} · {practicedCount}/{allTopics.length} bài đã luyện · {unlockedCount} bài đạt 10/10
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
            aria-label="Đóng bản đồ năng lực"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Rank & XP Summary */}
          <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-blue-700 text-white flex items-center justify-center shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs text-blue-700 font-semibold">Danh hiệu hiện tại</div>
                <div className="text-base font-bold text-slate-900">{rank.title}</div>
                {rank.nextTitle && (
                  <div className="text-xs text-slate-600">Tiếp theo: {rank.nextTitle}</div>
                )}
              </div>
            </div>
            <div className="sm:w-64 space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Kinh nghiệm (XP)</span>
                <span className="font-mono-num text-blue-700">{student.xp} XP</span>
              </div>
              <div className="h-2 bg-white rounded-full overflow-hidden border border-blue-200">
                <div
                  className="h-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${rank.progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Mastery Grouped by Individual Chapter */}
          <div className="space-y-5">
            {chapters.map((chapter) => (
              <div key={chapter.id} className="space-y-2.5">
                <h4 className="text-sm font-bold text-blue-950 border-b border-blue-100 pb-1.5">
                  {chapter.title}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {chapter.lessons.flatMap((lesson) =>
                    lesson.topics.map((tp) => {
                      const m = student.masteryByTopic[tp.id];
                      const pct = m ? Math.round(m.bestScore * 10) : 0;
                      const statusLabel = !m
                        ? 'Chưa luyện'
                        : pct === 100
                        ? 'Thành thạo 10/10'
                        : pct >= 70
                        ? 'Khá tốt'
                        : 'Cần củng cố';

                      return (
                        <div
                          key={tp.id}
                          className="border border-slate-200 rounded-xl p-3.5 space-y-2 bg-white hover:border-blue-300 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-0.5 min-w-0">
                              <div className="text-[11px] font-semibold text-blue-700">
                                {lesson.title}
                              </div>
                              <div className="text-xs font-medium text-slate-700 line-clamp-2">
                                <MathRenderer content={tp.title} />
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                onSelectTopic(tp.id);
                                onClose();
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 shrink-0"
                            >
                              Học bài
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-slate-600 inline-flex items-center gap-1">
                                {m?.unlockedNewExam ? (
                                  <Unlock className="w-3 h-3 text-emerald-600" />
                                ) : (
                                  <Lock className="w-3 h-3 text-slate-400" />
                                )}
                                {statusLabel}
                              </span>
                              <span className="font-mono-num font-bold text-slate-900">{pct}%</span>
                            </div>
                            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full transition-all ${
                                  pct === 100
                                    ? 'bg-emerald-500'
                                    : pct >= 70
                                    ? 'bg-blue-600'
                                    : pct > 0
                                    ? 'bg-amber-500'
                                    : 'bg-slate-200'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
