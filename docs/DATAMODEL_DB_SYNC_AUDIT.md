# Data Model Sync Audit: DB ↔ datamodel.md ↔ dataModels.ts

This document records the comparison of the live Supabase schema, `docs/datamodel.md`, and `src/lib/types/dataModels.ts` so they stay in sync. Update this audit when changing schema, doc, or types.

---

## 1. Tables: DB vs datamodel.md

### 1.1 Tables in DB only (not in datamodel.md)

| Table | Purpose | Action |
|-------|---------|--------|
| `profiles` | User profile (role, name, school_id, etc.); extends auth.users | Doc references "auth.users/profiles" but table is in public. Add brief note or list in datamodel. |
| `question_categories` | Lookup for question categorization (value, description, color, icon) | Add to datamodel Section B or as lookup; FK from board_grade_subject_topic_questions.question_category. |
| `board_grade_subject_teachers` | Platform teacher assignment to board_grade_subject (start/end date, status) | Add to datamodel or note "see implementation". |
| `board_grade_subject_topic_practice` | Legacy per-topic practice config (no_of_*mark_questions, total_marks) | Doc uses subject-level practice_configuration; table may be deprecated. Document as deprecated or remove from DB. |
| `general_log` | Audit log (function_topic, message, created_by) | Add to datamodel or note; dataModels has GeneralLog. |
| `languages` | Language support (code, name, native_name, status, ai_support, etc.) | Add to datamodel (Platform Teacher "Languages" feature). |
| `student_performance_metrics` | Per user/topic metrics for AI recommendations | Add to datamodel (e.g. Section H or new "Recommendations" section). |
| `student_learning_patterns` | Per user learning patterns (velocity, preferences, consistency) | Add to datamodel. |
| `recommendation_history` | Recommendation display/click/outcome tracking | Add to datamodel. |
| `recommendation_daily_cache` | Daily cached recommendations per user | Add to datamodel. |

### 1.2 Tables in datamodel.md and DB – column/name differences

| Table | Doc says | DB has | Action |
|-------|----------|--------|--------|
| `student_topic_revision_chat_messages` | `board_grade_subject_lesson_topic_id` | `topic_id` (uuid), `is_exam_topic` (boolean) | Update doc: topic_id + is_exam_topic (supports both lesson topic and exam topic). |
| `student_topic_practice` | No `user_id` | `user_id` (uuid) | Add user_id to doc. |
| `student_exam_practice` | No `user_id` | `user_id` (uuid) | Add user_id to doc. |
| `school_grade_exam_practice` | Deprecated fields + practice_configuration_id | Has both; FK to practice_configuration_id | Doc already notes practice_configuration_id; ensure deprecated fields listed. |
| `board_grade_subject_lessons` (and topics/concepts) | status "active" or "deleted" | status check: 'active', 'inactive', 'deleted' | Doc says "active (default) or deleted"; DB has **inactive**. Add "inactive" to doc. |

### 1.3 Datamodel typo

- **student_exam_progress**: Doc has `school_grade_exam _id` (space); should be `school_grade_exam_id`.
- **school_grade_exam_practice_question**: Doc says `school_grade_exam_practice_id (uuid, foreign key to school_exam_grade_practice)` – fix table name to `school_grade_exam_practice`.

---

## 2. dataModels.ts vs DB

### 2.1 Types that extend BaseEntity but DB has no `updated_at`

`BaseEntity` = `{ id, created_at, updated_at }`. These tables do not have `updated_at` in DB:

| Table | DB columns | Action |
|-------|------------|--------|
| `student_general_chat_message` | id, thread_id, sender, content, metadata_json, created_at | Make type not require updated_at (e.g. Omit<BaseEntity,'updated_at'> & { updated_at?: string } or separate interface). |
| `parent_student_invitation` | id, parent_id, student_email, linking_code, expires_at, used_at, created_at | Same: optional updated_at or omit. |
| `general_log` | id, function_topic, message, created_by, created_at | No updated_at in DB; type has BaseEntity. Make updated_at optional. |

### 2.2 Missing or wrong fields in dataModels

| Type | Issue | Action |
|------|--------|--------|
| `SchoolGradeExamPractice` | DB has `practice_configuration_id` (uuid, nullable); type has only deprecated no_of_* and total_marks | Add `practice_configuration_id?: string \| null` and optionally `total_time?: number \| null`. |
| `BoardGradeSubjectLessons` (and LessonTopics, LessonTopicConcepts) | status: `'incomplete' \| 'active' \| 'deleted'` | DB uses **inactive** not incomplete. Use `'inactive'` instead of `'incomplete'` for lesson/topic/concept status. |
| `Profiles` / `user_role` | TypeScript `UserRole` includes `"parent"` | DB enum `user_role` does **not** include `parent`. Parent users cannot be stored. Add `parent` to DB enum (migration). |

### 2.3 student_general_chat_thread

- DB column is `authenticity_score` (not integrity_score). dataModels has `authenticity_score` – correct.

---

## 3. Critical fix: profiles.role and parent

- **DB**: `profiles.role` uses enum `user_role` with values: platform_admin, platform_teacher, school_admin, school_teacher, student. **No `parent`.**
- **App**: Parent role is used in routing, layout, and types. A user with role `parent` cannot be persisted in `profiles` until the enum is updated.
- **Action**: Migration `migrations/add_parent_to_user_role_enum.sql` adds value `'parent'`. Run it on the project DB.

---

## 4. Checklist for future changes

- [ ] New table: add to DB (migration), add to `datamodel.md` (Section I), add interface to `dataModels.ts`, update this audit.
- [ ] New column: add to migration, doc, and type; if nullable/optional, match in type.
- [ ] New enum value: add to DB enum and to TypeScript union (e.g. UserRole).
- [ ] Deprecated column/table: document in datamodel and optionally mark optional in types; plan removal.
