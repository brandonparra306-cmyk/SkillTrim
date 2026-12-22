export type VerdictLabel = 'Apply' | 'Stretch' | 'Skip';

export type SkillPriority = 'required' | 'nice-to-have';

export type ExperienceAnswer = 'yes' | 'little' | 'no';

export type ApplicationStatus =
  | 'not_applied'
  | 'applied'
  | 'interview'
  | 'offer'
  | 'rejected';

export interface EligibilityItem {
  category: string;
  requirement: string;
  status: 'Check this';
}

export interface EvidencedSkill {
  skill: string;
  evidence_quote: string;
  section_found: string;
  priority: SkillPriority;
  quote_verified: boolean;
}

export interface TrimSkill {
  skill: string;
  reason: string;
}

export interface MissingGapSkill {
  skill: string;
  priority: SkillPriority;
  jd_context: string;
}

export interface ExperienceQuestion {
  id: string;
  skill: string;
  priority: SkillPriority;
  question: string;
  context_hint: string;
  if_yes_recommendation: string;
  if_little_recommendation: string;
}

export interface AnalysisResult {
  role_title: string;
  company_name: string;
  verdict: VerdictLabel;
  verdict_explanation: string;
  required_supported_count: number;
  required_total_count: number;
  eligibility_checklist: EligibilityItem[];
  keep: EvidencedSkill[];
  add_from_resume: EvidencedSkill[];
  trim: TrimSkill[];
  missing_gaps: MissingGapSkill[];
  experience_questions: ExperienceQuestion[];
}

export interface SavedAnalysisRecord {
  id: string;
  createdAt: string;
  jobDescription: string;
  resumeText: string;
  result: AnalysisResult;
  answers: Record<string, ExperienceAnswer>;
  eligibilityChecked: Record<number, boolean>;
  applicationStatus?: ApplicationStatus;
  statusUpdatedAt?: string;
  isDemo?: boolean;
}
