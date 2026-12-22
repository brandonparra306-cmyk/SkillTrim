import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import type {
  AnalysisResult,
  EligibilityItem,
  EvidencedSkill,
  ExperienceQuestion,
  MissingGapSkill,
  SkillPriority,
  TrimSkill,
  VerdictLabel,
} from './src/types/analysis.ts';

const ROOT_DIR = import.meta.dirname;
const isHostedPreview =
  process.env.DISABLE_HMR === 'true' ||
  Boolean(process.env.APP_URL?.includes('run.app'));
const PORT = Number(process.env.PORT) || 3000;
const MAX_INPUT_CHARS = 35000;
const MIN_INPUT_CHARS = 30;

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    role_title: {
      type: 'string',
      description: 'Short internship role title extracted from the job description.',
    },
    company_name: {
      type: 'string',
      description: 'Company or organization name extracted from the job description, or "Internship Posting" if missing.',
    },
    verdict: {
      type: 'string',
      enum: ['Apply', 'Stretch', 'Skip'],
      description: 'Honest recommendation based on required skill coverage and eligibility.',
    },
    verdict_explanation: {
      type: 'string',
      description: 'One concise plain-language sentence explaining the verdict. Never include percentages or numeric match scores.',
    },
    eligibility_checklist: {
      type: 'array',
      description: 'Non-skill dealbreakers extracted from the job description (graduation window, location/hybrid rules, work authorization, class standing, degree).',
      items: {
        type: 'object',
        properties: {
          category: { type: 'string' },
          requirement: { type: 'string' },
          status: { type: 'string', enum: ['Check this'] },
        },
        required: ['category', 'requirement', 'status'],
      },
    },
    keep: {
      type: 'array',
      description: 'Skills explicitly listed in the resume Skills section AND requested by the job description.',
      items: {
        type: 'object',
        properties: {
          skill: { type: 'string' },
          evidence_quote: {
            type: 'string',
            description: 'Exact verbatim substring copied directly from the pasted resume proving this skill is present.',
          },
          section_found: {
            type: 'string',
            description: 'Short label for where it appeared, e.g. "Skills" or "Skills & Projects".',
          },
          priority: { type: 'string', enum: ['required', 'nice-to-have'] },
        },
        required: ['skill', 'evidence_quote', 'section_found', 'priority'],
      },
    },
    add_from_resume: {
      type: 'array',
      description: 'Skills NOT explicitly listed in the resume Skills section (or buried), BUT backed by concrete evidence elsewhere in the resume such as project bullets, coursework, or campus roles.',
      items: {
        type: 'object',
        properties: {
          skill: { type: 'string' },
          evidence_quote: {
            type: 'string',
            description: 'Exact verbatim substring copied directly from the pasted resume (project bullet, coursework, or experience line).',
          },
          section_found: {
            type: 'string',
            description: 'Short label for where it appeared, e.g. "Projects" or "Coursework".',
          },
          priority: { type: 'string', enum: ['required', 'nice-to-have'] },
        },
        required: ['skill', 'evidence_quote', 'section_found', 'priority'],
      },
    },
    trim: {
      type: 'array',
      description: 'Skills currently listed in the resume Skills section that are irrelevant to this job description and add noise.',
      items: {
        type: 'object',
        properties: {
          skill: { type: 'string' },
          reason: {
            type: 'string',
            description: 'Brief plain-language reason why this skill is low priority or noisy for this internship.',
          },
        },
        required: ['skill', 'reason'],
      },
    },
    missing_gaps: {
      type: 'array',
      description: 'Skills requested by the job description with NO evidence anywhere on the resume.',
      items: {
        type: 'object',
        properties: {
          skill: { type: 'string' },
          priority: { type: 'string', enum: ['required', 'nice-to-have'] },
          jd_context: {
            type: 'string',
            description: 'Short phrase explaining how the job description asks for this skill.',
          },
        },
        required: ['skill', 'priority', 'jd_context'],
      },
    },
    experience_questions: {
      type: 'array',
      description: 'Up to 5 quick check-in questions for the highest-priority missing gaps (required first, then top nice-to-haves).',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          skill: {
            type: 'string',
            description: 'Must exactly match a skill name from missing_gaps.',
          },
          priority: { type: 'string', enum: ['required', 'nice-to-have'] },
          question: {
            type: 'string',
            description: 'Direct, friendly question asking whether the student used this skill in class labs, group projects, clubs, hackathons, or self-study.',
          },
          context_hint: {
            type: 'string',
            description: 'Brief concrete example of what counts (e.g. a typical student coursework or club scenario).',
          },
          if_yes_recommendation: {
            type: 'string',
            description: 'Concise note explaining why this skill is worth adding to the Skills section if the student has real hands-on experience. Do NOT rewrite resume bullets or provide copy-paste sentence phrasing.',
          },
          if_little_recommendation: {
            type: 'string',
            description: 'Concise note advising the student to list it only as basic familiarity or exposure without overclaiming. Do NOT rewrite resume bullets or provide copy-paste sentence phrasing.',
          },
        },
        required: [
          'id',
          'skill',
          'priority',
          'question',
          'context_hint',
          'if_yes_recommendation',
          'if_little_recommendation',
        ],
      },
    },
  },
  required: [
    'role_title',
    'company_name',
    'verdict',
    'verdict_explanation',
    'eligibility_checklist',
    'keep',
    'add_from_resume',
    'trim',
    'missing_gaps',
    'experience_questions',
  ],
};

const SYSTEM_INSTRUCTION = `You are an honest, practical internship resume curator for college students.
Your job is to evaluate a student's resume against an internship job description (JD) using semantic matching (for example, mapping "PostgreSQL schema" to "relational databases", "FastAPI endpoints" to "REST APIs", or "pytest test suite" to "automated unit testing") and return structured JSON matching the required schema.

Strict rules you MUST follow:
1. Classify every relevant skill into EXACTLY ONE bucket:
   - keep: Explicitly present in the resume's Skills section AND requested by the JD (direct or clear semantic match).
   - add_from_resume: NOT explicitly listed in the resume's Skills section (or clearly buried), BUT backed by real evidence elsewhere in the resume (project bullet, coursework, or campus/work experience).
   - trim: Currently listed in the resume's Skills section, but irrelevant to this specific JD and adding noise.
   - missing_gaps: Requested by the JD with NO evidence anywhere on the resume. Label each accurately as "required" or "nice-to-have".
   Do NOT duplicate the same skill across multiple buckets (merge synonyms into one clear skill name).
2. Require an exact, verbatim "evidence_quote" copied character-for-character from the pasted resume for every item in "keep" and "add_from_resume". Do not paraphrase, add ellipses, or alter wording. NEVER place a skill in "add_from_resume" or "keep" without concrete verbatim evidence in the resume text.
3. Do NOT rewrite resume bullets, recommend specific words or phrases to insert, suggest keywords/phrasing edits, or suggest metrics anywhere in your output (including check-in recommendations, reasons, or verdict explanations). Only recommend which skills to keep, add, trim, or flag as gaps.
4. Do NOT output match percentages or arbitrary numerical scores anywhere in your text. Use the "verdict" enum ("Apply", "Stretch", "Skip") and plain-language explanations paired with required-skill coverage.
5. Filter out generic soft skills (e.g., "teamwork", "communication", "leadership", "problem solving", "time management", "self-starter", "attention to detail") unless explicitly central to the role.
6. In "eligibility_checklist", extract only non-skill dealbreakers mentioned in the JD (such as graduation window, class standing, degree/major, location/hybrid/in-person rules, internship duration, and work authorization/sponsorship). Mark every item with status "Check this".
7. Generate at most 5 "experience_questions" targeting the highest-priority "missing_gaps" (required skills first, then top nice-to-haves). Frame them around realistic student contexts (coursework, labs, group projects, hackathons, self-study). Keep every "if_yes_recommendation" and "if_little_recommendation" strictly focused on why that skill belongs on (or stays optional for) the Skills section—never suggest exact wording, sentences, keywords, or metrics.
8. Set "verdict" honestly:
   - "Apply" when most required skills are supported (either in keep or add_from_resume).
   - "Stretch" when several core required skills are missing, or roughly half are supported.
   - "Skip" when the vast majority of required skills are missing or the role targets an unrelated specialization.
   Keep "verdict_explanation" to a single plain-language sentence without percentages.`;

function normalizeSkillKey(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

const GENERIC_SOFT_SKILLS = new Set([
  'teamwork',
  'communication',
  'written communication',
  'verbal communication',
  'communication skills',
  'leadership',
  'problem solving',
  'problem-solving',
  'time management',
  'attention to detail',
  'detail-oriented',
  'detail oriented',
  'self-starter',
  'self starter',
  'hardworking',
  'hard-working',
  'fast learner',
  'quick learner',
  'critical thinking',
  'adaptability',
  'work ethic',
  'interpersonal skills',
  'organization',
  'organizational skills',
  'multitasking',
  'collaboration',
]);

function isGenericSoftSkill(name: string): boolean {
  return GENERIC_SOFT_SKILLS.has(normalizeSkillKey(name));
}

function stripPercentages(text: string): string {
  return text.replace(/\b\d{1,3}(?:\.\d+)?%\b/g, '').replace(/\s{2,}/g, ' ').trim();
}

function buildNormalizedIndex(text: string): { normalized: string; map: number[] } {
  let normalized = '';
  const map: number[] = [];
  let prevSpace = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (/\s/.test(ch)) {
      if (!prevSpace && normalized.length > 0) {
        normalized += ' ';
        map.push(i);
        prevSpace = true;
      }
    } else {
      normalized += ch.toLowerCase();
      map.push(i);
      prevSpace = false;
    }
  }

  return { normalized: normalized.trimEnd(), map };
}

function verifyEvidenceQuote(
  resumeText: string,
  indexed: { normalized: string; map: number[] },
  candidateQuote: string,
  skillName: string,
): { quote: string; verified: boolean } {
  const cleanedCandidate = candidateQuote.trim().replace(/^["'`]+|["'`]+$/g, '');
  if (cleanedCandidate.length >= 2) {
    const exactPos = resumeText.indexOf(cleanedCandidate);
    if (exactPos !== -1) {
      return { quote: cleanedCandidate, verified: true };
    }

    const normQuote = cleanedCandidate.toLowerCase().replace(/\s+/g, ' ').trim();
    const normPos = indexed.normalized.indexOf(normQuote);
    if (normPos !== -1 && normPos + normQuote.length - 1 < indexed.map.length) {
      const startOrig = indexed.map[normPos];
      const endOrig = indexed.map[normPos + normQuote.length - 1] + 1;
      const sliced = resumeText.slice(startOrig, endOrig).trim();
      if (sliced.length >= 2) {
        return { quote: sliced, verified: true };
      }
    }
  }

  // Fallback: locate a real line in the resume containing the exact skill token.
  const token = skillName.split(/[/()]/)[0].trim();
  if (token.length >= 2) {
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-zA-Z0-9])${escaped}([^a-zA-Z0-9]|$)`, 'i');
    const lines = resumeText.split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.length >= 2 && regex.test(trimmed)) {
        return {
          quote: trimmed.length > 180 ? `${trimmed.slice(0, 177).trimEnd()}...` : trimmed,
          verified: true,
        };
      }
    }
  }

  return { quote: cleanedCandidate || 'No exact quote matched', verified: false };
}

function asPriority(value: unknown): SkillPriority {
  return value === 'required' ? 'required' : 'nice-to-have';
}

function asVerdict(value: unknown): VerdictLabel {
  if (value === 'Apply' || value === 'Stretch' || value === 'Skip') return value;
  return 'Stretch';
}

function sanitizeResult(raw: unknown, resumeText: string): AnalysisResult {
  const data = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const indexed = buildNormalizedIndex(resumeText);
  const seenSkills = new Set<string>();

  const rawKeep = Array.isArray(data.keep) ? data.keep : [];
  const rawAdd = Array.isArray(data.add_from_resume) ? data.add_from_resume : [];
  const rawTrim = Array.isArray(data.trim) ? data.trim : [];
  const rawMissing = Array.isArray(data.missing_gaps) ? data.missing_gaps : [];
  const rawEligibility = Array.isArray(data.eligibility_checklist) ? data.eligibility_checklist : [];
  const rawQuestions = Array.isArray(data.experience_questions) ? data.experience_questions : [];

  const keep: EvidencedSkill[] = [];
  const missing_gaps: MissingGapSkill[] = [];

  for (const item of rawKeep) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const skill = typeof obj.skill === 'string' ? obj.skill.trim() : '';
    const key = normalizeSkillKey(skill);
    if (!skill || seenSkills.has(key) || isGenericSoftSkill(skill)) continue;
    seenSkills.add(key);

    const priority = asPriority(obj.priority);
    const verification = verifyEvidenceQuote(
      resumeText,
      indexed,
      typeof obj.evidence_quote === 'string' ? obj.evidence_quote : '',
      skill,
    );

    if (!verification.verified) {
      missing_gaps.push({
        skill,
        priority,
        jd_context: 'Requested in the job description (no verbatim resume evidence found).',
      });
      continue;
    }

    keep.push({
      skill,
      evidence_quote: verification.quote,
      section_found: typeof obj.section_found === 'string' && obj.section_found.trim() ? obj.section_found.trim() : 'Skills',
      priority,
      quote_verified: true,
    });
  }

  const add_from_resume: EvidencedSkill[] = [];
  for (const item of rawAdd) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const skill = typeof obj.skill === 'string' ? obj.skill.trim() : '';
    const key = normalizeSkillKey(skill);
    if (!skill || seenSkills.has(key) || isGenericSoftSkill(skill)) continue;
    seenSkills.add(key);

    const priority = asPriority(obj.priority);
    const verification = verifyEvidenceQuote(
      resumeText,
      indexed,
      typeof obj.evidence_quote === 'string' ? obj.evidence_quote : '',
      skill,
    );

    // Strictly forbid add_from_resume entries without verified verbatim resume evidence.
    if (!verification.verified) {
      missing_gaps.push({
        skill,
        priority,
        jd_context: 'Requested in the job description (no verbatim resume evidence found).',
      });
      continue;
    }

    add_from_resume.push({
      skill,
      evidence_quote: verification.quote,
      section_found: typeof obj.section_found === 'string' && obj.section_found.trim() ? obj.section_found.trim() : 'Projects / Coursework',
      priority,
      quote_verified: true,
    });
  }

  const trim: TrimSkill[] = [];
  for (const item of rawTrim) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const skill = typeof obj.skill === 'string' ? obj.skill.trim() : '';
    const key = normalizeSkillKey(skill);
    if (!skill || seenSkills.has(key) || isGenericSoftSkill(skill)) continue;
    seenSkills.add(key);

    trim.push({
      skill,
      reason:
        typeof obj.reason === 'string' && obj.reason.trim()
          ? stripPercentages(obj.reason)
          : 'Not mentioned in this internship description.',
    });
  }

  for (const item of rawMissing) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const skill = typeof obj.skill === 'string' ? obj.skill.trim() : '';
    const key = normalizeSkillKey(skill);
    if (!skill || seenSkills.has(key) || isGenericSoftSkill(skill)) continue;
    seenSkills.add(key);

    missing_gaps.push({
      skill,
      priority: asPriority(obj.priority),
      jd_context:
        typeof obj.jd_context === 'string' && obj.jd_context.trim()
          ? stripPercentages(obj.jd_context)
          : 'Requested in the job description.',
    });
  }

  // Required gaps always appear before nice-to-have gaps.
  missing_gaps.sort((a, b) => {
    if (a.priority === b.priority) return 0;
    return a.priority === 'required' ? -1 : 1;
  });

  const missingByKey = new Map<string, MissingGapSkill>();
  for (const gap of missing_gaps) {
    missingByKey.set(normalizeSkillKey(gap.skill), gap);
  }

  const experience_questions: ExperienceQuestion[] = [];
  const usedQuestionSkills = new Set<string>();
  for (let i = 0; i < rawQuestions.length; i += 1) {
    const item = rawQuestions[i];
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const rawSkill = typeof obj.skill === 'string' ? obj.skill.trim() : '';
    const matchedGap = missingByKey.get(normalizeSkillKey(rawSkill));
    if (!matchedGap) continue;
    const gapKey = normalizeSkillKey(matchedGap.skill);
    if (usedQuestionSkills.has(gapKey)) continue;
    usedQuestionSkills.add(gapKey);

    experience_questions.push({
      id:
        typeof obj.id === 'string' && obj.id.trim()
          ? obj.id.trim()
          : `q-${experience_questions.length + 1}`,
      skill: matchedGap.skill,
      priority: matchedGap.priority,
      question:
        typeof obj.question === 'string' && obj.question.trim()
          ? stripPercentages(obj.question)
          : `Have you used ${matchedGap.skill} in a class lab, group project, club, or self-study?`,
      context_hint:
        typeof obj.context_hint === 'string' && obj.context_hint.trim()
          ? stripPercentages(obj.context_hint)
          : 'Includes coursework assignments, hackathons, or personal practice.',
      if_yes_recommendation:
        typeof obj.if_yes_recommendation === 'string' && obj.if_yes_recommendation.trim()
          ? stripPercentages(obj.if_yes_recommendation)
          : `Worth adding ${matchedGap.skill} directly to your Skills section since it matches what this role asks for.`,
      if_little_recommendation:
        typeof obj.if_little_recommendation === 'string' && obj.if_little_recommendation.trim()
          ? stripPercentages(obj.if_little_recommendation)
          : `If you list ${matchedGap.skill}, keep it framed strictly as basic familiarity or exposure.`,
    });
  }

  experience_questions.sort((a, b) => {
    if (a.priority === b.priority) return 0;
    return a.priority === 'required' ? -1 : 1;
  });

  const cappedQuestions = experience_questions.slice(0, 5);

  const eligibility_checklist: EligibilityItem[] = [];
  for (const item of rawEligibility) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const requirement = typeof obj.requirement === 'string' ? obj.requirement.trim() : '';
    if (!requirement) continue;
    eligibility_checklist.push({
      category:
        typeof obj.category === 'string' && obj.category.trim()
          ? obj.category.trim()
          : 'Eligibility',
      requirement: stripPercentages(requirement),
      status: 'Check this',
    });
  }

  const requiredSupportedCount =
    keep.filter((s) => s.priority === 'required').length +
    add_from_resume.filter((s) => s.priority === 'required').length;
  const requiredTotalCount =
    requiredSupportedCount +
    missing_gaps.filter((s) => s.priority === 'required').length;

  const verdictExplanation =
    typeof data.verdict_explanation === 'string' && data.verdict_explanation.trim()
      ? stripPercentages(data.verdict_explanation)
      : 'Review the supported skills and eligibility notes below before deciding to apply.';

  return {
    role_title:
      typeof data.role_title === 'string' && data.role_title.trim()
        ? data.role_title.trim()
        : 'Internship Role',
    company_name:
      typeof data.company_name === 'string' && data.company_name.trim()
        ? data.company_name.trim()
        : 'Organization',
    verdict: asVerdict(data.verdict),
    verdict_explanation: verdictExplanation,
    required_supported_count: requiredSupportedCount,
    required_total_count: requiredTotalCount,
    eligibility_checklist,
    keep,
    add_from_resume,
    trim,
    missing_gaps,
    experience_questions: cappedQuestions,
  };
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function callGeminiWithRetry(prompt: string): Promise<string> {
  const ai = getGeminiClient();
  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction: SYSTEM_INSTRUCTION,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: RESPONSE_SCHEMA,
        },
      });

      const text = interaction.output_text?.trim();
      if (!text) {
        throw new Error('EMPTY_MODEL_OUTPUT');
      }
      return text;
    } catch (err) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: unknown }).status)
          : 0;
      const retryable = status === 429 || status === 503 || status === 500;
      if (!retryable || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
    }
  }

  throw lastError;
}

function createErrorMessage(err: unknown): { status: number; message: string } {
  if (err instanceof Error && err.message === 'MISSING_API_KEY') {
    return {
      status: 500,
      message: 'The analysis service is temporarily unavailable. Please try again later.',
    };
  }

  const rawMsg = err instanceof Error ? err.message : String(err);
  const status =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : 0;

  if (status === 400 && /API_KEY_INVALID/i.test(rawMsg)) {
    return {
      status: 500,
      message: 'The analysis service could not authenticate right now. Please try again later.',
    };
  }
  if (status === 403 || /PERMISSION_DENIED/i.test(rawMsg)) {
    return {
      status: 403,
      message: 'The analysis service is temporarily unavailable. Please try again later.',
    };
  }
  if (status === 429 || /RESOURCE_EXHAUSTED/i.test(rawMsg)) {
    return {
      status: 429,
      message: 'Too many requests right now. Please wait a moment and try again.',
    };
  }

  return {
    status: 500,
    message: 'Could not analyze the resume and job description right now. Please try again.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.post('/api/analyze', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const jobDescription =
      typeof body?.jobDescription === 'string' ? body.jobDescription.trim() : '';
    const resumeText =
      typeof body?.resumeText === 'string' ? body.resumeText.trim() : '';

    if (!jobDescription || !resumeText) {
      res.status(400).json({
        error: 'Please paste both the internship job description and your resume text.',
      });
      return;
    }

    if (jobDescription.length < MIN_INPUT_CHARS || resumeText.length < MIN_INPUT_CHARS) {
      res.status(400).json({
        error: 'Both the job description and resume need a bit more detail to compare skills accurately.',
      });
      return;
    }

    if (jobDescription.length > MAX_INPUT_CHARS || resumeText.length > MAX_INPUT_CHARS) {
      res.status(400).json({
        error: `Please keep each text input under ${MAX_INPUT_CHARS.toLocaleString()} characters.`,
      });
      return;
    }

    const prompt = `Compare the following internship job description against the student's resume and return the structured JSON curation report.

Remember:
- Use semantic matching (e.g., mapping "PostgreSQL schema" to "relational databases").
- Put each skill in exactly one bucket (keep, add_from_resume, trim, or missing_gaps).
- Copy exact verbatim substrings from the RESUME text for every evidence_quote. Never place a skill in add_from_resume or keep without real evidence in the resume.
- Filter out generic soft skills (e.g., "teamwork", "communication") unless explicitly central to the role.
- Do NOT rewrite bullets, recommend specific words or phrasing, suggest metrics, or output percentage scores.

=== INTERNSHIP JOB DESCRIPTION ===
${jobDescription}

=== STUDENT RESUME ===
${resumeText}`;

    try {
      const jsonText = await callGeminiWithRetry(prompt);
      const parsed = JSON.parse(jsonText);
      const sanitized = sanitizeResult(parsed, resumeText);
      res.json(sanitized);
    } catch (err) {
      const mapped = createErrorMessage(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: isHostedPreview ? false : { server: httpServer, overlay: false },
        watch: isHostedPreview ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Page not found.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0');
}

startServer().catch(() => {
  process.exit(1);
});
