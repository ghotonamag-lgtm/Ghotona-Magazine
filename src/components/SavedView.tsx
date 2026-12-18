import { useState } from 'react';
import { Bookmark, Check, Compass, Trash2 } from 'lucide-react';
import { BRAND_ASSETS, EVENTS, formatTaka, TOPIC_META } from '../data/content';
import { CulturalEvent, FeedItem, SavedQuest } from '../types';
import { MediaImage } from './MediaImage';
import { TOPIC_GLYPH_MAP } from './Glyphs';

interface SavedViewProps {
  savedItems: FeedItem[];
  savedQuests: SavedQuest[];
  onOpenReader: (item: FeedItem) => void;
  onRemoveSaved: (id: string) => void;
  onOpenEvent: (event: CulturalEvent) => void;
  onToggleQuestComplete: (eventId: string) => void;
  onRemoveQuest: (eventId: string) => void;
  onGoFeed: () => void;
  onGoQuest: () => void;
}

export function SavedView({
  savedItems,
  savedQuests,
  onOpenReader,
  onRemoveSaved,
  onOpenEvent,
  onToggleQuestComplete,
  onRemoveQuest,
  onGoFeed,
  onGoQuest,
}: SavedViewProps) {
  const [tab, setTab] = useState<'articles' | 'quests'>('articles');

  const questRecords = savedQuests
    .map((q) => ({ quest: q, event: EVENTS.find((e) => e.id === q.eventId) }))
    .filter((entry): entry is { quest: SavedQuest; event: CulturalEvent } => Boolean(entry.event));

  return (
    <div className="retro-grid h-full overflow-y-auto px-3.5 pb-8 pt-3.5">
      <div className="space-y-4">
        <div className="flex flex-col gap-3 border-b border-[var(--color-paper-line)] pb-3 dark:border-[var(--color-ink-line)]">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--color-signal-press)] dark:text-[var(--color-signal)]">
              Personal Archive
            </p>
            <h1 className="mt-0.5 font-display text-2xl font-bold tracking-tight">Saved Library</h1>
          </div>

          <div className="grid grid-cols-2 rounded-sm border border-[var(--color-paper-line)] bg-[var(--color-paper-inset)] p-0.5 dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]">
            <button
              type="button"
              onClick={() => setTab('articles')}
              className={`min-h-[36px] rounded-[2px] px-4 font-mono text-[11px] font-bold uppercase tracking-wider ${
                tab === 'articles'
                  ? 'bg-[var(--color-paper-card)] text-[var(--color-paper-ink)] shadow-sm dark:bg-[var(--color-signal)] dark:text-white'
                  : 'opacity-65'
              }`}
            >
              Stories ({savedItems.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('quests')}
              className={`min-h-[36px] rounded-[2px] px-4 font-mono text-[11px] font-bold uppercase tracking-wider ${
                tab === 'quests'
                  ? 'bg-[var(--color-paper-card)] text-[var(--color-paper-ink)] shadow-sm dark:bg-[var(--color-signal)] dark:text-white'
                  : 'opacity-65'
              }`}
            >
              Quest Log ({questRecords.length})
            </button>
          </div>
        </div>

        {tab === 'articles' ? (
          savedItems.length === 0 ? (
            <div className="mx-auto flex max-w-md flex-col items-center rounded-lg border border-dashed border-[var(--color-paper-line)] bg-[var(--color-paper-card)] p-8 text-center dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]">
              <img
                src={BRAND_ASSETS.terracottaGlyphs}
                alt="Ghotona symbols"
                className="mb-4 h-36 w-28 rounded-sm border border-[var(--color-paper-line)] object-cover dark:border-[var(--color-ink-line)]"
              />
              <Bookmark className="mb-2 size-6 text-[var(--color-signal)]" />
              <h2 className="font-display text-xl font-bold">Your reading shelf is open.</h2>
              <p className="mt-1 font-reading text-[15px] opacity-75">
                Tap the bookmark icon on any story, photo essay, or documentary in the feed to keep
                it here.
              </p>
              <button
                type="button"
                onClick={onGoFeed}
                className="zine-shadow-sm mt-5 rounded-sm border border-[var(--color-paper-ink)] bg-[var(--color-signal)] px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-white dark:border-white/30"
              >
                Explore the Feed
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {savedItems.map((item) => {
                const topicInfo = TOPIC_META[item.topic];
                return (
                  <article
                    key={item.id}
                    className="flex flex-col overflow-hidden rounded-lg border border-[var(--color-paper-ink)] bg-[var(--color-paper-card)] dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenReader(item)}
                      className="relative h-40 w-full overflow-hidden bg-black text-left"
                    >
                      <MediaImage
                        src={item.img}
                        alt={item.title}
                        fallbackGlyph={TOPIC_GLYPH_MAP[item.topic]}
                        className="h-full w-full object-cover"
                      />
                      <span
                        className={`absolute left-3 top-3 rounded-sm px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${topicInfo.badgeClass}`}
                      >
                        {topicInfo.label}
                      </span>
                    </button>
                    <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-wider opacity-65">
                          {item.issueCode} · {item.durationLabel}
                        </p>
                        <h3 className="mt-1 font-display text-lg font-bold leading-snug">
                          {item.title}
                        </h3>
                      </div>
                      <div className="flex items-center justify-between border-t border-[var(--color-paper-line)] pt-3 dark:border-[var(--color-ink-line)]">
                        <button
                          type="button"
                          onClick={() => onOpenReader(item)}
                          className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--color-signal-press)] dark:text-[var(--color-signal)]"
                        >
                          Read →
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveSaved(item.id)}
                          aria-label="Remove saved story"
                          className="grid size-8 place-items-center rounded-sm opacity-60 hover:bg-[var(--color-paper-inset)] hover:opacity-100 dark:hover:bg-white/10"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )
        ) : questRecords.length === 0 ? (
          <div className="mx-auto flex max-w-md flex-col items-center rounded-lg border border-dashed border-[var(--color-paper-line)] bg-[var(--color-paper-card)] p-8 text-center dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]">
            <Compass className="mb-2 size-8 text-[var(--color-amber-crt)]" />
            <h2 className="font-display text-xl font-bold">No Side Quests logged yet.</h2>
            <p className="mt-1 font-reading text-[15px] opacity-75">
              Save upcoming concerts, film nights, or poetry lawns in Dhaka to build your checklist.
            </p>
            <button
              type="button"
              onClick={onGoQuest}
              className="zine-shadow-sm mt-5 rounded-sm border border-[var(--color-paper-ink)] bg-[var(--color-signal)] px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-white dark:border-white/30"
            >
              Open Side Quest
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {questRecords.map(({ quest, event }) => (
              <div
                key={event.id}
                className="flex flex-col gap-3 rounded-lg border border-[var(--color-paper-ink)] bg-[var(--color-paper-card)] p-3.5 dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => onToggleQuestComplete(event.id)}
                    aria-label={quest.completed ? 'Mark quest incomplete' : 'Mark quest complete'}
                    className={`grid size-10 shrink-0 place-items-center rounded-sm border transition-colors ${
                      quest.completed
                        ? 'border-[var(--color-teal-crt)] bg-[var(--color-teal-crt)] text-[#071512]'
                        : 'border-[var(--color-paper-line)] dark:border-white/30'
                    }`}
                  >
                    <Check className="size-5" />
                  </button>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] opacity-65">
                      {event.ticketCode} · {event.date} · {event.time} · {formatTaka(event.price)}
                    </p>
                    <h3
                      className={`truncate font-display text-lg font-bold ${
                        quest.completed ? 'line-through opacity-60' : ''
                      }`}
                    >
                      {event.name}
                    </h3>
                    <p className="truncate font-mono text-[11px] opacity-70">
                      {event.venue}, {event.area}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenEvent(event)}
                    className="min-h-[36px] rounded-sm border border-[var(--color-paper-ink)] px-3 font-mono text-[10px] font-bold uppercase tracking-wider dark:border-white/30"
                  >
                    Ticket
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveQuest(event.id)}
                    aria-label="Remove quest from log"
                    className="grid size-9 place-items-center rounded-sm opacity-60 hover:opacity-100"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
