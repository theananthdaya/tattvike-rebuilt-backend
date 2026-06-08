# Proposal: Remove Deprecated (Unused by UI) and Add updated_at Everywhere

## Part 1 – Deprecated items: safe to remove (not used by UI)

### 1. **TopicRepository.getQuestionsByTopicId** (deprecated wrapper)
- **Where:** `TopicRepository` interface, `TopicRepositoryImpl` implementation.
- **Status:** Marked deprecated; implementation just calls `questionRepository.getQuestionsByTopicId()`.
- **Usage:** No caller uses `topicRepository.getQuestionsByTopicId()`. All callers use `questionRepository.getQuestionsByTopicId()` or `questionBankService.getQuestionsByTopicId()` (which uses questionRepository).
- **Proposal:** Remove `getQuestionsByTopicId` from `TopicRepository` and `TopicRepositoryImpl`.

---

### 2. **examService.determineExamScheduleStatus**
- **Where:** `src/services/examService.ts`.
- **Status:** Marked deprecated; status is now determined in `getExamAssessments`.
- **Usage:** No references anywhere in the codebase.
- **Proposal:** Remove the function.

---

### 3. **school_grade_exam_practice table – deprecated columns**
- **Where:** DB table `school_grade_exam_practice` has columns: `no_of_2mark_questions`, `no_of_5mark_questions`, `no_of_10mark_questions`, `no_of_15mark_questions`, `total_marks`, `total_time` (deprecated in favour of `practice_configuration_id`).
- **Usage:** No code selects or updates these columns. Only `school_grade_exam_practice_id` (FK) is used (e.g. in `ExamPracticeRepositoryImpl`, `examPracticeService`).
- **Proposal:**  
  - Add a migration to **drop** these columns from `school_grade_exam_practice`.  
  - Remove the deprecated optional fields from the `SchoolGradeExamPractice` type in `dataModels.ts` (keep `practice_configuration_id`, `total_time` if still needed for read compatibility until migration).

---

### 4. **board_grade_subject_topic_practice table**
- **Where:** DB table `board_grade_subject_topic_practice` (legacy per-topic practice config). Subject-level practice now uses `practice_configuration` on `board_grade_subjects`.
- **Usage:** Not used by any repository or service; only appears in generated `src/integrations/supabase/types.ts`.
- **Proposal:** Add a migration to **drop** the table. After that, regenerate or adjust Supabase types so they no longer reference it.

---

## Part 2 – Deprecated but still used by UI (do not remove)

### 5. **regenerateConceptExplanation / regenerateConceptAssessment** (singular, legacy)
- **Where:** `subjectContentManagementService.ts`.
- **Usage:** `useSubjectContentManagement` uses them for `regenerateExplanationMutation` and `regenerateAssessmentMutation`, which are used by platform-teacher flows (e.g. Board Subject pages).
- **Proposal:** **Do not remove.** Optionally refactor the hook to use `regenerateConceptExplanations` / `regenerateConceptAssessments` and map results, then remove these; that would be a separate change.

---

## Part 3 – Add `updated_at` to all tables and models

### Tables currently **without** `updated_at` (from DB check)

| Table | Action |
|-------|--------|
| `general_log` | Add column `updated_at timestamp DEFAULT now()`. |
| `parent_student_invitation` | Add column `updated_at timestamp DEFAULT now()`. |
| `recommendation_history` | Add column `updated_at timestamp DEFAULT now()`. |
| `student_general_chat_message` | Add column `updated_at timestamp DEFAULT now()`. |
| `student_topic_revision_chat_messages` | Add column `updated_at timestamp DEFAULT now()`. |

### Models (dataModels.ts) to align with `updated_at`

- **StudentGeneralChatMessage:** Restore/extend to include `updated_at` (e.g. extend BaseEntity or add `updated_at: string`) once the DB column exists.
- **ParentStudentInvitation:** Already has optional `updated_at` for mapper; once DB has the column, make it required (or keep optional for backward compatibility).
- **GeneralLog:** Add `updated_at` to the type once the DB column exists.
- **RecommendationHistory:** Ensure type includes `updated_at` (it extends BaseEntity; after migration it will match).
- **StudentTopicRevisionChatMessages:** Ensure type includes `updated_at` (extends BaseEntity; after migration it will match).

All new/added `updated_at` columns will default to `now()` in the DB so existing rows get the current timestamp.

---

## Summary for your confirmation

**Please confirm:**

1. **Remove (Part 1):**  
   - Remove `TopicRepository.getQuestionsByTopicId` and its impl.  
   - Remove `determineExamScheduleStatus` from examService.  
   - Migration: drop deprecated columns from `school_grade_exam_practice`.  
   - Migration: drop table `board_grade_subject_topic_practice`.

2. **Do not remove (Part 2):**  
   - Keep `regenerateConceptExplanation` and `regenerateConceptAssessment` (used by UI).

3. **Add updated_at (Part 3):**  
   - Migration: add `updated_at timestamp DEFAULT now()` to:  
     `general_log`, `parent_student_invitation`, `recommendation_history`, `student_general_chat_message`, `student_topic_revision_chat_messages`.  
   - Update dataModels (and any mappers) so these tables have `updated_at` on the types and, where relevant, default to current datetime in DB.

Reply with **“confirmed”** or list any items you want to skip or change (e.g. keep `board_grade_subject_topic_practice` or not add `updated_at` to a specific table).
