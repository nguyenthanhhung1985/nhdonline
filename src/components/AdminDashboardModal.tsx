import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  AlertCircle,
  BarChart3,
  Bell,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Unlock,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  Video,
  X,
} from 'lucide-react';
import { CURRICULUM } from '../data/curriculum';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  checkIsAdminUser,
  signInAdminWithGoogle,
  signOutAdmin,
} from '../firebase';
import {
  addAdminAccount,
  batchUpsertStudentPhones,
  deleteAdminAccount,
  deleteAdminInvite,
  deleteAnnouncement,
  deleteExamReport,
  deleteLessonConfig,
  deleteStudentPhone,
  normalizePhoneNumber,
  saveAnnouncement,
  saveAppSettings,
  setRequirePhoneLoginSetting,
  subscribeAdminAccounts,
  subscribeAdminInvites,
  subscribeAllAnnouncementsAdmin,
  subscribeExamReportsAdmin,
  subscribeStudentPhonesAdmin,
  toggleAdminInviteActive,
  toggleAnnouncementActive,
  toggleStudentPhoneActive,
  upsertAdminInvite,
  upsertLessonConfig,
  upsertStudentPhone,
} from '../services/firestoreService';
import {
  AdminAccountRecord,
  AdminInviteRecord,
  AnnouncementRecord,
  AppSettingsRecord,
  ExamReportRecord,
  LessonConfigRecord,
  StudentPhoneRecord,
} from '../types/math';
import { MathRenderer } from './MathRenderer';
import {
  isStandaloneFileMode,
  supportsStandaloneExport,
} from '../utils/runtimeEnv';

interface AdminDashboardModalProps {
  lessonConfigs: Record<string, LessonConfigRecord>;
  appSettings: AppSettingsRecord | null;
  onClose: () => void;
}

type AdminTab = 'reports' | 'phones' | 'videos' | 'announcements' | 'settings';

interface ParsedBatchPhoneEntry {
  phone: string;
  studentName: string;
  className: string;
  note: string;
}

function parseStudentPhoneLines(rawText: string): {
  valid: ParsedBatchPhoneEntry[];
  invalidLines: string[];
} {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const unique = new Map<string, ParsedBatchPhoneEntry>();
  const invalidLines: string[] = [];

  for (const line of lines) {
    const parts = line
      .split(/[\t,;|]+/)
      .map((p) => p.trim().replace(/^["']|["']$/g, ''))
      .filter(Boolean);

    let phoneIdx = -1;
    let normalized = '';
    for (let i = 0; i < parts.length; i++) {
      const candidate = normalizePhoneNumber(parts[i]);
      if (candidate && candidate.length >= 9 && candidate.length <= 12) {
        phoneIdx = i;
        normalized = candidate;
        break;
      }
    }

    // Also try space-separated "0912345678 Nguyen Van A 10A1"
    if (!normalized) {
      const match = line.match(/(\+?84|0)[\d.\-\s]{8,14}/);
      if (match) {
        const candidate = normalizePhoneNumber(match[0]);
        if (candidate && candidate.length >= 9 && candidate.length <= 12) {
          normalized = candidate;
          const remainder = line.replace(match[0], '').replace(/^[\s\-–,;:|]+|[\s\-–,;:|]+$/g, '').trim();
          const remParts = remainder.split(/[\t,;|]+/).map((p) => p.trim()).filter(Boolean);
          unique.set(normalized, {
            phone: normalized,
            studentName: remParts[0] || 'Học sinh',
            className: remParts[1] || '',
            note: remParts[2] || '',
          });
          continue;
        }
      }
      // Skip obvious header lines silently if they contain header keywords
      const lower = line.toLowerCase();
      if (lower.includes('sđt') || lower.includes('điện thoại') || lower.includes('phone')) {
        continue;
      }
      invalidLines.push(line);
      continue;
    }

    const otherParts = parts.filter((_, idx) => idx !== phoneIdx);
    // Drop pure STT numeric column like "1", "2" at start
    const meaningfulParts =
      otherParts.length > 1 && /^\d{1,4}$/.test(otherParts[0]) ? otherParts.slice(1) : otherParts;

    let studentName = 'Học sinh';
    let className = '';
    let note = '';

    if (meaningfulParts.length === 1) {
      if (/^1[0-2][a-zA-Z]\d*$/i.test(meaningfulParts[0])) {
        className = meaningfulParts[0];
      } else {
        studentName = meaningfulParts[0];
      }
    } else if (meaningfulParts.length >= 2) {
      studentName = meaningfulParts[0] || 'Học sinh';
      className = meaningfulParts[1] || '';
      note = meaningfulParts.slice(2).join(' · ');
    }

    unique.set(normalized, {
      phone: normalized,
      studentName,
      className,
      note,
    });
  }

  return {
    valid: Array.from(unique.values()),
    invalidLines,
  };
}

function isAllowedGoogleWebhookUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true; // empty = fallback to server default
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    return (
      parsed.hostname === 'docs.google.com' ||
      parsed.hostname === 'script.google.com' ||
      parsed.hostname === 'script.googleusercontent.com'
    );
  } catch {
    return false;
  }
}

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({
  lessonConfigs,
  appSettings,
  onClose,
}) => {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isBootstrap, setIsBootstrap] = useState(false);
  const [roleLabel, setRoleLabel] = useState('');
  const [adminDisplayName, setAdminDisplayName] = useState('');
  const [loginMode, setLoginMode] = useState<'co_admin' | 'primary'>('co_admin');
  const [recheckingRole, setRecheckingRole] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('reports');
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Admin data streams
  const [reports, setReports] = useState<ExamReportRecord[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [adminAccounts, setAdminAccounts] = useState<AdminAccountRecord[]>([]);
  const [adminInvites, setAdminInvites] = useState<AdminInviteRecord[]>([]);
  const [studentPhones, setStudentPhones] = useState<StudentPhoneRecord[]>([]);

  // Tab 1: Reports filter
  const [reportSearch, setReportSearch] = useState('');
  const [reportClassFilter, setReportClassFilter] = useState('all');

  // Tab Phones: Student phone management state
  const [phoneSearch, setPhoneSearch] = useState('');
  const [phoneClassFilter, setPhoneClassFilter] = useState('all');
  const [phoneStatusFilter, setPhoneStatusFilter] = useState<'all' | 'active' | 'locked'>('all');
  const [singlePhone, setSinglePhone] = useState('');
  const [singlePhoneName, setSinglePhoneName] = useState('');
  const [singlePhoneClass, setSinglePhoneClass] = useState('');
  const [singlePhoneNote, setSinglePhoneNote] = useState('');
  const [singlePhoneActive, setSinglePhoneActive] = useState(true);
  const [savingSinglePhone, setSavingSinglePhone] = useState(false);
  const [batchPhoneText, setBatchPhoneText] = useState('');
  const [autoEnablePhoneLock, setAutoEnablePhoneLock] = useState(true);
  const [savingBatchPhones, setSavingBatchPhones] = useState(false);
  const [togglingRequirePhone, setTogglingRequirePhone] = useState(false);
  const [confirmDeletePhone, setConfirmDeletePhone] = useState<string | null>(null);

  // Tab 2: Video manager state
  const [videoSearch, setVideoSearch] = useState('');
  const [videoChapterFilter, setVideoChapterFilter] = useState('all');
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [editVideoUrl, setEditVideoUrl] = useState('');
  const [editTeacherNote, setEditTeacherNote] = useState('');
  const [savingVideo, setSavingVideo] = useState(false);

  // Tab 3: Announcements form
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [annTargetClass, setAnnTargetClass] = useState('');
  const [annTopicId, setAnnTopicId] = useState('');
  const [annActive, setAnnActive] = useState(true);
  const [editingAnnId, setEditingAnnId] = useState<string | null>(null);
  const [savingAnn, setSavingAnn] = useState(false);

  // Tab 4: Settings & co-admins
  const [schoolName, setSchoolName] = useState(appSettings?.schoolName || 'Toán 10 · Kết Nối Tri Thức');
  const [welcomeBanner, setWelcomeBanner] = useState(appSettings?.welcomeBanner || '');
  const [webhookUrl, setWebhookUrl] = useState(appSettings?.webhookUrl || '');
  const [savingSettings, setSavingSettings] = useState(false);

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteNote, setInviteNote] = useState('');
  const [savingInvite, setSavingInvite] = useState(false);
  const [showUidGrantForm, setShowUidGrantForm] = useState(false);

  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [savingAdmin, setSavingAdmin] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    setSchoolName(appSettings?.schoolName || 'Toán 10 · Kết Nối Tri Thức');
    setWelcomeBanner(appSettings?.welcomeBanner || '');
    setWebhookUrl(appSettings?.webhookUrl || '');
  }, [appSettings]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthLoading(true);
      const role = await checkIsAdminUser(nextUser);
      setIsAdmin(role.isAdmin);
      setIsBootstrap(role.isBootstrap);
      setRoleLabel(role.roleLabel);
      setAdminDisplayName(role.displayName || '');
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      setReports([]);
      setAnnouncements([]);
      setAdminAccounts([]);
      setAdminInvites([]);
      setStudentPhones([]);
      return;
    }

    const unsubReports = subscribeExamReportsAdmin(setReports, (err) =>
      setStatusMsg({ type: 'err', text: `Không thể tải bảng điểm: ${err.message}` })
    );
    const unsubAnn = subscribeAllAnnouncementsAdmin(setAnnouncements, (err) =>
      setStatusMsg({ type: 'err', text: `Không thể tải thông báo: ${err.message}` })
    );
    const unsubPhones = subscribeStudentPhonesAdmin(setStudentPhones, (err) =>
      setStatusMsg({ type: 'err', text: `Không thể tải danh sách SĐT học sinh: ${err.message}` })
    );
    const unsubAdmins = isBootstrap
      ? subscribeAdminAccounts(setAdminAccounts, () => {})
      : () => {};
    const unsubInvites = isBootstrap
      ? subscribeAdminInvites(setAdminInvites, () => {})
      : () => {};

    return () => {
      unsubReports();
      unsubAnn();
      unsubPhones();
      unsubAdmins();
      unsubInvites();
    };
  }, [isAdmin, isBootstrap]);

  const grade10 = CURRICULUM[0];
  const allLessons = useMemo(() => {
    const rows: Array<{
      chapterId: string;
      chapterTitle: string;
      lessonTitle: string;
      topicId: string;
      topicTitle: string;
      defaultVideoUrl: string;
    }> = [];
    grade10.chapters.forEach((ch) => {
      ch.lessons.forEach((ls) => {
        const tp = ls.topics[0];
        if (!tp) return;
        rows.push({
          chapterId: ch.id,
          chapterTitle: ch.title,
          lessonTitle: ls.title,
          topicId: tp.id,
          topicTitle: tp.title,
          defaultVideoUrl: tp.defaultVideoUrl,
        });
      });
    });
    return rows;
  }, [grade10]);

  const distinctClasses = useMemo(() => {
    const set = new Set<string>();
    reports.forEach((r) => {
      if (r.studentClass) set.add(r.studentClass);
    });
    return Array.from(set).sort();
  }, [reports]);

  const filteredReports = useMemo(() => {
    const q = reportSearch.trim().toLowerCase();
    return reports.filter((r) => {
      if (reportClassFilter !== 'all' && r.studentClass !== reportClassFilter) return false;
      if (!q) return true;
      return (
        r.studentName.toLowerCase().includes(q) ||
        r.studentClass.toLowerCase().includes(q) ||
        r.topicTitle.toLowerCase().includes(q)
      );
    });
  }, [reports, reportSearch, reportClassFilter]);

  const reportStats = useMemo(() => {
    const total = filteredReports.length;
    const avg =
      total > 0
        ? filteredReports.reduce((sum, r) => sum + r.totalScore, 0) / total
        : 0;
    const perfectCount = filteredReports.filter((r) => r.totalScore >= 10).length;
    const students = new Set(
      filteredReports.map((r) => `${r.studentName.toLowerCase()}__${r.studentClass.toLowerCase()}`)
    ).size;
    return { total, avg, perfectCount, students };
  }, [filteredReports]);

  const filteredLessons = useMemo(() => {
    const q = videoSearch.trim().toLowerCase();
    return allLessons.filter((item) => {
      if (videoChapterFilter !== 'all' && item.chapterId !== videoChapterFilter) return false;
      if (!q) return true;
      return (
        item.lessonTitle.toLowerCase().includes(q) ||
        item.topicTitle.toLowerCase().includes(q) ||
        item.chapterTitle.toLowerCase().includes(q)
      );
    });
  }, [allLessons, videoSearch, videoChapterFilter]);

  const phoneClasses = useMemo(() => {
    const set = new Set<string>();
    studentPhones.forEach((p) => {
      if (p.className) set.add(p.className);
    });
    return Array.from(set).sort();
  }, [studentPhones]);

  const filteredPhones = useMemo(() => {
    const q = phoneSearch.trim().toLowerCase();
    return studentPhones.filter((p) => {
      if (phoneClassFilter !== 'all' && p.className !== phoneClassFilter) return false;
      if (phoneStatusFilter === 'active' && !p.isActive) return false;
      if (phoneStatusFilter === 'locked' && p.isActive) return false;
      if (!q) return true;
      return (
        p.phone.includes(q) ||
        p.studentName.toLowerCase().includes(q) ||
        p.className.toLowerCase().includes(q) ||
        p.note.toLowerCase().includes(q)
      );
    });
  }, [studentPhones, phoneSearch, phoneClassFilter, phoneStatusFilter]);

  const phoneStats = useMemo(() => {
    const total = studentPhones.length;
    const active = studentPhones.filter((p) => p.isActive).length;
    const locked = total - active;
    return { total, active, locked };
  }, [studentPhones]);

  const batchPreview = useMemo(() => parseStudentPhoneLines(batchPhoneText), [batchPhoneText]);

  const handleLogin = async () => {
    setAuthError(null);
    if (isStandaloneFileMode()) {
      setAuthError(
        'Đăng nhập Quản trị viên (Google) yêu cầu chạy ứng dụng qua máy chủ web (http/https), không hỗ trợ khi mở trực tiếp tệp index.html từ ổ cứng.'
      );
      return;
    }
    try {
      await signInAdminWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Đăng nhập Google thất bại.');
    }
  };

  const handleLogout = async () => {
    await signOutAdmin();
    setStatusMsg(null);
    setAuthError(null);
  };

  const handleSwitchAccount = async () => {
    setAuthError(null);
    try {
      await signOutAdmin();
      await signInAdminWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Không thể chuyển tài khoản Google.');
    }
  };

  const handleRecheckRole = async () => {
    if (!user) return;
    setRecheckingRole(true);
    setAuthError(null);
    try {
      const role = await checkIsAdminUser(user);
      setIsAdmin(role.isAdmin);
      setIsBootstrap(role.isBootstrap);
      setRoleLabel(role.roleLabel);
      setAdminDisplayName(role.displayName || '');
      if (!role.isAdmin) {
        setAuthError(
          'Tài khoản này vẫn chưa được Quản trị viên chính kích hoạt quyền Bạn quản trị.'
        );
      }
    } finally {
      setRecheckingRole(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Họ tên',
      'Lớp',
      'Chuyên đề',
      'Phần A (3đ)',
      'Phần B (2đ)',
      'Phần C (2đ)',
      'Phần D (3đ)',
      'Tổng điểm',
      'Câu làm sai',
      'Thời gian nộp',
    ];
    const escapeCell = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const lines = [
      headers.map(escapeCell).join(','),
      ...filteredReports.map((r) =>
        [
          r.studentName,
          r.studentClass,
          r.topicTitle,
          r.partAScore.toFixed(2),
          r.partBScore.toFixed(2),
          r.partCScore.toFixed(2),
          r.partDScore.toFixed(2),
          r.totalScore.toFixed(2),
          r.wrongQuestions.join('; '),
          r.createdAt ? new Date(r.createdAt).toLocaleString('vi-VN') : '',
        ]
          .map(escapeCell)
          .join(',')
      ),
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bao-cao-diem-toan-10-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleStartEditVideo = (topicId: string) => {
    const existing = lessonConfigs[topicId];
    setEditingTopicId(topicId);
    setEditVideoUrl(existing?.customVideoUrl || '');
    setEditTeacherNote(existing?.teacherNote || '');
    setStatusMsg(null);
  };

  const handleSaveVideoConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTopicId || !user) return;
    setSavingVideo(true);
    setStatusMsg(null);
    try {
      await upsertLessonConfig(editingTopicId, editVideoUrl, editTeacherNote, user.uid);
      setStatusMsg({ type: 'ok', text: 'Đã lưu cấu hình video & ghi chú bài học thành công.' });
      setEditingTopicId(null);
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Lỗi lưu cấu hình bài học.' });
    } finally {
      setSavingVideo(false);
    }
  };

  const handleResetVideoConfig = async (topicId: string) => {
    setStatusMsg(null);
    try {
      await deleteLessonConfig(topicId);
      setStatusMsg({ type: 'ok', text: 'Đã khôi phục video mặc định SGK cho bài học.' });
      if (editingTopicId === topicId) setEditingTopicId(null);
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Lỗi khôi phục video.' });
    }
  };

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !annTitle.trim() || !annMessage.trim()) return;
    setSavingAnn(true);
    setStatusMsg(null);
    try {
      await saveAnnouncement(
        {
          id: editingAnnId || undefined,
          title: annTitle,
          message: annMessage,
          targetClass: annTargetClass,
          topicId: annTopicId,
          isActive: annActive,
        },
        user.uid
      );
      setStatusMsg({
        type: 'ok',
        text: editingAnnId ? 'Đã cập nhật thông báo.' : 'Đã đăng thông báo mới cho học sinh.',
      });
      setEditingAnnId(null);
      setAnnTitle('');
      setAnnMessage('');
      setAnnTargetClass('');
      setAnnTopicId('');
      setAnnActive(true);
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Lỗi lưu thông báo.' });
    } finally {
      setSavingAnn(false);
    }
  };

  const isPhoneLoginRequired = appSettings ? appSettings.requirePhoneLogin !== false : true;

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!isAllowedGoogleWebhookUrl(webhookUrl)) {
      setStatusMsg({
        type: 'err',
        text: 'URL Webhook phải bắt đầu bằng https:// và thuộc tên miền docs.google.com hoặc script.google.com.',
      });
      return;
    }
    setSavingSettings(true);
    setStatusMsg(null);
    try {
      await saveAppSettings(
        {
          schoolName,
          welcomeBanner,
          webhookUrl,
          requirePhoneLogin: isPhoneLoginRequired,
        },
        user.uid
      );
      setStatusMsg({ type: 'ok', text: 'Đã cập nhật cấu hình hệ thống.' });
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Lỗi lưu cài đặt.' });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newAdminUid.trim() || !newAdminEmail.trim()) return;
    setSavingAdmin(true);
    setStatusMsg(null);
    try {
      await addAdminAccount(
        newAdminUid.trim(),
        newAdminEmail.trim(),
        newAdminName.trim() || newAdminEmail.trim(),
        user.uid
      );
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      setStatusMsg({ type: 'ok', text: 'Đã thêm tài khoản quản trị viên mới.' });
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Không thể thêm quản trị viên.' });
    } finally {
      setSavingAdmin(false);
    }
  };

  const handleDeleteReport = async (id: string) => {
    setStatusMsg(null);
    try {
      await deleteExamReport(id);
      setStatusMsg({ type: 'ok', text: 'Đã xóa bản ghi kết quả bài làm.' });
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Không thể xóa bản ghi.' });
    }
  };

  const handleToggleAnn = async (id: string, nextActive: boolean) => {
    setStatusMsg(null);
    try {
      await toggleAnnouncementActive(id, nextActive);
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Không thể đổi trạng thái thông báo.' });
    }
  };

  const handleDeleteAnn = async (id: string) => {
    setStatusMsg(null);
    try {
      await deleteAnnouncement(id);
      setStatusMsg({ type: 'ok', text: 'Đã xóa thông báo.' });
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Không thể xóa thông báo.' });
    }
  };

  const handleCreateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !inviteEmail.trim()) return;
    setSavingInvite(true);
    setStatusMsg(null);
    try {
      await upsertAdminInvite(
        {
          email: inviteEmail,
          displayName: inviteName || inviteEmail.split('@')[0],
          note: inviteNote,
          isActive: true,
        },
        user.uid
      );
      setStatusMsg({
        type: 'ok',
        text: `Đã tạo đăng nhập Bạn quản trị cho ${inviteEmail.trim().toLowerCase()}. Bạn của bạn chỉ cần bấm Đăng nhập bằng Google với đúng Gmail này.`,
      });
      setInviteEmail('');
      setInviteName('');
      setInviteNote('');
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Không thể tạo lời mời Bạn quản trị.',
      });
    } finally {
      setSavingInvite(false);
    }
  };

  const handleToggleInvite = async (inv: AdminInviteRecord) => {
    setStatusMsg(null);
    try {
      const nextActive = !inv.isActive;
      await toggleAdminInviteActive(inv, nextActive);
      setStatusMsg({
        type: 'ok',
        text: nextActive
          ? `Đã mở khóa quyền đăng nhập Bạn quản trị cho ${inv.email}.`
          : `Đã tạm khóa quyền Bạn quản trị của ${inv.email}.`,
      });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Không thể đổi trạng thái Bạn quản trị.',
      });
    }
  };

  const handleDeleteInvite = async (inv: AdminInviteRecord) => {
    setStatusMsg(null);
    try {
      await deleteAdminInvite(inv);
      setStatusMsg({
        type: 'ok',
        text: `Đã gỡ quyền Bạn quản trị của ${inv.email}.`,
      });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Không thể gỡ quyền Bạn quản trị.',
      });
    }
  };

  const handleDeleteAdmin = async (uid: string) => {
    setStatusMsg(null);
    try {
      await deleteAdminAccount(uid);
      setStatusMsg({ type: 'ok', text: 'Đã gỡ quyền đồng quản trị viên.' });
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Không thể gỡ quyền quản trị viên.' });
    }
  };

  const handleToggleRequirePhone = async () => {
    if (!user) return;
    setTogglingRequirePhone(true);
    setStatusMsg(null);
    const nextVal = !isPhoneLoginRequired;
    try {
      await setRequirePhoneLoginSetting(nextVal, appSettings, user.uid);
      setStatusMsg({
        type: 'ok',
        text: nextVal
          ? 'Đã BẬT chế độ yêu cầu số điện thoại học sinh đã đăng ký với quản trị viên khi đăng nhập.'
          : 'Đã TẮT chế độ bắt buộc kiểm tra SĐT (học sinh có thể vào học tự do).',
      });
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Không thể cập nhật chế độ đăng nhập.' });
    } finally {
      setTogglingRequirePhone(false);
    }
  };

  const handleSaveSinglePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingSinglePhone(true);
    setStatusMsg(null);
    try {
      await upsertStudentPhone(
        {
          phone: singlePhone,
          studentName: singlePhoneName,
          className: singlePhoneClass,
          note: singlePhoneNote,
          isActive: singlePhoneActive,
        },
        user.uid
      );
      if (autoEnablePhoneLock && !isPhoneLoginRequired) {
        await setRequirePhoneLoginSetting(true, appSettings, user.uid);
      }
      setSinglePhone('');
      setSinglePhoneName('');
      setSinglePhoneClass('');
      setSinglePhoneNote('');
      setSinglePhoneActive(true);
      setStatusMsg({ type: 'ok', text: 'Đã cập nhật số điện thoại học sinh vào danh sách đăng nhập.' });
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Không thể lưu số điện thoại.' });
    } finally {
      setSavingSinglePhone(false);
    }
  };

  const handleImportBatchPhones = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || batchPreview.valid.length === 0) return;
    setSavingBatchPhones(true);
    setStatusMsg(null);
    try {
      const { importedCount } = await batchUpsertStudentPhones(batchPreview.valid, user.uid);
      if (autoEnablePhoneLock && !isPhoneLoginRequired) {
        await setRequirePhoneLoginSetting(true, appSettings, user.uid);
      }
      setBatchPhoneText('');
      setStatusMsg({
        type: 'ok',
        text: `Đã cập nhật thành công ${importedCount} số điện thoại học sinh vào danh sách đăng nhập.`,
      });
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Lỗi khi nhập danh sách SĐT.' });
    } finally {
      setSavingBatchPhones(false);
    }
  };

  const handlePhoneFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      setBatchPhoneText((prev) => (prev.trim() ? `${prev.trim()}\n${content}` : content));
      setStatusMsg({ type: 'ok', text: `Đã đọc nội dung từ tệp ${file.name}. Kiểm tra danh sách xem trước và bấm Cập nhật.` });
    } catch {
      setStatusMsg({ type: 'err', text: 'Không thể đọc tệp văn bản/CSV.' });
    } finally {
      e.target.value = '';
    }
  };

  const handleTogglePhoneActive = async (rec: StudentPhoneRecord) => {
    if (!user) return;
    setStatusMsg(null);
    try {
      await toggleStudentPhoneActive(rec, !rec.isActive, user.uid);
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Không thể đổi trạng thái SĐT.' });
    }
  };

  const handleDeletePhone = async (rec: StudentPhoneRecord) => {
    setStatusMsg(null);
    try {
      await deleteStudentPhone(rec);
      setConfirmDeletePhone(null);
      setStatusMsg({
        type: 'ok',
        text: `Đã xóa quyền truy cập của SĐT ${rec.phone} (${rec.studentName}) khỏi danh sách đăng nhập.`,
      });
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Không thể xóa số điện thoại.' });
    }
  };

  const handleExportPhonesCsv = () => {
    const headers = ['Số điện thoại', 'Họ tên học sinh', 'Lớp', 'Trạng thái', 'Ghi chú', 'Cập nhật lúc'];
    const escapeCell = (val: string) => `"${String(val).replace(/"/g, '""')}"`;
    const rows = [
      headers.map(escapeCell).join(','),
      ...filteredPhones.map((p) =>
        [
          p.phone,
          p.studentName,
          p.className,
          p.isActive ? 'Đang hoạt động' : 'Tạm khóa',
          p.note,
          p.updatedAt ? new Date(p.updatedAt).toLocaleString('vi-VN') : '',
        ]
          .map(escapeCell)
          .join(',')
      ),
    ];
    const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `danh-sach-sdt-hoc-sinh-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="bg-slate-50 border border-blue-200 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Top Modal Header */}
        <div className="bg-blue-800 text-white px-5 py-4 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-700 border border-blue-500 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-sky-200" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold">Bảng điều khiển Quản trị viên</h2>
                {isAdmin && roleLabel && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-blue-700 border border-blue-500 text-sky-100">
                    {roleLabel}
                  </span>
                )}
              </div>
              <p className="text-xs text-blue-200">
                Quản lý báo cáo học sinh, video 27 bài học, thông báo lớp và phân quyền Bạn quản trị
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <div className="hidden sm:flex items-center gap-2 text-xs bg-blue-900/60 px-3 py-1.5 rounded-lg border border-blue-700">
                <span className="truncate max-w-[200px]">
                  {adminDisplayName ? `${adminDisplayName} · ${user.email}` : user.email}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-sky-200 hover:text-white inline-flex items-center gap-1 ml-1"
                  title="Đăng xuất"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Thoát
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-blue-100 hover:bg-blue-700 transition-colors"
              aria-label="Đóng quản trị viên"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {authLoading ? (
            <div className="bg-white border border-blue-100 rounded-xl p-10 text-center text-sm text-slate-600">
              Đang kiểm tra quyền quản trị viên...
            </div>
          ) : !user ? (
            <div className="bg-white border border-blue-100 rounded-2xl p-7 sm:p-8 max-w-xl mx-auto space-y-5 shadow-xs">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  Đăng nhập Quản trị viên & Bạn quản trị
                </h3>
                <p className="text-xs text-slate-500">
                  Chọn vai trò của bạn để đăng nhập an toàn qua Google
                </p>
              </div>

              {/* Role selector tabs */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setLoginMode('co_admin')}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    loginMode === 'co_admin'
                      ? 'bg-white text-blue-800 shadow-2xs border border-blue-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  Bạn quản trị (Đồng quản trị)
                </button>
                <button
                  type="button"
                  onClick={() => setLoginMode('primary')}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    loginMode === 'primary'
                      ? 'bg-white text-blue-800 shadow-2xs border border-blue-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Quản trị viên chính
                </button>
              </div>

              {loginMode === 'co_admin' ? (
                <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-4 space-y-2 text-xs text-slate-700 leading-relaxed">
                  <p className="font-bold text-blue-950 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-blue-700" />
                    Dành cho Bạn quản trị / Giáo viên cộng tác
                  </p>
                  <p>
                    Đăng nhập bằng tài khoản <strong>Gmail (Google)</strong> đã được Quản trị viên chính ({BOOTSTRAP_ADMIN_EMAIL}) cấp quyền. Hệ thống sẽ tự động kích hoạt quyền ngay ở lần đăng nhập đầu tiên.
                  </p>
                  <p className="text-[11px] text-blue-800">
                    Bạn quản trị có quyền xem & xuất bảng điểm học sinh, quản lý danh sách SĐT đăng nhập, cập nhật video 27 bài học, đăng thông báo và chỉnh cấu hình chung.
                  </p>
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-xs text-slate-700 leading-relaxed">
                  <p className="font-bold text-slate-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-blue-700" />
                    Dành cho Quản trị viên chính
                  </p>
                  <p>
                    Đăng nhập bằng tài khoản Google quản trị gốc (
                    <span className="font-semibold text-blue-800">{BOOTSTRAP_ADMIN_EMAIL}</span>) để quản lý toàn bộ hệ thống và mời/gỡ quyền Bạn quản trị.
                  </p>
                </div>
              )}

              {authError && (
                <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
                  {authError}
                </div>
              )}

              <div className="text-center">
                <button
                  type="button"
                  onClick={handleLogin}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  {loginMode === 'co_admin'
                    ? 'Đăng nhập Bạn quản trị bằng Google'
                    : 'Đăng nhập Quản trị viên chính bằng Google'}
                </button>
              </div>

              {supportsStandaloneExport() && (
                <div className="pt-4 border-t border-slate-100 space-y-2 text-left">
                  <p className="text-xs font-semibold text-slate-800">
                    Xuất tệp HTML độc lập (mở trực tiếp trên Chrome/Edge)
                  </p>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Tải toàn bộ giao diện, công thức KaTeX và 27 mô phỏng vào 1 tệp{' '}
                    <code className="bg-slate-100 px-1 rounded">index.html</code> duy nhất để gửi qua Zalo/Email. Lưu ý: tính năng AI (sinh đề, Socratic, chấm tự luận) cần máy chủ web để bảo mật API.
                  </p>
                  <a
                    href="/api/export/standalone-html"
                    download="index.html"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 text-xs font-semibold hover:bg-blue-100 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Tải tệp index.html hoàn chỉnh
                  </a>
                </div>
              )}
            </div>
          ) : !isAdmin ? (
            <div className="bg-white border border-amber-200 rounded-2xl p-7 max-w-xl mx-auto space-y-4 shadow-xs">
              <div className="text-center space-y-2">
                <ShieldAlert className="w-10 h-10 text-amber-600 mx-auto" />
                <h3 className="text-lg font-bold text-slate-900">
                  Tài khoản chưa được kích hoạt quyền Bạn quản trị
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Hãy gửi <strong>Gmail</strong> hoặc <strong>Firebase UID</strong> bên dưới cho Quản trị viên chính (
                  <strong>{BOOTSTRAP_ADMIN_EMAIL}</strong>) để được thêm vào danh sách Bạn quản trị.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-slate-500 block text-[11px]">Email Google hiện tại:</span>
                    <strong className="text-slate-900 break-all">{user.email}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(user.email || '');
                      setCopiedEmail(true);
                      setTimeout(() => setCopiedEmail(false), 1800);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-blue-700 font-semibold shrink-0 hover:bg-blue-50"
                  >
                    <Copy className="w-3 h-3" />
                    {copiedEmail ? 'Đã chép' : 'Chép Email'}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80">
                  <div className="min-w-0">
                    <span className="text-slate-500 block text-[11px]">Firebase UID:</span>
                    <code className="text-[11px] text-slate-800 break-all">{user.uid}</code>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(user.uid);
                      setCopiedUid(true);
                      setTimeout(() => setCopiedUid(false), 1800);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-blue-700 font-semibold shrink-0 hover:bg-blue-50"
                  >
                    <Copy className="w-3 h-3" />
                    {copiedUid ? 'Đã chép' : 'Chép UID'}
                  </button>
                </div>
              </div>

              {authError && (
                <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
                  {authError}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={recheckingRole}
                  onClick={handleRecheckRole}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${recheckingRole ? 'animate-spin' : ''}`} />
                  {recheckingRole ? 'Đang kiểm tra...' : 'Kiểm tra lại quyền'}
                </button>
                <button
                  type="button"
                  onClick={handleSwitchAccount}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 text-blue-800 border border-blue-200 text-xs font-semibold hover:bg-blue-100"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Đổi tài khoản Google khác
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Đăng xuất
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Admin Sub-tabs */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white border border-blue-100 rounded-xl w-fit">
                {(
                  [
                    ['reports', 'Bảng điểm & Thống kê', <BarChart3 className="w-4 h-4" />],
                    [
                      'phones',
                      phoneStats.total > 0
                        ? `Danh sách HS (SĐT: ${phoneStats.total})`
                        : 'Danh sách HS (SĐT)',
                      <Phone className="w-4 h-4" />,
                    ],
                    ['videos', 'Video & Ghi chú 27 bài', <Video className="w-4 h-4" />],
                    ['announcements', 'Thông báo lớp học', <Bell className="w-4 h-4" />],
                    [
                      'settings',
                      isBootstrap ? 'Cài đặt & Bạn quản trị' : 'Cài đặt & Tài khoản',
                      <Settings className="w-4 h-4" />,
                    ],
                  ] as Array<[AdminTab, string, React.ReactNode]>
                ).map(([tabKey, label, icon]) => (
                  <button
                    key={tabKey}
                    type="button"
                    onClick={() => {
                      setActiveTab(tabKey);
                      setStatusMsg(null);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      activeTab === tabKey
                        ? 'bg-blue-700 text-white'
                        : 'text-slate-600 hover:bg-blue-50 hover:text-blue-900'
                    }`}
                  >
                    {icon}
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {statusMsg && (
                <div
                  className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-xs font-medium ${
                    statusMsg.type === 'ok'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border-rose-200 text-rose-800'
                  }`}
                >
                  {statusMsg.type === 'ok' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span>{statusMsg.text}</span>
                </div>
              )}

              {/* TAB 1: REPORTS & ANALYTICS */}
              {activeTab === 'reports' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="bg-white border border-blue-100 rounded-xl p-4">
                      <div className="text-xs text-slate-500">Tổng lượt nộp bài</div>
                      <div className="text-2xl font-extrabold font-mono-num text-blue-700 mt-1">
                        {reportStats.total}
                      </div>
                    </div>
                    <div className="bg-white border border-blue-100 rounded-xl p-4">
                      <div className="text-xs text-slate-500">Điểm trung bình</div>
                      <div className="text-2xl font-extrabold font-mono-num text-slate-900 mt-1">
                        {reportStats.avg.toFixed(2)} <span className="text-xs text-slate-400">/ 10</span>
                      </div>
                    </div>
                    <div className="bg-white border border-blue-100 rounded-xl p-4">
                      <div className="text-xs text-slate-500">Số lượt đạt 10/10</div>
                      <div className="text-2xl font-extrabold font-mono-num text-emerald-600 mt-1">
                        {reportStats.perfectCount}
                      </div>
                    </div>
                    <div className="bg-white border border-blue-100 rounded-xl p-4">
                      <div className="text-xs text-slate-500">Học sinh tham gia</div>
                      <div className="text-2xl font-extrabold font-mono-num text-blue-800 mt-1">
                        {reportStats.students}
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border border-blue-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5 flex-1">
                      <div className="relative flex-1 min-w-[200px]">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={reportSearch}
                          onChange={(e) => setReportSearch(e.target.value)}
                          placeholder="Tìm theo tên học sinh, lớp, bài học..."
                          className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>
                      <select
                        value={reportClassFilter}
                        onChange={(e) => setReportClassFilter(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      >
                        <option value="all">Tất cả lớp</option>
                        {distinctClasses.map((cl) => (
                          <option key={cl} value={cl}>
                            Lớp {cl}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      disabled={filteredReports.length === 0}
                      onClick={handleExportCsv}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Xuất bảng điểm CSV
                    </button>
                  </div>

                  {filteredReports.length === 0 ? (
                    <div className="bg-white border border-blue-100 rounded-xl p-8 text-center text-xs text-slate-500">
                      Chưa có bài nộp nào được lưu trong hệ thống. Khi học sinh nộp bài ở Tab Luyện tập, kết quả sẽ tự động đồng bộ về đây.
                    </div>
                  ) : (
                    <div className="bg-white border border-blue-100 rounded-xl overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-blue-50/70 text-blue-950 font-semibold border-b border-blue-100">
                          <tr>
                            <th className="px-4 py-3">Học sinh</th>
                            <th className="px-3 py-3">Lớp</th>
                            <th className="px-4 py-3">Chuyên đề</th>
                            <th className="px-3 py-3">A / B / C / D</th>
                            <th className="px-3 py-3">Tổng điểm</th>
                            <th className="px-4 py-3">Câu cần ôn</th>
                            <th className="px-3 py-3 text-right">Thao tác</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredReports.map((r) => (
                            <tr key={r.id} className="hover:bg-slate-50/70">
                              <td className="px-4 py-3 font-semibold text-slate-900">
                                <div>{r.studentName}</div>
                                <div className="text-[11px] font-normal text-slate-400">
                                  {r.createdAt ? new Date(r.createdAt).toLocaleString('vi-VN') : ''}
                                </div>
                              </td>
                              <td className="px-3 py-3 text-slate-700">{r.studentClass}</td>
                              <td className="px-4 py-3 text-slate-800 max-w-xs">
                                <MathRenderer content={r.topicTitle} />
                              </td>
                              <td className="px-3 py-3 font-mono-num text-slate-600 whitespace-nowrap">
                                {r.partAScore.toFixed(1)} · {r.partBScore.toFixed(1)} · {r.partCScore.toFixed(1)} · {r.partDScore.toFixed(1)}
                              </td>
                              <td className="px-3 py-3 font-mono-num font-bold">
                                <span
                                  className={`px-2 py-0.5 rounded ${
                                    r.totalScore >= 10
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : r.totalScore >= 7
                                      ? 'bg-blue-50 text-blue-700'
                                      : 'bg-amber-50 text-amber-700'
                                  }`}
                                >
                                  {r.totalScore.toFixed(2)}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-slate-600 max-w-xs">
                                {r.wrongQuestions.length === 0 ? (
                                  <span className="text-emerald-700 font-medium">Hoàn hảo</span>
                                ) : (
                                  <span>{r.wrongQuestions.slice(0, 4).join(', ')}{r.wrongQuestions.length > 4 ? ` (+${r.wrongQuestions.length - 4})` : ''}</span>
                                )}
                              </td>
                              <td className="px-3 py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteReport(r.id)}
                                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                                  title="Xóa bản ghi"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: STUDENT PHONE ACCESS LIST */}
              {activeTab === 'phones' && (
                <div className="space-y-4">
                  {/* Enforcement Toggle Card */}
                  <div className="bg-white border border-blue-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          Kiểm soát đăng nhập bằng Số điện thoại học sinh
                        </span>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                            isPhoneLoginRequired
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {isPhoneLoginRequired ? 'Đang bật bắt buộc' : 'Đang mở tự do'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        {isPhoneLoginRequired
                          ? 'Chỉ học sinh có số điện thoại đang hoạt động đã đăng ký trong danh sách dưới đây mới đăng nhập được vào học.'
                          : 'Học sinh có thể vào học tự do. Bật chế độ này để chỉ cho phép các SĐT trong danh sách đăng nhập.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={togglingRequirePhone}
                      onClick={handleToggleRequirePhone}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors shrink-0 ${
                        isPhoneLoginRequired
                          ? 'bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-300'
                          : 'bg-blue-700 text-white hover:bg-blue-800'
                      }`}
                    >
                      {isPhoneLoginRequired ? (
                        <>
                          <Unlock className="w-3.5 h-3.5" />
                          Tắt yêu cầu SĐT
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          Bật yêu cầu SĐT
                        </>
                      )}
                    </button>
                  </div>

                  {/* Single Add + Batch Import */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                    <form
                      onSubmit={handleSaveSinglePhone}
                      className="lg:col-span-5 bg-white border border-blue-100 rounded-xl p-4 space-y-3"
                    >
                      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                        <Plus className="w-4 h-4 text-blue-700" />
                        Thêm / Cập nhật 1 số điện thoại
                      </h4>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700 block">
                          Số điện thoại HS <span className="text-rose-600">*</span>
                        </label>
                        <input
                          type="tel"
                          required
                          value={singlePhone}
                          onChange={(e) => setSinglePhone(e.target.value)}
                          placeholder="Ví dụ: 0912345678 hoặc +84912345678"
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-700 block">Họ tên học sinh</label>
                          <input
                            type="text"
                            value={singlePhoneName}
                            onChange={(e) => setSinglePhoneName(e.target.value)}
                            placeholder="Nguyễn Văn An"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-700 block">Lớp</label>
                          <input
                            type="text"
                            value={singlePhoneClass}
                            onChange={(e) => setSinglePhoneClass(e.target.value)}
                            placeholder="10A1"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700 block">Ghi chú (tùy chọn)</label>
                        <input
                          type="text"
                          value={singlePhoneNote}
                          onChange={(e) => setSinglePhoneNote(e.target.value)}
                          placeholder="Ví dụ: SĐT phụ huynh / Tổ 1"
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>
                      <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={singlePhoneActive}
                          onChange={(e) => setSinglePhoneActive(e.target.checked)}
                          className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                        />
                        Cho phép đăng nhập ngay
                      </label>
                      <button
                        type="submit"
                        disabled={savingSinglePhone}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:opacity-50"
                      >
                        <Save className="w-3.5 h-3.5" />
                        {savingSinglePhone ? 'Đang lưu...' : 'Lưu số điện thoại'}
                      </button>
                    </form>

                    <form
                      onSubmit={handleImportBatchPhones}
                      className="lg:col-span-7 bg-white border border-blue-100 rounded-xl p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                          <Upload className="w-4 h-4 text-blue-700" />
                          Cập nhật hàng loạt từ danh sách / Excel / CSV
                        </h4>
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold hover:bg-blue-100 cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          Chọn file .csv / .txt
                          <input
                            type="file"
                            accept=".txt,.csv,text/plain,text/csv"
                            onChange={handlePhoneFileUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <p className="text-[11px] text-slate-600">
                        Dán mỗi dòng 1 học sinh theo mẫu: <code>0912345678</code> hoặc{' '}
                        <code>0912345678, Nguyễn Văn An, 10A1</code> (hỗ trợ copy trực tiếp các cột từ Excel/Google Sheets).
                      </p>
                      <textarea
                        rows={5}
                        value={batchPhoneText}
                        onChange={(e) => setBatchPhoneText(e.target.value)}
                        placeholder={'0912345678, Nguyễn Minh Anh, 10A1\n0987654321, Trần Quốc Bảo, 10A2\n0903456789'}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs text-slate-600">
                          Nhận diện:{' '}
                          <strong className="text-blue-700">{batchPreview.valid.length} SĐT hợp lệ</strong>
                          {batchPreview.invalidLines.length > 0 && (
                            <span className="text-rose-600 ml-2">
                              ({batchPreview.invalidLines.length} dòng chưa đúng định dạng)
                            </span>
                          )}
                        </div>
                        {!isPhoneLoginRequired && (
                          <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={autoEnablePhoneLock}
                              onChange={(e) => setAutoEnablePhoneLock(e.target.checked)}
                              className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                            />
                            Tự bật kiểm tra SĐT khi lưu
                          </label>
                        )}
                      </div>
                      <button
                        type="submit"
                        disabled={savingBatchPhones || batchPreview.valid.length === 0}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:opacity-50"
                      >
                        <Save className="w-3.5 h-3.5" />
                        {savingBatchPhones
                          ? 'Đang đồng bộ danh sách...'
                          : `Cập nhật ${batchPreview.valid.length} SĐT vào danh sách`}
                      </button>
                    </form>
                  </div>

                  {/* Summary & Phone List */}
                  <div className="space-y-3">
                      <div className="grid grid-cols-3 gap-3">
                        <div className="bg-white border border-blue-100 rounded-xl p-3.5">
                          <div className="text-xs text-slate-500">Tổng số SĐT</div>
                          <div className="text-xl font-extrabold font-mono-num text-blue-700 mt-0.5">
                            {phoneStats.total}
                          </div>
                        </div>
                        <div className="bg-white border border-blue-100 rounded-xl p-3.5">
                          <div className="text-xs text-slate-500">Đang được phép học</div>
                          <div className="text-xl font-extrabold font-mono-num text-emerald-600 mt-0.5">
                            {phoneStats.active}
                          </div>
                        </div>
                        <div className="bg-white border border-blue-100 rounded-xl p-3.5">
                          <div className="text-xs text-slate-500">Đang tạm khóa</div>
                          <div className="text-xl font-extrabold font-mono-num text-rose-600 mt-0.5">
                            {phoneStats.locked}
                          </div>
                        </div>
                      </div>

                      <div className="bg-white border border-blue-100 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="flex flex-wrap items-center gap-2 flex-1">
                          <div className="relative flex-1 min-w-[180px]">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              value={phoneSearch}
                              onChange={(e) => setPhoneSearch(e.target.value)}
                              placeholder="Tìm SĐT, tên học sinh, lớp..."
                              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                            />
                          </div>
                          <select
                            value={phoneClassFilter}
                            onChange={(e) => setPhoneClassFilter(e.target.value)}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-800"
                          >
                            <option value="all">Tất cả lớp</option>
                            {phoneClasses.map((cl) => (
                              <option key={cl} value={cl}>
                                Lớp {cl}
                              </option>
                            ))}
                          </select>
                          <select
                            value={phoneStatusFilter}
                            onChange={(e) =>
                              setPhoneStatusFilter(e.target.value as 'all' | 'active' | 'locked')
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-800"
                          >
                            <option value="all">Mọi trạng thái</option>
                            <option value="active">Đang hoạt động</option>
                            <option value="locked">Tạm khóa</option>
                          </select>
                        </div>
                        <button
                          type="button"
                          disabled={filteredPhones.length === 0}
                          onClick={handleExportPhonesCsv}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Xuất CSV
                        </button>
                      </div>

                      {filteredPhones.length === 0 ? (
                        <div className="bg-white border border-blue-100 rounded-xl p-8 text-center text-xs text-slate-500">
                          Chưa có số điện thoại nào phù hợp. Thêm từng số hoặc dán danh sách ở khung phía trên để cấp quyền cho học sinh đăng nhập.
                        </div>
                      ) : (
                        <div className="bg-white border border-blue-100 rounded-xl overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-blue-50/70 text-blue-950 font-semibold border-b border-blue-100">
                              <tr>
                                <th className="px-4 py-3">Số điện thoại</th>
                                <th className="px-4 py-3">Họ tên học sinh</th>
                                <th className="px-3 py-3">Lớp</th>
                                <th className="px-3 py-3">Trạng thái</th>
                                <th className="px-4 py-3">Ghi chú</th>
                                <th className="px-4 py-3 text-right">Thao tác</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {filteredPhones.map((rec) => (
                                <tr key={rec.phone} className="hover:bg-slate-50/70">
                                  <td className="px-4 py-2.5 font-mono-num font-bold text-slate-900">
                                    {rec.phone}
                                  </td>
                                  <td className="px-4 py-2.5 font-medium text-slate-800">
                                    {rec.studentName}
                                  </td>
                                  <td className="px-3 py-2.5 text-slate-700">
                                    {rec.className || '—'}
                                  </td>
                                  <td className="px-3 py-2.5">
                                    <span
                                      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                                        rec.isActive
                                          ? 'bg-emerald-50 text-emerald-700'
                                          : 'bg-rose-50 text-rose-700'
                                      }`}
                                    >
                                      {rec.isActive ? 'Đang hoạt động' : 'Tạm khóa'}
                                    </span>
                                  </td>
                                  <td className="px-4 py-2.5 text-slate-600 max-w-[180px] truncate">
                                    {rec.note || '—'}
                                  </td>
                                  <td className="px-4 py-2.5 text-right whitespace-nowrap space-x-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSinglePhone(rec.phone);
                                        setSinglePhoneName(rec.studentName);
                                        setSinglePhoneClass(rec.className);
                                        setSinglePhoneNote(rec.note);
                                        setSinglePhoneActive(rec.isActive);
                                      }}
                                      className="px-2 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium"
                                    >
                                      Sửa
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleTogglePhoneActive(rec)}
                                      className="px-2 py-1 rounded bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium"
                                    >
                                      {rec.isActive ? 'Khóa' : 'Mở'}
                                    </button>
                                    {confirmDeletePhone === rec.phone ? (
                                      <span className="inline-flex items-center gap-1">
                                        <button
                                          type="button"
                                          onClick={() => handleDeletePhone(rec)}
                                          className="px-2 py-1 rounded bg-rose-600 text-white hover:bg-rose-700 font-semibold"
                                        >
                                          Xác nhận xóa
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setConfirmDeletePhone(null)}
                                          className="px-2 py-1 rounded bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium"
                                        >
                                          Hủy
                                        </button>
                                      </span>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeletePhone(rec.phone)}
                                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-rose-50 text-rose-700 hover:bg-rose-100 font-medium"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                        Xóa quyền
                                      </button>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                </div>
              )}

              {/* TAB 3: VIDEO & LESSON NOTES */}
              {activeTab === 'videos' && (
                <div className="space-y-4">
                  <div className="bg-white border border-blue-100 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={videoSearch}
                        onChange={(e) => setVideoSearch(e.target.value)}
                        placeholder="Tìm bài học Toán 10 cần gắn video hoặc ghi chú..."
                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                    <select
                      value={videoChapterFilter}
                      onChange={(e) => setVideoChapterFilter(e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="all">Tất cả 9 chương</option>
                      {grade10.chapters.map((ch) => (
                        <option key={ch.id} value={ch.id}>
                          {ch.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {editingTopicId && (
                    <form
                      onSubmit={handleSaveVideoConfig}
                      className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-blue-950">
                          Cập nhật bài học:{' '}
                          {allLessons.find((l) => l.topicId === editingTopicId)?.lessonTitle}
                        </h4>
                        <button
                          type="button"
                          onClick={() => setEditingTopicId(null)}
                          className="text-xs text-slate-500 hover:text-slate-800"
                        >
                          Đóng
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-700 block">
                            Link YouTube chính thức cho toàn lớp (để trống nếu giữ video mặc định):
                          </label>
                          <input
                            type="url"
                            value={editVideoUrl}
                            onChange={(e) => setEditVideoUrl(e.target.value)}
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-700 block">
                            Ghi chú / Dặn dò của Giáo viên cho bài này:
                          </label>
                          <input
                            type="text"
                            value={editTeacherNote}
                            onChange={(e) => setEditTeacherNote(e.target.value)}
                            placeholder="Ví dụ: Xem kỹ ví dụ 2 trước giờ học thứ 5..."
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          disabled={savingVideo}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:opacity-50"
                        >
                          <Save className="w-3.5 h-3.5" />
                          {savingVideo ? 'Đang lưu...' : 'Lưu đồng bộ toàn lớp'}
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredLessons.map((item) => {
                      const cfg = lessonConfigs[item.topicId];
                      const hasOverride = Boolean(cfg?.customVideoUrl || cfg?.teacherNote);
                      return (
                        <div
                          key={item.topicId}
                          className="bg-white border border-blue-100 rounded-xl p-4 space-y-2.5 flex flex-col justify-between"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold text-blue-700">
                                {item.chapterTitle.split(':')[0]} · {item.lessonTitle.split(':')[0]}
                              </span>
                              <span
                                className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                                  hasOverride
                                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {hasOverride ? 'Đã tùy chỉnh' : 'Mặc định SGK'}
                              </span>
                            </div>
                            <p className="text-xs font-bold text-slate-900">
                              <MathRenderer content={item.topicTitle} />
                            </p>
                            <div className="text-[11px] text-slate-500 truncate">
                              Video: {cfg?.customVideoUrl || item.defaultVideoUrl}
                            </div>
                            {cfg?.teacherNote && (
                              <div className="text-[11px] text-blue-900 bg-blue-50/70 rounded px-2 py-1">
                                Dặn dò: {cfg.teacherNote}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                            <a
                              href={cfg?.customVideoUrl || item.defaultVideoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                            >
                              <ExternalLink className="w-3 h-3" />
                              Xem thử
                            </a>
                            <div className="flex items-center gap-2">
                              {hasOverride && (
                                <button
                                  type="button"
                                  onClick={() => handleResetVideoConfig(item.topicId)}
                                  className="inline-flex items-center gap-1 text-xs text-rose-600 hover:underline"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                  Mặc định
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleStartEditVideo(item.topicId)}
                                className="px-3 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold hover:bg-blue-100"
                              >
                                Chỉnh sửa
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: ANNOUNCEMENTS */}
              {activeTab === 'announcements' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  <form
                    onSubmit={handleSaveAnnouncement}
                    className="lg:col-span-5 bg-white border border-blue-100 rounded-xl p-5 space-y-3"
                  >
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Plus className="w-4 h-4 text-blue-700" />
                      {editingAnnId ? 'Chỉnh sửa thông báo' : 'Đăng thông báo / giao bài mới'}
                    </h4>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 block">Tiêu đề</label>
                      <input
                        type="text"
                        required
                        value={annTitle}
                        onChange={(e) => setAnnTitle(e.target.value)}
                        placeholder="Ví dụ: Nhắc nộp bài tập Parabol tuần 12"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 block">Nội dung dặn dò</label>
                      <textarea
                        rows={3}
                        required
                        value={annMessage}
                        onChange={(e) => setAnnMessage(e.target.value)}
                        placeholder="Các em làm đủ 21 câu bài 16 và chụp ảnh phần tự luận..."
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700 block">
                          Lớp (để trống = toàn khối)
                        </label>
                        <input
                          type="text"
                          value={annTargetClass}
                          onChange={(e) => setAnnTargetClass(e.target.value)}
                          placeholder="vd: 10A1"
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700 block">
                          Gắn bài học (tùy chọn)
                        </label>
                        <select
                          value={annTopicId}
                          onChange={(e) => setAnnTopicId(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                        >
                          <option value="">Chung toàn chương trình</option>
                          {allLessons.map((l) => (
                            <option key={l.topicId} value={l.topicId}>
                              {l.lessonTitle}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={annActive}
                        onChange={(e) => setAnnActive(e.target.checked)}
                        className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                      />
                      Hiển thị ngay cho học sinh
                    </label>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="submit"
                        disabled={savingAnn}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:opacity-50"
                      >
                        <Save className="w-3.5 h-3.5" />
                        {savingAnn ? 'Đang lưu...' : editingAnnId ? 'Cập nhật' : 'Đăng thông báo'}
                      </button>
                      {editingAnnId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAnnId(null);
                            setAnnTitle('');
                            setAnnMessage('');
                            setAnnTargetClass('');
                            setAnnTopicId('');
                            setAnnActive(true);
                          }}
                          className="px-3 py-2 rounded-lg text-xs text-slate-600 hover:bg-slate-100"
                        >
                          Hủy
                        </button>
                      )}
                    </div>
                  </form>

                  <div className="lg:col-span-7 space-y-3">
                    {announcements.length === 0 ? (
                      <div className="bg-white border border-blue-100 rounded-xl p-8 text-center text-xs text-slate-500">
                        Chưa có thông báo nào. Tạo thông báo ở khung bên trái để gửi tới học sinh.
                      </div>
                    ) : (
                      announcements.map((ann) => (
                        <div
                          key={ann.id}
                          className="bg-white border border-blue-100 rounded-xl p-4 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h5 className="text-sm font-bold text-slate-900">{ann.title}</h5>
                                <span
                                  className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                                    ann.isActive
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : 'bg-slate-100 text-slate-500'
                                  }`}
                                >
                                  {ann.isActive ? 'Đang hiển thị' : 'Đã ẩn'}
                                </span>
                                {ann.targetClass && (
                                  <span className="text-[11px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-medium">
                                    Lớp {ann.targetClass}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-700 mt-1 whitespace-pre-line">
                                {ann.message}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 text-xs">
                            <button
                              type="button"
                              onClick={() => handleToggleAnn(ann.id, !ann.isActive)}
                              className="px-2.5 py-1 rounded bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium"
                            >
                              {ann.isActive ? 'Ẩn thông báo' : 'Bật hiển thị'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingAnnId(ann.id);
                                setAnnTitle(ann.title);
                                setAnnMessage(ann.message);
                                setAnnTargetClass(ann.targetClass);
                                setAnnTopicId(ann.topicId);
                                setAnnActive(ann.isActive);
                              }}
                              className="px-2.5 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium"
                            >
                              Sửa
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteAnn(ann.id)}
                              className="px-2.5 py-1 rounded bg-rose-50 text-rose-700 hover:bg-rose-100 font-medium"
                            >
                              Xóa
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: SETTINGS & RBAC ADMINS */}
              {activeTab === 'settings' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
                  <form
                    onSubmit={handleSaveSettings}
                    className="bg-white border border-blue-100 rounded-xl p-5 space-y-3.5"
                  >
                    <h4 className="text-sm font-bold text-slate-900">Cấu hình chung & Webhook</h4>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 block">
                        Tên ứng dụng / Đơn vị trường
                      </label>
                      <input
                        type="text"
                        required
                        value={schoolName}
                        onChange={(e) => setSchoolName(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 block">
                        Thông điệp chào mừng trên thanh trạng thái (tùy chọn)
                      </label>
                      <input
                        type="text"
                        value={welcomeBanner}
                        onChange={(e) => setWelcomeBanner(e.target.value)}
                        placeholder="Ví dụ: Chúc các em lớp 10 ôn tập hiệu quả!"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 block">
                        URL Google Sheets / Apps Script Webhook nhận báo cáo điểm
                      </label>
                      <input
                        type="url"
                        value={webhookUrl}
                        onChange={(e) => setWebhookUrl(e.target.value)}
                        placeholder="https://script.google.com/macros/s/.../exec (để trống dùng mặc định)"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {savingSettings ? 'Đang lưu...' : 'Lưu cài đặt'}
                    </button>

                    {supportsStandaloneExport() && (
                      <div className="pt-4 mt-2 border-t border-slate-100 space-y-2">
                        <h5 className="text-xs font-bold text-slate-900">
                          Tải tệp index.html độc lập (gửi qua Zalo / Email)
                        </h5>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          Gộp HTML, CSS, KaTeX và JavaScript vào 1 tệp{' '}
                          <code className="bg-slate-100 px-1 rounded">index.html</code> mở trực tiếp trên trình duyệt. Nếu muốn học sinh mở không cần Internet, hãy tắt tạm chế độ bắt buộc SĐT trong tab Danh sách HS (SĐT). Tính năng AI sinh đề/chấm bài vẫn cần chạy qua máy chủ web.
                        </p>
                        <a
                          href="/api/export/standalone-html"
                          download="index.html"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 text-xs font-semibold hover:bg-blue-100 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Tải tệp index.html hoàn chỉnh
                        </a>
                      </div>
                    )}
                  </form>

                  <div className="bg-white border border-blue-100 rounded-xl p-5 space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                          <Users className="w-4 h-4 text-blue-700" />
                          {isBootstrap ? 'Tạo đăng nhập cho Bạn quản trị' : 'Thông tin tài khoản Bạn quản trị'}
                        </h4>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                          {roleLabel || 'Quản trị viên'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        Quản trị viên chính: <strong>{BOOTSTRAP_ADMIN_EMAIL}</strong>
                      </p>
                      <div className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                        <span className="truncate">UID của bạn: {user.uid}</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(user.uid);
                            setCopiedUid(true);
                            setTimeout(() => setCopiedUid(false), 1800);
                          }}
                          className="inline-flex items-center gap-1 text-blue-700 font-semibold shrink-0 ml-auto"
                        >
                          <Copy className="w-3 h-3" />
                          {copiedUid ? 'Đã chép' : 'Chép UID'}
                        </button>
                      </div>
                    </div>

                    {!isBootstrap ? (
                      <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-4 space-y-1.5 text-xs text-blue-950">
                        <div className="font-bold flex items-center gap-1.5">
                          <UserCheck className="w-4 h-4 text-blue-700" />
                          Quyền Bạn quản trị đang hoạt động
                        </div>
                        <p className="text-slate-700 leading-relaxed">
                          Tài khoản <strong>{user.email}</strong> đã được cấp quyền đồng quản trị. Bạn có thể quản lý bảng điểm học sinh, danh sách SĐT đăng nhập, video 27 bài học, thông báo lớp và cài đặt chung. Việc thêm hoặc gỡ tài khoản Bạn quản trị khác do Quản trị viên chính thực hiện.
                        </p>
                      </div>
                    ) : (
                      <>
                        {/* Invite Co-Admin by Gmail (Zero friction) */}
                        <form onSubmit={handleCreateInvite} className="space-y-2.5 pt-3 border-t border-slate-100">
                          <div className="space-y-0.5">
                            <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                              <Mail className="w-3.5 h-3.5 text-blue-700" />
                              Mời Bạn quản trị bằng Gmail (khuyên dùng)
                            </p>
                            <p className="text-[11px] text-slate-500">
                              Chỉ cần nhập Gmail của bạn quản trị. Khi bạn đó bấm <strong>Đăng nhập bằng Google</strong>, quyền sẽ tự động kích hoạt ngay.
                            </p>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="email"
                              required
                              value={inviteEmail}
                              onChange={(e) => setInviteEmail(e.target.value)}
                              placeholder="Gmail bạn quản trị (vd: colan@gmail.com)"
                              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                            />
                            <input
                              type="text"
                              value={inviteName}
                              onChange={(e) => setInviteName(e.target.value)}
                              placeholder="Tên hiển thị (vd: Cô Lan - Tổ Toán)"
                              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                            />
                          </div>
                          <input
                            type="text"
                            value={inviteNote}
                            onChange={(e) => setInviteNote(e.target.value)}
                            placeholder="Ghi chú vai trò (tùy chọn, vd: Phụ trách lớp 10A2)"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                          <button
                            type="submit"
                            disabled={savingInvite}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:opacity-50"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            {savingInvite ? 'Đang tạo...' : 'Tạo đăng nhập Bạn quản trị'}
                          </button>
                        </form>

                        {/* List of Gmail invites */}
                        {adminInvites.length > 0 && (
                          <div className="space-y-2 pt-3 border-t border-slate-100">
                            <p className="text-xs font-bold text-slate-800">
                              Danh sách Bạn quản trị đã tạo ({adminInvites.length}):
                            </p>
                            <div className="space-y-2">
                              {adminInvites.map((inv) => (
                                <div
                                  key={inv.emailHash}
                                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-xs"
                                >
                                  <div className="min-w-0 space-y-0.5">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="font-bold text-slate-900">{inv.displayName}</span>
                                      <span
                                        className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                                          !inv.isActive
                                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                            : inv.activatedUid
                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                                        }`}
                                      >
                                        {!inv.isActive
                                          ? 'Đang tạm khóa'
                                          : inv.activatedUid
                                          ? 'Đã kích hoạt'
                                          : 'Chờ đăng nhập lần đầu'}
                                      </span>
                                    </div>
                                    <div className="text-[11px] text-slate-600 truncate">{inv.email}</div>
                                    {inv.note && (
                                      <div className="text-[11px] text-slate-500">{inv.note}</div>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => handleToggleInvite(inv)}
                                      className="px-2.5 py-1 rounded bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 font-medium"
                                    >
                                      {inv.isActive ? 'Tạm khóa' : 'Mở khóa'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteInvite(inv)}
                                      className="px-2.5 py-1 rounded bg-rose-50 text-rose-700 hover:bg-rose-100 font-medium"
                                    >
                                      Gỡ quyền
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Legacy / Direct UID grant collapsible */}
                        <div className="pt-3 border-t border-slate-100 space-y-2.5">
                          <button
                            type="button"
                            onClick={() => setShowUidGrantForm((v) => !v)}
                            className="text-xs font-semibold text-blue-700 hover:underline flex items-center gap-1"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            {showUidGrantForm
                              ? 'Ẩn mục cấp quyền thủ công bằng UID'
                              : 'Hoặc cấp quyền nhanh bằng Firebase UID'}
                          </button>

                          {showUidGrantForm && (
                            <form onSubmit={handleAddAdmin} className="space-y-2.5 bg-slate-50 border border-slate-200 rounded-lg p-3">
                              <input
                                type="text"
                                required
                                value={newAdminUid}
                                onChange={(e) => setNewAdminUid(e.target.value)}
                                placeholder="Firebase UID của Bạn quản trị"
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                              />
                              <div className="grid grid-cols-2 gap-2">
                                <input
                                  type="email"
                                  required
                                  value={newAdminEmail}
                                  onChange={(e) => setNewAdminEmail(e.target.value)}
                                  placeholder="Gmail"
                                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                                />
                                <input
                                  type="text"
                                  value={newAdminName}
                                  onChange={(e) => setNewAdminName(e.target.value)}
                                  placeholder="Họ tên hiển thị"
                                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                                />
                              </div>
                              <button
                                type="submit"
                                disabled={savingAdmin}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold hover:bg-blue-100"
                              >
                                <UserPlus className="w-3.5 h-3.5" />
                                {savingAdmin ? 'Đang thêm...' : 'Thêm theo UID'}
                              </button>
                            </form>
                          )}

                          {adminAccounts.filter((acc) => !acc.inviteId).length > 0 && (
                            <div className="space-y-2">
                              <p className="text-xs font-semibold text-slate-700">
                                Đồng quản trị thêm trực tiếp qua UID:
                              </p>
                              {adminAccounts
                                .filter((acc) => !acc.inviteId)
                                .map((acc) => (
                                  <div
                                    key={acc.uid}
                                    className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                                  >
                                    <div className="min-w-0">
                                      <div className="font-semibold text-slate-900 truncate">
                                        {acc.displayName} ({acc.email})
                                      </div>
                                      <div className="text-[11px] text-slate-500 truncate">
                                        UID: {acc.uid}
                                      </div>
                                    </div>
                                    {acc.uid !== user.uid && (
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteAdmin(acc.uid)}
                                        className="text-rose-600 hover:underline shrink-0"
                                      >
                                        Gỡ quyền
                                      </button>
                                    )}
                                  </div>
                                ))}
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
