# Implementation Plan: Revision/Practice Configuration and Attempt Storage

**Date:** 2025-02-20  
**Status:** Partial implementation done. Persistence of grade % and Pass/Fail implemented; rest is TODO.

## Summary of Completed Work

1. **Persistence of grade percentage and Pass/Fail (implemented)**  
   - Migration added `score_percentage` (numeric 0–100) and `status` (text: `pass` | `fail`) to `student_exam_practice` and `student_topic_practice`.  
   - When recording a topic or exam practice attempt, the repository computes percentage and status (60% threshold for now) and persists them.  
   - When reading attempts, services use stored `score_percentage` and `status` when present, with fallback to computing from marks for legacy rows.  
   - Types updated in `dataModels.ts` and Supabase types.

2. **Practiced display 0/2 minimum**  
   - In `examService.getExamAssessments`, subject `practiced.total` is set to `Math.max(progress.totalPractices ?? 0, 2)` so the UI always shows a denominator of at least 2 (e.g. "0/2 passed").  
   - Exam subject "completed" status requires `practicedPassed >= 2` (requiredPassed = 2).

2. **View Attempts on Assessments page**  
   - Each exam subject card on the Assessments page has a "View Attempts" button that navigates to `/exam-practice/:examId/attempts` (existing ExamPracticeAttemptsPage).

---

## TODO (not yet implemented)

- **Platform configuration:** Revision/practice day thresholds (days to revise after taught, days to practice after revised, overdue logic) and **configurable pass grade** (60% / 40% / 80%) editable by Platform Teacher; use config when recording new attempts and in overdue logic.  
- **Pass threshold:** Replace hardcoded 60% in repositories and services with value from platform config once available.  
- **Optional backfill:** Run a one-off update to set `score_percentage` and `status` for existing rows in `student_exam_practice` and `student_topic_practice` (using current 60% threshold) so all rows have stored values.  
- **View Attempts for topic/daily practice:** List + detail screen for topic practice attempts and "View Attempts" entry point from student subject/topic UI.

---

## Remaining Work (detailed)

### 1. Platform configuration (revision/practice rules and pass grade)

**Goal:** Move daily and exam revision/practice parameters into configuration editable by the Platform Teacher (e.g. threshold days, pass percentage), and use them for overdue and pass/fail logic.

**Suggested schema (choose one approach):**

- **Option A – New table `platform_learning_config` (or `revision_practice_config`):**  
  Single row or key-value store with:
  - `days_to_revise_after_taught` (integer) – e.g. 7. Used for daily revision: topic is "overdue" if not revised within this many days after taught.
  - `days_to_practice_after_revised` (integer) – e.g. 2. Used for daily revision: topic is "overdue" if not practiced within this many days after revised.
  - `practice_pass_percentage` (integer) – e.g. 60, 40, or 80. Used for both topic practice and exam practice to determine Pass/Fail.
  - Optional: separate keys for "daily" vs "exam" if product wants different thresholds later.

- **Option B – Extend `practice_configuration`:**  
  Add columns to `practice_configuration`:  
  `days_to_revise_after_taught`, `days_to_practice_after_revised`, `pass_percentage`.  
  Then Daily-type config drives daily overdue/pass logic; Exam-type config drives exam pass logic.  
  Note: practice_configuration is per config row (e.g. per subject for Daily, per exam practice for Exam); platform-wide defaults may require a separate "default config" or global row.

**Platform Teacher UI:**  
- Add or extend a "Practice / Revision configuration" screen (e.g. under Platform Teacher settings or existing Practice Configuration) where an admin can set:
  - Days to revise after taught (overdue if exceeded).
  - Days to practice after revised (overdue if exceeded).
  - Pass grade (e.g. 60%, 40%, 80%) for practice quizzes and exams.

**Code changes:**  
- Replace hardcoded `0.6` / `60` pass threshold everywhere with a value from this configuration (service that reads config, used by examService, examPracticeService, topic practice, useExamPractice, useTopicWithProgress, TopicPractice, etc.).  
- Use the day thresholds in overdue logic (e.g. where "taught → revised" and "revised → practiced" windows are evaluated).

---

### 2. Store grade (percentage) and Pass/Fail for attempts — DONE

**Goal (implemented):** Persist for each attempt both a **percentage** and a **Pass/Fail** status so the UI and reporting don’t recompute from marks every time and so threshold changes don’t change historical results.

Implemented: migration added `score_percentage` and `status`; repositories persist on insert (60% threshold for now); services use stored values when present with fallback to computed for legacy rows.

---

### 3. View Attempts for topic/daily practice (if in scope)

**Goal:** Allow students to see a list of attempts and details per attempt for **topic (daily) practice**, similar to exam practice.

- Add a "View Attempts" entry point from the relevant student subject/topic UI (e.g. topic card or subject progress).  
- Add a topic practice attempts page (and route) that lists attempts for a given topic (and optionally subject) and shows detail (score, percentage, pass/fail, and optionally per-question breakdown) for each attempt.  
- Reuse patterns from `ExamPracticeAttemptsPage` and exam attempt detail modal.

---

## References

- **Display and completion:** `src/services/examService.ts` (`getExamAssessments`, `getExamProgressSummary`).  
- **Pass threshold (hardcoded):** `examService.ts` (passThreshold 0.6), `examPracticeService.ts` (0.6), `useExamPractice.ts` (60), `useTopicWithProgress.ts` (0.6), `TopicPractice.tsx` (0.6).  
- **Attempt recording:** `examPracticeService.recordExamPractice`, topic practice recording (e.g. topic practice service/repo).  
- **Data model:** `docs/datamodel.md` (practice_configuration, student_topic_practice, student_exam_practice).  
- **Attempts UI:** `src/pages/ExamPracticeAttemptsPage.tsx`, `src/pages/AssessmentsPage.tsx` (View Attempts button).
