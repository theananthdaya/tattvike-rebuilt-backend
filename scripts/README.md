# Database scripts

Operational scripts for the Tattvik database (run manually, not part of migrations).

## profiles_add_back_role_school_grade_backward_compat.sql

Adds back `role`, `school_id`, and `grade` on `profiles` and backfills from `user_role_assignments`. Kept for backward compatibility until the app uses `user_role_assignments` only; columns are deprecated and will be removed later. Idempotent (safe to run if columns already exist).

## delete-student.sql

Removes a student completely: all related rows in public tables and the user in Supabase Auth.

**Before running:** Replace the placeholder UUID in the script with the student’s `auth.users.id`:

```sql
p_student_user_id uuid := '00000000-0000-0000-0000-000000000000'; -- REPLACE with actual student auth.users.id
```

**How to get the student’s auth user id:**

- From **Supabase Dashboard**: Authentication → Users → copy the user’s UUID.
- From **SQL**: `SELECT id, email FROM auth.users WHERE email = 'student@example.com';`

**How to run:**

1. **Supabase SQL Editor**  
   Replace the placeholder UUID in the script, then run the whole script.

2. **psql**  
   ```bash
   # Replace STUDENT_UUID with the actual UUID
   psql "$DATABASE_URL" -v student_id=STUDENT_UUID -f scripts/delete-student-psql.sql
   ```
   Or run `delete-student.sql` after editing the UUID in the `DO` block.

**Tables affected (in order):**

- `student_topic_practice_answers`, `student_exam_practice_answers`
- `student_topic_practice`, `student_exam_practice`
- `student_topic_progress`, `student_topic_concept_progress`, `student_topic_revision_chat_messages`
- `student_exam_topic_progress`, `student_exam_progress`, `student_exam_topic_concept_progress`
- `student_registration_request`
- `profiles` (CASCADE: recommendation_daily_cache, recommendation_history, student_learning_patterns, student_performance_metrics)
- `auth.users` (CASCADE: student_maturity_profile, student_general_chat_thread, student_general_chat_message, parent_student_link, parent_strict_mode_settings)

**Warning:** Irreversible. Use only when you intend to permanently remove the student and all their data.
