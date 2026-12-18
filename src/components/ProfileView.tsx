import { Moon, Sun } from 'lucide-react';
import { BRAND_ASSETS, TOPIC_META } from '../data/content';
import { FeedItem, NonAllTopic, SavedQuest, ThemeMode } from '../types';

interface ProfileViewProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  followedTopics: Set<NonAllTopic>;
  onToggleFollow: (topic: NonAllTopic) => void;
  readHistory: FeedItem[];
  savedQuests: SavedQuest[];
  likedCount: number;
  savedCount: number;
  onOpenReader: (item: FeedItem) => void;
}

const ALL_LANES: NonAllTopic[] = ['music', 'film', 'books', 'poetry', 'art', 'food'];

export function ProfileView({
  theme,
  onToggleTheme,
  followedTopics,
  onToggleFollow,
  readHistory,
  savedQuests,
  likedCount,
  savedCount,
  onOpenReader,
}: ProfileViewProps) {
  const completedQuests = savedQuests.filter((q) => q.completed).length;

  return (
    <div className="retro-grid h-full overflow-y-auto px-3.5 pb-8 pt-3.5">
      <div className="space-y-4">
        {/* Identity Card */}
        <section className="zine-shadow flex flex-col gap-3.5 rounded-lg border border-[var(--color-paper-ink)] bg-[var(--color-paper-card)] p-4 dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]">
          <div className="flex items-center gap-4">
            <img
              src={BRAND_ASSETS.horseLogo}
              alt="Ghotona reader badge"
              className="size-16 rounded-full border-2 border-[var(--color-signal)] bg-white object-cover"
            />
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--color-signal-press)] dark:text-[var(--color-signal)]">
                Subscriber Pass · Dhaka Edition
              </p>
              <h1 className="font-display text-2xl font-bold leading-tight">Culture Reader</h1>
              <p className="font-mono text-xs opacity-65">Local archive synced in your browser</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex min-h-[42px] items-center justify-center gap-2 rounded-sm border border-[var(--color-paper-ink)] bg-[var(--color-paper-warm)] px-4 font-mono text-[11px] font-bold uppercase tracking-wider dark:border-white/30 dark:bg-[var(--color-ink-deck)]"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="size-4 text-[var(--color-amber-crt)]" />
                Switch to Light Paper
              </>
            ) : (
              <>
                <Moon className="size-4 text-[var(--color-cobalt-zine)]" />
                Switch to Dark Broadcast
              </>
            )}
          </button>
        </section>

        {/* Summary Counters */}
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { label: 'Liked', value: likedCount },
            { label: 'Saved Stories', value: savedCount },
            { label: 'Quests Logged', value: savedQuests.length },
            { label: 'Quests Done', value: completedQuests },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg border border-[var(--color-paper-line)] bg-[var(--color-paper-card)] p-4 dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]"
            >
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] opacity-60">
                {stat.label}
              </p>
              <p className="mt-1 font-display text-3xl font-bold tabular-nums">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Cultural Lanes Preferences */}
        <section className="rounded-lg border border-[var(--color-paper-ink)] bg-[var(--color-paper-card)] p-5 dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[0.18em]">
            Pinned Cultural Lanes
          </h2>
          <p className="mt-1 text-sm opacity-70">
            Toggle the lanes you follow most closely across music, cinema, books, and city life.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {ALL_LANES.map((key) => {
              const meta = TOPIC_META[key];
              const active = followedTopics.has(key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onToggleFollow(key)}
                  aria-pressed={active}
                  className={`min-h-[38px] rounded-sm border px-3.5 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors ${
                    active
                      ? 'border-[var(--color-signal)] bg-[var(--color-signal)] text-white'
                      : 'border-[var(--color-paper-line)] bg-[var(--color-paper-warm)] opacity-75 hover:opacity-100 dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-deck)]'
                  }`}
                >
                  {meta.label} · {meta.bangla}
                </button>
              );
            })}
          </div>
        </section>

        {/* Recent Reading History */}
        <section className="rounded-lg border border-[var(--color-paper-ink)] bg-[var(--color-paper-card)] p-5 dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[0.18em]">
            Recent Reading History
          </h2>
          {readHistory.length === 0 ? (
            <p className="mt-3 font-reading text-[15px] italic opacity-65">
              Open any story in the feed to start your reading trail.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[var(--color-paper-line)] dark:divide-[var(--color-ink-line)]">
              {readHistory.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenReader(item)}
                  className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:text-[var(--color-signal-press)] dark:hover:text-[var(--color-signal)]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-display text-base font-bold">{item.title}</p>
                    <p className="font-mono text-[10px] uppercase tracking-wider opacity-60">
                      {item.issueCode} · {TOPIC_META[item.topic].label} · {item.author}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] opacity-65">
                    {item.durationLabel}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
