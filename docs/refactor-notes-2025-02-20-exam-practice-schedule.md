# Exam Revise, Practice, and Track Progress – Implementation Note

**Date:** 2025-02-20

## Summary

Completed the student exam revise/practice/track progress module: practice tracking now uses real data, attempts history page was added, and the Schedule page was migrated from mock data to real exam schedules and progress.

## Changes

### 1. Exam practice data model

- **Schema alignment:** The app now correctly uses `school_grade_exam_practice_id` when recording attempts. Each subject exam (`school_grade_exam`) has one or more `school_grade_exam_practice` rows (e.g. Practice 1, Practice 2); the service layer resolves `school_grade_exam_id` → practices and uses the appropriate `school_grade_exam_practice_id` for fetch and record.
- **Repositories:** Added `getSchoolGradeExamPracticesByExamId` and `getSchoolGradeExamPracticeById` (ExamRepository), and `getExamPracticeAttemptsByUserAndPracticeIds` (ExamPracticeRepository).
- **Services:** `getExamPracticeAttempts`, `getNextPracticeAttemptNumber`, and `recordExamPractice` (examPracticeService) now resolve by exam and practice. `getExamProgressSummary` (examService) computes `practiced` and `totalPractices` from `student_exam_practice` and `school_grade_exam_practice`; removed hardcoded TODOs.
- **Result loading:** `getExamPracticeResult` now resolves practice → exam so questions are loaded by `school_grade_exam_id`.

### 2. Attempts history

- New page: **ExamPracticeAttemptsPage** at `/exam-practice/:examId/attempts`, listing past attempts with scores and a modal to view full result (reusing `ExamPracticeResults`).
- **ExamPracticePage** “View Attempts” now navigates to the attempts history page.

### 3. Schedule page

- **useScheduleData:** New hook that calls `getExamAssessments` and maps to calendar events (exam periods, subject exams with progress, and action reminders derived from revision/practice progress).
- **SchedulePage:** Uses `useScheduleData`; mock data removed; loading and error states added.
- **UpcomingExams:** Accepts `SubjectExamWithProgress[]` with real progress and correct navigation (`/exam-topics/:examScheduleId/:subjectExamId`, `/exam-practice/:subjectExamId`).
- **UiExamAssessment:** Optional `startDate` and `endDate` (ISO strings) added for calendar use; populated in `getExamAssessments`.

## References

- Plan: Exam Revise Practice Track Progress
- Docs: `docs/datamodel.md` (student_exam_progress, student_exam_practice, school_grade_exam_practice)
- Patterns: `.cursor/rules/architecture-patterns.mdc`, `.cursor/rules/database-migration-patterns.mdc`
