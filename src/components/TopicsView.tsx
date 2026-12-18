import { ArrowUpRight } from 'lucide-react';
import { BRAND_ASSETS, FEED_ITEMS, TOPIC_META } from '../data/content';
import { NonAllTopic } from '../types';
import { FolkGlyph, TOPIC_GLYPH_MAP } from './Glyphs';
import { MediaImage } from './MediaImage';

interface TopicsViewProps {
  followedTopics: Set<NonAllTopic>;
  onToggleFollow: (topic: NonAllTopic) => void;
  onOpenTopicFeed: (topic: NonAllTopic) => void;
}

const LANE_KEYS: NonAllTopic[] = ['music', 'film', 'books', 'poetry', 'art', 'food'];

export function TopicsView({ followedTopics, onToggleFollow, onOpenTopicFeed }: TopicsViewProps) {
  return (
    <div className="retro-grid h-full overflow-y-auto px-3.5 pb-8 pt-3.5">
      <div className="space-y-4">
        {/* Compact Phone Editorial Banner */}
        <section className="zine-shadow overflow-hidden rounded-lg border border-[var(--color-paper-ink)] bg-[var(--color-paper-card)] dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]">
          <div className="relative h-36 w-full overflow-hidden border-b border-[var(--color-paper-line)] dark:border-[var(--color-ink-line)]">
            <img
              src={BRAND_ASSETS.collageBanner}
              alt="Illustrated Dhaka street corner"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
            <div className="absolute inset-x-3.5 bottom-3 text-white">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-amber-crt)]">
                Issue 04 · Cultural Lanes
              </p>
              <h1 className="font-display text-2xl font-bold leading-tight">
                Tune your frequency.
              </h1>
            </div>
          </div>
          <div className="flex items-center justify-between px-3.5 py-2.5 text-xs">
            <span className="font-reading italic opacity-80">
              Tap a lane to launch its vertical feed.
            </span>
            <span className="shrink-0 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--color-signal-press)] dark:text-[var(--color-signal)]">
              {followedTopics.size}/{LANE_KEYS.length} pinned
            </span>
          </div>
        </section>

        {/* 2-Column Mobile Topics Tile Grid */}
        <section aria-label="Cultural topics" className="grid grid-cols-2 gap-3">
          {LANE_KEYS.map((key) => {
            const meta = TOPIC_META[key];
            const storyCount = FEED_ITEMS.filter((f) => f.topic === key).length;
            const isFollowed = followedTopics.has(key);

            return (
              <div
                key={key}
                className="flex flex-col overflow-hidden rounded-lg border border-[var(--color-paper-ink)] bg-[var(--color-paper-card)] dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]"
              >
                <button
                  type="button"
                  onClick={() => onOpenTopicFeed(key)}
                  className="group relative h-32 w-full overflow-hidden bg-black text-left"
                >
                  <MediaImage
                    src={meta.img}
                    alt={meta.label}
                    fallbackGlyph={TOPIC_GLYPH_MAP[key]}
                    fallbackAccent={meta.accent}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-20" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

                  <div className="absolute inset-x-2 top-2 flex items-center justify-between">
                    <span
                      className={`rounded-sm px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${meta.badgeClass}`}
                    >
                      {meta.frequency}
                    </span>
                    <span className="grid size-6 place-items-center rounded-sm bg-black/55 text-white">
                      <ArrowUpRight className="size-3.5" />
                    </span>
                  </div>

                  <div className="absolute inset-x-2.5 bottom-2 flex items-end justify-between text-white">
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-wider text-white/75">
                        {meta.bangla} · {storyCount}
                      </p>
                      <h2 className="font-display text-lg font-bold leading-tight">{meta.label}</h2>
                    </div>
                    <FolkGlyph name={TOPIC_GLYPH_MAP[key]} className="size-5 text-white/90" />
                  </div>
                </button>

                <div className="flex flex-1 flex-col justify-between gap-2 p-2.5">
                  <p className="line-clamp-2 font-reading text-[12px] leading-snug opacity-80">
                    {meta.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => onToggleFollow(key)}
                    aria-pressed={isFollowed}
                    className={`min-h-[30px] w-full rounded-sm border font-mono text-[10px] font-bold uppercase tracking-wider transition-colors ${
                      isFollowed
                        ? 'border-[var(--color-signal)] bg-[var(--color-signal)] text-white'
                        : 'border-[var(--color-paper-line)] bg-[var(--color-paper-warm)] dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-deck)]'
                    }`}
                  >
                    {isFollowed ? 'Pinned ✓' : '+ Pin Lane'}
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
