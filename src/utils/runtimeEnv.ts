export function isStandaloneFileMode(): boolean {
  return typeof window !== 'undefined' && window.location.protocol === 'file:';
}

export function isStaticHostingMode(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.protocol === 'file:' ||
    window.location.hostname.endsWith('.github.io')
  );
}

export function supportsStandaloneExport(): boolean {
  if (typeof window === 'undefined') return false;
  if (isStaticHostingMode()) return false;
  return !window.location.hostname.endsWith('.vercel.app');
}

export const STANDALONE_AI_UNAVAILABLE_MSG =
  'Tính năng AI (sinh đề, gợi ý Socratic, chấm bài tự luận) cần chạy qua máy chủ Node (/api/*) để bảo mật khóa API. Trên tệp HTML tĩnh hoặc GitHub Pages, bạn vẫn sử dụng đầy đủ Lý thuyết, Công thức KaTeX, Lỗi sai thường gặp và 25 Mô phỏng trực quan.';
