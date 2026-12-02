import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Video,
  BookOpen,
  Sliders,
  Calculator,
  ClipboardCheck,
  Flame,
  Trophy,
  Menu,
  X,
  UserCheck,
  TrendingUp,
  ShieldCheck,
  Bell,
  Search,
} from 'lucide-react';
import { CURRICULUM, findTopicById } from './data/curriculum';
import {
  AnnouncementRecord,
  AppSettingsRecord,
  GradeNumber,
  LessonConfigRecord,
  StudentProfile,
} from './types/math';
import { OnboardingModal } from './components/OnboardingModal';
import { CoreKnowledgeTab } from './components/CoreKnowledgeTab';
import { MathRenderer } from './components/MathRenderer';

function getRankInfo(xp: number): {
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

const VideoLectureTab = lazy(() =>
  import('./components/VideoLectureTab').then((m) => ({ default: m.VideoLectureTab }))
);
const MathSimulation = lazy(() =>
  import('./components/MathSimulation').then((m) => ({ default: m.MathSimulation }))
);
const CalculatorGuideTab = lazy(() =>
  import('./components/CalculatorGuideTab').then((m) => ({ default: m.CalculatorGuideTab }))
);
const ExamPracticeTab = lazy(() =>
  import('./components/ExamPracticeTab').then((m) => ({ default: m.ExamPracticeTab }))
);
const MasteryMapModal = lazy(() =>
  import('./components/MasteryMapModal').then((m) => ({ default: m.MasteryMapModal }))
);
const AdminDashboardModal = lazy(() =>
  import('./components/AdminDashboardModal').then((m) => ({ default: m.AdminDashboardModal }))
);
import {
  hashStudentPhone,
  normalizePhoneNumber,
  subscribeActiveAnnouncements,
  subscribeAppSettings,
  subscribeLessonConfigs,
  subscribeStudentPhoneIndex,
} from './services/firestoreService';

type ActiveTab = 'video' | 'knowledge' | 'simulation' | 'calculator' | 'exam';

const STORAGE_KEY = 'toan_10_kntt_profile_v1';

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function loadProfile(): StudentProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StudentProfile;
    if (!parsed.name || !parsed.className) return null;
    return parsed;
  } catch {
    return null;
  }
}

export default function App() {
  const [student, setStudent] = useState<StudentProfile | null>(() => loadProfile());
  const [editingProfile, setEditingProfile] = useState(false);

  const [selectedChapterFilter, setSelectedChapterFilter] = useState<string>('all');
  const [lessonSearchQuery, setLessonSearchQuery] = useState<string>('');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('10-b1-1');
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({
    '10-c1': true,
    '10-c2': false,
    '10-c3': false,
    '10-c4': false,
    '10-c5': false,
    '10-c6': false,
    '10-c7': false,
    '10-c8': false,
    '10-c9': false,
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>('knowledge');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [masteryModalOpen, setMasteryModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [simRewardedTopics, setSimRewardedTopics] = useState<Record<string, boolean>>({});
  const [calcRewardedTopics, setCalcRewardedTopics] = useState<Record<string, boolean>>({});
  const [lessonConfigs, setLessonConfigs] = useState<Record<string, LessonConfigRecord>>({});
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [appSettings, setAppSettings] = useState<AppSettingsRecord | null>(null);
  const [dismissedAnnIds, setDismissedAnnIds] = useState<Record<string, boolean>>({});
  const [phoneBlockedNotice, setPhoneBlockedNotice] = useState<string | null>(null);

  useEffect(() => {
    const unsubLessons = subscribeLessonConfigs(setLessonConfigs, () => {});
    const unsubAnn = subscribeActiveAnnouncements(setAnnouncements, () => {});
    const unsubSettings = subscribeAppSettings(setAppSettings, () => {});
    return () => {
      unsubLessons();
      unsubAnn();
      unsubSettings();
    };
  }, []);

  const studentPhone = student?.phone || '';
  const hasStudent = Boolean(student);
  const requirePhoneLogin = appSettings ? appSettings.requirePhoneLogin !== false : true;

  useEffect(() => {
    if (!requirePhoneLogin) {
      setPhoneBlockedNotice(null);
      return;
    }
    const cleanPhone = normalizePhoneNumber(studentPhone);
    if (!hasStudent || !cleanPhone) {
      return;
    }
    let cancelled = false;
    let unsubIndex: (() => void) | null = null;
    hashStudentPhone(cleanPhone).then((phoneHash) => {
      if (cancelled) return;
      unsubIndex = subscribeStudentPhoneIndex(
        phoneHash,
        (allowed) => {
          if (!allowed) {
            setPhoneBlockedNotice(
              'Số điện thoại của bạn hiện không nằm trong danh sách được phép học hoặc vừa được giáo viên tạm khóa. Vui lòng liên hệ giáo viên hoặc đăng nhập bằng SĐT khác.'
            );
          } else {
            setPhoneBlockedNotice(null);
          }
        },
        () => {}
      );
    });
    return () => {
      cancelled = true;
      if (unsubIndex) unsubIndex();
    };
  }, [requirePhoneLogin, hasStudent, studentPhone]);

  useEffect(() => {
    if (student) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(student));
    }
  }, [student]);

  const handleCompleteOnboarding = (name: string, className: string, phone: string) => {
    const today = getTodayIsoDate();
    setPhoneBlockedNotice(null);
    if (student) {
      setStudent({
        ...student,
        name,
        className,
        phone: phone || student.phone,
      });
      setEditingProfile(false);
      return;
    }

    setStudent({
      name,
      className,
      phone,
      xp: 50,
      streak: 1,
      lastActiveDate: today,
      masteryByTopic: {},
      videoUrlsByTopic: {},
      calculatorVideoUrlsByTopic: {},
    });
    setEditingProfile(false);
  };

  const handleAddXp = (amount: number) => {
    setStudent((prev) => {
      if (!prev) return prev;
      const today = getTodayIsoDate();
      let nextStreak = prev.streak;
      if (prev.lastActiveDate !== today) {
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        nextStreak = prev.lastActiveDate === yesterday ? prev.streak + 1 : 1;
      }
      return {
        ...prev,
        xp: prev.xp + amount,
        streak: nextStreak,
        lastActiveDate: today,
      };
    });
  };

  const handleUpdateMastery = (
    topicId: string,
    topicTitle: string,
    grade: GradeNumber,
    score: number
  ) => {
    setStudent((prev) => {
      if (!prev) return prev;
      const existing = prev.masteryByTopic[topicId];
      const bestScore = existing ? Math.max(existing.bestScore, score) : score;
      const unlockedNewExam = Boolean(existing?.unlockedNewExam || score >= 10);
      return {
        ...prev,
        masteryByTopic: {
          ...prev.masteryByTopic,
          [topicId]: {
            topicId,
            topicTitle,
            grade,
            bestScore,
            attempts: (existing?.attempts || 0) + 1,
            unlockedNewExam,
            lastUpdated: new Date().toISOString(),
          },
        },
      };
    });
  };

  const handleSaveVideoUrl = (topicId: string, url: string) => {
    setStudent((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        videoUrlsByTopic: {
          ...prev.videoUrlsByTopic,
          [topicId]: url,
        },
      };
    });
  };

  const handleSaveCalculatorUrl = (topicId: string, url: string) => {
    setStudent((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        calculatorVideoUrlsByTopic: {
          ...(prev.calculatorVideoUrlsByTopic || {}),
          [topicId]: url,
        },
      };
    });
  };

  const grade10 = CURRICULUM[0];

  const handleSelectTopic = (topicId: string) => {
    const found = findTopicById(topicId);
    if (found) {
      setSelectedTopicId(topicId);
      const ownerChapter = grade10.chapters.find((c) =>
        c.lessons.some((l) => l.topics.some((t) => t.id === topicId))
      );
      if (ownerChapter) {
        setExpandedChapters((p) => ({ ...p, [ownerChapter.id]: true }));
      }
      setMobileMenuOpen(false);
    }
  };

  const needsPhoneVerification = Boolean(
    requirePhoneLogin && (!student?.phone || !normalizePhoneNumber(student.phone))
  );

  if (!student || editingProfile || needsPhoneVerification || Boolean(phoneBlockedNotice)) {
    const notice =
      phoneBlockedNotice ||
      (needsPhoneVerification && student
        ? 'Hệ thống yêu cầu đăng nhập bằng số điện thoại đã đăng ký với quản trị viên. Vui lòng nhập số điện thoại của bạn để tiếp tục học.'
        : null);
    return (
      <>
        <OnboardingModal
          initialName={student?.name}
          initialClass={student?.className}
          initialPhone={student?.phone}
          requirePhoneLogin={requirePhoneLogin}
          noticeMessage={notice}
          onOpenAdmin={() => setAdminModalOpen(true)}
          onComplete={handleCompleteOnboarding}
        />
        {adminModalOpen && (
          <Suspense fallback={null}>
            <AdminDashboardModal
              lessonConfigs={lessonConfigs}
              appSettings={appSettings}
              onClose={() => setAdminModalOpen(false)}
            />
          </Suspense>
        )}
      </>
    );
  }

  const activeData = findTopicById(selectedTopicId) || findTopicById('10-b1-1')!;
  const rank = getRankInfo(student.xp);
  const currentMastery = student.masteryByTopic[activeData.topic.id];
  const currentMasteryPct = currentMastery ? Math.round(currentMastery.bestScore * 10) : 0;
  const totalTopicsCount = grade10.chapters.reduce((sum, c) => sum + c.lessons.length, 0);
  const practicedTopicsCount = Object.keys(student.masteryByTopic).length;

  const normalizedSearch = lessonSearchQuery.trim().toLowerCase();
  const visibleChapters = (
    selectedChapterFilter === 'all'
      ? grade10.chapters
      : grade10.chapters.filter((c) => c.id === selectedChapterFilter)
  )
    .map((chap) => {
      if (!normalizedSearch) return chap;
      const filteredLessons = chap.lessons.filter((l) => {
        const tp = l.topics[0];
        return (
          l.title.toLowerCase().includes(normalizedSearch) ||
          chap.title.toLowerCase().includes(normalizedSearch) ||
          (tp?.title || '').toLowerCase().includes(normalizedSearch)
        );
      });
      return { ...chap, lessons: filteredLessons };
    })
    .filter((chap) => chap.lessons.length > 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white border-b border-blue-100">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Title */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-blue-50 hover:text-blue-700"
              aria-label="Mở mục lục Toán 10"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <span className="text-lg font-extrabold tracking-tight text-blue-800 whitespace-nowrap shrink-0 font-display">
              {appSettings?.schoolName || 'Toán 10 · Kết Nối Tri Thức'}
            </span>
          </div>

          {/* Zone 2: 5 single-line nav links */}
          <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setActiveTab('video')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'video'
                  ? 'text-blue-700 border-blue-700 font-semibold'
                  : 'border-transparent hover:text-blue-700'
              }`}
            >
              Video bài giảng
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('knowledge')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'knowledge'
                  ? 'text-blue-700 border-blue-700 font-semibold'
                  : 'border-transparent hover:text-blue-700'
              }`}
            >
              Kiến thức cơ bản
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('simulation')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'simulation'
                  ? 'text-blue-700 border-blue-700 font-semibold'
                  : 'border-transparent hover:text-blue-700'
              }`}
            >
              Mô phỏng
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('calculator')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'calculator'
                  ? 'text-blue-700 border-blue-700 font-semibold'
                  : 'border-transparent hover:text-blue-700'
              }`}
            >
              Máy tính cầm tay
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('exam')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'exam'
                  ? 'text-blue-700 border-blue-700 font-semibold'
                  : 'border-transparent hover:text-blue-700'
              }`}
            >
              Luyện tập (21 câu)
            </button>
          </nav>

          {/* Zone 3: Primary actions */}
          <div className="shrink-0 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAdminModalOpen(true)}
              title="Đăng nhập Quản trị viên hoặc Bạn quản trị"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-blue-700" />
              Quản trị viên
            </button>
            <button
              type="button"
              onClick={() => setMasteryModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              Bản đồ năng lực
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Gamification & Student Strip */}
      <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-sky-900 text-white border-b border-blue-800/80">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-semibold text-white">
              <UserCheck className="w-4 h-4 text-sky-300" />
              {student.name}
            </span>
            <span className="text-blue-300" aria-hidden="true">·</span>
            <span className="text-blue-100">Lớp {student.className}</span>
            {student.phone && (
              <>
                <span className="text-blue-300" aria-hidden="true">·</span>
                <span className="text-blue-100 font-mono-num">{student.phone}</span>
              </>
            )}
            <span className="text-blue-300 hidden sm:inline" aria-hidden="true">·</span>
            <span className="text-sky-200 hidden sm:inline font-mono-num">
              Đã luyện {practicedTopicsCount}/{totalTopicsCount} bài
            </span>
            <button
              type="button"
              onClick={() => setEditingProfile(true)}
              className="text-sky-300 hover:text-white underline underline-offset-2 ml-1"
            >
              Đổi thông tin
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-300" />
              <span>
                Chuỗi học: <strong className="font-mono-num">{student.streak} ngày</strong>
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Trophy className="w-4 h-4 text-sky-300" />
              <span className="font-semibold text-sky-100">{rank.title}</span>
              <div className="hidden sm:flex items-center gap-1.5">
                <div className="w-20 h-1.5 bg-blue-950/80 rounded-full overflow-hidden border border-blue-700/70">
                  <div
                    className="h-full bg-sky-300 transition-all duration-300"
                    style={{ width: `${rank.progressPercent}%` }}
                  />
                </div>
              </div>
              <span className="font-mono-num font-bold text-white">{student.xp} XP</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Layout: Left Grade 10 Chapter-by-Chapter Sidebar + Right Topic Workspace */}
      <div className="max-w-[1440px] w-full mx-auto flex-1 flex relative">
        <aside
          className={`${
            mobileMenuOpen ? 'fixed inset-y-0 left-0 z-40 block shadow-xl' : 'hidden'
          } lg:static lg:block w-80 shrink-0 bg-white border-r border-blue-100 overflow-y-auto`}
        >
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between lg:hidden pb-2 border-b border-slate-100">
              <span className="text-sm font-bold text-slate-900">Mục lục Toán 10</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-sky-50/70 border border-blue-100 rounded-xl p-3.5 space-y-1">
              <div className="text-xs font-extrabold text-blue-950 font-display">
                Toán Lớp 10 · 9 Chương · 27 Bài học
              </div>
              <div className="text-[11px] text-blue-700 font-medium">
                SGK Kết nối tri thức với cuộc sống
              </div>
            </div>

            {/* Quick Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={lessonSearchQuery}
                onChange={(e) => setLessonSearchQuery(e.target.value)}
                placeholder="Tìm bài học (VD: Parabol, Vectơ...)"
                className="w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {/* Chapter Quick Filter */}
            <div className="space-y-1.5">
              <label htmlFor="chapter-filter" className="text-xs font-semibold text-slate-600 block">
                Lọc theo Chương:
              </label>
              <select
                id="chapter-filter"
                value={selectedChapterFilter}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedChapterFilter(val);
                  if (val !== 'all') {
                    setExpandedChapters((p) => ({ ...p, [val]: true }));
                  }
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="all">Tất cả 9 chương (Chương I – IX)</option>
                {grade10.chapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Separated Chapters -> Individual Lessons */}
            <div className="space-y-2.5">
              {visibleChapters.length === 0 ? (
                <div className="border border-slate-200 rounded-xl p-4 text-center text-xs text-slate-500">
                  Không tìm thấy bài học phù hợp.
                </div>
              ) : (
                visibleChapters.map((chap) => {
                  const isOpen = Boolean(normalizedSearch) || (expandedChapters[chap.id] ?? false);
                  const [chapCode, ...chapNameParts] = chap.title.split(':');
                  const chapName = chapNameParts.join(':').trim();
                  const doneCount = chap.lessons.filter(
                    (l) => l.topics[0] && student.masteryByTopic[l.topics[0].id]
                  ).length;

                  return (
                    <div
                      key={chap.id}
                      className="border border-blue-100 rounded-xl overflow-hidden bg-white"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedChapters((p) => ({ ...p, [chap.id]: !isOpen }))
                        }
                        className={`w-full px-3 py-2.5 flex items-start justify-between gap-2 text-left transition-colors ${
                          isOpen ? 'bg-blue-50/80' : 'bg-slate-50 hover:bg-blue-50/50'
                        }`}
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="text-[11px] font-bold text-blue-700 font-mono-num">
                            {chapCode} · {doneCount}/{chap.lessons.length} bài
                          </div>
                          <div className="text-xs font-bold text-slate-800 leading-snug">
                            {chapName}
                          </div>
                        </div>
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="p-2 space-y-1 border-t border-blue-100 bg-white">
                        {chap.lessons.map((lesson) => {
                          const tp = lesson.topics[0];
                          if (!tp) return null;
                          const isSelected = tp.id === activeData.topic.id;
                          const mastery = student.masteryByTopic[tp.id];
                          const pct = mastery ? Math.round(mastery.bestScore * 10) : 0;
                          const [lessonCode, ...lessonNameParts] = lesson.title.split(':');
                          const lessonName = lessonNameParts.join(':').trim();

                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => handleSelectTopic(tp.id)}
                              className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors flex items-start justify-between gap-2 ${
                                isSelected
                                  ? 'bg-blue-700 text-white'
                                  : 'text-slate-700 hover:bg-blue-50 hover:text-blue-950'
                              }`}
                            >
                              <div className="min-w-0">
                                <div
                                  className={`font-semibold text-[11px] ${
                                    isSelected ? 'text-sky-200' : 'text-blue-700'
                                  }`}
                                >
                                  {lessonCode}
                                </div>
                                <div className="font-medium leading-snug">{lessonName}</div>
                              </div>
                              {mastery && (
                                <span
                                  className={`font-mono-num text-[11px] shrink-0 mt-0.5 ${
                                    isSelected
                                      ? 'text-sky-200 font-bold'
                                      : pct === 100
                                      ? 'text-emerald-600 font-bold'
                                      : 'text-blue-700 font-semibold'
                                  }`}
                                >
                                  {pct}%
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </aside>

        {/* Right Main Content Workspace */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
          {/* Welcome banner & active teacher announcements */}
          {(appSettings?.welcomeBanner ||
            announcements.some(
              (a) =>
                !dismissedAnnIds[a.id] &&
                (!a.targetClass ||
                  a.targetClass.trim().toLowerCase() === student.className.trim().toLowerCase())
            )) && (
            <div className="space-y-2.5">
              {appSettings?.welcomeBanner && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-2.5 text-xs font-medium text-blue-900">
                  {appSettings.welcomeBanner}
                </div>
              )}
              {announcements
                .filter(
                  (a) =>
                    !dismissedAnnIds[a.id] &&
                    (!a.targetClass ||
                      a.targetClass.trim().toLowerCase() === student.className.trim().toLowerCase())
                )
                .slice(0, 2)
                .map((ann) => (
                  <div
                    key={ann.id}
                    className="bg-sky-50 border border-sky-200 rounded-xl p-3.5 flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="flex items-start gap-2.5">
                      <Bell className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <div className="font-bold text-blue-950">{ann.title}</div>
                        <div className="text-slate-700 whitespace-pre-line">{ann.message}</div>
                        {ann.topicId && (
                          <button
                            type="button"
                            onClick={() => handleSelectTopic(ann.topicId)}
                            className="mt-1 inline-flex items-center text-blue-700 font-semibold hover:underline"
                          >
                            Mở bài học được giao →
                          </button>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDismissedAnnIds((p) => ({ ...p, [ann.id]: true }))}
                      className="p-1 text-slate-400 hover:text-slate-700 shrink-0"
                      aria-label="Đóng thông báo"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
            </div>
          )}

          {/* Topic Header & Mastery Progress */}
          <div className="bg-gradient-to-br from-white via-white to-blue-50/50 border border-blue-100 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-blue-700 font-semibold">
                  <span>Toán 10</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeData.chapterTitle}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-600 font-semibold">{activeData.lessonTitle}</span>
                </div>
                <h1
                  className="text-xl sm:text-[26px] font-extrabold text-slate-900 leading-snug tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  <MathRenderer content={activeData.topic.title} />
                </h1>
                <div className="text-sm sm:text-[15px] text-slate-600 max-w-3xl leading-relaxed">
                  <MathRenderer content={activeData.topic.summary} />
                </div>
              </div>

              <div className="lg:w-64 bg-white border border-blue-100 rounded-xl p-4 space-y-2 shrink-0 shadow-2xs">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Độ thành thạo bài học</span>
                  <span className="font-mono-num font-bold text-blue-700">{currentMasteryPct}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden border border-blue-100">
                  <div
                    className={`h-full transition-all duration-300 ${
                      currentMasteryPct === 100 ? 'bg-emerald-500' : 'bg-blue-600'
                    }`}
                    style={{ width: `${currentMasteryPct}%` }}
                  />
                </div>
                <div className="text-[11px] text-slate-500">
                  {currentMastery?.unlockedNewExam
                    ? 'Đã đạt 10/10 · Mở khóa đổi đề mới'
                    : 'Đạt 10/10 ở Phần 5 (Luyện tập) để thành thạo'}
                </div>
              </div>
            </div>

            {/* 5 Clear Topic Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100/90 border border-slate-200/80 rounded-xl w-full xl:w-fit">
              <TabButton
                active={activeTab === 'video'}
                onClick={() => setActiveTab('video')}
                icon={<Video className="w-4 h-4" />}
                label="1. Video bài giảng"
              />
              <TabButton
                active={activeTab === 'knowledge'}
                onClick={() => setActiveTab('knowledge')}
                icon={<BookOpen className="w-4 h-4" />}
                label="2. Kiến thức cơ bản"
              />
              <TabButton
                active={activeTab === 'simulation'}
                onClick={() => setActiveTab('simulation')}
                icon={<Sliders className="w-4 h-4" />}
                label="3. Mô phỏng hình học & Đồ thị"
              />
              <TabButton
                active={activeTab === 'calculator'}
                onClick={() => setActiveTab('calculator')}
                icon={<Calculator className="w-4 h-4" />}
                label="4. Sử dụng máy tính cầm tay"
              />
              <TabButton
                active={activeTab === 'exam'}
                onClick={() => setActiveTab('exam')}
                icon={<ClipboardCheck className="w-4 h-4" />}
                label="5. Luyện tập (21 câu · 10đ)"
              />
            </div>
          </div>

          {/* Active Tab Content */}
          <Suspense
            fallback={
              <div className="bg-white border border-blue-100 rounded-xl p-8 text-center text-xs text-slate-500">
                Đang tải nội dung bài học...
              </div>
            }
          >
            <div>
              {activeTab === 'video' && (
                <VideoLectureTab
                  topic={activeData.topic}
                  savedUrl={student.videoUrlsByTopic[activeData.topic.id] || ''}
                  adminConfig={lessonConfigs[activeData.topic.id]}
                  onSaveUrl={handleSaveVideoUrl}
                />
              )}

              {activeTab === 'knowledge' && (
                <CoreKnowledgeTab topic={activeData.topic} />
              )}

              {activeTab === 'simulation' && (
                <MathSimulation
                  topicId={activeData.topic.id}
                  kind={activeData.topic.simulationKind}
                  title={activeData.topic.simulationTitle}
                  relatedSimulations={activeData.topic.relatedSimulations}
                  onInteract={() => {
                    if (!simRewardedTopics[activeData.topic.id]) {
                      setSimRewardedTopics((p) => ({ ...p, [activeData.topic.id]: true }));
                      handleAddXp(15);
                    }
                  }}
                />
              )}

              {activeTab === 'calculator' && (
                <CalculatorGuideTab
                  topic={activeData.topic}
                  savedUrl={(student.calculatorVideoUrlsByTopic || {})[activeData.topic.id] || ''}
                  onSaveUrl={handleSaveCalculatorUrl}
                  onPracticeSuccess={(topicId) => {
                    if (!calcRewardedTopics[topicId]) {
                      setCalcRewardedTopics((p) => ({ ...p, [topicId]: true }));
                      handleAddXp(15);
                    }
                  }}
                />
              )}

              {activeTab === 'exam' && (
                <ExamPracticeTab
                  key={activeData.topic.id}
                  student={student}
                  grade={10}
                  chapterTitle={activeData.chapterTitle}
                  lessonTitle={activeData.lessonTitle}
                  topic={activeData.topic}
                  customWebhookUrl={appSettings?.webhookUrl}
                  onUpdateMastery={handleUpdateMastery}
                  onAddXp={handleAddXp}
                />
              )}
            </div>
          </Suspense>
        </main>
      </div>

      {masteryModalOpen && (
        <Suspense fallback={null}>
          <MasteryMapModal
            student={student}
            onSelectTopic={handleSelectTopic}
            onClose={() => setMasteryModalOpen(false)}
          />
        </Suspense>
      )}

      {adminModalOpen && (
        <Suspense fallback={null}>
          <AdminDashboardModal
            lessonConfigs={lessonConfigs}
            appSettings={appSettings}
            onClose={() => setAdminModalOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}

const TabButton: React.FC<{
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}> = ({ active, onClick, icon, label }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
      active
        ? 'bg-blue-700 text-white shadow-xs'
        : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);
