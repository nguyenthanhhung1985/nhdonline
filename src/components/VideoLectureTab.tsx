import React, { useState, useEffect } from 'react';
import { Video, Link2, CheckCircle2, PlayCircle, RotateCcw, ExternalLink, MessageSquareQuote } from 'lucide-react';
import { LessonConfigRecord, MathTopic } from '../types/math';
import { MathRenderer } from './MathRenderer';

interface VideoLectureTabProps {
  topic: MathTopic;
  savedUrl?: string;
  adminConfig?: LessonConfigRecord;
  onSaveUrl: (topicId: string, url: string) => void;
}

function parseYouTubeEmbedUrl(raw: string): string | null {
  const input = raw.trim();
  if (!input) return null;
  try {
    const parsed = new URL(input);
    const host = parsed.hostname.replace(/^www\./, '');
    let videoId = '';
    if (host === 'youtu.be') {
      videoId = parsed.pathname.slice(1).split('/')[0];
    } else if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/embed/')[1]?.split('/')[0] || '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/shorts/')[1]?.split('/')[0] || '';
      } else {
        videoId = parsed.searchParams.get('v') || '';
      }
    }
    if (!videoId || !/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) return null;
    return `https://www.youtube.com/embed/${videoId}?rel=0`;
  } catch {
    return null;
  }
}

export const VideoLectureTab: React.FC<VideoLectureTabProps> = ({
  topic,
  savedUrl = '',
  adminConfig,
  onSaveUrl,
}) => {
  const isLocalCustom = Boolean(savedUrl.trim());
  const isAdminVideo = !isLocalCustom && Boolean(adminConfig?.customVideoUrl?.trim());
  const isCustomVideo = isLocalCustom || isAdminVideo;
  const effectiveUrl = savedUrl.trim() || adminConfig?.customVideoUrl?.trim() || topic.defaultVideoUrl || '';
  const [urlInput, setUrlInput] = useState(savedUrl);
  const [urlError, setUrlError] = useState('');

  useEffect(() => {
    setUrlInput(savedUrl);
    setUrlError('');
  }, [topic.id, savedUrl]);

  const embedUrl = parseYouTubeEmbedUrl(effectiveUrl);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) {
      onSaveUrl(topic.id, '');
      setUrlError('');
      return;
    }
    const valid = parseYouTubeEmbedUrl(urlInput);
    if (!valid) {
      setUrlError('Liên kết YouTube chưa hợp lệ. Ví dụ: https://www.youtube.com/watch?v=... hoặc https://youtu.be/...');
      return;
    }
    setUrlError('');
    onSaveUrl(topic.id, urlInput.trim());
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Video Player & Teacher URL Input */}
      <div className="lg:col-span-7 bg-white border border-blue-100 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-blue-700 shrink-0" />
              <h4 className="text-sm font-bold text-slate-900">
                {isCustomVideo ? 'Bài giảng tùy chỉnh của Giáo viên' : 'Bài giảng chuẩn SGK Kết nối tri thức'}
              </h4>
            </div>
            <p className="text-xs text-blue-800 font-medium truncate">
              {isCustomVideo ? 'Video do giáo viên gắn cho lớp' : topic.defaultVideoTitle}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {effectiveUrl && (
              <a
                href={effectiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Mở YouTube
              </a>
            )}
            {isCustomVideo && (
              <button
                type="button"
                onClick={() => {
                  setUrlInput('');
                  setUrlError('');
                  onSaveUrl(topic.id, '');
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Khôi phục video chuẩn SGK
              </button>
            )}
          </div>
        </div>

        {embedUrl ? (
          <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 aspect-video">
            <iframe
              key={embedUrl}
              src={embedUrl}
              title={isCustomVideo ? `Bài giảng ${topic.title}` : topic.defaultVideoTitle}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="w-full aspect-video rounded-xl border border-blue-100 bg-gradient-to-br from-blue-900 via-blue-800 to-sky-900 text-white p-6 flex flex-col items-center justify-center text-center space-y-3">
            <PlayCircle className="w-12 h-12 text-sky-300" />
            <div className="space-y-1 max-w-md">
              <p className="text-base font-bold">
                <MathRenderer content={topic.title} className="text-white" />
              </p>
              <p className="text-xs text-blue-100 leading-relaxed">
                <MathRenderer content={topic.defaultVideoNote} className="text-blue-100" />
              </p>
            </div>
          </div>
        )}

        <div className="bg-blue-50/70 border border-blue-100 rounded-lg px-3.5 py-2.5 text-xs text-slate-700">
          <strong className="text-blue-900">Trọng tâm bài giảng: </strong>
          <MathRenderer content={topic.defaultVideoNote} />
        </div>

        {adminConfig?.teacherNote && (
          <div className="bg-sky-50 border border-sky-200 rounded-lg px-3.5 py-2.5 text-xs text-sky-950 flex items-start gap-2">
            <MessageSquareQuote className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <strong className="text-blue-900">Dặn dò của Giáo viên / Quản trị viên: </strong>
              <span>{adminConfig.teacherNote}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-2 pt-1 border-t border-slate-100">
          <label className="text-xs font-semibold text-slate-700 block">
            Tùy chọn Giáo viên: Thay thế bằng link YouTube bài giảng riêng của lớp (để trống để dùng video chuẩn SGK)
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  setUrlError('');
                }}
                placeholder="Dán link YouTube khác nếu muốn thay video mặc định..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              Lưu & Phát video
            </button>
          </div>
          {urlError && <p className="text-xs text-rose-600">{urlError}</p>}
        </form>
      </div>

      {/* Right: Core Knowledge Summary for this Video */}
      <div className="lg:col-span-5 bg-white border border-blue-100 rounded-xl p-5 shadow-xs space-y-4">
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-slate-900">Tóm tắt kiến thức cốt lõi</h4>
          <p className="text-xs text-slate-500">
            Những ghi nhớ quan trọng nhất cần nắm vững khi xem bài giảng bài học này.
          </p>
        </div>

        <ul className="space-y-3">
          {topic.videoSummaryPoints.map((pt, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 bg-blue-50/60 border border-blue-100 rounded-lg p-3 text-sm text-slate-800"
            >
              <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <MathRenderer content={pt} />
            </li>
          ))}
        </ul>

        <div className="pt-2 border-t border-slate-100 text-xs text-slate-600">
          <strong className="text-slate-800">Mục tiêu đạt chuẩn:</strong>{' '}
          <MathRenderer content={topic.summary} />
        </div>

        {topic.commonMistakes.length > 0 && (
          <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5 space-y-2">
            <p className="text-xs font-bold text-amber-900">
              Cảnh báo lỗi sai hay gặp khi học bài này:
            </p>
            <ul className="space-y-1.5 text-xs text-amber-950">
              {topic.commonMistakes.map((cm, idx) => (
                <li key={idx} className="flex items-start gap-1.5 leading-relaxed">
                  <span className="font-bold text-amber-700 shrink-0">•</span>
                  <MathRenderer content={cm.mistake} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
