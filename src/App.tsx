import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { Header, type AppView } from './components/Header';
import { WelcomeCard } from './components/WelcomeCard';
import { JobSuccessView } from './components/JobSuccessView';
import { VerdictAndEligibility } from './components/VerdictAndEligibility';
import { SkillCurationGrid } from './components/SkillCurationGrid';
import { ExperienceCheckIn } from './components/ExperienceCheckIn';
import { HistoryDrawer } from './components/HistoryDrawer';
import type {
  AnalysisResult,
  ApplicationStatus,
  ExperienceAnswer,
  SavedAnalysisRecord,
} from './types/analysis';
import {
  clearRealBackup,
  createHistoryRecord,
  hasDemoRecords,
  hasDismissedWelcome,
  loadDemoFunnel,
  loadHistory,
  resetToRealHistory,
  saveHistory,
  setWelcomeDismissed,
  updateRecordAnswers,
  updateRecordEligibility,
  updateRecordStatus,
} from './utils/storage';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('success');
  const [jobDescription, setJobDescription] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [history, setHistory] = useState<SavedAnalysisRecord[]>([]);
  const [activeRecordId, setActiveRecordId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);

  const summaryAnchorRef = useRef<HTMLDivElement | null>(null);
  const jdInputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const saved = loadHistory();
    setHistory(saved);
    if (!hasDismissedWelcome() && saved.length === 0) {
      setShowWelcome(true);
    }
  }, []);

  const activeRecord =
    history.find((item) => item.id === activeRecordId) ?? null;

  const canAnalyze =
    jobDescription.trim().length > 0 &&
    resumeText.trim().length > 0 &&
    !isAnalyzing;

  const handleDismissWelcome = () => {
    setShowWelcome(false);
    setWelcomeDismissed();
  };

  const handleStartCompare = () => {
    setActiveView('compare');
    setShowWelcome(false);
    setWelcomeDismissed();
    setTimeout(() => {
      jdInputRef.current?.focus();
    }, 40);
  };

  const handleClearInputs = () => {
    setJobDescription('');
    setResumeText('');
    setActiveRecordId(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!canAnalyze) return;
    setError(null);
    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobDescription: jobDescription.trim(),
          resumeText: resumeText.trim(),
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
      } & Partial<AnalysisResult>;

      if (!response.ok) {
        setError(
          payload.error ||
            'Could not analyze this resume and job description. Please try again.',
        );
        return;
      }

      const record = createHistoryRecord(
        jobDescription.trim(),
        resumeText.trim(),
        payload as AnalysisResult,
      );

      setHistory((prev) => {
        const next = [record, ...prev];
        saveHistory(next);
        return next;
      });
      setActiveRecordId(record.id);
      setActiveView('compare');
      setShowWelcome(false);
      setWelcomeDismissed();

      setTimeout(() => {
        summaryAnchorRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 60);
    } catch {
      setError(
        'Could not reach the analysis service right now. Please check your connection and try again.',
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnswer = (
    questionId: string,
    answer: ExperienceAnswer | null,
  ) => {
    if (!activeRecord) return;
    const nextAnswers: Record<string, ExperienceAnswer> = {
      ...activeRecord.answers,
    };
    if (answer === null) {
      delete nextAnswers[questionId];
    } else {
      nextAnswers[questionId] = answer;
    }
    setHistory((prev) => {
      const next = updateRecordAnswers(prev, activeRecord.id, nextAnswers);
      saveHistory(next);
      return next;
    });
  };

  const handleResetAnswers = () => {
    if (!activeRecord) return;
    setHistory((prev) => {
      const next = updateRecordAnswers(prev, activeRecord.id, {});
      saveHistory(next);
      return next;
    });
  };

  const handleToggleEligibility = (index: number) => {
    if (!activeRecord) return;
    const nextChecked = {
      ...activeRecord.eligibilityChecked,
      [index]: !activeRecord.eligibilityChecked[index],
    };
    setHistory((prev) => {
      const next = updateRecordEligibility(prev, activeRecord.id, nextChecked);
      saveHistory(next);
      return next;
    });
  };

  const handleUpdateStatus = (
    recordId: string,
    status: ApplicationStatus,
  ) => {
    setHistory((prev) => {
      const next = updateRecordStatus(prev, recordId, status);
      saveHistory(next);
      return next;
    });
  };

  const handleOpenRecord = (record: SavedAnalysisRecord) => {
    setJobDescription(record.jobDescription);
    setResumeText(record.resumeText);
    setActiveRecordId(record.id);
    setActiveView('compare');
    setError(null);
    setTimeout(() => {
      summaryAnchorRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
  };

  const handleDeleteHistory = (id: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveHistory(next);
      return next;
    });
    if (activeRecordId === id) {
      setActiveRecordId(null);
    }
  };

  const handleClearAllHistory = () => {
    setHistory([]);
    setActiveRecordId(null);
    saveHistory([]);
    clearRealBackup();
  };

  const handleLoadDemoFunnel = () => {
    const demo = loadDemoFunnel(history);
    setHistory(demo);
    setActiveRecordId((currentId) =>
      currentId && demo.some((item) => item.id === currentId)
        ? currentId
        : null,
    );
  };

  const handleResetDemoData = () => {
    const restored = resetToRealHistory(history);
    setHistory(restored);
    setActiveRecordId((currentId) =>
      currentId && restored.some((item) => item.id === currentId)
        ? currentId
        : null,
    );
  };

  return (
    <div className="min-h-screen text-slate-900 flex flex-col">
      <Header
        activeView={activeView}
        hasResult={Boolean(activeRecord)}
        historyCount={history.length}
        onChangeView={setActiveView}
        onOpenHistory={() => setDrawerOpen(true)}
      />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-10 sm:px-6 lg:px-8 space-y-10">
        {showWelcome && (
          <WelcomeCard
            onDismiss={handleDismissWelcome}
            onStart={handleStartCompare}
          />
        )}

        {activeView === 'success' ? (
          <JobSuccessView
            records={history}
            hasDemoData={hasDemoRecords(history)}
            onStartCompare={handleStartCompare}
            onOpenRecord={handleOpenRecord}
            onUpdateStatus={handleUpdateStatus}
            onDeleteRecord={handleDeleteHistory}
            onLoadDemoFunnel={handleLoadDemoFunnel}
            onResetDemoData={handleResetDemoData}
          />
        ) : (
          <>
            {/* Input Workspace */}
            <section id="compare" className="scroll-mt-24">
              <div className="max-w-2xl">
                <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
                  Tailor your Skills section—honestly.
                </h1>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                  Compare an internship posting against your resume to see which skills to keep, promote, trim, or check—without rewriting bullets or recommending wording.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2 items-stretch">
                <div className="surface-card flex flex-col rounded-2xl p-6 transition-shadow focus-within:ring-2 focus-within:ring-teal-700/20">
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor="jd-input"
                      className="font-display text-base font-semibold text-slate-900"
                    >
                      Internship Job Description
                    </label>
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      {jobDescription.length.toLocaleString()} chars
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Include qualifications, responsibilities, location, and graduation window.
                  </p>
                  <textarea
                    ref={jdInputRef}
                    id="jd-input"
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    spellCheck={false}
                    className="mt-3.5 min-h-[280px] flex-1 w-full resize-y rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-800 focus:border-teal-700 focus:bg-white focus:outline-none transition-colors"
                  />
                </div>

                <div className="surface-card flex flex-col rounded-2xl p-6 transition-shadow focus-within:ring-2 focus-within:ring-teal-700/20">
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor="resume-input"
                      className="font-display text-base font-semibold text-slate-900"
                    >
                      Your Resume Text
                    </label>
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      {resumeText.length.toLocaleString()} chars
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Include your Skills section, coursework, projects, and campus roles.
                  </p>
                  <textarea
                    id="resume-input"
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    spellCheck={false}
                    className="mt-3.5 min-h-[280px] flex-1 w-full resize-y rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-800 focus:border-teal-700 focus:bg-white focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <ShieldCheck
                    className="h-4 w-4 text-teal-700 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    History stays privately in this browser—no account or database.
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {(jobDescription || resumeText) && (
                    <button
                      type="button"
                      onClick={handleClearInputs}
                      disabled={isAnalyzing}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>Clear</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleAnalyze}
                    disabled={!canAnalyze}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-teal-700 px-6 py-2 text-sm font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Analyzing Match...</span>
                      </>
                    ) : (
                      <span>Analyze Match</span>
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
                    aria-hidden="true"
                  />
                  <span>{error}</span>
                </div>
              )}
            </section>

            {/* Loading Skeleton */}
            {isAnalyzing && (
              <section className="space-y-6" aria-live="polite" aria-busy="true">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="surface-card h-44 animate-pulse rounded-2xl lg:col-span-7" />
                  <div className="surface-card h-44 animate-pulse rounded-2xl lg:col-span-5" />
                </div>
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="surface-card h-56 animate-pulse rounded-2xl" />
                  <div className="surface-card h-56 animate-pulse rounded-2xl" />
                  <div className="surface-card h-44 animate-pulse rounded-2xl" />
                  <div className="surface-card h-44 animate-pulse rounded-2xl" />
                </div>
              </section>
            )}

            {/* Analysis Output */}
            <div ref={summaryAnchorRef} className="scroll-mt-24 space-y-10">
              {!isAnalyzing && activeRecord && (
                <>
                  <VerdictAndEligibility
                    result={activeRecord.result}
                    answers={activeRecord.answers}
                    eligibilityChecked={activeRecord.eligibilityChecked}
                    applicationStatus={
                      activeRecord.applicationStatus ?? 'not_applied'
                    }
                    onUpdateStatus={(status) =>
                      handleUpdateStatus(activeRecord.id, status)
                    }
                    onToggleEligibility={handleToggleEligibility}
                  />

                  <SkillCurationGrid
                    result={activeRecord.result}
                    answers={activeRecord.answers}
                  />

                  <ExperienceCheckIn
                    result={activeRecord.result}
                    questions={activeRecord.result.experience_questions}
                    answers={activeRecord.answers}
                    onAnswer={handleAnswer}
                    onResetAnswers={handleResetAnswers}
                  />
                </>
              )}
            </div>
          </>
        )}
      </main>

      <footer className="mt-16 border-t border-slate-200/80 bg-white/75 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>
            SkillTrim curates skills strictly from your real experience—no rewritten bullets, wording suggestions, or invented metrics.
          </span>
          <span>Saved privately in this browser.</span>
        </div>
      </footer>

      <HistoryDrawer
        open={drawerOpen}
        records={history}
        activeId={activeRecordId}
        onClose={() => setDrawerOpen(false)}
        onSelect={handleOpenRecord}
        onDelete={handleDeleteHistory}
        onClearAll={handleClearAllHistory}
      />
    </div>
  );
}
