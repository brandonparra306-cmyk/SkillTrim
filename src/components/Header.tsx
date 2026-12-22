import { History } from 'lucide-react';

export type AppView = 'success' | 'compare';

interface HeaderProps {
  activeView: AppView;
  hasResult: boolean;
  historyCount: number;
  onChangeView: (view: AppView) => void;
  onOpenHistory: () => void;
}

export function Header({
  activeView,
  hasResult,
  historyCount,
  onChangeView,
  onOpenHistory,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onChangeView('success')}
          className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 rounded-lg"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-teal-700 to-emerald-800 shadow-sm"
          >
            <svg
              viewBox="0 0 20 20"
              fill="none"
              className="h-4 w-4 text-white"
              aria-hidden="true"
            >
              <path
                d="M4 6h12M4 10h8M4 14h5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="14.5" cy="13.5" r="2.2" fill="currentColor" />
            </svg>
          </span>
          <span>SkillTrim</span>
        </button>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-6 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => onChangeView('success')}
            aria-current={activeView === 'success' ? 'page' : undefined}
            className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
              activeView === 'success'
                ? 'text-slate-950 font-semibold'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Success
            {activeView === 'success' && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-[17px] h-0.5 rounded-full bg-teal-700"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => onChangeView('compare')}
            aria-current={activeView === 'compare' ? 'page' : undefined}
            className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
              activeView === 'compare'
                ? 'text-slate-950 font-semibold'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Compare
            {activeView === 'compare' && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-[17px] h-0.5 rounded-full bg-teal-700"
              />
            )}
          </button>

          {activeView === 'compare' && hasResult && (
            <>
              <a
                href="#skill-audit"
                className="hidden md:inline py-1 text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
              >
                Skill Audit
              </a>
              <a
                href="#check-in"
                className="hidden md:inline py-1 text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
              >
                Check-In
              </a>
            </>
          )}
        </nav>

        <button
          type="button"
          onClick={onOpenHistory}
          className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-200/90 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
        >
          <History className="h-4 w-4 text-slate-500" aria-hidden="true" />
          <span className="hidden sm:inline">History</span>
          {historyCount > 0 && (
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              ({historyCount})
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
