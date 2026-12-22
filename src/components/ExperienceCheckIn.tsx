import { useState } from 'react';
import {
  ArrowUp,
  Check,
  ClipboardCopy,
  RotateCcw,
} from 'lucide-react';
import type {
  AnalysisResult,
  ExperienceAnswer,
  ExperienceQuestion,
} from '../types/analysis';

interface ExperienceCheckInProps {
  result: AnalysisResult;
  questions: ExperienceQuestion[];
  answers: Record<string, ExperienceAnswer>;
  onAnswer: (questionId: string, answer: ExperienceAnswer | null) => void;
  onResetAnswers: () => void;
}

const OPTIONS: { value: ExperienceAnswer; label: string }[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'little', label: 'A little' },
  { value: 'no', label: 'No' },
];

export function ExperienceCheckIn({
  result,
  questions,
  answers,
  onAnswer,
  onResetAnswers,
}: ExperienceCheckInProps) {
  const [copied, setCopied] = useState(false);

  if (questions.length === 0) {
    return null;
  }

  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;
  const addedYes = questions.filter((q) => answers[q.id] === 'yes');
  const addedLittle = questions.filter((q) => answers[q.id] === 'little');
  const confirmedNo = questions.filter((q) => answers[q.id] === 'no');

  const recommendedToAdd = [
    ...result.add_from_resume.map((s) => ({
      skill: s.skill,
      source: `From ${s.section_found}`,
    })),
    ...addedYes.map((q) => ({
      skill: q.skill,
      source: 'Confirmed in check-in',
    })),
  ];

  const handleCopyUpdated = async () => {
    const lines: string[] = [];
    lines.push(`${result.role_title} — ${result.company_name}`);
    lines.push('');

    if (result.keep.length > 0) {
      lines.push(`Keep: ${result.keep.map((s) => s.skill).join(', ')}`);
    }
    if (recommendedToAdd.length > 0) {
      lines.push(`Add to Skills: ${recommendedToAdd.map((s) => s.skill).join(', ')}`);
    }
    if (addedLittle.length > 0) {
      lines.push(
        `Optional / Basic Familiarity: ${addedLittle.map((q) => q.skill).join(', ')}`,
      );
    }
    if (result.trim.length > 0) {
      lines.push(`Consider Trimming: ${result.trim.map((s) => s.skill).join(', ')}`);
    }
    if (confirmedNo.length > 0) {
      lines.push(
        `Leave Off (Missing Gaps): ${confirmedNo.map((q) => q.skill).join(', ')}`,
      );
    }

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="check-in"
      className="surface-card rounded-2xl p-6 sm:p-8 scroll-mt-24"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            Did We Miss Anything?
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Resumes often leave out skills from class labs, group projects, clubs, or self-study. Answering these updates your Skill Audit above and your recommended additions below.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {answeredCount} of {questions.length} answered
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={onResetAnswers}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <ol className="divide-y divide-slate-100">
        {questions.map((q, idx) => {
          const current = answers[q.id];
          return (
            <li key={q.id} className="py-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-8">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-medium text-slate-400 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-semibold text-slate-900">{q.skill}</span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span
                      className={
                        q.priority === 'required'
                          ? 'font-semibold text-red-700'
                          : 'text-slate-500'
                      }
                    >
                      {q.priority === 'required' ? 'Required' : 'Nice-to-have'}
                    </span>
                  </div>

                  <p className="mt-2 text-[15px] font-medium leading-snug text-slate-900">
                    {q.question}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                    Hint: {q.context_hint}
                  </p>

                  {current === 'yes' && (
                    <p className="mt-3 text-xs leading-relaxed text-teal-800">
                      <span className="font-semibold">
                        Added to your recommended Skills list:
                      </span>{' '}
                      {q.if_yes_recommendation}
                    </p>
                  )}
                  {current === 'little' && (
                    <p className="mt-3 text-xs leading-relaxed text-amber-800">
                      <span className="font-semibold">
                        Added as Optional / Exposure:
                      </span>{' '}
                      {q.if_little_recommendation}
                    </p>
                  )}
                  {current === 'no' && (
                    <p className="mt-3 text-xs leading-relaxed text-slate-600">
                      <span className="font-semibold text-slate-800">
                        Kept in Missing Gaps — leave off your Skills section:
                      </span>{' '}
                      {q.priority === 'required'
                        ? `Skip listing ${q.skill} without real hands-on use. If you want to target similar internships, treat it as a top skill to practice next.`
                        : `Skip listing ${q.skill} for now—it is nice-to-have and leaving it off keeps your resume accurate in interviews.`}
                    </p>
                  )}
                </div>

                <div
                  role="group"
                  aria-label={`Experience with ${q.skill}`}
                  className="flex shrink-0 items-center gap-2"
                >
                  {OPTIONS.map((opt) => {
                    const active = current === opt.value;
                    let activeClasses =
                      'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50';

                    if (active && opt.value === 'yes') {
                      activeClasses =
                        'border-teal-700 bg-teal-700 text-white hover:bg-teal-800';
                    } else if (active && opt.value === 'little') {
                      activeClasses =
                        'border-amber-600 bg-amber-600 text-white hover:bg-amber-700';
                    } else if (active && opt.value === 'no') {
                      activeClasses =
                        'border-slate-800 bg-slate-800 text-white hover:bg-slate-900';
                    }

                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          onAnswer(q.id, active ? null : opt.value)
                        }
                        className={`inline-flex min-h-[40px] min-w-[76px] items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 ${activeClasses}`}
                      >
                        {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Live Updated Recommendations Summary */}
      <div
        aria-live="polite"
        className="mt-4 rounded-xl bg-slate-50 p-5 border border-slate-200/80"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/80 pb-4">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Updated Skills Recommendations
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Updates live as you click Yes, A little, or No—strictly from your real experience.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="#skill-audit"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowUp className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>View Updated Cards</span>
            </a>
            <button
              type="button"
              onClick={handleCopyUpdated}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copied list</span>
                </>
              ) : (
                <>
                  <ClipboardCopy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Updated Skills</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div>
            <p className="text-xs font-semibold text-teal-800">
              Add to Skills Section{' '}
              <span className="font-mono font-normal text-slate-500 tabular-nums">
                ({recommendedToAdd.length})
              </span>
            </p>
            {recommendedToAdd.length === 0 ? (
              <p className="mt-1.5 text-xs text-slate-500">
                Click &ldquo;Yes&rdquo; above if you have used any listed skill hands-on.
              </p>
            ) : (
              <ul className="mt-2 space-y-1.5 text-xs text-slate-800">
                {recommendedToAdd.map((item) => (
                  <li key={`${item.skill}-${item.source}`} className="leading-snug">
                    <span className="font-semibold">{item.skill}</span>
                    <span className="mx-1.5 text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-500">{item.source}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold text-amber-800">
              Optional / Exposure{' '}
              <span className="font-mono font-normal text-slate-500 tabular-nums">
                ({addedLittle.length})
              </span>
            </p>
            {addedLittle.length === 0 ? (
              <p className="mt-1.5 text-xs text-slate-500">
                Skills marked &ldquo;A little&rdquo; appear here as basic familiarity.
              </p>
            ) : (
              <ul className="mt-2 space-y-1.5 text-xs text-slate-800">
                {addedLittle.map((q) => (
                  <li key={q.id} className="leading-snug">
                    <span className="font-semibold">{q.skill}</span>
                    <span className="mx-1.5 text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-500">Basic familiarity only</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700">
              Leave Off for Now{' '}
              <span className="font-mono font-normal text-slate-500 tabular-nums">
                ({confirmedNo.length})
              </span>
            </p>
            {confirmedNo.length === 0 ? (
              <p className="mt-1.5 text-xs text-slate-500">
                Skills marked &ldquo;No&rdquo; stay in Missing Gaps to keep your resume honest.
              </p>
            ) : (
              <ul className="mt-2 space-y-1.5 text-xs text-slate-800">
                {confirmedNo.map((q) => (
                  <li key={q.id} className="leading-snug">
                    <span className="font-semibold">{q.skill}</span>
                    <span className="mx-1.5 text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-500">
                      {q.priority === 'required' ? 'Required gap' : 'Nice-to-have gap'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
