import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Film,
  Heart,
  MapPin,
  Maximize2,
  MessageCircle,
  Pause,
  Play,
  Share2,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { FeedItem, NonAllTopic, StoryItem, Topic } from '../types';
import { formatCompactCount, TOPIC_LIST, TOPIC_META } from '../data/content';
import { MediaImage } from './MediaImage';
import { TOPIC_GLYPH_MAP } from './Glyphs';
import { StoriesTray } from './StoriesTray';

interface FeedViewProps {
  items: FeedItem[];
  activeTopic: Topic;
  onSelectTopic: (topic: Topic) => void;
  stories: StoryItem[];
  viewedStoryIds: Set<string>;
  onOpenStory: (index: number) => void;
  likedIds: Set<string>;
  savedIds: Set<string>;
  commentCounts: Record<string, number>;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onOpenComments: (item: FeedItem) => void;
  onOpenReader: (item: FeedItem) => void;
  onOpenDocumentary: (item: FeedItem) => void;
  onOpenEvent: (eventId: string) => void;
  onShare: (item: FeedItem) => void;
  activeIndex: number;
  onActiveIndexChange: (idx: number) => void;
  focusItemId?: string | null;
  onClearFocus?: () => void;
}

const FORMAT_LABELS: Record<FeedItem['type'], string> = {
  carousel: 'Photo Carousel',
  'short-video': 'Video Reel',
  documentary: 'Documentary',
  'event-review': 'Event Review',
  longform: 'Writing',
};

export function FeedView({
  items,
  activeTopic,
  onSelectTopic,
  stories,
  viewedStoryIds,
  onOpenStory,
  likedIds,
  savedIds,
  commentCounts,
  onToggleLike,
  onToggleSave,
  onOpenComments,
  onOpenReader,
  onOpenDocumentary,
  onOpenEvent,
  onShare,
  activeIndex,
  onActiveIndexChange,
  focusItemId,
  onClearFocus,
}: FeedViewProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [popHeartId, setPopHeartId] = useState<string | null>(null);
  const [slideIndexes, setSlideIndexes] = useState<Record<string, number>>({});
  const [playingVideos, setPlayingVideos] = useState<Record<string, boolean>>({});
  const [mutedVideos, setMutedVideos] = useState<Record<string, boolean>>({});
  const [scrubberValues, setScrubberValues] = useState<Record<string, number>>({});
  const [showScrubberId, setShowScrubberId] = useState<string | null>(null);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    if (focusItemId) {
      const targetIdx = items.findIndex((i) => i.id === focusItemId);
      if (targetIdx >= 0) {
        const target = el.children[targetIdx] as HTMLElement | undefined;
        if (target) {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
          onActiveIndexChange(targetIdx);
        }
        onClearFocus?.();
        return;
      }
    }
    el.scrollTo({ top: 0, behavior: 'auto' });
    onActiveIndexChange(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTopic, focusItemId, items.length]);

  useEffect(() => {
    const container = scrollerRef.current;
    if (!container) return;

    const cards = Array.from(container.querySelectorAll<HTMLElement>('[data-feed-index]'));
    if (cards.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let bestEntry: IntersectionObserverEntry | null = null;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (!bestEntry || entry.intersectionRatio > bestEntry.intersectionRatio) {
              bestEntry = entry;
            }
          }
        }
        if (bestEntry) {
          const idx = Number((bestEntry.target as HTMLElement).dataset.feedIndex);
          if (!Number.isNaN(idx)) {
            onActiveIndexChange(idx);
          }
        }
      },
      { root: container, threshold: [0.55, 0.8] }
    );

    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [items, onActiveIndexChange]);

  useEffect(() => {
    const activeItem = items[activeIndex];
    if (!activeItem) return;
    if (activeItem.type !== 'short-video' && activeItem.type !== 'documentary') return;
    const isPlaying = playingVideos[activeItem.id] !== false;
    if (!isPlaying) return;

    const interval = window.setInterval(() => {
      setScrubberValues((prev) => {
        const cur = prev[activeItem.id] ?? 12;
        return { ...prev, [activeItem.id]: cur >= 100 ? 0 : cur + 0.5 };
      });
    }, 250);

    return () => window.clearInterval(interval);
  }, [activeIndex, items, playingVideos]);

  const scrollToIndex = (targetIdx: number) => {
    const container = scrollerRef.current;
    if (!container) return;
    const clamped = Math.max(0, Math.min(items.length - 1, targetIdx));
    const card = container.querySelector<HTMLElement>(`[data-feed-index="${clamped}"]`);
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (document.querySelector('[role="dialog"]')) return;

      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        scrollToIndex(activeIndex + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        scrollToIndex(activeIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, items.length]);

  const handleDoubleTapLike = (item: FeedItem) => {
    if (!likedIds.has(item.id)) {
      onToggleLike(item.id);
    }
    setPopHeartId(item.id);
    window.setTimeout(() => setPopHeartId((cur) => (cur === item.id ? null : cur)), 720);
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      {/* Compact Instagram-style Stories Tray + Topic Chips */}
      <div className="z-20 shrink-0 border-b border-[var(--color-paper-line)] bg-[var(--color-paper-card)] dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-deck)]">
        <StoriesTray stories={stories} viewedIds={viewedStoryIds} onOpenStory={onOpenStory} />

        <div
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-[var(--color-paper-line)]/70 px-3 py-2 dark:border-[var(--color-ink-line)]/80"
          role="tablist"
          aria-label="Filter feed by topic"
        >
          {TOPIC_LIST.map((topic) => {
            const active = activeTopic === topic.id;
            return (
              <button
                key={topic.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectTopic(topic.id)}
                className={`min-h-[32px] shrink-0 rounded-sm border px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-all ${
                  active
                    ? 'border-[var(--color-signal)] bg-[var(--color-signal)] text-white shadow-[2px_2px_0px_rgba(0,0,0,0.55)] dark:shadow-[2px_2px_0px_rgba(255,255,255,0.28)]'
                    : 'border-[var(--color-paper-line)] bg-[var(--color-paper-warm)] text-[var(--color-paper-ink)]/80 hover:border-[var(--color-paper-ink)] dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)] dark:text-[#f4f1ea]/75 dark:hover:border-white/40'
                }`}
              >
                {topic.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main TikTok-Style Vertical Snap Feed Stage */}
      <div className="relative flex-1 overflow-hidden">
        <div
          ref={scrollerRef}
          className="no-scrollbar h-full w-full snap-y snap-mandatory overflow-y-scroll scroll-smooth"
        >
          {items.length === 0 ? (
            <div className="grid h-full place-items-center p-8 text-center">
              <div className="max-w-xs space-y-3">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--color-signal)]">
                  Empty Channel
                </p>
                <p className="font-display text-xl font-bold">
                  No dispatches in this lane yet.
                </p>
                <button
                  type="button"
                  onClick={() => onSelectTopic('all')}
                  className="zine-shadow-sm mt-2 rounded-sm border border-[var(--color-paper-ink)] bg-[var(--color-signal)] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-white dark:border-white/30"
                >
                  Reset to For You
                </button>
              </div>
            </div>
          ) : (
            items.map((item, idx) => {
              const topicInfo = TOPIC_META[item.topic];
              const liked = likedIds.has(item.id);
              const saved = savedIds.has(item.id);
              const totalLikes = item.likes + (liked ? 1 : 0);
              const totalSaves = item.saves + (saved ? 1 : 0);
              const totalComments = commentCounts[item.id] ?? item.comments.length;

              const slides = item.slides ?? [];
              const slideIdx = slideIndexes[item.id] ?? 0;
              const activeSlide = slides[slideIdx];
              const isPlaying = playingVideos[item.id] !== false;
              const isMuted = mutedVideos[item.id] !== false;
              const progress = scrubberValues[item.id] ?? 12;

              // Split clean layout when image already contains poster text / writing
              const useCleanSplitCard =
                Boolean(item.hasEmbeddedText) || item.type === 'event-review';

              if (useCleanSplitCard) {
                return (
                  <article
                    key={item.id}
                    data-feed-index={idx}
                    className="relative flex h-full w-full snap-start snap-always flex-col overflow-hidden bg-[var(--color-paper-warm)] text-[var(--color-paper-ink)] dark:bg-[var(--color-ink-deck)] dark:text-[#f4f1ea]"
                    onDoubleClick={() => handleDoubleTapLike(item)}
                  >
                    {/* Minimal Post Header Bar (Instagram-clean, zero image clutter) */}
                    <div className="flex shrink-0 items-center justify-between border-b border-[var(--color-paper-line)] bg-[var(--color-paper-warm)] px-3.5 py-2.5 dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-deck)]">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <img
                          src={item.authorAvatar}
                          alt={item.author}
                          className="size-8 shrink-0 rounded-full border border-[var(--color-paper-line)] object-cover dark:border-white/25"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold leading-tight">{item.author}</p>
                          <p className="font-mono text-[10px] uppercase tracking-wider opacity-65">
                            {FORMAT_LABELS[item.type]} · {item.publishedAt}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectTopic(item.topic as NonAllTopic)}
                        className={`shrink-0 rounded-sm px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${topicInfo.badgeClass}`}
                      >
                        {topicInfo.label}
                      </button>
                    </div>

                    {/* Completely Unobstructed Visual Stage (No text overlaid on top of poster!) */}
                    <div
                      className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[#101014]"
                      onClick={() => {
                        if (item.type === 'short-video' || item.type === 'documentary') {
                          setPlayingVideos((prev) => ({ ...prev, [item.id]: !isPlaying }));
                        }
                      }}
                    >
                      <MediaImage
                        src={item.img}
                        alt=""
                        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
                      />
                      <MediaImage
                        src={item.img}
                        alt={item.title}
                        fallbackGlyph={TOPIC_GLYPH_MAP[item.topic]}
                        className={`relative z-10 h-full w-full object-contain ${
                          (item.type === 'short-video' || item.type === 'documentary') &&
                          idx === activeIndex
                            ? `transition-transform duration-500 ${isPlaying ? 'scale-[1.01]' : 'scale-100'}`
                            : ''
                        }`}
                      />

                      {item.type === 'documentary' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenDocumentary(item);
                          }}
                          className="absolute bottom-2.5 right-2.5 z-20 flex items-center gap-1 rounded-sm border border-white/40 bg-black/75 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm hover:bg-[var(--color-signal)]"
                        >
                          <Maximize2 className="size-3" />
                          Expand
                        </button>
                      )}

                      {item.type === 'short-video' && !isPlaying && (
                        <div className="pointer-events-none absolute inset-0 z-20 grid place-items-center bg-black/30">
                          <div className="grid size-14 place-items-center rounded-full border border-white/60 bg-black/65">
                            <Play className="ml-0.5 size-6 fill-white text-white" />
                          </div>
                        </div>
                      )}

                      {item.type === 'short-video' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setMutedVideos((prev) => ({ ...prev, [item.id]: !isMuted }));
                          }}
                          aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                          className="absolute bottom-2.5 right-2.5 z-20 grid size-8 place-items-center rounded-sm border border-white/35 bg-black/70 text-white"
                        >
                          {isMuted ? (
                            <VolumeX className="size-4" />
                          ) : (
                            <Volume2 className="size-4 text-[var(--color-teal-crt)]" />
                          )}
                        </button>
                      )}

                      {popHeartId === item.id && (
                        <div className="pointer-events-none absolute inset-0 z-30 grid place-items-center">
                          <Heart className="animate-heart-pop size-20 fill-[var(--color-signal)] text-[var(--color-signal)] drop-shadow-[0_4px_20px_rgba(255,48,79,0.6)]" />
                        </div>
                      )}
                    </div>

                    {/* Clean Below-Image Caption & Action Deck */}
                    <div className="shrink-0 space-y-2.5 border-t border-[var(--color-paper-line)] bg-[var(--color-paper-warm)] px-3.5 pb-3 pt-2.5 dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-deck)]">
                      {/* Horizontal Instagram Action Bar */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3.5">
                          <button
                            type="button"
                            onClick={() => onToggleLike(item.id)}
                            aria-label={liked ? 'Unlike post' : 'Like post'}
                            className={`flex items-center gap-1 font-mono text-[11px] font-bold tabular-nums ${
                              liked ? 'text-[var(--color-signal)]' : ''
                            }`}
                          >
                            <Heart className={`size-5 ${liked ? 'fill-current' : ''}`} />
                            {formatCompactCount(totalLikes)}
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenComments(item)}
                            aria-label="Open comments"
                            className="flex items-center gap-1 font-mono text-[11px] font-bold tabular-nums"
                          >
                            <MessageCircle className="size-5" />
                            {formatCompactCount(totalComments)}
                          </button>

                          <button
                            type="button"
                            onClick={() => onShare(item)}
                            aria-label="Share post"
                            className="flex items-center gap-1 font-mono text-[11px] font-bold tabular-nums"
                          >
                            <Share2 className="size-[19px]" />
                            {formatCompactCount(item.shares)}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleSave(item.id)}
                          aria-label={saved ? 'Remove bookmark' : 'Save post'}
                          className={`flex items-center gap-1 font-mono text-[11px] font-bold tabular-nums ${
                            saved ? 'text-[var(--color-signal-press)] dark:text-[var(--color-amber-crt)]' : ''
                          }`}
                        >
                          <Bookmark className={`size-5 ${saved ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      {/* Event Review Stamp Strip */}
                      {item.reviewMeta && (
                        <div className="flex items-center justify-between gap-2 rounded-sm border border-[var(--color-paper-line)] bg-[var(--color-paper-inset)] px-2.5 py-1.5 font-mono text-[10px] dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]">
                          <span className="flex min-w-0 items-center gap-1 truncate font-bold">
                            <MapPin className="size-3 shrink-0 text-[var(--color-signal)]" />
                            {item.reviewMeta.venue}
                          </span>
                          <span className="flex shrink-0 items-center gap-1 font-bold text-[var(--color-signal-press)] dark:text-[var(--color-amber-crt)]">
                            <Star className="size-3 fill-current" />
                            {item.reviewMeta.score}
                          </span>
                        </div>
                      )}

                      {/* Crisp Title & Note */}
                      <div>
                        <h2 className="font-display text-[17px] font-bold leading-snug">
                          {item.title}
                        </h2>
                        <p className="mt-0.5 line-clamp-2 font-reading text-[13px] leading-snug opacity-80">
                          {item.reviewMeta ? item.reviewMeta.highlight : item.excerpt}
                        </p>
                      </div>

                      {/* Actions Row */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenReader(item)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-sm border border-[var(--color-paper-ink)] bg-[var(--color-paper-ink)] px-3 font-mono text-[10px] font-bold uppercase tracking-wider text-white dark:border-white/30 dark:bg-white dark:text-black"
                        >
                          {item.type === 'event-review'
                            ? 'Read Review'
                            : item.type === 'documentary'
                            ? 'Episode Notes'
                            : 'Details'}
                          <ArrowRight className="size-3" />
                        </button>
                        {item.relatedEventId && (
                          <button
                            type="button"
                            onClick={() => onOpenEvent(item.relatedEventId!)}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-sm border border-[var(--color-signal)] px-3 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--color-signal-press)] dark:text-[var(--color-signal)]"
                          >
                            Event Ticket
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              }

              /* Full-Bleed TikTok-Style Visual Stage (for clean text-free photos & art!) */
              return (
                <article
                  key={item.id}
                  data-feed-index={idx}
                  className="relative h-full w-full snap-start snap-always overflow-hidden bg-[#0a0a0d] text-white"
                  onDoubleClick={() => handleDoubleTapLike(item)}
                >
                  {item.type === 'carousel' && activeSlide ? (
                    <div className="relative h-full w-full overflow-hidden bg-black">
                      <MediaImage
                        key={activeSlide.image}
                        src={activeSlide.image}
                        alt={activeSlide.caption}
                        fallbackGlyph={TOPIC_GLYPH_MAP[item.topic]}
                        className="h-full w-full object-cover transition-opacity duration-300"
                      />
                      <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-15" />

                      {/* Segmented Top Progress Bars */}
                      <div className="absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-black/75 via-black/30 to-transparent px-3.5 pb-4 pt-3">
                        <div className="flex gap-1.5">
                          {slides.map((s, sIdx) => (
                            <button
                              key={s.caption}
                              type="button"
                              aria-label={`Go to slide ${sIdx + 1}`}
                              onClick={() =>
                                setSlideIndexes((prev) => ({ ...prev, [item.id]: sIdx }))
                              }
                              className="h-1 flex-1 rounded-full bg-white/30"
                            >
                              <span
                                className={`block h-full rounded-full ${
                                  sIdx === slideIdx
                                    ? 'bg-[var(--color-signal)]'
                                    : sIdx < slideIdx
                                    ? 'bg-white'
                                    : 'bg-transparent'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                        <div className="mt-2 flex items-center justify-between pr-10">
                          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-white/90">
                            {item.issueCode} · Photo Carousel
                          </span>
                          <span className="rounded-sm border border-white/35 bg-black/55 px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums text-white">
                            {slideIdx + 1}/{slides.length}
                          </span>
                        </div>
                      </div>

                      {slideIdx > 0 && (
                        <button
                          type="button"
                          aria-label="Previous slide"
                          onClick={() =>
                            setSlideIndexes((prev) => ({ ...prev, [item.id]: slideIdx - 1 }))
                          }
                          className="absolute left-2.5 top-[42%] z-20 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-white/35 bg-black/55 text-white backdrop-blur-sm hover:bg-[var(--color-signal)]"
                        >
                          <ChevronLeft className="size-5" />
                        </button>
                      )}
                      {slideIdx < slides.length - 1 && (
                        <button
                          type="button"
                          aria-label="Next slide"
                          onClick={() =>
                            setSlideIndexes((prev) => ({ ...prev, [item.id]: slideIdx + 1 }))
                          }
                          className="absolute right-14 top-[42%] z-20 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-white/35 bg-black/55 text-white backdrop-blur-sm hover:bg-[var(--color-signal)]"
                        >
                          <ChevronRight className="size-5" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <div
                      className="relative h-full w-full overflow-hidden bg-black"
                      onClick={() => {
                        if (item.type === 'short-video') {
                          setPlayingVideos((prev) => ({ ...prev, [item.id]: !isPlaying }));
                          setShowScrubberId((cur) => (cur === item.id ? null : item.id));
                        }
                      }}
                    >
                      <MediaImage
                        src={item.img}
                        alt={item.title}
                        fallbackGlyph={TOPIC_GLYPH_MAP[item.topic]}
                        className={`h-full w-full object-cover ${
                          item.type === 'short-video' && idx === activeIndex
                            ? `animate-reel ${!isPlaying ? 'animate-reel-paused' : ''}`
                            : ''
                        }`}
                      />
                      <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-18" />

                      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-gradient-to-b from-black/65 to-transparent px-3.5 py-3 pr-12">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-white/90 tabular-nums">
                          {item.type === 'short-video' && <Film className="size-3" />}
                          {FORMAT_LABELS[item.type]} · {item.durationLabel}
                        </span>
                        {item.type === 'short-video' && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setMutedVideos((prev) => ({ ...prev, [item.id]: !isMuted }));
                            }}
                            aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                            className="pointer-events-auto flex items-center gap-1 rounded-sm border border-white/35 bg-black/55 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white"
                          >
                            {isMuted ? (
                              <VolumeX className="size-3.5" />
                            ) : (
                              <Volume2 className="size-3.5 text-[var(--color-teal-crt)]" />
                            )}
                          </button>
                        )}
                      </div>

                      {item.type === 'short-video' && !isPlaying && (
                        <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-black/25">
                          <div className="grid size-16 place-items-center rounded-full border border-white/60 bg-black/60 backdrop-blur-sm">
                            <Play className="ml-0.5 size-7 fill-white text-white" />
                          </div>
                        </div>
                      )}

                      {item.type === 'short-video' &&
                        (showScrubberId === item.id || !isPlaying) && (
                          <div
                            className="absolute inset-x-4 bottom-48 z-20 flex items-center gap-2.5 rounded-md border border-white/25 bg-black/70 px-3 py-2 backdrop-blur-sm"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setPlayingVideos((prev) => ({ ...prev, [item.id]: !isPlaying }))
                              }
                              aria-label={isPlaying ? 'Pause' : 'Play'}
                              className="text-white"
                            >
                              {isPlaying ? (
                                <Pause className="size-4" />
                              ) : (
                                <Play className="size-4 fill-current" />
                              )}
                            </button>
                            <input
                              type="range"
                              min={0}
                              max={100}
                              value={Math.round(progress)}
                              onChange={(e) =>
                                setScrubberValues((prev) => ({
                                  ...prev,
                                  [item.id]: Number(e.target.value),
                                }))
                              }
                              aria-label="Video timeline"
                              className="h-1 flex-1 accent-[var(--color-signal)]"
                            />
                            <span className="font-mono text-[10px] tabular-nums text-white/85">
                              {item.durationLabel}
                            </span>
                          </div>
                        )}
                    </div>
                  )}

                  {popHeartId === item.id && (
                    <div className="pointer-events-none absolute inset-0 z-30 grid place-items-center">
                      <Heart className="animate-heart-pop size-24 fill-[var(--color-signal)] text-[var(--color-signal)] drop-shadow-[0_4px_24px_rgba(255,48,79,0.65)]" />
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-60 bg-gradient-to-t from-black/95 via-black/68 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-2.5 p-3.5 pb-4">
                    <div className="min-w-0 flex-1 pr-1">
                      <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectTopic(item.topic as NonAllTopic)}
                          className={`rounded-sm px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] ${topicInfo.badgeClass}`}
                        >
                          {topicInfo.label} · {topicInfo.bangla}
                        </button>
                        <span className="font-mono text-[10px] text-white/80">
                          {item.publishedAt}
                        </span>
                      </div>

                      <h2 className="font-display text-[20px] font-bold leading-[1.15] tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]">
                        {item.title}
                      </h2>

                      <p className="mt-1 line-clamp-2 font-reading text-[13px] leading-snug text-white/88">
                        {item.type === 'carousel' && activeSlide
                          ? activeSlide.caption
                          : item.excerpt}
                      </p>

                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenReader(item)}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-sm border border-white/40 bg-white/15 px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm hover:border-[var(--color-signal)] hover:bg-[var(--color-signal)]"
                        >
                          {item.type === 'longform'
                            ? 'Read Story'
                            : item.type === 'carousel'
                            ? 'Open Essay'
                            : 'Notes'}
                          <ArrowRight className="size-3" />
                        </button>

                        {item.relatedEventId && (
                          <button
                            type="button"
                            onClick={() => onOpenEvent(item.relatedEventId!)}
                            className="inline-flex min-h-[32px] items-center rounded-sm border border-[var(--color-amber-crt)]/75 bg-black/50 px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--color-amber-crt)] backdrop-blur-sm hover:bg-[var(--color-amber-crt)] hover:text-black"
                          >
                            Live Event
                          </button>
                        )}
                      </div>
                    </div>

                    {/* TikTok-style Right-Side Action Rail */}
                    <div className="flex shrink-0 flex-col items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onToggleLike(item.id)}
                        aria-label={liked ? 'Unlike post' : 'Like post'}
                        className="flex min-w-[42px] flex-col items-center gap-0.5 text-white"
                      >
                        <span
                          className={`grid size-10 place-items-center rounded-full border backdrop-blur-md transition-transform active:scale-90 ${
                            liked
                              ? 'border-[var(--color-signal)] bg-[var(--color-signal)] text-white'
                              : 'border-white/25 bg-black/45 text-white'
                          }`}
                        >
                          <Heart className={`size-5 ${liked ? 'fill-current' : ''}`} />
                        </span>
                        <span className="font-mono text-[10px] font-bold tabular-nums">
                          {formatCompactCount(totalLikes)}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenComments(item)}
                        aria-label="Open comments"
                        className="flex min-w-[42px] flex-col items-center gap-0.5 text-white"
                      >
                        <span className="grid size-10 place-items-center rounded-full border border-white/25 bg-black/45 backdrop-blur-md">
                          <MessageCircle className="size-5" />
                        </span>
                        <span className="font-mono text-[10px] font-bold tabular-nums">
                          {formatCompactCount(totalComments)}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleSave(item.id)}
                        aria-label={saved ? 'Remove bookmark' : 'Save post'}
                        className="flex min-w-[42px] flex-col items-center gap-0.5 text-white"
                      >
                        <span
                          className={`grid size-10 place-items-center rounded-full border backdrop-blur-md transition-transform active:scale-90 ${
                            saved
                              ? 'border-[var(--color-amber-crt)] bg-[var(--color-amber-crt)] text-[#141004]'
                              : 'border-white/25 bg-black/45 text-white'
                          }`}
                        >
                          <Bookmark className={`size-5 ${saved ? 'fill-current' : ''}`} />
                        </span>
                        <span className="font-mono text-[10px] font-bold tabular-nums">
                          {formatCompactCount(totalSaves)}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onShare(item)}
                        aria-label="Share post"
                        className="flex min-w-[42px] flex-col items-center gap-0.5 text-white"
                      >
                        <span className="grid size-10 place-items-center rounded-full border border-white/25 bg-black/45 backdrop-blur-md">
                          <Share2 className="size-4" />
                        </span>
                        <span className="font-mono text-[10px] font-bold tabular-nums">
                          {formatCompactCount(item.shares)}
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Compact Vertical Snap Buttons tucked top-right */}
        {items.length > 1 && (
          <div className="absolute right-2 top-12 z-20 flex flex-col gap-1.5">
            <button
              type="button"
              disabled={activeIndex <= 0}
              onClick={() => scrollToIndex(activeIndex - 1)}
              aria-label="Previous feed item"
              className="grid size-8 place-items-center rounded-sm border border-white/25 bg-black/55 text-white backdrop-blur-sm hover:border-[var(--color-signal)] hover:bg-[var(--color-signal)] disabled:opacity-25"
            >
              <ChevronUp className="size-4" />
            </button>
            <button
              type="button"
              disabled={activeIndex >= items.length - 1}
              onClick={() => scrollToIndex(activeIndex + 1)}
              aria-label="Next feed item"
              className="grid size-8 place-items-center rounded-sm border border-white/25 bg-black/55 text-white backdrop-blur-sm hover:border-[var(--color-signal)] hover:bg-[var(--color-signal)] disabled:opacity-25"
            >
              <ChevronDown className="size-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
