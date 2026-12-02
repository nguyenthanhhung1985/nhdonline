import React, { useState } from 'react';
import {
  BookOpen,
  Compass,
  Trophy,
  ArrowRight,
  GraduationCap,
  Phone,
  ShieldCheck,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  normalizePhoneNumber,
  verifyStudentPhoneAllowed,
} from '../services/firestoreService';

interface OnboardingModalProps {
  initialName?: string;
  initialClass?: string;
  initialPhone?: string;
  requirePhoneLogin?: boolean;
  noticeMessage?: string | null;
  onOpenAdmin?: () => void;
  onComplete: (name: string, className: string, phone: string) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  initialName = '',
  initialClass = '',
  initialPhone = '',
  requirePhoneLogin = true,
  noticeMessage = null,
  onOpenAdmin,
  onComplete,
}) => {
  const [name, setName] = useState(initialName);
  const [className, setClassName] = useState(initialClass);
  const [phone, setPhone] = useState(initialPhone);
  const [checkingPhone, setCheckingPhone] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanClass = className.trim();
    const rawPhone = phone.trim();

    if (!cleanName || !cleanClass) {
      setError('Vui lòng nhập đầy đủ Họ và tên và Lớp để bắt đầu lộ trình học.');
      return;
    }

    const normalized = normalizePhoneNumber(rawPhone);
    if (requirePhoneLogin && !rawPhone) {
      setError('Vui lòng nhập số điện thoại đã đăng ký với người quản trị để đăng nhập.');
      return;
    }

    if (rawPhone && !normalized) {
      setError('Số điện thoại không hợp lệ (cần 9–11 chữ số, ví dụ: 0912345678).');
      return;
    }

    if (requirePhoneLogin) {
      setCheckingPhone(true);
      setError('');
      try {
        const result = await verifyStudentPhoneAllowed(normalized);
        if (!result.allowed) {
          setError(
            `Số điện thoại ${result.normalizedPhone} chưa được đăng ký với người quản trị hoặc đang tạm khóa. Vui lòng liên hệ giáo viên/quản trị viên để được cấp quyền.`
          );
          setCheckingPhone(false);
          return;
        }
        onComplete(cleanName, cleanClass, result.normalizedPhone);
      } catch {
        setError('Không thể xác thực số điện thoại lúc này. Vui lòng kiểm tra kết nối và thử lại.');
      } finally {
        setCheckingPhone(false);
      }
      return;
    }

    onComplete(cleanName, cleanClass, normalized);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-sky-50 flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-4xl bg-white border border-blue-100 rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Brand & Curriculum Overview */}
        <div className="lg:col-span-6 bg-blue-700 text-white p-8 flex flex-col justify-between space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-blue-100 text-xs font-semibold">
              <GraduationCap className="w-4 h-4" />
              <span>SGK Toán 10 — Kết nối tri thức với cuộc sống (9 Chương · 27 Bài)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight" style={{ textWrap: 'balance' }}>
              Toán 10 Tương Tác & Luyện Đề Chuẩn Bộ GD&ĐT
            </h1>
            <p className="text-sm text-blue-100 leading-relaxed">
              Học sâu hiểu bản chất từng chương, từng bài học lớp 10 qua mô phỏng đồ thị thời gian thực, gia sư AI gợi ý từng bước Socratic và bộ đề 21 câu (thang 10 điểm) chấm tự động.
            </p>
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <BookOpen className="w-5 h-5 text-sky-200 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">Công thức KaTeX & Hình vẽ chuẩn SGK</div>
                <div className="text-xs text-blue-100">Hiển thị sắc nét mệnh đề, tập hợp, vectơ, parabol, conic, thống kê và xác suất cổ điển.</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Compass className="w-5 h-5 text-sky-200 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">Mô phỏng trực quan & Casio fx-580VN X</div>
                <div className="text-xs text-blue-100">Thực hành bấm máy tính ảo từng bài học, nhận biết lỗi sai thao tác và dẫn dắt Socratic.</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Trophy className="w-5 h-5 text-sky-200 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">Hệ thống XP, Streak & Huy hiệu</div>
                <div className="text-xs text-blue-100">Tập sự → Chuyên gia → Bậc thầy Toán học khi chinh phục điểm 10/10.</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Required Student Input Form */}
        <div className="lg:col-span-6 p-8 flex flex-col justify-center space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-slate-900">Đăng nhập Học sinh Lớp 10</h2>
              <p className="text-sm text-slate-500">
                Nhập Số điện thoại, Họ tên và Lớp để vào học và đồng bộ báo cáo điểm.
              </p>
            </div>
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold hover:bg-blue-100 transition-colors shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-blue-700" />
                Quản trị / Bạn quản trị
              </button>
            )}
          </div>

          {noticeMessage && (
            <div className="flex items-start gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{noticeMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="student-phone" className="block text-sm font-semibold text-slate-800">
                Số điện thoại đã đăng ký với quản trị viên{' '}
                {requirePhoneLogin ? (
                  <span className="text-rose-600">*</span>
                ) : (
                  <span className="text-xs font-normal text-slate-500">(tùy chọn)</span>
                )}
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="student-phone"
                  type="tel"
                  inputMode="tel"
                  required={requirePhoneLogin}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setError('');
                  }}
                  placeholder="Ví dụ: 0912 345 678"
                  className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                />
              </div>
              {requirePhoneLogin && (
                <p className="text-[11px] text-blue-700 font-medium">
                  Chỉ số điện thoại đã đăng ký với giáo viên / quản trị viên mới được phép đăng nhập vào học.
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="student-name" className="block text-sm font-semibold text-slate-800">
                Họ và tên học sinh <span className="text-rose-600">*</span>
              </label>
              <input
                id="student-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
                placeholder="Ví dụ: Nguyễn Minh Anh"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="student-class" className="block text-sm font-semibold text-slate-800">
                Lớp <span className="text-rose-600">*</span>
              </label>
              <input
                id="student-class"
                type="text"
                value={className}
                onChange={(e) => {
                  setClassName(e.target.value);
                  setError('');
                }}
                placeholder="Ví dụ: 10A1, 10A2, 10C1"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {['10A1', '10A2', '10A3', '10A4'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setClassName(preset);
                      setError('');
                    }}
                    className="px-2.5 py-1 text-xs font-medium rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={checkingPhone}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 disabled:opacity-60 transition-colors shadow-xs"
            >
              {checkingPhone ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Đang xác thực số điện thoại...
                </>
              ) : (
                <>
                  Vào không gian học tập
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
