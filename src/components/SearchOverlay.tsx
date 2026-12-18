import { useMemo, useState } from 'react';
import { ArrowRight, MapPin, Search, X } from 'lucide-react';
import { EVENTS, FEED_ITEMS, formatTaka, TOPIC_META } from '../data/content';
import { CulturalEvent, FeedItem, NonAllTopic } from '../types';

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
  onOpenFeedItem: (item: FeedItem) => void;
  onOpenEvent: (event: CulturalEvent) => void;
  onSelectTopic: (topic: NonAllTopic) => void;
}

const QUICK_TOPICS: NonAllTopic[] = ['music', 'film', 'books', 'poetry', 'art', 'food'];

export function SearchOverlay({
  open,
  onClose,
  onOpenFeedItem,
  onOpenEvent,
  onSelectTopic,
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');

  const trimmed = query.trim().toLowerCase();

  const matchingStories = useMemo(() => {
    if (!trimmed) return FEED_ITEMS.slice(0, 4);
    return FEED_ITEMS.filter(
      (f) =>
        f.title.toLowerCase().includes(trimmed) ||
        f.excerpt.toLowerCase().includes(trimmed) ||
        f.author.toLowerCase().includes(trimmed) ||
        f.topic.toLowerCase().includes(trimmed)
    );
  }, [trimmed]);

  const matchingEvents = useMemo(() => {
    if (!trimmed) return EVENTS.slice(0, 3);
    return EVENTS.filter(
      (e) =>
        e.name.toLowerCase().includes(trimmed) ||
        e.area.toLowerCase().includes(trimmed) ||
        e.venue.toLowerCase().includes(trimmed) ||
        e.topic.toLowerCase().includes(trimmed)
    );
  }, [trimmed]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search Ghotona"
      className="absolute inset-0 z-50 flex items-start justify-center bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up flex max-h-[92%] w-full flex-col overflow-hidden rounded-b-2xl border-b border-[var(--color-paper-ink)] bg-[var(--color-paper-card)] text-[var(--color-paper-ink)] dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-deck)] dark:text-[#f4f1ea]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-[var(--color-paper-line)] px-4 py-3 dark:border-[var(--color-ink-line)]">
          <Search className="size-5 shrink-0 text-[var(--color-signal)]" />
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search stories, poets, films, or Dhaka venues..."
            className="min-h-[40px] flex-1 bg-transparent text-base placeholder:text-[var(--color-paper-ink)]/45 focus:outline-none dark:placeholder:text-[#f4f1ea]/45"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="grid size-10 place-items-center rounded-sm hover:bg-[var(--color-paper-inset)] dark:hover:bg-[var(--color-ink-panel)]"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          {/* Quick Topics */}
          <div>
            <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] opacity-60">
              Browse Lanes
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    onSelectTopic(t);
                    onClose();
                  }}
                  className="rounded-sm border border-[var(--color-paper-line)] px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider hover:border-[var(--color-signal)] hover:text-[var(--color-signal)] dark:border-[var(--color-ink-line)]"
                >
                  {TOPIC_META[t].label} · {TOPIC_META[t].bangla}
                </button>
              ))}
            </div>
          </div>

          {/* Stories Results */}
          <div>
            <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] opacity-60">
              Dispatches ({matchingStories.length})
            </p>
            {matchingStories.length === 0 ? (
              <p className="text-sm italic opacity-60">No stories matched “{query}”.</p>
            ) : (
              <div className="divide-y divide-[var(--color-paper-line)] dark:divide-[var(--color-ink-line)]">
                {matchingStories.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onOpenFeedItem(item);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:text-[var(--color-signal-press)] dark:hover:text-[var(--color-signal)]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-bold">{item.title}</p>
                      <p className="font-mono text-[10px] uppercase tracking-wider opacity-60">
                        {TOPIC_META[item.topic].label} · {item.author} · {item.durationLabel}
                      </p>
                    </div>
                    <ArrowRight className="size-4 shrink-0 opacity-60" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Events Results */}
          <div>
            <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] opacity-60">
              Dhaka Side Quests ({matchingEvents.length})
            </p>
            {matchingEvents.length === 0 ? (
              <p className="text-sm italic opacity-60">No events matched “{query}”.</p>
            ) : (
              <div className="divide-y divide-[var(--color-paper-line)] dark:divide-[var(--color-ink-line)]">
                {matchingEvents.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => {
                      onOpenEvent(ev);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:text-[var(--color-signal-press)] dark:hover:text-[var(--color-signal)]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-bold">{ev.name}</p>
                      <p className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider opacity-60">
                        <MapPin className="size-3 text-[var(--color-signal)]" />
                        {ev.area} · {ev.date} · {formatTaka(ev.price)}
                      </p>
                    </div>
                    <ArrowRight className="size-4 shrink-0 opacity-60" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
