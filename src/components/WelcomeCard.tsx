import { ArrowRight, CheckCircle2, ClipboardCheck, Layers, X } from 'lucide-react';

interface WelcomeCardProps {
  onDismiss: () => void;
  onStart: () => void;
}

export function WelcomeCard({ onDismiss, onStart }: WelcomeCardProps) {
  return (
    <section
      aria-labelledby="welcome-heading"
      className="relative overflow-hidden rounded-2xl border border-teal-900/15 bg-gradient-to-br from-[#0B3A37] via-[#0F4D48] to-[#135D57] p-7 sm:p-9 text-white shadow-[0_18px_40px_-24px_rgba(11,58,55,0.65)]"
    >
      {/* Subtle geometric background arcs */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 260"
        fill="none"
        className="pointer-events-none absolute -right-12 -top-10 h-72 w-auto opacity-[0.12]"
      >
        <circle cx="280" cy="110" r="95" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="280" cy="110" r="145" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="280" cy="110" r="195" stroke="currentColor" strokeWidth="1.5" />
      </svg>

      <div className="relative flex items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-teal-200">
            Welcome to SkillTrim
          </p>
          <h2
            id="welcome-heading"
            className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-white text-balance leading-[1.12]"
          >
            Know what belongs on your resume before you apply.
          </h2>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-teal-50/90">
            Compare your student resume against real internship postings to organize your Skills section and track outcomes honestly—without match percentages or wording suggestions.
          </p>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss welcome message"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-teal-100/80 hover:bg-white/10 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="relative mt-7 grid grid-cols-1 gap-6 border-t border-white/15 pt-6 md:grid-cols-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/12 text-teal-100">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-white">
              01. Outcomes &amp; Eligibility
            </p>
            <p className="mt-1 text-xs leading-relaxed text-teal-100/80">
              Track applications, interviews, and offers on your home screen with clear Apply, Stretch, or Skip reads.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/12 text-teal-100">
            <Layers className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-white">
              02. Four-Bucket Skill Audit
            </p>
            <p className="mt-1 text-xs leading-relaxed text-teal-100/80">
              Every skill is sorted into Keep, Add from Resume, Trim, or Missing Gaps with exact quotes from your resume.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/12 text-teal-100">
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-white">
              03. Experience Check-In
            </p>
            <p className="mt-1 text-xs leading-relaxed text-teal-100/80">
              Quick Yes, A little, or No prompts uncover real lab, project, or club experience and update your list live.
            </p>
          </div>
        </div>
      </div>

      <div className="relative mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5">
        <p className="text-xs leading-relaxed text-teal-100/90">
          <span className="font-semibold text-white">Where to start:</span>{' '}
          Select <span className="font-semibold text-white">Start Comparing</span>, paste an internship posting and your resume, and run{' '}
          <span className="font-semibold text-white">Analyze Match</span>. Saved privately in this browser.
        </p>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onDismiss}
            className="inline-flex min-h-[40px] items-center rounded-lg px-4 py-2 text-xs font-medium text-teal-100 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap"
          >
            Got it
          </button>
          <button
            type="button"
            onClick={onStart}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-teal-950 shadow-sm hover:bg-teal-50 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90"
          >
            <span>Start Comparing</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
