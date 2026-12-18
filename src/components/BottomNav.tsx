import { Bookmark, Compass, Home, LayoutGrid, User } from 'lucide-react';
import { Screen } from '../types';

interface BottomNavProps {
  activeScreen: Screen;
  onChange: (screen: Screen) => void;
  savedCount: number;
}

const NAV_ITEMS: Array<{ id: Screen; label: string; icon: typeof Home }> = [
  { id: 'feed', label: 'Feed', icon: Home },
  { id: 'topics', label: 'Topics', icon: LayoutGrid },
  { id: 'sidequest', label: 'Quest', icon: Compass },
  { id: 'saved', label: 'Saved', icon: Bookmark },
  { id: 'profile', label: 'Profile', icon: User },
];

export function BottomNav({ activeScreen, onChange, savedCount }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="pb-safe z-30 shrink-0 border-t border-[var(--color-paper-line)] bg-[var(--color-paper-card)]/95 backdrop-blur-md dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-deck)]/95"
    >
      <div className="grid h-16 grid-cols-5 items-center">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeScreen === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-1 transition-colors ${
                active
                  ? 'text-[var(--color-signal-press)] dark:text-[var(--color-signal)]'
                  : 'text-[var(--color-paper-ink)]/65 hover:text-[var(--color-paper-ink)] dark:text-[#f4f1ea]/60 dark:hover:text-[#f4f1ea]'
              }`}
            >
              {active && (
                <span className="absolute top-0 h-[2px] w-8 bg-[var(--color-signal-press)] dark:bg-[var(--color-signal)]" />
              )}
              <span className="relative">
                <Icon className="size-5" strokeWidth={active ? 2.4 : 1.8} />
                {id === 'saved' && savedCount > 0 && (
                  <span className="absolute -right-2 -top-1.5 min-w-[15px] rounded-sm bg-[var(--color-signal)] px-1 text-center font-mono text-[9px] font-bold leading-[15px] text-white">
                    {savedCount > 9 ? '9+' : savedCount}
                  </span>
                )}
              </span>
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
