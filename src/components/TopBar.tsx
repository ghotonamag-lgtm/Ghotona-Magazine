import { Moon, Search, Sun } from 'lucide-react';
import { BRAND_ASSETS } from '../data/content';
import { Screen, ThemeMode } from '../types';

interface TopBarProps {
  theme: ThemeMode;
  activeScreen: Screen;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onGoHome: () => void;
}

const SCREEN_TITLES: Record<Screen, { label: string; bangla: string }> = {
  feed: { label: 'GHOTONA', bangla: 'ঘটনা' },
  topics: { label: 'TOPICS', bangla: 'বিষয়' },
  sidequest: { label: 'SIDE QUEST', bangla: 'ঢাকা' },
  saved: { label: 'SAVED', bangla: 'সংরক্ষিত' },
  profile: { label: 'PROFILE', bangla: 'প্রোফাইল' },
};

export function TopBar({
  theme,
  activeScreen,
  onToggleTheme,
  onOpenSearch,
  onGoHome,
}: TopBarProps) {
  const meta = SCREEN_TITLES[activeScreen];

  return (
    <header className="pt-safe sticky top-0 z-30 flex h-[54px] shrink-0 items-center justify-between border-b border-[var(--color-paper-line)] bg-[var(--color-paper-card)]/92 px-3 backdrop-blur-md transition-colors dark:border-[var(--color-ink-line)] dark:bg-[var(--color-ink-deck)]/92">
      {/* Left: Brand / Active Title */}
      <button
        type="button"
        onClick={onGoHome}
        className="flex min-h-[44px] items-center gap-2 text-left"
        aria-label="Go to Ghotona feed"
      >
        <img
          src={BRAND_ASSETS.banglaStamp}
          alt="ঘটনা"
          className="h-7 w-7 rounded-md border border-[var(--color-paper-line)] bg-white object-cover dark:border-[var(--color-ink-line)]"
        />
        <div className="flex items-baseline gap-1.5">
          <span className="font-display text-[17px] font-bold tracking-tight text-[var(--color-paper-ink)] dark:text-[#f4f1ea]">
            {meta.label}
          </span>
          <span className="font-mono text-[10px] font-medium tracking-wider text-[var(--color-signal-press)] dark:text-[var(--color-signal)]">
            {meta.bangla}
          </span>
        </div>
      </button>

      {/* Right: Dark / Light Toggle + Search */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          aria-pressed={theme === 'light'}
          className="group zine-shadow-sm flex min-h-[36px] items-center gap-1 rounded-md border border-[var(--color-paper-ink)] bg-[var(--color-paper-warm)] px-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--color-paper-ink)] transition-transform active:translate-x-[1px] active:translate-y-[1px] dark:border-[#f4f1ea]/35 dark:bg-[var(--color-ink-panel)] dark:text-[#f4f1ea]"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="size-3.5 text-[var(--color-amber-crt)] transition-transform group-hover:rotate-12" />
              <span>Light</span>
            </>
          ) : (
            <>
              <Moon className="size-3.5 text-[var(--color-cobalt-zine)] transition-transform group-hover:-rotate-12" />
              <span>Dark</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Search Ghotona"
          className="grid min-h-[44px] min-w-[44px] place-items-center rounded-md border border-transparent text-[var(--color-paper-ink)] transition-colors hover:border-[var(--color-paper-line)] hover:bg-[var(--color-paper-inset)] dark:text-[#f4f1ea] dark:hover:border-[var(--color-ink-line)] dark:hover:bg-[var(--color-ink-panel)]"
        >
          <Search className="size-5" />
        </button>
      </div>
    </header>
  );
}
