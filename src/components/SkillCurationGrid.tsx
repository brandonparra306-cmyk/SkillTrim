import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  MinusCircle,
  PlusCircle,
} from 'lucide-react';
import type {
  AnalysisResult,
  ExperienceAnswer,
  ExperienceQuestion,
} from '../types/analysis';

interface SkillCurationGridProps {
  result: AnalysisResult;
  answers: Record<string, ExperienceAnswer>;
}

function formatPriority(priority: 'required' | 'nice-to-have'): string {
  return priority === 'required' ? 'Required' : 'Nice-to-have';
}

function normalizeKey(skill: string): string {
  return skill.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function SkillCurationGrid({ result, answers }: SkillCurationGridProps) {
  const questionBySkill = new Map<string, ExperienceQuestion>();
  for (const q of result.experience_questions) {
    questionBySkill.set(normalizeKey(q.skill), q);
  }

  const addedFromExperience: ExperienceQuestion[] = [];
  const optionalExposure: ExperienceQuestion[] = [];

  for (const q of result.experience_questions) {
    const answer = answers[q.id];
    if (answer === 'yes') addedFromExperience.push(q);
    else if (answer === 'little') optionalExposure.push(q);
  }

  const remainingMissingGaps = result.missing_gaps.filter((gap) => {
    const linked = questionBySkill.get(normalizeKey(gap.skill));
    if (!linked) return true;
    const answer = answers[linked.id];
    return answer !== 'yes' && answer !== 'little';
  });

  return (
    <section id="skill-audit" className="space-y-6 scroll-mt-24">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            Skill Curation Breakdown
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Every relevant skill appears in one bucket. Evidence quotes are pulled directly from your resume.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-stretch">
        {/* Card 1: Keep */}
        <article className="surface-card flex flex-col rounded-2xl p-6">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Keep (Core Match)
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Already in your Skills section and requested by this posting.
                </p>
              </div>
            </div>
            <span className="font-mono text-sm font-medium text-slate-500 tabular-nums shrink-0">
              {result.keep.length}
            </span>
          </div>

          {result.keep.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">
              No overlapping skills were found directly inside your Skills section. Check &ldquo;Add from Resume&rdquo; next.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {result.keep.map((item) => (
                <li key={item.skill} className="py-4 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-[15px] font-semibold text-slate-900">
                      {item.skill}
                    </span>
                    <span className="text-xs text-slate-500">
                      <span
                        className={
                          item.priority === 'required'
                            ? 'font-semibold text-slate-800'
                            : 'text-slate-500'
                        }
                      >
                        {formatPriority(item.priority)}
                      </span>
                      <span className="mx-1.5 text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span>{item.section_found}</span>
                    </span>
                  </div>
                  <blockquote className="mt-2 rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs leading-relaxed text-slate-700">
                    &ldquo;{item.evidence_quote}&rdquo;
                  </blockquote>
                </li>
              ))}
            </ul>
          )}
        </article>

        {/* Card 2: Add from Resume */}
        <article className="surface-card flex flex-col rounded-2xl p-6">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Add from Resume
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Buried in projects or coursework—promote these into your Skills section.
                </p>
              </div>
            </div>
            <span className="font-mono text-sm font-medium text-slate-500 tabular-nums shrink-0">
              {result.add_from_resume.length}
            </span>
          </div>

          {result.add_from_resume.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">
              All matching skills mentioned on your resume are already listed in your Skills section.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {result.add_from_resume.map((item) => (
                <li key={item.skill} className="py-4 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-[15px] font-semibold text-slate-900">
                      {item.skill}
                    </span>
                    <span className="text-xs text-slate-500">
                      <span
                        className={
                          item.priority === 'required'
                            ? 'font-semibold text-teal-800'
                            : 'text-slate-500'
                        }
                      >
                        {formatPriority(item.priority)}
                      </span>
                      <span className="mx-1.5 text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span>Found in {item.section_found}</span>
                    </span>
                  </div>
                  <blockquote className="mt-2 rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs leading-relaxed text-slate-700">
                    &ldquo;{item.evidence_quote}&rdquo;
                  </blockquote>
                </li>
              ))}
            </ul>
          )}
        </article>

        {/* Card 3: Trim / De-emphasize */}
        <article className="surface-card flex flex-col rounded-2xl p-6">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <MinusCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Trim / De-emphasize
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  On your Skills section, but unlikely to help with this specific internship.
                </p>
              </div>
            </div>
            <span className="font-mono text-sm font-medium text-slate-500 tabular-nums shrink-0">
              {result.trim.length}
            </span>
          </div>

          {result.trim.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">
              Your listed Skills section looks focused for this posting—nothing urgent to remove.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {result.trim.map((item) => (
                <li key={item.skill} className="py-3.5 last:pb-0">
                  <div className="text-[15px] font-semibold text-slate-800">
                    {item.skill}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {item.reason}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </article>

        {/* Card 4: Missing Gaps */}
        <article className="surface-card flex flex-col rounded-2xl p-6">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700">
                <AlertCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Missing Gaps
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Requested in the posting with no evidence anywhere on your resume yet.
                </p>
              </div>
            </div>
            <span className="font-mono text-sm font-medium text-slate-500 tabular-nums shrink-0">
              {remainingMissingGaps.length}
            </span>
          </div>

          {remainingMissingGaps.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">
              No unresolved missing gaps remain for this posting.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {remainingMissingGaps.map((item) => {
                const linked = questionBySkill.get(normalizeKey(item.skill));
                const answeredNo = linked && answers[linked.id] === 'no';
                return (
                  <li key={item.skill} className="py-3.5 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-[15px] font-semibold text-slate-900">
                        {item.skill}
                      </span>
                      <span className="text-xs">
                        <span
                          className={
                            item.priority === 'required'
                              ? 'font-semibold text-red-700'
                              : 'font-medium text-slate-500'
                          }
                        >
                          {formatPriority(item.priority)}
                        </span>
                        {answeredNo && (
                          <>
                            <span className="mx-1.5 text-slate-300" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-slate-600 font-medium">
                              Confirmed gap · leave off Skills
                            </span>
                          </>
                        )}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {item.jd_context}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </article>
      </div>

      {/* Dynamic Outcomes from Interactive Check-In */}
      {(addedFromExperience.length > 0 || optionalExposure.length > 0) && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-stretch">
          {addedFromExperience.length > 0 && (
            <article className="flex flex-col rounded-xl border border-teal-200 bg-teal-50/40 p-6">
              <div className="flex items-start justify-between gap-3 border-b border-teal-200/70 pb-4">
                <div className="flex items-start gap-2.5">
                  <PlusCircle
                    className="mt-0.5 h-5 w-5 text-teal-800 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-display text-lg font-semibold text-teal-950">
                      Added from Your Experience
                    </h3>
                    <p className="mt-0.5 text-xs text-teal-800">
                      Uncovered during your check-in—safe to list on your Skills section.
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-medium text-teal-800 tabular-nums">
                  {addedFromExperience.length}
                </span>
              </div>
              <ul className="divide-y divide-teal-200/60">
                {addedFromExperience.map((q) => (
                  <li key={q.id} className="py-3.5 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-[15px] font-semibold text-teal-950">
                        {q.skill}
                      </span>
                      <span className="text-xs font-medium text-teal-800">
                        {formatPriority(q.priority)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-teal-900/90">
                      {q.if_yes_recommendation}
                    </p>
                  </li>
                ))}
              </ul>
            </article>
          )}

          {optionalExposure.length > 0 && (
            <article className="flex flex-col rounded-xl border border-amber-200 bg-amber-50/40 p-6">
              <div className="flex items-start justify-between gap-3 border-b border-amber-200/70 pb-4">
                <div className="flex items-start gap-2.5">
                  <Eye
                    className="mt-0.5 h-5 w-5 text-amber-800 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-display text-lg font-semibold text-amber-950">
                      Optional / Exposure
                    </h3>
                    <p className="mt-0.5 text-xs text-amber-800">
                      List only as basic familiarity—don&rsquo;t overclaim mastery.
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-medium text-amber-800 tabular-nums">
                  {optionalExposure.length}
                </span>
              </div>
              <ul className="divide-y divide-amber-200/60">
                {optionalExposure.map((q) => (
                  <li key={q.id} className="py-3.5 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-[15px] font-semibold text-amber-950">
                        {q.skill}
                      </span>
                      <span className="text-xs font-medium text-amber-800">
                        {formatPriority(q.priority)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-amber-900/90">
                      {q.if_little_recommendation}
                    </p>
                  </li>
                ))}
              </ul>
            </article>
          )}
        </div>
      )}
    </section>
  );
}
