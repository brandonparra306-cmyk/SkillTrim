import { useState } from 'react';
import { Trash2, X } from 'lucide-react';
import type {
  ApplicationStatus,
  SavedAnalysisRecord,
} from '../types/analysis';

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  not_applied: 'To Apply',
  applied: 'Applied',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Not Selected',
};

interface HistoryDrawerProps {
  open: boolean;
  records: SavedAnalysisRecord[];
  activeId: string | null;
  onClose: () => void;
  onSelect: (record: SavedAnalysisRecord) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return 'Saved';
  }
}

export function HistoryDrawer({
  open,
  records,
  activeId,
  onClose,
  onSelect,
  onDelete,
  onClearAll,
}: HistoryDrawerProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-drawer-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/30 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="history-drawer-title"
              className="font-display text-lg font-semibold text-slate-900"
            >
              Saved History
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Stored privately in your browser only.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close history"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {records.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-slate-700">
                No past comparisons yet
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Every analysis you run is saved automatically in this browser so you can revisit it anytime without creating an account.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {records.map((record) => {
                const isActive = record.id === activeId;
                const answeredCount = Object.keys(record.answers || {}).length;
                return (
                  <li key={record.id} className="py-3.5 first:pt-1">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          onSelect(record);
                          onClose();
                        }}
                        className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded"
                      >
                        <div className="flex items-baseline gap-2">
                          <span
                            className={`truncate text-sm font-semibold ${
                              isActive ? 'text-teal-800' : 'text-slate-900'
                            }`}
                          >
                            {record.result.role_title}
                          </span>
                          {isActive && (
                            <span className="text-xs font-medium text-teal-700 shrink-0">
                              Viewing
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-600">
                          {record.result.company_name}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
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
                            {record.result.required_supported_count}/
                            {record.result.required_total_count} req
                          </span>
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-medium text-slate-700">
                            {STATUS_LABELS[record.applicationStatus ?? 'not_applied']}
                          </span>
                          {answeredCount > 0 && (
                            <>
                              <span className="text-slate-300" aria-hidden="true">
                                ·
                              </span>
                              <span className="tabular-nums">
                                {answeredCount} checked
                              </span>
                            </>
                          )}
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span>{formatDate(record.createdAt)}</span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(record.id)}
                        aria-label={`Delete ${record.result.role_title} analysis`}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {records.length > 0 && (
          <div className="border-t border-slate-200 px-6 py-4">
            {confirmClear ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-slate-700">
                  Clear all {records.length} saved items?
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="min-h-[36px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      setConfirmClear(false);
                    }}
                    className="min-h-[36px] rounded-lg bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800 transition-colors"
                  >
                    Clear All
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 hover:bg-red-50 hover:border-red-200 hover:text-red-700 transition-colors"
              >
                Clear Browser History
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
