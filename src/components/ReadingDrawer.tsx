import { useRef, useState } from 'react';
import { Bookmark, Heart, Share2, X } from 'lucide-react';
import { FeedItem } from '../types';
import { TOPIC_META } from '../data/content';
import { MediaImage } from './MediaImage';
import { TOPIC_GLYPH_MAP } from './Glyphs';

interface ReadingDrawerProps {
  item: FeedItem | null;
  liked: boolean;
  saved: boolean;
  onClose: () => void;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onShare: (item: FeedItem) => void;
  onOpenEvent?: (eventId: string) => void;
}

export function ReadingDrawer({
  item,
  liked,
  saved,
  onClose,
  onToggleLike,
  onToggleSave,
  onShare,
  onOpenEvent,
}: ReadingDrawerProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  if (!item) return null;

  const topicInfo = TOPIC_META[item.topic];

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setProgress(max > 0 ? Math.min(100, (el.scrollTop / max) * 100) : 100);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="absolute inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up relative flex h-[95%] w-full flex-col overflow-hidden rounded-t-2xl border-t border-[var(--color-paper-line)] bg-[var(--color-paper-card)] text-[var(--color-paper-ink)] dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-deck)] dark:text-[#f4f1ea]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Reading Progress Bar */}
        <div className="h-[3px] w-full bg-[var(--color-paper-inset)] dark:bg-[var(--color-ink-panel)]">
          <div
            className="h-full bg-[var(--color-signal)] transition-[width] duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Sticky Drawer Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--color-paper-line)] px-4 py-3 dark:border-[var(--color-ink-line)]">
          <div className="flex items-center gap-2">
            <span
              className={`rounded-sm px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] ${topicInfo.badgeClass}`}
            >
              {topicInfo.label}
            </span>
            <span className="font-mono text-[11px] text-[var(--color-paper-ink)]/65 dark:text-[#f4f1ea]/65">
              {item.issueCode} · {item.durationLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close reader"
            className="grid size-10 place-items-center rounded-sm border border-transparent hover:border-[var(--color-paper-line)] hover:bg-[var(--color-paper-inset)] dark:hover:border-[var(--color-ink-line)] dark:hover:bg-[var(--color-ink-panel)]"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Scrollable Essay Body */}
        <div ref={scrollRef} onScroll={handleScroll} className="flex-1 overflow-y-auto">
          <div className="relative h-60 w-full overflow-hidden bg-black sm:h-72">
            <MediaImage
              src={item.img}
              alt={item.title}
              fallbackGlyph={TOPIC_GLYPH_MAP[item.topic]}
              className="h-full w-full object-cover"
            />
            <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-20" />
          </div>

          <div className="mx-auto max-w-xl px-5 py-6 sm:px-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--color-signal-press)] dark:text-[var(--color-signal)]">
              Ghotona Dispatch · {item.publishedAt}
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold leading-[1.12] tracking-tight sm:text-4xl">
              {item.title}
            </h1>

            <div className="mt-4 flex items-center gap-3 border-y border-[var(--color-paper-line)] py-3 dark:border-[var(--color-ink-line)]">
              <img
                src={item.authorAvatar}
                alt={item.author}
                className="size-9 rounded-full border border-[var(--color-paper-line)] bg-white object-cover dark:border-[var(--color-ink-line)]"
              />
              <div>
                <p className="text-sm font-bold leading-tight">{item.author}</p>
                <p className="font-mono text-[11px] text-[var(--color-paper-ink)]/65 dark:text-[#f4f1ea]/65">
                  {item.authorHandle}
                </p>
              </div>
            </div>

            {item.pullQuote && (
              <blockquote className="my-6 border-y border-[var(--color-signal)]/50 py-4 font-reading text-xl italic leading-snug text-[var(--color-signal-press)] dark:text-[#ff758d]">
                {item.pullQuote}
              </blockquote>
            )}

            <div className="mt-5 space-y-5 font-reading text-[18px] leading-[1.7] text-[var(--color-paper-ink)]/92 dark:text-[#f4f1ea]/92">
              {item.body.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            {item.relatedEventId && onOpenEvent && (
              <div className="mt-8 rounded-md border border-[var(--color-paper-line)] bg-[var(--color-paper-inset)] p-4 dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-signal-press)] dark:text-[var(--color-amber-crt)]">
                  Side Quest Connection
                </p>
                <p className="mt-1 text-sm">
                  This story connects to a live cultural event happening in Dhaka.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenEvent(item.relatedEventId!);
                  }}
                  className="zine-shadow-sm mt-3 rounded-sm border border-[var(--color-paper-ink)] bg-[var(--color-signal)] px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-white dark:border-white/30"
                >
                  Open Event Ticket Card
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Action Footer */}
        <div className="flex shrink-0 items-center justify-between border-t border-[var(--color-paper-line)] bg-[var(--color-paper-warm)] px-4 py-2.5 dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleLike(item.id)}
              className={`flex min-h-[40px] items-center gap-1.5 rounded-sm border px-3 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors ${
                liked
                  ? 'border-[var(--color-signal)] bg-[var(--color-signal)] text-white'
                  : 'border-[var(--color-paper-line)] hover:border-[var(--color-paper-ink)] dark:border-[var(--color-ink-line)] dark:hover:border-white/40'
              }`}
            >
              <Heart className={`size-4 ${liked ? 'fill-current' : ''}`} />
              {liked ? 'Liked' : 'Like'}
            </button>

            <button
              type="button"
              onClick={() => onToggleSave(item.id)}
              className={`flex min-h-[40px] items-center gap-1.5 rounded-sm border px-3 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors ${
                saved
                  ? 'border-[var(--color-amber-crt)] bg-[var(--color-amber-crt)] text-[#141004]'
                  : 'border-[var(--color-paper-line)] hover:border-[var(--color-paper-ink)] dark:border-[var(--color-ink-line)] dark:hover:border-white/40'
              }`}
            >
              <Bookmark className={`size-4 ${saved ? 'fill-current' : ''}`} />
              {saved ? 'Saved' : 'Save'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => onShare(item)}
            className="flex min-h-[40px] items-center gap-1.5 rounded-sm border border-[var(--color-paper-line)] px-3 font-mono text-[11px] font-bold uppercase tracking-wider hover:border-[var(--color-paper-ink)] dark:border-[var(--color-ink-line)] dark:hover:border-white/40"
          >
            <Share2 className="size-4" />
            Share
          </button>
        </div>
      </div>
    </div>
  );
}
