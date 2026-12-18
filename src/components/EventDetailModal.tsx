import { Bookmark, Check, ExternalLink, MapPin, X } from 'lucide-react';
import { CulturalEvent, SavedQuest } from '../types';
import { formatTaka, TOPIC_META } from '../data/content';
import { MediaImage } from './MediaImage';
import { TOPIC_GLYPH_MAP } from './Glyphs';

interface EventDetailModalProps {
  event: CulturalEvent | null;
  savedQuest?: SavedQuest;
  onClose: () => void;
  onSaveQuest: (event: CulturalEvent) => void;
  onToggleComplete: (eventId: string) => void;
  onOpenRelatedStory?: (feedId: string) => void;
}

export function EventDetailModal({
  event,
  savedQuest,
  onClose,
  onSaveQuest,
  onToggleComplete,
  onOpenRelatedStory,
}: EventDetailModalProps) {
  if (!event) return null;

  const topicInfo = TOPIC_META[event.topic];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={event.name}
      className="absolute inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up flex max-h-[92%] w-full flex-col overflow-hidden rounded-t-2xl border-t border-[var(--color-paper-ink)] bg-[var(--color-paper-card)] text-[var(--color-paper-ink)] dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-deck)] dark:text-[#f4f1ea]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-52 shrink-0 overflow-hidden bg-black">
          <MediaImage
            src={event.image}
            alt={event.name}
            fallbackGlyph={TOPIC_GLYPH_MAP[event.topic]}
            className="h-full w-full object-cover"
          />
          <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-20" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close event details"
            className="absolute right-3 top-3 grid size-10 place-items-center rounded-full border border-white/30 bg-black/60 text-white hover:bg-black/85"
          >
            <X className="size-5" />
          </button>
          <span
            className={`absolute bottom-3 left-4 rounded-sm px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${topicInfo.badgeClass}`}
          >
            {topicInfo.label} · {event.ticketCode}
          </span>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--color-signal-press)] dark:text-[var(--color-amber-crt)]">
              {event.date} · {event.time} · {formatTaka(event.price)}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold leading-tight">
              {event.name}
              {event.banglaName && (
                <span className="ml-2 text-lg font-normal text-[var(--color-signal-press)] dark:text-[var(--color-signal)]">
                  {event.banglaName}
                </span>
              )}
            </h2>
            <p className="mt-1.5 flex items-center gap-1.5 font-mono text-xs opacity-75">
              <MapPin className="size-4 text-[var(--color-signal)]" />
              {event.venue}, {event.area}
            </p>
          </div>

          <p className="font-reading text-[17px] leading-relaxed">{event.description}</p>

          <div className="rounded-md border border-dashed border-[var(--color-paper-line)] bg-[var(--color-paper-warm)] p-3.5 dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] opacity-65">
              Why Ghotona picked this
            </p>
            <p className="mt-1 font-reading text-[15px] italic">{event.whyPick}</p>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-wider opacity-60">
              Organizer: {event.organizer}
            </p>
          </div>

          {event.relatedFeedId && onOpenRelatedStory && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenRelatedStory(event.relatedFeedId!);
              }}
              className="w-full rounded-sm border border-[var(--color-paper-line)] px-4 py-2.5 text-left font-mono text-[11px] font-bold uppercase tracking-wider transition-colors hover:border-[var(--color-signal)] hover:text-[var(--color-signal)] dark:border-[var(--color-ink-line)]"
            >
              Read our related Ghotona coverage →
            </button>
          )}
        </div>

        <div className="pb-safe flex shrink-0 items-center gap-2 border-t border-[var(--color-paper-line)] bg-[var(--color-paper-warm)] p-4 dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]">
          <a
            href={event.ticketUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="zine-shadow-sm flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-sm border border-[var(--color-paper-ink)] bg-[var(--color-signal)] font-mono text-xs font-bold uppercase tracking-wider text-white dark:border-white/30"
          >
            Get Tickets
            <ExternalLink className="size-4" />
          </a>

          <button
            type="button"
            onClick={() => onSaveQuest(event)}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-sm border px-3.5 font-mono text-[11px] font-bold uppercase tracking-wider ${
              savedQuest
                ? 'border-[var(--color-amber-crt)] bg-[var(--color-amber-crt)] text-[#141004]'
                : 'border-[var(--color-paper-line)] dark:border-white/25'
            }`}
          >
            <Bookmark className={`size-4 ${savedQuest ? 'fill-current' : ''}`} />
            {savedQuest ? 'Logged' : 'Save'}
          </button>

          {savedQuest && (
            <button
              type="button"
              onClick={() => onToggleComplete(event.id)}
              className={`grid size-[44px] shrink-0 place-items-center rounded-sm border ${
                savedQuest.completed
                  ? 'border-[var(--color-teal-crt)] bg-[var(--color-teal-crt)] text-[#071512]'
                  : 'border-[var(--color-paper-line)] dark:border-white/25'
              }`}
              aria-label={savedQuest.completed ? 'Completed quest' : 'Mark quest complete'}
            >
              <Check className="size-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
