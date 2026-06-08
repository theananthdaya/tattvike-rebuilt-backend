Data Model, Relationships and Roles
I.	Tables

    A)	Platform Board Setup Tables – Platform Admin

        1.	country_lookup– The countries the platform supports. 
            o	code(text, primary key) – ISO country codes
            o	name (text) - e.g., "India", "Australia", “England”
            o	created_at (timestamp)
            o	updated_at (timestamp)
        2.	board – The school boards the platform supports.
            o	id (uuid, primary key)
            o	title (text) - e.g., "CBSE", "ICSE", “IB”
            o	description (text) – School education board description
            o	country_code (text) – ISO country codes
            o	created_at (timestamp)
            o	updated_at (timestamp)
        3.	board_grade – The list of board grades the platform supports Ex: CBSE - 6th to 10th, ICSE – 9th etc
            o	id (uuid, primary key)
            o	board_id (uuid, foreign key to board)
            o	grade (integer) – School grade supported for a board.
            o	created_at (timestamp)
            o	updated_at (timestamp)
        4.	board_grade_academic_year – Academic year definition for a board-grade. Platform Admin defines the full academic year with start and end dates. Assumes a 5-day work week.
            o	id (uuid, primary key)
            o	board_grade_id (uuid, foreign key to board_grade)
            o	name (text) – Academic year name, e.g., "2025-2026"
            o	start_date (date) – Academic year start date
            o	end_date (date) – Academic year end date
            o	created_at (timestamp)
            o	updated_at (timestamp)
        5.	board_grade_exam_schedule – A suggested calendar template for a grade of a board. A school can select and override this to create their own instance of an academic calendar.
            o	id (uuid, primary key)
            o	board_grade_id (uuid, foreign key to board_grade)
            o	academic_year_id (uuid, foreign key to board_grade_academic_year) – Links exam to the academic year
            o	exam_name (text) – “Term 1 Exam”
            o	start_date – (date)
            o	end_date – (date)
            o	created_at (timestamp)
            o	updated_at (timestamp)
        6.	board_grade_academic_year_holiday – Long holidays defined at the board level for an academic year. Platform Admin can specify holidays that affect the teaching schedule.
            o	id (uuid, primary key)
            o	board_grade_academic_year_id (uuid, foreign key to board_grade_academic_year)
            o	name (text) – Holiday name, e.g., "Summer Break", "Diwali Holidays"
            o	start_date (date) – Holiday start date
            o	end_date (date) – Holiday end date
            o	created_at (timestamp)
            o	updated_at (timestamp)

    B)	Platform Board Subject Setup Tables – Platform Teacher

        7.	board_grade_subject – List of  subjects setup in the platform by grade and board. Ex: CBSE 6th Grade Science,  ICSE 9th Grade Physics
            o	id (uuid, primary key)
            o	board_grade_id (uuid, foreign key to board_grade)
            o	title (text) - e.g., "Mathematics", "Physics", "Science"
            o	description (text) - Subject description
            o	image_url (text) - URL to subject image
            o	total_lessons (integer) - Count of lessons in the subject
            o	practice_configuration_id (uuid, foreign key to practice_configuration) – Practice configuration for Daily practice. All topics in this subject use this configuration. Must reference a configuration with type='Daily'.
            o	status (text) - "incomplete", "complete", or "published". Subject lifecycle status.
            o	version (text, optional) - Subject version identifier, e.g., "V1", "V2". Note: Versioning is only at the subject level, not at lesson/topic/concept level.
            o	published_year (text, optional) - Year when subject was published, e.g., "2021", "2024"
            o	textbook_file (text, optional) - URL to the textbook file (PDF/Image)
            o	published_at (timestamp, optional) - Timestamp when subject was published
            o	published_by (uuid, optional, foreign key to auth.users) - Platform Teacher who published the subject
            o	created_at (timestamp)
            o	updated_at (timestamp)
        8.	board_grade_subject_lesson – Lessons for the different subjects.
            o	id (uuid, primary key)
            o	board_grade_subject_id (uuid, foreign key to board_grade_subject)
            o	title (text) - e.g., "Algebra", "Mechanics"
            o	description (text) - Lesson description
            o	order_number (integer) - Display order_number within the subject
            o	status (text) - "active" (default), "inactive", or "deleted". Soft delete by setting status to "deleted". Deleted items are not visible in UI. If needed again, create new.
            o	created_by (uuid, foreign key to auth.users)
            o	updated_by (uuid, foreign key to auth.users)
            o	created_at (timestamp)
            o	updated_at (timestamp)
        9.	board_grade_subject_lesson_topic – Topics in the different lessons
            o	id (uuid, primary key)
            o	board_grade_subject_lesson_id (uuid, foreign key to board_grade_subject_lesson)
            o	title (text) - e.g., "Introduction to Algebra"
            o	description (text) - Topic description
            o	content (text) - HTML content of the topic
            o	order_number (integer) - Display order_number within the lesson
            o	status (text) - "active" (default), "inactive", or "deleted". Soft delete by setting status to "deleted". Deleted items are not visible in UI. If needed again, create new.
            o	created_by (uuid, foreign key to auth.users)
            o	updated_by (uuid, foreign key to auth.users)
            o	created_at (timestamp)
            o	updated_at (timestamp)
        10.	board_grade_subject_lesson_topic_concept – Key concepts in the different topics
            o	id (uuid, primary key)
            o	board_grade_subject_lesson_topic_id (uuid, foreign key to board_grade_subject_lesson_topic)
            o	title (text) - e.g., "Linear Equations"
            o	order_number (integer) - Display order_number within the topic
            o	status (text) - "active" (default), "inactive", or "deleted". Soft delete by setting status to "deleted". Deleted items are not visible in UI. If needed again, create new.
            o	created_by (uuid, foreign key to auth.users)
            o	updated_by (uuid, foreign key to auth.users)
            o	created_at (timestamp)
            o	updated_at (timestamp)
        11.	board_grade_subject_topic_question – Master Question bank for different topics and subjects by board.  Used for topic and exam practice. Ex: CBSE Grade 9 Science Topic 1 practice questions.
            o	id (uuid, primary key)
            o	board_grade_subject_lesson_topic_id (uuid, foreign key to board_grade_subject_lesson_topic)
            o	text (text) - Question text
            o	image (text) – url to Question image
            o	type (text) - "mcq" or "text"
            o	options (string[]) - Array of options for MCQ
            o	correct_option (integer) – correct choice if the question type is MCQ
            o	correct_answer (text) - Correct answer or solution for question type text.
            o	explanation (text) - Explanation of the answer
            o	mark_category (integer) - category levels based on marks (2,5,10,15)
            o	created_at (timestamp)
            o	updated_at (timestamp)
        12.	board_grade_subject_teaching_schedule – Teaching schedule for topics of a subject managed by Platform Teacher. Defines when each topic should be taught during the academic year.
            o	id (uuid, primary key)
            o	board_grade_subject_id (uuid, foreign key to board_grade_subject)
            o	board_grade_academic_year_id (uuid, foreign key to board_grade_academic_year)
            o	board_grade_subject_lesson_topic_id (uuid, foreign key to board_grade_subject_lesson_topic)
            o	scheduled_start_date (date) – Planned start date for teaching this topic
            o	scheduled_end_date (date) – Planned end date for teaching this topic (used for overdue detection)
            o	created_by (uuid, foreign key to auth.users) – Platform Teacher who created/modified the schedule
            o	updated_by (uuid, foreign key to auth.users) – Platform Teacher who last updated the schedule
            o	created_at (timestamp)
            o	updated_at (timestamp)
        13.	practice_configuration – Unified practice configuration for both Daily (Subject-level) and Exam practice sessions. Defines the number of questions by mark category and total marks. For Exam type, total_time is mandatory; for Daily type, total_time is null.
            o	id (uuid, primary key)
            o	type (text) – "Daily" or "Exam"
            o	no_of_1mark_questions (integer) – number of 1 mark questions (default 0, typically used for Daily practice)
            o	no_of_2mark_questions (integer) – number of 2 mark questions
            o	no_of_5mark_questions (integer) – number of 5 mark questions
            o	no_of_10mark_questions (integer) – number of 10 mark questions
            o	no_of_15mark_questions (integer) – number of 15 mark questions
            o	total_marks (integer) – total marks for the practice
            o	total_time (integer, nullable) – total time in minutes. Required for Exam type (must be > 0), null for Daily type
            o	created_at (timestamp)
            o	updated_at (timestamp)
            o	created_by (uuid, foreign key to auth.users)
            o	updated_by (uuid, foreign key to auth.users)


    C)	School Setup Tables – Platform Admin

        11.	group – The group or organization that owns the school
            o	id (uuid, primary key)
            o	title (text) – Name of the organization or group that owns the school
        12.	school – The school that has been onboarded onto the platform
            o	id (uuid, primary key)
            o	group_id (uuid, foreign key to group)
            o	board_id (uuid, foreign key to board)
            o	title (text) – Name of the school
            o	status (text) – "active" or "inactive". Students only see active schools. Default: "active"
            o	allowed_email_domain (text, nullable) – B2B2C: one email domain (e.g. school.edu) for auto-approve on student self-registration.
        13.	school_grade – The grade for which the school has been setup on the platform
            o	id (uuid, primary key)
            o	school_id (uuid, foreign key to school)
            o	board_grade_id (uuid, foreign key to board_grade) – Reference to the board grade this school grade maps to
            o	grade (integer) – The grade the school is setup on the platform.
            o	status (text) – "active" or "inactive". Students only see active grades. Default: "active"

        14.	school_grade_subject – The grade subjects that the school is setup on the platform
            o	id (uuid, primary key)
            o	school_grade_id (uuid, foreign key to school_grade)
            o	board_grade_subject_id (uuid, foreign key to board_grade_subject)
            o	teacher_id (uuid, nullable, foreign key to auth.users/profiles) – School teacher assigned to teach this subject. One teacher per subject. Teachers can be assigned to multiple grade-subject combinations.
            o	status (text) – "assigned" or "in_use". Assignment lifecycle status. Students see subjects with status "in_use".

    D)	School Academic Calendar Tables – School Admin

        15.	school_grade_academic_year – School-specific academic year (overrides board-grade academic year). When a school overrides the board-grade academic calendar, this table stores the school's custom academic year.
            o	id (uuid, primary key)
            o	school_grade_id (uuid, foreign key to school_grade)
            o	board_grade_academic_year_id (uuid, nullable, foreign key to board_grade_academic_year) – Reference to the original board academic year (for tracking source)
            o	name (text) – Academic year name, e.g., "2025-2026"
            o	start_date (date) – Academic year start date
            o	end_date (date) – Academic year end date
            o	created_at (timestamp)
            o	updated_at (timestamp)
        16.	school_grade_academic_year_holiday – School-specific holidays (overrides board-grade holidays). When a school overrides the board-grade academic calendar, this table stores the school's custom holidays.
            o	id (uuid, primary key)
            o	school_grade_academic_year_id (uuid, foreign key to school_grade_academic_year)
            o	board_grade_academic_year_holiday_id (uuid, nullable, foreign key to board_grade_academic_year_holiday) – Reference to the original board holiday (for tracking source)
            o	name (text) – Holiday name, e.g., "Summer Break", "Diwali Holidays"
            o	start_date (date) – Holiday start date
            o	end_date (date) – Holiday end date
            o	created_at (timestamp)
            o	updated_at (timestamp)
        17.	school_grade_exam_schedule – Exam calendar for a grade of a school.  Ex: Term 1 Exam May 10 to May 25th 2025, Term 2 Exam Sep 5th to Sep 20th etc
            o	id (uuid, primary key)
            o	school_grade_id (uuid, foreign key to school_grade)
            o	school_grade_academic_year_id (uuid, nullable, foreign key to school_grade_academic_year) – Links exam to the school academic year (if school has overridden)
            o	board_grade_exam_schedule_id (uuid, nullable, foreign key to board_grade_exam_schedule) – Reference to the original board exam schedule (for tracking source)
            o	exam_name (text) – "Term 1 Exam"
            o	start_date – (date)
            o	end_date – (date)
            o	created_at (timestamp)
            o	updated_at (timestamp)

    E)	School Exam Tables – School Admin

        18.	school_grade_exam – Specific date of a subject exam. Ex: Grade 9 Science Term1 exam on 10th May 2025, Grade 9 Math Term1 exam on 12th May 2025
            o	id (uuid, primary key)
            o	school_grade_exam_schedule_id (uuid, foreign key to school_grade_exam_schedule)
            o	school_grade_subject_id (uuid, foreign key to school_grade_subject)
            o	date (date) - Scheduled date of the exam
            o	created_at (timestamp)
            o	updated_at (timestamp)

    F)	School Teaching Schedule Tables – School Teacher

        19.	school_grade_subject_teaching_schedule – School-specific teaching schedule (overrides board-grade teaching schedule). When a school teacher overrides the board-grade teaching schedule, this table stores the school's custom teaching schedule.
            o	id (uuid, primary key)
            o	school_grade_subject_id (uuid, foreign key to school_grade_subject)
            o	school_grade_academic_year_id (uuid, foreign key to school_grade_academic_year) – Links to school academic year (if school has overridden) or board academic year
            o	board_grade_subject_teaching_schedule_id (uuid, nullable, foreign key to board_grade_subject_teaching_schedule) – Reference to the original board teaching schedule (for tracking source)
            o	board_grade_subject_lesson_topic_id (uuid, foreign key to board_grade_subject_lesson_topic)
            o	scheduled_start_date (date) – Planned start date for teaching this topic
            o	scheduled_end_date (date) – Planned end date for teaching this topic (used for overdue detection)
            o	is_taught (boolean, default false) – Whether the teacher has marked this topic as taught
            o	taught_date (date, nullable) – Date when the topic was taught; defaulted when marking as taught, editable by teacher
            o	created_by (uuid, foreign key to auth.users) – School Teacher who created/modified the schedule
            o	updated_by (uuid, foreign key to auth.users) – School Teacher who last updated the schedule
            o	created_at (timestamp)
            o	updated_at (timestamp)

    G)	School Exam Setup Tables – School Teacher

        20.	school_grade_exam_topic – Topics for a specifc subject exam Ex: List of Topics for Grade 9 Science Term 1 exam
            o	id (uuid, primary key)
            o	school_grade_exam_id (uuid, foreign key to school_grade_exam)
            o	school_grade_subject_id (uuid, foreign key to school_grade_subject)
            o	board_grade_subject_lesson_topic_id (uuid, foreign key to board_grade_subject_lesson_topic)
            o	mapped_by_user_id (uuid, foreign key to auth.users) – Teacher who mapped the topic
            o	mapped_by_name (text) – Teacher's name for display purposes (denormalized for performance)
            o	created_at (timestamp)
            o	updated_at (timestamp)
        21.	school_grade_exam_practice – Exam practices. References practice_configuration for question distribution and timing. Ex: Practice 1 Exam for Grade 9 Science Term 1 Exam
            o	id (uuid, primary key)
            o	school_grade_exam_id (uuid, foreign key to school_grade_exam)
            o	practice_configuration_id (uuid, foreign key to practice_configuration) – References Exam-type configuration with total_time. Must reference a configuration with type='Exam'.
            o	created_at (timestamp)
            o	updated_at (timestamp)
            -- Deprecated fields (kept for migration, can be removed later):
            o	no_of_2mark_questions (integer, nullable) – deprecated, use practice_configuration
            o	no_of_5mark_questions (integer, nullable) – deprecated, use practice_configuration
            o	no_of_10mark_questions (integer, nullable) – deprecated, use practice_configuration
            o	no_of_15mark_questions (integer, nullable) – deprecated, use practice_configuration
            o	total_marks (integer, nullable) – deprecated, use practice_configuration
            o	total_time (integer, nullable) – deprecated, use practice_configuration
        22.	school_grade_exam_practice_question – Questions for the exam practice.  Auto selected from master question bank once school exam created and topics selected.  Teacher can then manually change by adding or removing from the master topic question bank. Ex: CBSE Grade 9 Science Term 1 practice exam questions.
            o	id (uuid, primary key)
            o	school_grade_exam_practice_id (uuid, foreign key to school_grade_exam_practice)
            o	board_grade_subject_topic_question_id (uuid, foreign key to board_grade_subject_topic_question)
            o	created_at (timestamp)
            o	updated_at (timestamp)

    H)	School Student Revision, Progress & Practice Tables – School Student

        23.	student_topic_progress – Revision and practice progress of each student for a subject topic. Ex: Student 3 Revised Topic 3 and Topic 4, Practiced Topic 1, Not Started Topic 5 for Grade 9 Science
            o	id (uuid, primary key)
            o	user_id (uuid, foreign key to auth.users)
            o	board_grade_subject_lesson_topic_id (uuid, foreign key to board_grade_subject_lesson_topic)
            o	status (text) - "taught", "revision", "revised", "practice-1", "practiced"
            o	practice_attempts (integer) - Number of practice attempts
            o	last_revised_at (timestamp) - When the user last revised the topic
            o	created_at (timestamp)
            o	updated_at (timestamp)
        24.	student_topic_concept_progress – Review status of the key concepts in a topic by the student. Ex: Student 1 reviewed concept 1 and concept 2 out 6 key concepts for Topic 1 of Grade 8 Science
            o	id (uuid, primary key)
            o	user_id (uuid, foreign key to auth.users)
            o	board_grade_subject_lesson_topic_id (uuid, foreign key to board_grade_subject_lesson_topic)
            o	board_grade_subject_lesson_topic_concept_id ((uuid, foreign key to board_grade_subject_lesson_topic_concept)
            o	is_reviewed (boolean) - Whether the concept has been reviewed
            o	reviewed_at (timestamp) - When the concept was last reviewed
            o	created_at (timestamp)
            o	updated_at (timestamp)
        25.	student_topic_revision_chat_message – History of AI revisions chat messages by student for each topic (or exam topic).
            o	id (uuid, primary key)
            o	user_id (uuid, foreign key to auth.users)
            o	topic_id (uuid) – References either board_grade_subject_lesson_topic or school_grade_exam_topic depending on is_exam_topic
            o	is_exam_topic (boolean) - If true, topic_id refers to exam-topic context; if false, to lesson topic
            o	sender (text) - "user" or "ai"
            o	content (text) - Message content
            o	is_highlighted (boolean) - Whether the message is highlighted
            o	suggested_questions (string[] or jsonb) - Array of suggested follow-up questions
            o	created_at (timestamp)
        26.	student_topic_practice – Topic practice attempt and results. All the topic questions from the question bank, re-worded by AI each additional time to make sure complete understanding of the topic. Ex: Practice 1 assessment of Grade 9 Science Topic 1 by student 2.
            o	id (uuid, primary key)
            o	user_id (uuid, foreign key to auth.users)
            o	board_grade_subject_lesson_topic_id (uuid, foreign key to board_grade_subject_lesson_topic)
            o	attempt (integer) – practice attempt no
            o	no_of_questions (integer) – no of questions for practice
            o	total_marks (integer) – total marks for the practice.
            o	results (integer) – no of correct answers
            o	marks – marks acchieved
            o	score_percentage (numeric, nullable) – score as percentage 0–100; set when recording attempt
            o	status (text, nullable) – "pass" or "fail" based on configured threshold; set when recording attempt
            o	created_at (timestamp)
            o	updated_at (timestamp)
        27.	 student_exam_topic_progress – Revisions progress of student for each of the topics included in a subject exam. Ex:  Student 1 Revised Topics 1 and 3 for Grade 9 Math Term1 Exam. Student 2 not revised any topics for Grade 9 Science Term 1 Exam.
            o	id (uuid, primary key)
            o	user_id (uuid, foreign key to auth.users)
            o	school_grade_exam_topic_id (uuid, foreign key to school_grade_exam_topic)
            o	status (text) - "Not Revised", "Revised". Status marked by student after revision
            o	created_at (timestamp)
            o	updated_at (timestamp)
        28.	student_exam_progress – Practice progress for each subject exam. Ex: Student1  completed Practice 1 for Grade 9 Science Term 1 exam. Student completed Practice (1&2) for Grade 9 Math term 1 exam.
            o	id (uuid, primary key)
            o	user_id (uuid, foreign key to auth.users)
            o	school_grade_exam_id (uuid, foreign key to school_grade_exam)
            o	status (text) - "Not Revised", "Revision", "Revised", "Practice 1", "Practiced". Set after student completes each practice exam.
            o	created_at (timestamp)
            o	updated_at (timestamp)
        29. student_exam_topic_concept_progress – Review status of the key concepts in a topic included in the subject exam by the student. Ex: Student 1 reviewed concept 1 and concept 2 out 6 key concepts for Topic 1 of Grade 8 Science
            o	id (uuid, primary key)
            o	user_id (uuid, foreign key to auth.users)
            o	school_grade_exam_topic_id (uuid, foreign key to school_grade_exam_topic)
            o	board_grade_subject_lesson_topic_concept_id ((uuid, foreign key to board_grade_subject_lesson_topic_concept)
            o	is_reviewed (boolean) - Whether the concept has been reviewed
            o	reviewed_at (timestamp) - When the concept was last reviewed
            o	created_at (timestamp)
            o	updated_at (timestamp)
        30.	student_exam_practice – Exam practice attempt and results. Ex: Practice 1 Exam for Grade 9 Science Term 1 Exam by student 1
            o	id (uuid, primary key)
            o	user_id (uuid, foreign key to auth.users)
            o	school_grade_exam_practice_id (uuid, foreign key to school_grade_exam_practice)
            o	attempt (integer) – practice attempt no
            o	no_of_questions (integer) – no of questions for practice
            o	total_marks (integer) – total marks for the practice.
            o	results (integer) – no of correct answers
            o	marks – marks achieved
            o	score_percentage (numeric, nullable) – score as percentage 0–100; set when recording attempt
            o	status (text, nullable) – "pass" or "fail" based on configured threshold; set when recording attempt
            o	created_at (timestamp)
            o	updated_at (timestamp)
        31.	student_topic_practice_answer – Answers of a student for a topic practice assessment Ex: CBSE Grade 9 Science Topic 1 Practice 1 answers for Student 2.
            o	id (uuid, primary key)
            o	student_topic_practice_id (uuid, foreign key to student_topic_practice)
            o	board_grade_subject_topic_question_id (uuid, foreign key to board_grade_subject_topic_question)
            o	text_answer (text) - answer text
            o	option_answer (integer) – answer choice for MCQ questions
            o	is_correct (text) – “Correct”, “Partial”, “Wrong” . whether the answers was correct or partially correct or wrong.
            o	explanation (text) – AI answer comparison and feedback if text answer is not completely correct.
            o	suggested_topic_id – topic to review and prepare further if required. If wrong answer or not completely correct
            o	marks (integer)  - marks received based on the answer. 
            o	created_at (timestamp)
            o	updated_at (timestamp)
        29.	student_exam_practice_answer – Answers of a student for a topic practice assessment Ex: CBSE Grade 9 Science Topic 1 Practice 1 answers for Student 2.
            o	id (uuid, primary key)
            o	student_exam_practice_id (uuid, foreign key to student_exam_practice)
            o	board_grade_subject_topic_question_id (uuid, foreign key to student_grade_subject_topic_question)
            o	text_answer (text) - answer text
            o	option_answer (integer) – answer choice for MCQ questions
            o	is_correct (text) – “Correct”, “Partial”, “Wrong” . whether the answers was correct or partially correct or wrong.
            o	explanation (text) – AI answer comparison and feedback if text answer is not completely correct.
            o	suggested_topic_id – topic to review and prepare further if required. If wrong answer or not completely correct
            o	marks (integer)  - marks received based on the answer. 
            o	created_at (timestamp)
            o	updated_at (timestamp)

    H2)	Daily Aggregation Tables – Teacher Class Dashboard (pg_cron)

        Populated nightly by refresh_class_dashboard_daily(). See docs/School Teacher/CLASS_DASHBOARD_STUDENT_DIAGNOSTICS_SPEC.md.

        30.	daily_student_class_metrics – Per-student, per-subject daily snapshot for teacher class dashboard.
            o	id (uuid, primary key)
            o	aggregation_date (date, not null)
            o	user_id (uuid, foreign key to profiles)
            o	school_id (uuid), school_grade_id (uuid), board_grade_subject_id (uuid)
            o	total_topics, taught_count, revised_count, practiced_count (integer)
            o	learning_progress_pct (numeric 5,2)
            o	needs_attention (boolean), needs_attention_reason (text, nullable)
            o	exam_at_risk (boolean), exam_at_risk_reason (text, nullable)
            o	next_exam_id (uuid, nullable), next_exam_date (date, nullable)
            o	exam_practices_completed, exam_practices_total (integer)
            o	exam_topics_total, exam_topics_revised (integer) – exam-scoped counts for next exam (aligns with getExamProgressSummary / student dashboard)
            o	created_at (timestamp), updated_at (timestamp)
            o	Unique (aggregation_date, user_id, board_grade_subject_id)
        31.	daily_class_dashboard_summary – Per-class (school_grade + board_subject) daily rollup; teacher resolved via school_grade_subjects.
            o	id (uuid, primary key)
            o	aggregation_date (date, not null)
            o	school_id (uuid), school_grade_id (uuid), board_grade_subject_id (uuid)
            o	total_students (integer)
            o	avg_learning_progress_pct (numeric 5,2)
            o	needs_attention_count, exam_at_risk_count, on_track_count (integer)
            o	created_at (timestamp), updated_at (timestamp)
            o	Unique (aggregation_date, school_grade_id, board_grade_subject_id)

    I)	Parent and Guided AI Chat Module Tables
        (Full DDL: migrations/create_guided_ai_chat_tables.sql. See docs/Tattvik Guided AI Chat.md.)

        32.	parent_student_invitation – Invitation sent by parent to student email; stores linking code and expiry.
            o	id (uuid, primary key)
            o	parent_id (uuid, foreign key to auth.users)
            o	student_email (text)
            o	linking_code (text, unique) – e.g. 6-digit code
            o	expires_at (timestamp)
            o	used_at (timestamp, nullable)
            o	created_at (timestamp)
            o	updated_at (timestamp)
        33.	parent_student_link – Links parent to student after code verification. One parent can link many students; one student can be linked by many parents.
            o	id (uuid, primary key)
            o	parent_id (uuid, foreign key to auth.users)
            o	student_id (uuid, foreign key to auth.users)
            o	invitation_id (uuid, nullable, foreign key to parent_student_invitation)
            o	linked_at (timestamp)
            o	created_at (timestamp)
            o	updated_at (timestamp)
            o	Unique (parent_id, student_id)
        34.	parent_strict_mode_settings – Per parent-student: when enabled, Guided AI Chat uses shorter responses and more checkpoints for that student.
            o	id (uuid, primary key)
            o	parent_id (uuid, foreign key to auth.users)
            o	student_id (uuid, foreign key to auth.users)
            o	strict_mode_enabled (boolean)
            o	enabled_at (timestamp, nullable)
            o	disabled_at (timestamp, nullable)
            o	created_at (timestamp)
            o	updated_at (timestamp)
            o	Unique (parent_id, student_id)
        35.	student_registration_request – B2B2C student self-registration: pending requests for school admin approval. Row kept for audit when rejected (user deleted).
            o	id (uuid, primary key)
            o	user_id (uuid, nullable, foreign key to auth.users, ON DELETE SET NULL)
            o	school_id (uuid, foreign key to school)
            o	requested_grade (integer)
            o	status (text) – "pending" | "approved" | "rejected"
            o	requested_at (timestamptz)
            o	reviewed_at (timestamptz, nullable)
            o	reviewed_by (uuid, nullable, foreign key to auth.users)
            o	email, first_name, last_name (text, nullable) – audit snapshot
            o	created_at, updated_at (timestamptz)
        Profiles (auth/profile): optional school_display_name, school_display_address (text) for B2C when student chooses "Others" school (display only; no school row created).
        Guided AI Chat (student-facing): student_maturity_profile (writing level calibration), student_general_chat_thread (thread title, integrity/authenticity score), student_general_chat_message (content, metadata_json for intent/checkpoints). See migration for full definitions.

II.	Relationships

    1.	A board has many board_grades
    2.	A board_grade belongs to a board
    3.	A board_grade has many board_grade_academic_years
    4.	A board_grade_academic_year belongs to a board_grade and has many board_grade_exam_schedules and board_grade_academic_year_holidays
    5.	A board_grade_exam_schedule belongs to a board_grade and board_grade_academic_year
    6.	A board_grade_academic_year_holiday belongs to a board_grade_academic_year
    7.	A board_grade has many board_grade_subjects
    8.	A board_grade_subject has many board_grade_subject_teaching_schedules
    9.	A board_grade_subject_teaching_schedule belongs to a board_grade_subject, board_grade_academic_year, and board_grade_subject_lesson_topic
    10.	A board_grade_subject belongs to a board_grade and has many board_grade_subject_lessons and references one practice_configuration (for Daily practice)
    11.	A board_grade_subject_lesson belongs to a board_grade_subject and has many board_grade_subject_lesson_topics
    12.	A board_grade_subject_lesson_topic belongs to a board_grade_subject_lesson and has many board_grade_subject_lesson_topic_concepts and board_grade_subject_topic_questions. For practice configuration, it inherits from its parent subject via: topic → lesson → subject → practice_configuration
    13.	A board_grade_subject_lesson_topic_question belongs to a board_grade_subject_lesson_topic
    14.	A practice_configuration can be referenced by board_grade_subject (type='Daily') or school_grade_exam_practice (type='Exam')
    15.	A group has many schools
    16.	A school belongs to a group and has many school_grades
    17.	A school_grade belongs to a board_grade and has many school_grade_academic_years and school_grade_exam_schedules
    18.	A school_grade_academic_year belongs to a school_grade, optionally references a board_grade_academic_year (for tracking source), and has many school_grade_academic_year_holidays and school_grade_exam_schedules
    19.	A school_grade_academic_year_holiday belongs to a school_grade_academic_year and optionally references a board_grade_academic_year_holiday (for tracking source)
    20.	A school_grade has many school_grade_exam_schedules
    21.	A school_grade_exam_schedule belongs to a school_grade, optionally belongs to a school_grade_academic_year, optionally references a board_grade_exam_schedule (for tracking source), and has many school_grade_exams
    22.	A school_grade belongs to a school and has many school_grade_subjects
    23.	A school_grade_subject belongs to a school_grade and board_grade_subject, has one teacher (via teacher_id), and has many school_grade_exams and school_grade_subject_teaching_schedules
    24.	A school_grade_subject_teaching_schedule belongs to a school_grade_subject, school_grade_academic_year (or board_grade_academic_year), board_grade_subject_lesson_topic, and optionally references a board_grade_subject_teaching_schedule (for tracking source)
    25.	A school_grade_exam belongs to a school_grade_subject and school_grade_exam_schedule
    26.	A school_grade_exam has many school_grade_exam_topics and school_grade_exam_practices
    27.	A school_exam_grade_exam_topic belongs to a school_grade_exam and school_grade_subject and board_grade_subject_lesson_topic and is mapped by a teacher (auth.users)
    28.	A school_grade_exam_practice belongs to a school_grade_exam, references one practice_configuration (type='Exam'), and has many school_grade_exam_practice_questions
    29.	A school_grade_exam_practice_question belongs to a school_grade_exam_practice and board_grade_subject_topic_question
    30.	A student has many student_topic_progress and student_topic_practice and student_exam_topic_progress and student_exam_progress and student_exam_practice
    31.	A student_topic_progress belongs to a student and board_grade_subject_lesson_topic
    32.	A student_topic_concept_progress belongs to a student and board_grade_subject_lesson_topic_concepts
    33.	A student_topic_revision_chat_messages belongs to a student and board_grade_subject_lesson_topic
    34.	A student_topic_practice belongs to a student and board_grade_subject_lesson_topic and has many student_topic_practice_answers
    35.	A student_topic_practice_answer belongs to a student and student_topic_practice and board_grade_subject_topic_question
    36.	A student_exam_topic_progress belongs to a student and school_grade_exam_topic
    37.	A student_exam_progress belongs to a student and school_grade_exam
    38.	A student_exam_practice belongs to a student and school_grade_exam_practice and has many student_exam_practice_answers
    39.	A student_exam_practice_answer belongs to a student and student_exam_practice and board_grade_subject_topic_question
    40.	A parent (auth.users with role parent) has many parent_student_invitations and many parent_student_links and many parent_strict_mode_settings
    41.	A parent_student_invitation belongs to a parent (auth.users)
    42.	A parent_student_link belongs to a parent and a student (auth.users) and optionally to a parent_student_invitation
    43.	A parent_strict_mode_settings belongs to a parent and a student (auth.users)
    44.	A student (auth.users) has many student_general_chat_threads and optionally one student_maturity_profile; a student can be linked by many parents via parent_student_link
    45.	A student_general_chat_thread belongs to a student and has many student_general_chat_messages
    46.	A student_general_chat_message belongs to a student_general_chat_thread
    47.	A student_maturity_profile belongs to a student (auth.users)
