import { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Compass,
  List,
  Map as MapIcon,
  MapPin,
  RefreshCw,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { CulturalEvent, NonAllTopic, SavedQuest } from '../types';
import { formatTaka, TOPIC_META } from '../data/content';
import { MediaImage } from './MediaImage';
import { TOPIC_GLYPH_MAP } from './Glyphs';

interface SideQuestViewProps {
  events: CulturalEvent[];
  savedQuests: SavedQuest[];
  onSaveQuest: (event: CulturalEvent, moodNote?: string) => void;
  onToggleQuestComplete: (eventId: string) => void;
  onOpenEvent: (event: CulturalEvent) => void;
}

type DateFilter = 'any' | 'today' | 'weekend' | 'week';
type BudgetFilter = 'any' | 'free' | 'under300' | 'under500';

const INTEREST_OPTIONS: NonAllTopic[] = ['music', 'film', 'books', 'poetry', 'art', 'food'];

export function SideQuestView({
  events,
  savedQuests,
  onSaveQuest,
  onToggleQuestComplete,
  onOpenEvent,
}: SideQuestViewProps) {
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [categoryFilter, setCategoryFilter] = useState<'all' | NonAllTopic>('all');
  const [budgetFilter, setBudgetFilter] = useState<BudgetFilter>('any');
  const [selectedPinId, setSelectedPinId] = useState<string>(events[0]?.id ?? '');

  // Side Quest Generator state
  const [showGenerator, setShowGenerator] = useState(false);
  const [genDate, setGenDate] = useState<DateFilter>('any');
  const [genBudget, setGenBudget] = useState<BudgetFilter>('any');
  const [genInterest, setGenInterest] = useState<'all' | NonAllTopic>('all');
  const [genSeed, setGenSeed] = useState(0);
  const [generatedPicks, setGeneratedPicks] = useState<CulturalEvent[] | null>(null);

  const savedMap = useMemo(() => {
    const map = new Map<string, SavedQuest>();
    for (const q of savedQuests) map.set(q.eventId, q);
    return map;
  }, [savedQuests]);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      if (categoryFilter !== 'all' && ev.topic !== categoryFilter) return false;
      if (budgetFilter === 'free' && ev.price !== null && ev.price > 0) return false;
      if (budgetFilter === 'under300' && ev.price !== null && ev.price > 300) return false;
      if (budgetFilter === 'under500' && ev.price !== null && ev.price > 500) return false;
      return true;
    });
  }, [events, categoryFilter, budgetFilter]);

  const selectedPinEvent =
    filteredEvents.find((e) => e.id === selectedPinId) ?? filteredEvents[0] ?? null;

  const generateQuest = (seedOffset = 0) => {
    const pool = events.filter((ev) => {
      if (genDate !== 'any' && ev.dateBucket !== genDate) return false;
      if (genBudget === 'free' && ev.price !== null && ev.price > 0) return false;
      if (genBudget === 'under300' && ev.price !== null && ev.price > 300) return false;
      if (genBudget === 'under500' && ev.price !== null && ev.price > 500) return false;
      if (genInterest !== 'all' && ev.topic !== genInterest) return false;
      return true;
    });

    const source = pool.length > 0 ? pool : events;
    const nextSeed = genSeed + seedOffset + 1;
    setGenSeed(nextSeed);

    const rotated = [...source].sort((a, b) => {
      const scoreA = (a.name.charCodeAt(0) * 13 + nextSeed * 7) % 97;
      const scoreB = (b.name.charCodeAt(0) * 13 + nextSeed * 7) % 97;
      return scoreA - scoreB;
    });

    setGeneratedPicks(rotated.slice(0, Math.min(3, rotated.length)));
  };

  return (
    <div className="retro-grid h-full overflow-y-auto px-3.5 pb-8 pt-3.5">
      <div className="space-y-4">
        {/* Ticket-Deck Header */}
        <section className="zine-shadow rounded-lg border border-[var(--color-paper-ink)] bg-[var(--color-paper-card)] p-4 dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]">
          <div className="flex flex-col gap-3">
            <div>
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-signal-press)] dark:text-[var(--color-amber-crt)]">
                <Compass className="size-3.5" />
                Dhaka · Live Directory
              </div>
              <h1 className="mt-1 font-display text-2xl font-bold leading-tight tracking-tight">
                What’s happening in Dhaka
              </h1>
              <p className="mt-1 font-reading text-[14px] text-[var(--color-paper-ink)]/78 dark:text-[#f4f1ea]/75">
                Something is always happening. Browse rooms or roll a Side Quest.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowGenerator((v) => !v);
                if (!generatedPicks && !showGenerator) {
                  generateQuest(1);
                }
              }}
              className="zine-shadow-sm flex min-h-[42px] w-full items-center justify-center gap-2 rounded-sm border border-[var(--color-paper-ink)] bg-[var(--color-signal)] px-4 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-white transition-transform active:translate-x-[1px] active:translate-y-[1px] dark:border-white/30"
            >
              <Sparkles className="size-4" />
              {showGenerator ? 'Hide Quest Generator' : 'Generate a Side Quest'}
            </button>
          </div>
        </section>

        {/* Interactive Side Quest Generator Panel */}
        {showGenerator && (
          <section className="animate-sheet-up rounded-lg border-2 border-dashed border-[var(--color-signal)] bg-[var(--color-paper-card)] p-5 dark:bg-[var(--color-ink-deck)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-paper-line)] pb-3 dark:border-[var(--color-ink-line)]">
              <div>
                <h2 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-signal-press)] dark:text-[var(--color-signal)]">
                  Side Quest Generator
                </h2>
                <p className="text-sm text-[var(--color-paper-ink)]/70 dark:text-[#f4f1ea]/70">
                  Dial in your evening constraints and draw up to three curated stops.
                </p>
              </div>
              <button
                type="button"
                onClick={() => generateQuest(3)}
                className="flex min-h-[38px] items-center gap-1.5 rounded-sm border border-[var(--color-paper-ink)] bg-[var(--color-paper-warm)] px-3 font-mono text-[11px] font-bold uppercase tracking-wider hover:bg-[var(--color-paper-inset)] dark:border-white/30 dark:bg-[var(--color-ink-panel)] dark:hover:bg-white/10"
              >
                <RefreshCw className="size-3.5" />
                Shuffle Picks
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {/* Date */}
              <div>
                <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-paper-ink)]/65 dark:text-[#f4f1ea]/65">
                  When
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'any', label: 'Anytime' },
                      { id: 'today', label: 'Tonight' },
                      { id: 'weekend', label: 'Weekend' },
                      { id: 'week', label: 'This Week' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setGenDate(opt.id)}
                      className={`min-h-[34px] rounded-sm border px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                        genDate === opt.id
                          ? 'border-[var(--color-signal)] bg-[var(--color-signal)] text-white'
                          : 'border-[var(--color-paper-line)] dark:border-[var(--color-ink-line)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Budget */}
              <div>
                <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-paper-ink)]/65 dark:text-[#f4f1ea]/65">
                  Budget
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'any', label: 'No Limit' },
                      { id: 'free', label: 'Free' },
                      { id: 'under300', label: '≤ ৳300' },
                      { id: 'under500', label: '≤ ৳500' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setGenBudget(opt.id)}
                      className={`min-h-[34px] rounded-sm border px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                        genBudget === opt.id
                          ? 'border-[var(--color-amber-crt)] bg-[var(--color-amber-crt)] text-[#141004]'
                          : 'border-[var(--color-paper-line)] dark:border-[var(--color-ink-line)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interest */}
              <div>
                <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-paper-ink)]/65 dark:text-[#f4f1ea]/65">
                  Vibe
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setGenInterest('all')}
                    className={`min-h-[34px] rounded-sm border px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                      genInterest === 'all'
                        ? 'border-[var(--color-teal-crt)] bg-[var(--color-teal-crt)] text-[#071512]'
                        : 'border-[var(--color-paper-line)] dark:border-[var(--color-ink-line)]'
                    }`}
                  >
                    Surprise
                  </button>
                  {INTEREST_OPTIONS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setGenInterest(t)}
                      className={`min-h-[34px] rounded-sm border px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                        genInterest === t
                          ? 'border-[var(--color-teal-crt)] bg-[var(--color-teal-crt)] text-[#071512]'
                          : 'border-[var(--color-paper-line)] dark:border-[var(--color-ink-line)]'
                      }`}
                    >
                      {TOPIC_META[t].label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4">
              <button
                type="button"
                onClick={() => generateQuest(2)}
                className="zine-shadow-sm inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-[var(--color-paper-ink)] bg-[var(--color-paper-ink)] px-4 font-mono text-[11px] font-bold uppercase tracking-wider text-white dark:border-white/30 dark:bg-white dark:text-black"
              >
                <Sparkles className="size-3.5" />
                Deal Quest Cards
              </button>
            </div>

            {/* Generated Quest Cards */}
            {generatedPicks && generatedPicks.length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-3">
                {generatedPicks.map((ev, i) => {
                  const topicInfo = TOPIC_META[ev.topic];
                  const savedEntry = savedMap.get(ev.id);
                  return (
                    <div
                      key={`${ev.id}-${genSeed}`}
                      className="flex flex-col justify-between rounded-md border border-[var(--color-paper-ink)] bg-[var(--color-paper-warm)] p-4 dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-signal-press)] dark:text-[var(--color-amber-crt)]">
                            Quest 0{i + 1} · {ev.ticketCode}
                          </span>
                          <span
                            className={`rounded-sm px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${topicInfo.badgeClass}`}
                          >
                            {topicInfo.label}
                          </span>
                        </div>
                        <h3 className="mt-2 font-display text-lg font-bold leading-tight">
                          {ev.name}
                        </h3>
                        <p className="mt-1 font-reading text-sm italic text-[var(--color-paper-ink)]/80 dark:text-[#f4f1ea]/80">
                          {ev.whyPick}
                        </p>
                        <p className="mt-3 font-mono text-[11px] text-[var(--color-paper-ink)]/70 dark:text-[#f4f1ea]/70">
                          {ev.date} · {ev.time} · {ev.area} ·{' '}
                          <span className="font-bold text-[var(--color-paper-ink)] dark:text-white">
                            {formatTaka(ev.price)}
                          </span>
                        </p>
                      </div>

                      <div className="mt-4 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenEvent(ev)}
                          className="flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-sm bg-[var(--color-signal)] px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white"
                        >
                          <Ticket className="size-3.5" />
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => onSaveQuest(ev, ev.whyPick)}
                          className={`flex min-h-[36px] items-center justify-center gap-1 rounded-sm border px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                            savedEntry
                              ? 'border-[var(--color-teal-crt)] bg-[var(--color-teal-crt)] text-[#071512]'
                              : 'border-[var(--color-paper-line)] dark:border-white/25'
                          }`}
                        >
                          {savedEntry ? <Check className="size-3.5" /> : <Bookmark className="size-3.5" />}
                          {savedEntry ? 'Logged' : 'Log'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Filter & List/Map Toggle Bar */}
        <div className="flex flex-col gap-2.5 border-b border-[var(--color-paper-line)] pb-3 dark:border-[var(--color-ink-line)]">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`min-h-[34px] shrink-0 rounded-sm border px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                categoryFilter === 'all'
                  ? 'border-[var(--color-paper-ink)] bg-[var(--color-paper-ink)] text-white dark:border-white dark:bg-white dark:text-black'
                  : 'border-[var(--color-paper-line)] dark:border-[var(--color-ink-line)]'
              }`}
            >
              All ({events.length})
            </button>
            {INTEREST_OPTIONS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setCategoryFilter(t)}
                className={`min-h-[34px] shrink-0 rounded-sm border px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                  categoryFilter === t
                    ? 'border-[var(--color-signal)] bg-[var(--color-signal)] text-white'
                    : 'border-[var(--color-paper-line)] dark:border-[var(--color-ink-line)]'
                }`}
              >
                {TOPIC_META[t].label}
              </button>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <select
              value={budgetFilter}
              onChange={(e) => setBudgetFilter(e.target.value as BudgetFilter)}
              aria-label="Filter events by budget"
              className="min-h-[36px] rounded-sm border border-[var(--color-paper-line)] bg-[var(--color-paper-card)] px-2.5 font-mono text-[11px] font-bold uppercase dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]"
            >
              <option value="any">Any Price</option>
              <option value="free">Free Only</option>
              <option value="under300">≤ ৳300</option>
              <option value="under500">≤ ৳500</option>
            </select>

            <div className="flex rounded-sm border border-[var(--color-paper-line)] bg-[var(--color-paper-inset)] p-0.5 dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-pressed={viewMode === 'list'}
                className={`flex min-h-[32px] items-center gap-1 rounded-[2px] px-2.5 font-mono text-[10px] font-bold uppercase ${
                  viewMode === 'list'
                    ? 'bg-[var(--color-paper-card)] text-[var(--color-paper-ink)] shadow-sm dark:bg-[var(--color-signal)] dark:text-white'
                    : 'opacity-65'
                }`}
              >
                <List className="size-3.5" />
                List
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                aria-pressed={viewMode === 'map'}
                className={`flex min-h-[32px] items-center gap-1 rounded-[2px] px-2.5 font-mono text-[10px] font-bold uppercase ${
                  viewMode === 'map'
                    ? 'bg-[var(--color-paper-card)] text-[var(--color-paper-ink)] shadow-sm dark:bg-[var(--color-signal)] dark:text-white'
                    : 'opacity-65'
                }`}
              >
                <MapIcon className="size-3.5" />
                Map
              </button>
            </div>
          </div>
        </div>

        {/* LIST VIEW */}
        {viewMode === 'list' ? (
          <div className="grid grid-cols-1 gap-3.5">
            {filteredEvents.map((ev) => {
              const topicInfo = TOPIC_META[ev.topic];
              const savedEntry = savedMap.get(ev.id);

              return (
                <article
                  key={ev.id}
                  className="group flex flex-col overflow-hidden rounded-lg border border-[var(--color-paper-ink)] bg-[var(--color-paper-card)] transition-transform hover:-translate-y-0.5 dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]"
                >
                  <button
                    type="button"
                    onClick={() => onOpenEvent(ev)}
                    className="relative h-40 w-full overflow-hidden bg-black text-left"
                  >
                    <MediaImage
                      src={ev.image}
                      alt={ev.name}
                      fallbackGlyph={TOPIC_GLYPH_MAP[ev.topic]}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-20" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                    <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                      <span
                        className={`rounded-sm px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${topicInfo.badgeClass}`}
                      >
                        {topicInfo.label}
                      </span>
                      <span className="rounded-sm border border-white/40 bg-black/70 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white tabular-nums">
                        {formatTaka(ev.price)}
                      </span>
                    </div>
                    <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between text-white">
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/85">
                        {ev.date} · {ev.time}
                      </span>
                      <span className="font-mono text-[10px] text-white/75">{ev.ticketCode}</span>
                    </div>
                  </button>

                  <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                    <div>
                      <h3 className="font-display text-xl font-bold leading-snug">
                        {ev.name}
                        {ev.banglaName && (
                          <span className="ml-2 text-base font-normal text-[var(--color-signal-press)] dark:text-[var(--color-signal)]">
                            {ev.banglaName}
                          </span>
                        )}
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 font-mono text-[11px] text-[var(--color-paper-ink)]/70 dark:text-[#f4f1ea]/70">
                        <MapPin className="size-3.5 shrink-0 text-[var(--color-signal)]" />
                        {ev.venue} · {ev.area}
                      </p>
                      <p className="mt-2 line-clamp-2 font-reading text-[15px] leading-snug text-[var(--color-paper-ink)]/82 dark:text-[#f4f1ea]/82">
                        {ev.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-dashed border-[var(--color-paper-line)] pt-3 dark:border-[var(--color-ink-line)]">
                      <button
                        type="button"
                        onClick={() => onOpenEvent(ev)}
                        className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--color-signal-press)] hover:underline dark:text-[var(--color-signal)]"
                      >
                        Open Ticket →
                      </button>

                      <div className="flex items-center gap-1.5">
                        {savedEntry && (
                          <button
                            type="button"
                            onClick={() => onToggleQuestComplete(ev.id)}
                            className={`min-h-[32px] rounded-sm border px-2 font-mono text-[10px] font-bold uppercase tracking-wider ${
                              savedEntry.completed
                                ? 'border-[var(--color-teal-crt)] bg-[var(--color-teal-crt)] text-[#071512]'
                                : 'border-[var(--color-paper-line)] dark:border-white/25'
                            }`}
                          >
                            {savedEntry.completed ? 'Done ✓' : 'Mark Done'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onSaveQuest(ev)}
                          className={`min-h-[32px] rounded-sm border px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                            savedEntry
                              ? 'border-[var(--color-amber-crt)] bg-[var(--color-amber-crt)] text-[#141004]'
                              : 'border-[var(--color-paper-line)] dark:border-white/25'
                          }`}
                        >
                          {savedEntry ? 'In Log' : '+ Log'}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* INTERACTIVE RETRO-FUTURISTIC DHAKA MAP VIEW */
          <div className="grid grid-cols-1 gap-3.5">
            <div className="relative min-h-[300px] overflow-hidden rounded-lg border border-[var(--color-paper-ink)] bg-[#e8e1d2] dark:border-[var(--color-ink-line)] dark:bg-[#0c1015]">
              {/* Stylized Dhaka Radar / Street Grid SVG */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                {/* Minor Grid */}
                {Array.from({ length: 10 }).map((_, i) => (
                  <g key={i} className="stroke-black/10 dark:stroke-white/10" strokeWidth="0.25">
                    <line x1={i * 10} y1="0" x2={i * 10} y2="100" />
                    <line x1="0" y1={i * 10} x2="100" y2={i * 10} />
                  </g>
                ))}
                {/* Buriganga River contour */}
                <path
                  d="M0 84 Q 20 79, 40 88 T 82 82 T 100 90 L 100 100 L 0 100 Z"
                  className="fill-[#6ba3be]/35 dark:fill-[#1ec8a5]/15"
                />
                {/* Major Dhaka arterial roads */}
                <path
                  d="M28 0 L43 52 L32 82 M58 0 L54 48 L48 82 M0 42 L100 32 M18 60 L92 52"
                  fill="none"
                  className="stroke-black/22 dark:stroke-white/20"
                  strokeWidth="0.7"
                  strokeDasharray="1.8 1.2"
                />
                {/* Neighborhood Park (Ramna / Suhrawardy) */}
                <circle
                  cx="48"
                  cy="58"
                  r="7"
                  className="fill-[#5f8d5a]/25 stroke-[#5f8d5a]/50 dark:fill-[#1ec8a5]/12 dark:stroke-[#1ec8a5]/40"
                  strokeWidth="0.4"
                />
              </svg>

              {/* Map Corner Coordinate Labels */}
              <div className="pointer-events-none absolute left-3 top-3 rounded-sm border border-[var(--color-paper-line)] bg-[var(--color-paper-card)]/90 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider dark:border-white/20 dark:bg-black/70 dark:text-[#f4f1ea]">
                Dhaka · 23.8103° N, 90.4125° E
              </div>
              <div className="pointer-events-none absolute bottom-3 left-3 font-mono text-[10px] uppercase tracking-[0.2em] text-black/55 dark:text-[#1ec8a5]/70">
                Buriganga River
              </div>

              {/* Event Pins */}
              {filteredEvents.map((ev) => {
                const isSelected = selectedPinEvent?.id === ev.id;
                const topicInfo = TOPIC_META[ev.topic];
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setSelectedPinId(ev.id)}
                    style={{ left: `${ev.mapX}%`, top: `${ev.mapY}%` }}
                    aria-label={`${ev.name} at ${ev.area}`}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 transition-transform ${
                      isSelected ? 'z-20 scale-125' : 'z-10 hover:scale-110'
                    }`}
                  >
                    <span
                      className={`flex items-center gap-1 rounded-sm border-2 px-2 py-1 font-mono text-[10px] font-bold uppercase shadow-md ${
                        isSelected
                          ? 'border-white bg-[var(--color-signal)] text-white'
                          : 'border-[var(--color-paper-ink)] bg-[var(--color-paper-card)] text-[var(--color-paper-ink)] dark:border-white/60 dark:bg-[#101014] dark:text-white'
                      }`}
                    >
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: isSelected ? '#fff' : topicInfo.accent }}
                      />
                      {ev.area}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected Pin Preview Card */}
            <div>
              {selectedPinEvent ? (
                <div className="zine-shadow flex h-full flex-col justify-between overflow-hidden rounded-lg border border-[var(--color-paper-ink)] bg-[var(--color-paper-card)] dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]">
                  <div>
                    <div className="relative h-44 w-full overflow-hidden bg-black">
                      <MediaImage
                        src={selectedPinEvent.image}
                        alt={selectedPinEvent.name}
                        className="h-full w-full object-cover"
                      />
                      <span
                        className={`absolute left-3 top-3 rounded-sm px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${TOPIC_META[selectedPinEvent.topic].badgeClass}`}
                      >
                        {TOPIC_META[selectedPinEvent.topic].label}
                      </span>
                    </div>
                    <div className="p-4">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--color-signal-press)] dark:text-[var(--color-amber-crt)]">
                        {selectedPinEvent.ticketCode} · {selectedPinEvent.date} ·{' '}
                        {selectedPinEvent.time}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-bold leading-tight">
                        {selectedPinEvent.name}
                      </h3>
                      <p className="mt-1 font-mono text-[11px] opacity-75">
                        {selectedPinEvent.venue} ({selectedPinEvent.area})
                      </p>
                      <p className="mt-3 font-reading text-[15px] leading-snug opacity-88">
                        {selectedPinEvent.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 border-t border-[var(--color-paper-line)] p-4 dark:border-[var(--color-ink-line)]">
                    <button
                      type="button"
                      onClick={() => onOpenEvent(selectedPinEvent)}
                      className="flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-sm bg-[var(--color-signal)] font-mono text-[11px] font-bold uppercase tracking-wider text-white"
                    >
                      <Ticket className="size-4" />
                      View Ticket ({formatTaka(selectedPinEvent.price)})
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid h-full place-items-center rounded-lg border border-dashed border-[var(--color-paper-line)] p-6 text-center text-sm opacity-70 dark:border-[var(--color-ink-line)]">
                  No events match the current filter.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
