import { StoryItem } from '../types';
import { MediaImage } from './MediaImage';
import { TOPIC_GLYPH_MAP } from './Glyphs';

interface StoriesTrayProps {
  stories: StoryItem[];
  viewedIds: Set<string>;
  onOpenStory: (index: number) => void;
  compact?: boolean;
}

export function StoriesTray({ stories, viewedIds, onOpenStory, compact = false }: StoriesTrayProps) {
  return (
    <div
      aria-label="Stories"
      className={`no-scrollbar flex items-center gap-3 overflow-x-auto ${compact ? 'px-2.5 py-2' : 'px-3.5 py-2.5'}`}
    >
      {stories.map((story, idx) => {
        const isUnseen = story.isNew && !viewedIds.has(story.id);
        return (
          <button
            key={story.id}
            type="button"
            onClick={() => onOpenStory(idx)}
            aria-label={`Open ${story.label} story`}
            className="group flex w-[62px] shrink-0 flex-col items-center gap-1 focus-visible:rounded-md"
          >
            <div
              className={`relative rounded-full p-[2px] transition-transform duration-150 group-hover:scale-105 ${
                isUnseen
                  ? 'bg-gradient-to-tr from-[var(--color-signal)] via-[#ff6b4a] to-[var(--color-amber-crt)]'
                  : 'bg-[var(--color-paper-line)] dark:bg-white/25'
              } ${compact ? 'size-[52px]' : 'size-[56px]'}`}
            >
              <div className="h-full w-full overflow-hidden rounded-full border-2 border-[var(--color-paper-card)] bg-[var(--color-paper-inset)] dark:border-[var(--color-ink-deck)] dark:bg-[var(--color-ink-panel)]">
                <MediaImage
                  src={story.avatar}
                  alt={story.label}
                  fallbackGlyph={TOPIC_GLYPH_MAP[story.topic]}
                  className="h-full w-full object-cover"
                />
              </div>
              {idx === 0 && (
                <span className="absolute -bottom-0.5 -right-0.5 rounded-sm border border-[var(--color-paper-card)] bg-[var(--color-signal)] px-1 font-mono text-[8px] font-bold uppercase tracking-wider text-white dark:border-[var(--color-ink-deck)]">
                  04
                </span>
              )}
            </div>
            <span
              className={`w-full truncate text-center text-[11px] font-medium leading-tight ${
                compact
                  ? 'text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]'
                  : 'text-[var(--color-paper-ink)] dark:text-[#f4f1ea]/90'
              }`}
            >
              {story.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
