import { useState } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  ChevronDown,
  ClipboardList,
  Compass,
  FlaskConical,
  Info,
  Layers,
  MessageSquare,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type {
  ApplicationStatus,
  SavedAnalysisRecord,
  VerdictLabel,
} from '../types/analysis';

interface JobSuccessViewProps {
  records: SavedAnalysisRecord[];
  hasDemoData: boolean;
  onStartCompare: () => void;
  onOpenRecord: (record: SavedAnalysisRecord) => void;
  onUpdateStatus: (recordId: string, status: ApplicationStatus) => void;
  onDeleteRecord: (recordId: string) => void;
  onLoadDemoFunnel: () => void;
  onResetDemoData: () => void;
}

type FilterValue = 'all' | ApplicationStatus;

const STATUS_OPTIONS: {
  value: ApplicationStatus;
  label: string;
  barColor: string;
  selectTone: string;
}[] = [
  {
    value: 'not_applied',
    label: 'To Apply',
    barColor: 'bg-slate-300',
    selectTone: 'border-slate-200 bg-white text-slate-800',
  },
  {
    value: 'applied',
    label: 'Applied',
    barColor: 'bg-sky-600',
    selectTone: 'border-sky-200 bg-sky-50/70 text-sky-900',
  },
  {
    value: 'interview',
    label: 'Interview',
    barColor: 'bg-amber-500',
    selectTone: 'border-amber-200 bg-amber-50/80 text-amber-900',
  },
  {
    value: 'offer',
    label: 'Offer',
    barColor: 'bg-emerald-600',
    selectTone: 'border-emerald-200 bg-emerald-50/80 text-emerald-900',
  },
  {
    value: 'rejected',
    label: 'Not Selected',
    barColor: 'bg-slate-500',
    selectTone: 'border-slate-200 bg-slate-50 text-slate-600',
  },
];

const VERDICT_ORDER: VerdictLabel[] = ['Apply', 'Stretch', 'Skip'];

function getRecordStatus(record: SavedAnalysisRecord): ApplicationStatus {
  return record.applicationStatus ?? 'not_applied';
}

function getInitials(company: string): string {
  const words = company
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);
  if (words.length === 0) return 'IN';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function JobSuccessView({
  records,
  hasDemoData,
  onStartCompare,
  onOpenRecord,
  onUpdateStatus,
  onDeleteRecord,
  onLoadDemoFunnel,
  onResetDemoData,
}: JobSuccessViewProps) {
  const [filter, setFilter] = useState<FilterValue>('all');
  const [demoOpen, setDemoOpen] = useState(false);

  const counts: Record<ApplicationStatus, number> = {
    not_applied: 0,
    applied: 0,
    interview: 0,
    offer: 0,
    rejected: 0,
  };

  for (const record of records) {
    counts[getRecordStatus(record)] += 1;
  }

  const totalSubmitted =
    counts.applied + counts.interview + counts.offer + counts.rejected;
  const totalInterviewsReached = counts.interview + counts.offer;
  const totalRoles = records.length;

  const submissionRate =
    totalRoles > 0
      ? `${Math.round((totalSubmitted / totalRoles) * 100)}%`
      : '—';
  const interviewRate =
    totalSubmitted > 0
      ? `${Math.round((totalInterviewsReached / totalSubmitted) * 100)}%`
      : '—';
  const offerRate =
    totalSubmitted > 0
      ? `${Math.round((counts.offer / totalSubmitted) * 100)}%`
      : '—';

  const filteredRecords =
    filter === 'all'
      ? records
      : records.filter((r) => getRecordStatus(r) === filter);

  const verdictBreakdown = VERDICT_ORDER.map((verdict) => {
    const group = records.filter((r) => r.result.verdict === verdict);
    const interviews = group.filter(
      (r) => getRecordStatus(r) === 'interview',
    ).length;
    const offers = group.filter((r) => getRecordStatus(r) === 'offer').length;
    return { verdict, total: group.length, interviews, offers };
  });

  const maxVerdictCount = Math.max(
    1,
    ...verdictBreakdown.map((v) => v.total),
  );

  const statusMeta = (status: ApplicationStatus) =>
    STATUS_OPTIONS.find((s) => s.value === status) ?? STATUS_OPTIONS[0];

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
            Your job search outcomes
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
            Track real progress from every internship you evaluate—from Apply, Stretch, or Skip verdicts through interviews and offers.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartCompare}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
        >
          <span>Compare Internship</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>

      {/* Plain-count summary strip */}
      <section
        aria-label="Application outcome counts"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        <div className="surface-card surface-card-interactive overflow-hidden rounded-2xl">
          <div className="p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">
                To Apply
              </span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <ClipboardList className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 font-display text-4xl font-bold tracking-tight text-slate-900 tabular-nums">
              {counts.not_applied}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Saved, not submitted yet
            </p>
          </div>
          <div className="h-1 w-full bg-slate-200" aria-hidden="true" />
        </div>

        <div className="surface-card surface-card-interactive overflow-hidden rounded-2xl">
          <div className="p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">
                Applied
              </span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
                <Briefcase className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 font-display text-4xl font-bold tracking-tight text-slate-900 tabular-nums">
              {counts.applied}
            </p>
            <p className="mt-1 text-xs text-slate-500">Waiting to hear back</p>
          </div>
          <div className="h-1 w-full bg-sky-600/80" aria-hidden="true" />
        </div>

        <div className="surface-card surface-card-interactive overflow-hidden rounded-2xl">
          <div className="p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">
                Interviews
              </span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 font-display text-4xl font-bold tracking-tight text-slate-900 tabular-nums">
              {counts.interview}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Active interview rounds
            </p>
          </div>
          <div className="h-1 w-full bg-amber-500/85" aria-hidden="true" />
        </div>

        <div className="surface-card surface-card-interactive overflow-hidden rounded-2xl">
          <div className="p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">
                Offers
              </span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <Award className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 font-display text-4xl font-bold tracking-tight text-emerald-800 tabular-nums">
              {counts.offer}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {totalSubmitted > 0
                ? `From ${totalSubmitted} submitted ${totalSubmitted === 1 ? 'role' : 'roles'}`
                : 'Recorded job offers'}
            </p>
          </div>
          <div className="h-1 w-full bg-emerald-600" aria-hidden="true" />
        </div>
      </section>

      {/* Honest funnel conversion rates */}
      <section
        aria-label="Application funnel rates"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <div className="surface-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-600">
              Submission Rate
            </span>
            <span
              title="Submission Rate = (Applied + Interview + Offer + Not Selected) ÷ Total Roles"
              aria-label="Submission Rate formula: Applied plus Interview plus Offer plus Not Selected divided by Total Roles"
              className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-help"
            >
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
            {submissionRate}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {totalRoles > 0
              ? `${totalSubmitted} of ${totalRoles} ${totalRoles === 1 ? 'role' : 'roles'} submitted`
              : 'No saved roles yet'}
          </p>
        </div>

        <div className="surface-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-600">
              Interview Rate
            </span>
            <span
              title="Interview Rate = (Interview + Offer) ÷ Total Submitted (Applied + Interview + Offer + Not Selected)"
              aria-label="Interview Rate formula: Interview plus Offer divided by Total Submitted"
              className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-help"
            >
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 font-display text-3xl font-bold tracking-tight text-amber-800 tabular-nums">
            {interviewRate}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {totalSubmitted > 0
              ? `${totalInterviewsReached} of ${totalSubmitted} submitted reached interview`
              : 'No submitted roles yet'}
          </p>
        </div>

        <div className="surface-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-600">
              Offer Rate
            </span>
            <span
              title="Offer Rate = Offer ÷ Total Submitted (Applied + Interview + Offer + Not Selected)"
              aria-label="Offer Rate formula: Offer divided by Total Submitted"
              className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-help"
            >
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 font-display text-3xl font-bold tracking-tight text-emerald-800 tabular-nums">
            {offerRate}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {totalSubmitted > 0
              ? `${counts.offer} of ${totalSubmitted} submitted led to offer`
              : 'No submitted roles yet'}
          </p>
        </div>
      </section>

      {totalRoles === 0 ? (
        <section className="surface-card rounded-2xl px-6 py-12 sm:px-10 sm:py-14">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              Your pipeline fills in as you compare real roles
            </h2>
            <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-slate-600">
              Every internship you analyze saves privately in this browser so you can see which verdicts lead to interviews and offers.
            </p>

            <div className="mt-9 grid grid-cols-1 gap-6 text-left sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50/90 p-5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white text-teal-700 shadow-sm">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-semibold text-slate-900">
                  1. Paste posting &amp; resume
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Get an honest Apply, Stretch, or Skip verdict based on required skills.
                </p>
              </div>

              <div className="rounded-xl bg-slate-50/90 p-5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white text-teal-700 shadow-sm">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-semibold text-slate-900">
                  2. Curate your skills
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Verify exact resume quotes and uncover missed lab or project skills.
                </p>
              </div>

              <div className="rounded-xl bg-slate-50/90 p-5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white text-emerald-700 shadow-sm">
                  <Award className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-semibold text-slate-900">
                  3. Log every outcome
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Mark roles Applied, Interview, or Offer to see real progress over time.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onStartCompare}
              className="mt-9 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
            >
              <span>Compare Your First Internship</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Outcome distribution & verdict breakdown */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
            <div className="surface-card rounded-2xl p-6 lg:col-span-7 flex flex-col justify-between">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    Stage Breakdown
                  </h2>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {totalRoles} total {totalRoles === 1 ? 'role' : 'roles'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Proportional view of your recorded application stages.
                </p>

                <div
                  role="img"
                  aria-label={STATUS_OPTIONS.map(
                    (opt) => `${opt.label}: ${counts[opt.value]}`,
                  ).join(', ')}
                  className="mt-6 flex h-5 w-full gap-1 overflow-hidden rounded-lg bg-slate-100 p-0.5"
                >
                  {STATUS_OPTIONS.map((opt) => {
                    const count = counts[opt.value];
                    if (count === 0) return null;
                    return (
                      <div
                        key={opt.value}
                        style={{ flexGrow: count }}
                        className={`${opt.barColor} rounded-[5px] transition-all`}
                        title={`${opt.label}: ${count}`}
                      />
                    );
                  })}
                </div>
              </div>

              <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5 border-t border-slate-100 pt-5 text-xs">
                {STATUS_OPTIONS.map((opt) => (
                  <div key={opt.value}>
                    <dt className="flex items-center gap-1.5 text-slate-500">
                      <span
                        className={`h-2 w-2 rounded-full ${opt.barColor} shrink-0`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{opt.label}</span>
                    </dt>
                    <dd className="mt-1 font-display text-xl font-bold text-slate-900 tabular-nums">
                      {counts[opt.value]}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="surface-card rounded-2xl p-6 lg:col-span-5">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Outcomes by Verdict
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Plain counts of interviews and offers per verdict.
              </p>

              <ul className="mt-5 space-y-4">
                {verdictBreakdown.map((row) => {
                  const barTone =
                    row.verdict === 'Apply'
                      ? 'bg-emerald-600'
                      : row.verdict === 'Stretch'
                        ? 'bg-amber-500'
                        : 'bg-red-500';
                  const labelTone =
                    row.verdict === 'Apply'
                      ? 'text-emerald-800'
                      : row.verdict === 'Stretch'
                        ? 'text-amber-800'
                        : 'text-red-800';
                  const widthRatio = Math.max(
                    row.total > 0 ? 6 : 0,
                    Math.round((row.total / maxVerdictCount) * 100),
                  );

                  return (
                    <li key={row.verdict} className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className={`font-semibold ${labelTone}`}>
                          {row.verdict}
                        </span>
                        <span className="text-slate-600 tabular-nums">
                          <span className="font-mono font-semibold text-slate-900">
                            {row.total}
                          </span>{' '}
                          saved
                          <span className="mx-1.5 text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-mono font-semibold text-slate-900">
                            {row.interviews}
                          </span>{' '}
                          {row.interviews === 1 ? 'interview' : 'interviews'}
                          <span className="mx-1.5 text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-mono font-semibold text-emerald-800">
                            {row.offers}
                          </span>{' '}
                          {row.offers === 1 ? 'offer' : 'offers'}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${barTone} transition-all`}
                          style={{ width: `${widthRatio}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          {/* Interactive tracked internships list */}
          <section className="surface-card rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Tracked Internships
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Click any role to open its full skill audit, or update its outcome inline.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Filter internships by stage"
                className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === 'all'}
                  onClick={() => setFilter('all')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    filter === 'all'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All ({totalRoles})
                </button>
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    role="tab"
                    aria-selected={filter === opt.value}
                    onClick={() => setFilter(opt.value)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      filter === opt.value
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label} ({counts[opt.value]})
                  </button>
                ))}
              </div>
            </div>

            {filteredRecords.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">
                No internships in this stage yet.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {filteredRecords.map((record) => {
                  const status = getRecordStatus(record);
                  const meta = statusMeta(status);
                  const confirmedRequired =
                    record.result.experience_questions.filter(
                      (q) =>
                        q.priority === 'required' &&
                        record.answers[q.id] === 'yes',
                    ).length;

                  return (
                    <li
                      key={record.id}
                      className="flex flex-col gap-3 rounded-xl px-2 py-4 -mx-2 hover:bg-slate-50/90 transition-colors sm:flex-row sm:items-center sm:justify-between"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenRecord(record)}
                        className="flex min-w-0 flex-1 items-center gap-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded-lg"
                      >
                        <span
                          aria-hidden="true"
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 font-display text-xs font-bold text-slate-700"
                        >
                          {getInitials(record.result.company_name)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-baseline gap-x-2">
                            <span className="text-[15px] font-semibold text-slate-900 hover:text-teal-800 transition-colors truncate">
                              {record.result.role_title}
                            </span>
                            <span className="text-xs text-slate-500 truncate">
                              {record.result.company_name}
                            </span>
                          </span>
                          <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                            <span
                              className={
                                record.result.verdict === 'Apply'
                                  ? 'font-semibold text-emerald-700'
                                  : record.result.verdict === 'Stretch'
                                    ? 'font-semibold text-amber-700'
                                    : 'font-semibold text-red-700'
                              }
                            >
                              {record.result.verdict}
                            </span>
                            <span className="text-slate-300" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-mono tabular-nums">
                              {record.result.required_supported_count} of{' '}
                              {record.result.required_total_count} req
                            </span>
                            {confirmedRequired > 0 && (
                              <>
                                <span className="text-slate-300" aria-hidden="true">
                                  ·
                                </span>
                                <span className="text-teal-800 font-medium tabular-nums">
                                  +{confirmedRequired} confirmed
                                </span>
                              </>
                            )}
                            <span className="text-slate-300" aria-hidden="true">
                              ·
                            </span>
                            <span>{formatDate(record.createdAt)}</span>
                            {record.isDemo && (
                              <>
                                <span
                                  className="text-slate-300"
                                  aria-hidden="true"
                                >
                                  ·
                                </span>
                                <span className="font-mono text-[11px] text-slate-500">
                                  Demo
                                </span>
                              </>
                            )}
                          </span>
                        </span>
                      </button>

                      <div className="flex items-center gap-2 shrink-0 sm:pl-3">
                        <label
                          htmlFor={`status-${record.id}`}
                          className="text-[11px] font-medium text-slate-500"
                        >
                          Stage
                        </label>
                        <select
                          id={`status-${record.id}`}
                          aria-label={`Stage for ${record.result.role_title}`}
                          value={status}
                          onChange={(e) =>
                            onUpdateStatus(
                              record.id,
                              e.target.value as ApplicationStatus,
                            )
                          }
                          className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 ${meta.selectTone}`}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => onDeleteRecord(record.id)}
                          aria-label={`Delete ${record.result.role_title}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}

      {/* Tucked secondary bar for demo / testing controls */}
      <section
        aria-label="Demo controls"
        className="rounded-xl border border-slate-200/80 bg-white/60 backdrop-blur-sm"
      >
        <button
          type="button"
          onClick={() => setDemoOpen((open) => !open)}
          aria-expanded={demoOpen}
          className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-xs text-slate-600 hover:text-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded-xl"
        >
          <span className="flex items-center gap-2 font-medium">
            <FlaskConical
              className="h-3.5 w-3.5 text-slate-400 shrink-0"
              aria-hidden="true"
            />
            <span>Demo controls — for testing only</span>
            {hasDemoData && (
              <span className="font-mono text-[11px] text-amber-800">
                · Sample funnel active
              </span>
            )}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform ${
              demoOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {demoOpen && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 px-4 py-3 text-xs text-slate-600">
            <p className="max-w-xl leading-relaxed">
              {hasDemoData
                ? 'Showing 5 sample roles saved temporarily in skilltrim_history so you can test stage changes and rate updates.'
                : 'Load 5 realistic sample roles to verify live stage breakdown and rate calculations. Your real saved history is backed up automatically.'}
            </p>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onLoadDemoFunnel}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              >
                <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Load Sample Funnel</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFilter('all');
                  onResetDemoData();
                }}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset to My Real History</span>
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
