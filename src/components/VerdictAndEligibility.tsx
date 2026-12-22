import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Compass,
  MinusCircle,
} from 'lucide-react';
import type {
  AnalysisResult,
  ApplicationStatus,
  ExperienceAnswer,
  VerdictLabel,
} from '../types/analysis';

interface VerdictAndEligibilityProps {
  result: AnalysisResult;
  answers: Record<string, ExperienceAnswer>;
  eligibilityChecked: Record<number, boolean>;
  applicationStatus: ApplicationStatus;
  onUpdateStatus: (status: ApplicationStatus) => void;
  onToggleEligibility: (index: number) => void;
}

const VERDICT_STYLES: Record<
  VerdictLabel,
  { text: string; bg: string; icon: typeof CheckCircle2; subLabel: string }
> = {
  Apply: {
    text: 'text-emerald-800',
    bg: 'bg-emerald-50 border-emerald-200',
    icon: CheckCircle2,
    subLabel: 'Strong baseline match',
  },
  Stretch: {
    text: 'text-amber-800',
    bg: 'bg-amber-50 border-amber-200',
    icon: Compass,
    subLabel: 'Possible with honest framing',
  },
  Skip: {
    text: 'text-red-800',
    bg: 'bg-red-50 border-red-200',
    icon: MinusCircle,
    subLabel: 'Core gaps outweigh fit',
  },
};

export function VerdictAndEligibility({
  result,
  answers,
  eligibilityChecked,
  applicationStatus,
  onUpdateStatus,
  onToggleEligibility,
}: VerdictAndEligibilityProps) {
  const [copied, setCopied] = useState(false);

  const style = VERDICT_STYLES[result.verdict];
  const VerdictIcon = style.icon;

  const confirmedRequiredFromCheckIn = result.experience_questions.filter(
    (q) => q.priority === 'required' && answers[q.id] === 'yes',
  ).length;

  const addedFromExperience = result.experience_questions
    .filter((q) => answers[q.id] === 'yes')
    .map((q) => q.skill);

  const optionalExposure = result.experience_questions
    .filter((q) => answers[q.id] === 'little')
    .map((q) => q.skill);

  const handleCopySkills = async () => {
    const sections: string[] = [];
    sections.push(`${result.role_title} — ${result.company_name}`);
    sections.push('');

    if (result.keep.length > 0) {
      sections.push(`Keep (Core Match): ${result.keep.map((s) => s.skill).join(', ')}`);
    }
    if (result.add_from_resume.length > 0) {
      sections.push(
        `Add from Resume: ${result.add_from_resume.map((s) => s.skill).join(', ')}`,
      );
    }
    if (addedFromExperience.length > 0) {
      sections.push(`Added from Your Experience: ${addedFromExperience.join(', ')}`);
    }
    if (optionalExposure.length > 0) {
      sections.push(
        `Optional / Basic Familiarity: ${optionalExposure.join(', ')}`,
      );
    }
    if (result.trim.length > 0) {
      sections.push(`Consider Trimming: ${result.trim.map((s) => s.skill).join(', ')}`);
    }

    try {
      await navigator.clipboard.writeText(sections.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="summary"
      className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch scroll-mt-24"
    >
      <div className="surface-card flex flex-col justify-between rounded-2xl p-6 sm:p-7 lg:col-span-7">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-medium text-slate-500">
              <span>{result.company_name}</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">
                ·
              </span>
              <span>{result.role_title}</span>
            </p>
            <button
              type="button"
              onClick={handleCopySkills}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  <span>Copied skills list</span>
                </>
              ) : (
                <>
                  <ClipboardCopy className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  <span>Copy Skills List</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-baseline gap-x-5 gap-y-2">
            <div
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 ${style.bg}`}
            >
              <VerdictIcon className={`h-5 w-5 ${style.text}`} aria-hidden="true" />
              <span className={`font-display text-2xl font-bold tracking-tight ${style.text}`}>
                {result.verdict}
              </span>
            </div>

            <div className="text-sm text-slate-700">
              {result.required_total_count > 0 ? (
                <span>
                  <strong className="font-mono font-semibold text-slate-900 tabular-nums">
                    {result.required_supported_count} of {result.required_total_count}
                  </strong>{' '}
                  required skills supported on resume
                </span>
              ) : (
                <span>No hard required skills explicitly separated in this posting</span>
              )}
            </div>
          </div>

          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-slate-700">
            {result.verdict_explanation}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>{style.subLabel}</span>
            {confirmedRequiredFromCheckIn > 0 && (
              <>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="font-medium text-teal-800 tabular-nums">
                  +{confirmedRequiredFromCheckIn} required{' '}
                  {confirmedRequiredFromCheckIn === 1 ? 'skill' : 'skills'} confirmed in check-in
                </span>
              </>
            )}
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>No match percentages or wording suggestions</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="verdict-status" className="text-xs font-medium text-slate-600">
              Outcome:
            </label>
            <select
              id="verdict-status"
              value={applicationStatus}
              onChange={(e) =>
                onUpdateStatus(e.target.value as ApplicationStatus)
              }
              className="min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 hover:border-slate-300 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            >
              <option value="not_applied">To Apply</option>
              <option value="applied">Applied</option>
              <option value="interview">Interview</option>
              <option value="offer">Offer</option>
              <option value="rejected">Not Selected</option>
            </select>
          </div>
        </div>
      </div>

      <div className="surface-card flex flex-col rounded-2xl p-6 sm:p-7 lg:col-span-5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Eligibility Checklist
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {result.eligibility_checklist.length}{' '}
            {result.eligibility_checklist.length === 1 ? 'item' : 'items'}
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Non-skill rules extracted from the posting. Verify each yourself before applying.
        </p>

        {result.eligibility_checklist.length === 0 ? (
          <p className="mt-5 text-sm text-slate-500">
            No explicit graduation, location, or work authorization rules were found in this posting.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {result.eligibility_checklist.map((item, index) => {
              const checked = Boolean(eligibilityChecked[index]);
              return (
                <li key={`${item.category}-${index}`} className="py-3 first:pt-1 last:pb-0">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleEligibility(index)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700 shrink-0"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`text-xs font-semibold ${
                            checked ? 'text-slate-500' : 'text-slate-900'
                          }`}
                        >
                          {item.category}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-xs ${
                            checked ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'
                          }`}
                        >
                          {checked ? (
                            <>
                              <Check className="h-3 w-3" aria-hidden="true" />
                              <span>Checked</span>
                            </>
                          ) : (
                            <>
                              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                              <span>{item.status}</span>
                            </>
                          )}
                        </span>
                      </span>
                      <span
                        className={`mt-0.5 block text-xs leading-relaxed ${
                          checked ? 'text-slate-400 line-through' : 'text-slate-600'
                        }`}
                      >
                        {item.requirement}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
