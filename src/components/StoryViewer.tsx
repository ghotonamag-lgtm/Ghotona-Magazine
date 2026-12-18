import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { StoryItem } from '../types';
import { TOPIC_META } from '../data/content';
import { MediaImage } from './MediaImage';
import { TOPIC_GLYPH_MAP } from './Glyphs';

interface StoryViewerProps {
  stories: StoryItem[];
  startIndex: number;
  onClose: () => void;
  onMarkViewed: (storyId: string) => void;
}

export function StoryViewer({ stories, startIndex, onClose, onMarkViewed }: StoryViewerProps) {
  const [storyIdx, setStoryIdx] = useState(startIndex);
  const [frameIdx, setFrameIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const currentStory = stories[storyIdx];
  const currentFrame = currentStory?.frames[frameIdx];

  useEffect(() => {
    if (currentStory) {
      onMarkViewed(currentStory.id);
    }
  }, [currentStory, onMarkViewed]);

  const goNext = () => {
    if (!currentStory) return onClose();
    if (frameIdx < currentStory.frames.length - 1) {
      setFrameIdx((prev) => prev + 1);
    } else if (storyIdx < stories.length - 1) {
      setStoryIdx((prev) => prev + 1);
      setFrameIdx(0);
    } else {
      onClose();
    }
  };

  const goPrev = () => {
    if (frameIdx > 0) {
      setFrameIdx((prev) => prev - 1);
    } else if (storyIdx > 0) {
      const prevStory = stories[storyIdx - 1];
      setStoryIdx((prev) => prev - 1);
      setFrameIdx(Math.max(0, prevStory.frames.length - 1));
    }
  };

  useEffect(() => {
    if (paused || !currentFrame) return;
    const timer = window.setTimeout(() => {
      goNext();
    }, 5500);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storyIdx, frameIdx, paused]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storyIdx, frameIdx]);

  if (!currentStory || !currentFrame) return null;

  const topicInfo = TOPIC_META[currentFrame.topic];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${currentStory.label} story viewer`}
      className="absolute inset-0 z-50 flex items-center justify-center bg-black"
      onClick={onClose}
    >
      <div
        className="relative h-full w-full overflow-hidden bg-[#0a0a0c] text-white"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={() => setPaused(true)}
        onPointerUp={() => setPaused(false)}
        onPointerLeave={() => setPaused(false)}
      >
        {/* Background Media */}
        <MediaImage
          key={currentFrame.id}
          src={currentFrame.image}
          alt={currentFrame.headline}
          fallbackGlyph={TOPIC_GLYPH_MAP[currentFrame.topic]}
          fallbackAccent={topicInfo.accent}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-35" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/85 via-black/40 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/92 via-black/55 to-transparent" />

        {/* Progress + Header */}
        <div className="absolute inset-x-0 top-0 z-20 p-3.5 pt-safe">
          <div className="mb-3 flex gap-1.5">
            {currentStory.frames.map((frame, i) => (
              <div key={frame.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/30">
                {i < frameIdx && <div className="h-full w-full bg-white" />}
                {i === frameIdx && (
                  <div
                    key={`${storyIdx}-${frameIdx}-${paused ? 'p' : 'r'}`}
                    className={`h-full w-full bg-[var(--color-signal)] ${
                      paused ? 'scale-x-50 opacity-80' : 'animate-story-fill'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="size-9 shrink-0 overflow-hidden rounded-full border border-white/40 bg-black">
                <MediaImage
                  src={currentStory.avatar}
                  alt={currentStory.label}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold leading-tight">{currentStory.label}</p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-white/75">
                  {currentStory.handle} · {currentFrame.timestamp}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label={paused ? 'Resume story' : 'Pause story'}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  setPaused((p) => !p);
                }}
                className="grid size-10 place-items-center rounded-full bg-black/35 text-white hover:bg-black/60"
              >
                {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
              </button>
              <button
                type="button"
                aria-label="Close story"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
                className="grid size-10 place-items-center rounded-full bg-black/35 text-white hover:bg-black/60"
              >
                <X className="size-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Left / Right Tap Zones */}
        <button
          type="button"
          aria-label="Previous story frame"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={goPrev}
          className="absolute inset-y-20 left-0 z-10 w-1/3"
        />
        <button
          type="button"
          aria-label="Next story frame"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={goNext}
          className="absolute inset-y-20 right-0 z-10 w-2/3"
        />

        {/* Desktop Arrows */}
        <button
          type="button"
          aria-label="Previous"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={goPrev}
          className="absolute left-2.5 top-1/2 z-20 hidden size-9 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/45 text-white hover:bg-black/70 sm:grid"
        >
          <ChevronLeft className="size-5" />
        </button>
        <button
          type="button"
          aria-label="Next"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={goNext}
          className="absolute right-2.5 top-1/2 z-20 hidden size-9 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/45 text-white hover:bg-black/70 sm:grid"
        >
          <ChevronRight className="size-5" />
        </button>

        {/* Bottom Caption */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-5 pb-8">
          <span
            className={`mb-2 inline-block rounded-sm px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] ${topicInfo.badgeClass}`}
          >
            {topicInfo.label} · {topicInfo.bangla}
          </span>
          <h3 className="font-display text-2xl font-bold leading-tight text-white">
            {currentFrame.headline}
          </h3>
          <p className="mt-1.5 font-reading text-[15px] leading-snug text-white/90">
            {currentFrame.caption}
          </p>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/65">
            {currentFrame.credit} · Tap right to advance
          </p>
        </div>
      </div>
    </div>
  );
}
