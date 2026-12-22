import type {
  AnalysisResult,
  ApplicationStatus,
  ExperienceAnswer,
  SavedAnalysisRecord,
} from '../types/analysis';

import { createDemoFunnelRecords } from '../data/demoFunnel';

const STORAGE_KEY = 'skilltrim_history';
const LEGACY_STORAGE_KEY = 'skilltrim_analysis_history_v1';
const REAL_BACKUP_KEY = 'skilltrim_history_real_backup';
const WELCOME_KEY = 'skilltrim_welcome_dismissed_v1';
const MAX_HISTORY_ITEMS = 25;

function parseRecords(raw: string | null): SavedAnalysisRecord[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedAnalysisRecord =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.createdAt === 'string' &&
        typeof item.jobDescription === 'string' &&
        typeof item.resumeText === 'string' &&
        item.result &&
        typeof item.result === 'object',
    );
  } catch {
    return [];
  }
}

export function hasDismissedWelcome(): boolean {
  try {
    return window.localStorage.getItem(WELCOME_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setWelcomeDismissed(): void {
  try {
    window.localStorage.setItem(WELCOME_KEY, 'true');
  } catch {
    // Ignore storage errors gracefully.
  }
}

export function loadHistory(): SavedAnalysisRecord[] {
  try {
    const currentRaw = window.localStorage.getItem(STORAGE_KEY);
    if (currentRaw !== null) {
      return parseRecords(currentRaw);
    }

    const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw !== null) {
      const migrated = parseRecords(legacyRaw);
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(migrated.slice(0, MAX_HISTORY_ITEMS)),
      );
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      return migrated;
    }

    return [];
  } catch {
    return [];
  }
}

export function saveHistory(records: SavedAnalysisRecord[]): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(records.slice(0, MAX_HISTORY_ITEMS)),
    );
  } catch {
    // Ignore storage quota errors gracefully so the current view remains usable.
  }
}

export function hasDemoRecords(records: SavedAnalysisRecord[]): boolean {
  return records.some((record) => Boolean(record.isDemo));
}

export function clearRealBackup(): void {
  try {
    window.localStorage.removeItem(REAL_BACKUP_KEY);
  } catch {
    // Ignore storage errors gracefully.
  }
}

export function loadDemoFunnel(
  currentRecords: SavedAnalysisRecord[],
): SavedAnalysisRecord[] {
  try {
    const currentlyHasDemo = hasDemoRecords(currentRecords);
    const nonDemoCurrent = currentRecords.filter((record) => !record.isDemo);

    if (!currentlyHasDemo) {
      window.localStorage.setItem(
        REAL_BACKUP_KEY,
        JSON.stringify(nonDemoCurrent.slice(0, MAX_HISTORY_ITEMS)),
      );
    } else if (nonDemoCurrent.length > 0) {
      const existingBackup = parseRecords(
        window.localStorage.getItem(REAL_BACKUP_KEY),
      );
      const seenIds = new Set(nonDemoCurrent.map((record) => record.id));
      const merged = [
        ...nonDemoCurrent,
        ...existingBackup.filter((record) => !seenIds.has(record.id)),
      ];
      window.localStorage.setItem(
        REAL_BACKUP_KEY,
        JSON.stringify(merged.slice(0, MAX_HISTORY_ITEMS)),
      );
    }
  } catch {
    // Ignore storage errors gracefully.
  }

  const demoRecords = createDemoFunnelRecords();
  saveHistory(demoRecords);
  return demoRecords;
}

export function resetToRealHistory(
  currentRecords: SavedAnalysisRecord[],
): SavedAnalysisRecord[] {
  let restored: SavedAnalysisRecord[] = [];
  const addedRealWhileDemo = currentRecords.filter((record) => !record.isDemo);

  try {
    const backup = parseRecords(window.localStorage.getItem(REAL_BACKUP_KEY));
    const seenIds = new Set(addedRealWhileDemo.map((record) => record.id));
    restored = [
      ...addedRealWhileDemo,
      ...backup.filter((record) => !record.isDemo && !seenIds.has(record.id)),
    ].slice(0, MAX_HISTORY_ITEMS);
    window.localStorage.removeItem(REAL_BACKUP_KEY);
  } catch {
    restored = addedRealWhileDemo;
  }

  saveHistory(restored);
  return restored;
}

export function createHistoryRecord(
  jobDescription: string,
  resumeText: string,
  result: AnalysisResult,
): SavedAnalysisRecord {
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const now = new Date().toISOString();

  return {
    id,
    createdAt: now,
    jobDescription,
    resumeText,
    result,
    answers: {},
    eligibilityChecked: {},
    applicationStatus: 'not_applied',
    statusUpdatedAt: now,
  };
}

export function updateRecordAnswers(
  records: SavedAnalysisRecord[],
  recordId: string,
  answers: Record<string, ExperienceAnswer>,
): SavedAnalysisRecord[] {
  return records.map((record) =>
    record.id === recordId ? { ...record, answers } : record,
  );
}

export function updateRecordEligibility(
  records: SavedAnalysisRecord[],
  recordId: string,
  eligibilityChecked: Record<number, boolean>,
): SavedAnalysisRecord[] {
  return records.map((record) =>
    record.id === recordId ? { ...record, eligibilityChecked } : record,
  );
}

export function updateRecordStatus(
  records: SavedAnalysisRecord[],
  recordId: string,
  applicationStatus: ApplicationStatus,
): SavedAnalysisRecord[] {
  const now = new Date().toISOString();
  return records.map((record) =>
    record.id === recordId
      ? { ...record, applicationStatus, statusUpdatedAt: now }
      : record,
  );
}
