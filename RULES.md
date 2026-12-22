# Project Rules

Every rule below enforces a constraint explicitly requested for SkillTrim. All future changes must preserve these rules in both the UI and the backend.

## Content & AI Guardrails
1. **No bullet rewrites.** Never rewrite a user's resume bullet points or provide replacement bullets.
2. **No wording recommendations.** Never recommend specific words, phrases, keywords, or sentence phrasing to insert into a resume.
3. **No invented experience or metrics.** Never invent skills, tools, coursework, projects, or metrics not backed by the pasted resume.
4. **No unverified skills in `keep` or `add_from_resume`.** Every item in `keep` and `add_from_resume` must carry an exact, verbatim `evidence_quote` verified against the pasted resume text. Items without verified verbatim evidence must be moved to `missing_gaps`.
5. **No duplicate skills across buckets.** Every relevant skill must appear in exactly one bucket (`keep`, `add_from_resume`, `trim`, or `missing_gaps`).
6. **No match percentages or arbitrary scores.** Never output resume-to-JD percentage scores or numeric ratings anywhere. Use only `Apply`, `Stretch`, or `Skip` paired with plain required-skill counts. On the Success tab only, show separate honest funnel rates (Submission Rate, Interview Rate, Offer Rate) calculated strictly from recorded application stages, displaying `—` when the denominator is `0`.
7. **No generic soft skills.** Filter out generic soft skills (e.g., teamwork, communication, leadership, time management, problem solving) unless explicitly central to the role.
8. **Maximum of 5 check-in questions.** Generate at most 5 `experience_questions` targeting the highest-priority `missing_gaps` (required first), framed around real student contexts (coursework, labs, group projects, hackathons, self-study).

## Privacy & Data
9. **No database or server-side resume storage.** Keep analysis requests stateless (`store: false`) and store analysis history, eligibility ticks, and check-in answers strictly in the user's browser `localStorage`.

## Production Polish & Runtime
10. **No dev-only clutter in the app.** Do not leave placeholder dummy text or technical error logs in user-facing UI or API responses. Keep testing sample roles strictly inside the collapsed `"Demo controls — for testing only"` bar, tagged with `isDemo`, and backed up so `"Reset to My Real History"` restores `localStorage` (`"skilltrim_history"`) cleanly.
11. **No CommonJS `__dirname` in ESM files.** Use `import.meta.dirname` in `vite.config.ts` and `server.ts`.
12. **No dropped HMR WebSocket crashes in hosted preview.** Keep Vite's HMR WebSocket/watcher disabled in hosted preview mode, attach local dev HMR cleanly to port 3000 with the overlay off, and keep the narrow browser guard for transient HMR socket drops.
