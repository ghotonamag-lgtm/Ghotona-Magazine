import { useState } from 'react';
import { Send, X } from 'lucide-react';
import { CommentItem, FeedItem } from '../types';

interface CommentsDrawerProps {
  item: FeedItem | null;
  comments: CommentItem[];
  onClose: () => void;
  onAddComment: (itemId: string, text: string) => void;
}

export function CommentsDrawer({ item, comments, onClose, onAddComment }: CommentsDrawerProps) {
  const [draft, setDraft] = useState('');

  if (!item) return null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onAddComment(item.id, trimmed);
    setDraft('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Comments"
      className="absolute inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up flex max-h-[78%] w-full flex-col overflow-hidden rounded-t-2xl border-t border-[var(--color-paper-line)] bg-[var(--color-paper-card)] text-[var(--color-paper-ink)] dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-deck)] dark:text-[#f4f1ea]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-[var(--color-paper-line)] dark:bg-white/25" />

        <div className="flex items-center justify-between border-b border-[var(--color-paper-line)] px-4 py-3 dark:border-[var(--color-ink-line)]">
          <div>
            <h2 className="font-mono text-xs font-bold uppercase tracking-[0.16em]">
              Adda · {comments.length} {comments.length === 1 ? 'Note' : 'Notes'}
            </h2>
            <p className="mt-0.5 line-clamp-1 text-xs text-[var(--color-paper-ink)]/65 dark:text-[#f4f1ea]/65">
              {item.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comments"
            className="grid size-10 place-items-center rounded-sm hover:bg-[var(--color-paper-inset)] dark:hover:bg-[var(--color-ink-panel)]"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          {comments.length === 0 ? (
            <p className="py-10 text-center font-reading text-base italic text-[var(--color-paper-ink)]/60 dark:text-[#f4f1ea]/60">
              Be the first to leave a note on this dispatch.
            </p>
          ) : (
            comments.map((comment) => (
              <div
                key={comment.id}
                className="border-b border-[var(--color-paper-line)]/70 pb-3 last:border-b-0 dark:border-[var(--color-ink-line)]/80"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-bold">{comment.author}</span>
                    <span className="font-mono text-[10px] text-[var(--color-paper-ink)]/55 dark:text-[#f4f1ea]/55">
                      {comment.handle}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] tabular-nums text-[var(--color-paper-ink)]/55 dark:text-[#f4f1ea]/55">
                    {comment.time}
                  </span>
                </div>
                <p className="mt-1 font-reading text-[15px] leading-snug">{comment.text}</p>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={submit}
          className="pb-safe flex items-center gap-2 border-t border-[var(--color-paper-line)] bg-[var(--color-paper-warm)] p-3 dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-panel)]"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a quick note..."
            className="min-h-[42px] flex-1 rounded-sm border border-[var(--color-paper-line)] bg-[var(--color-paper-card)] px-3 text-sm text-[var(--color-paper-ink)] placeholder:text-[var(--color-paper-ink)]/45 focus:border-[var(--color-signal)] focus:outline-none dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-deck)] dark:text-[#f4f1ea] dark:placeholder:text-[#f4f1ea]/45"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Post note"
            className="grid size-[42px] shrink-0 place-items-center rounded-sm bg-[var(--color-signal)] text-white disabled:opacity-40"
          >
            <Send className="size-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
