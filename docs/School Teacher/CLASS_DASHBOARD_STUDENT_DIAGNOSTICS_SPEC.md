# Class Dashboard, Student Dashboard & Student Diagnostics — Functional Specification

**Audience**: Product / Engineering review  
**Status**: Draft for review  
**Related mockup**: [docs/School Teacher/mockups/class-dashboard-student-diagnostics-mockup.html](../School%20Teacher/mockups/class-dashboard-student-diagnostics-mockup.html)

---

## 1. Overview

Teachers need to:

1. See a **class-level snapshot** by subject/class with **hotspots** (e.g. students falling behind, exam at risk).
2. **Drill down** to an **individual student dashboard** to see progress, recent activity, and weak areas.
3. Use **student diagnostics and intervention** to see a concise summary and **take actions** (reminders, nudges, notes) for that student.

This spec describes the behaviour and scope for these three areas and how they connect.

---

## 2. Class Dashboard

### 2.1 Purpose

- Give the teacher a **consolidated view of one class for one subject** (or one grade-section).
- Surface **hotspots** that need focus or follow-up (e.g. students behind on revision, exam at risk).
- Provide a **class roster** with key metrics and a clear way to **open a student’s dashboard**.

### 2.2 Scope

- **Context selector**: Teacher selects **class/subject** (e.g. Grade 9 A — Chemistry). Data is scoped to the teacher’s assigned subjects and sections.
- **KPI cards** (class-level, for selected context):
  - Total students in that class/subject.
  - Average learning progress (e.g. % of taught topics revised/practiced).
  - **Needs attention**: Count of students meeting “needs attention” rules (e.g. behind on revision, low progress).
  - **Exam at risk**: Count of students with upcoming exam and insufficient exam practice (e.g. 0/2 or 1/2 practices with exam within N days).
- **Hotspots panel**:
  - List of students that need focus, with short reason (e.g. “5 topics taught but not revised; exam in 12 days”, “0/2 exam practices; Term 1 in 10 days”).
  - Each hotspot is **clickable** and opens the **Student Dashboard** for that student.
- **Class roster table**:
  - Columns: Student name, Learning progress (e.g. Taught X/Y, Revised Z), Exam prep (e.g. Term 1: 1/2 practices), Status (e.g. On track / In progress / Needs attention).
  - **Row click or “View”** opens the **Student Dashboard** for that student.
- Optional: search/filter by student name (future).

### 2.3 Data and rules (to be aligned with backend)

- **Needs attention**: Definition TBD (e.g. progress &lt; threshold, or topics taught but not revised beyond 7 days, or similar).
- **Exam at risk**: e.g. exam in next 14 days and exam practices completed &lt; 1 (or &lt; 2).
- KPIs and roster data come from existing progress and teaching schedule data (topics taught, revised, practiced; exam dates and exam practice completion).

---

## 3. Student Dashboard (teacher view)

### 3.1 Purpose

- Show **one student’s** progress and activity for the **selected subject/class** (or all subjects the teacher teaches that student, if we support multi-subject later).
- Enable the teacher to **decide** whether to open **Diagnostics & intervention** for that student.

### 3.2 Scope

- **Entry**: From Class Dashboard only (hotspot or roster).
- **Breadcrumb**: Class Dashboard → &lt;Student name&gt;. “Class Dashboard” returns to Class Dashboard.
- **Header**: Student name, grade/section, subject; optional avatar/initials.
- **Subject learning progress** (for the selected subject):
  - Taught: X / Y topics.
  - Daily revision done: Z / X (of taught topics).
  - Practiced (e.g. 2 per topic): count or proportion.
- **Exam preparation** (for relevant exams):
  - Per exam: name, date, revision progress (e.g. revised M/N topics), practice progress (e.g. 1/2 or 2/2).
- **Recent activity**: Last few events (e.g. “Revised topic X”, “Completed practice”, “Last login”). Source TBD (activity log or progress events).
- **Areas to focus**: Short list of issues (e.g. “5 topics taught but not revised”, “Term 1 exam practice not started”, “Lesson 4 — low practice score”). Can be derived from same rules as hotspots + per-topic/per-lesson data.
- **Primary CTA**: **“Diagnostics & intervention”** button → opens **Student Diagnostics & Intervention** for this student.

### 3.3 Data and rules

- Reuse same progress and schedule data as Class Dashboard, filtered by student.
- “Areas to focus” can reuse hotspot rules plus any per-topic/per-lesson metrics we expose.

---

## 4. Student Diagnostics & Intervention

### 4.1 Purpose

- Summarise **why** a student is at risk or needs attention.
- Suggest **concrete actions** the teacher can take (send reminder, send nudge, add note).
- Record that an action was taken or dismissed so the teacher can track follow-up.

### 4.2 Scope

- **Entry**: From Student Dashboard only (“Diagnostics & intervention”).
- **Breadcrumb**: Class Dashboard → &lt;Student name&gt; → Diagnostics & intervention.
- **Diagnostic summary** (read-only):
  - Topics taught but not revised (count; optional: “beyond 7-day window” count).
  - Exam practice status (e.g. Term 1: 0/2) and exam date.
  - Daily revision rate (e.g. X of Y taught topics revised).
  - Lesson practice completion (e.g. number of topics with 2/2 practices).
- **Suggested actions** (list of cards):
  - Each card: short title, short description, and one or more actions.
  - **Actions** (examples; exact list TBD):
    - **Send reminder** — e.g. in-app reminder to revise specific overdue topics.
    - **Send nudge** — e.g. in-app nudge to start exam practice.
    - **Add note** — teacher-only note for parent meeting or follow-up (stored per student; no automatic send).
  - **Dismiss** (optional): Mark suggestion as dismissed so it doesn’t clutter the list (e.g. “already spoke to student”). Dismissal can be per suggestion and optionally time-bound.
- **Navigation**: “Back to student dashboard” and “Back to class dashboard”.

### 4.3 Behaviour of actions (high level)

- **Send reminder / Send nudge**: Trigger an in-app notification (or future channel) to the **student** with a predefined or configurable message. Backend to support: target student, type (reminder/nudge), optional context (e.g. topic IDs, exam ID). No teacher-written free text in v1 if we want to avoid moderation; otherwise short message optional.
- **Add note**: Save a teacher note against the student (and optionally subject/date). Shown in a “Teacher notes” section on Student Dashboard or Diagnostics later. Not sent to parent unless we add a separate “Share with parent” flow later.

### 4.4 Data and rules

- Diagnostic summary: same as Student Dashboard “areas to focus”, expressed as counts and rates.
- Suggested actions: generated from rules (e.g. “if topics taught but not revised beyond 7 days → suggest Send reminder”; “if exam in N days and exam practices &lt; 2 → suggest Send nudge”). Dismissal state stored per teacher–student–suggestion (or similar).

---

## 5. Navigation summary

| From                | To                          | Trigger                          |
|---------------------|-----------------------------|----------------------------------|
| Class Dashboard     | Student Dashboard           | Click hotspot or roster row/View |
| Student Dashboard   | Class Dashboard             | Breadcrumb “Class Dashboard”     |
| Student Dashboard   | Student Diagnostics         | Button “Diagnostics & intervention” |
| Student Diagnostics | Student Dashboard           | “Back to student dashboard”     |
| Student Diagnostics | Class Dashboard             | “Back to class dashboard” or breadcrumb |

---

## 6. Out of scope (for this spec)

- Teacher “chat with AI” for pre-class prep (separate feature).
- Viewing or grading **practice papers** completed by students (separate feature).
- Parent-facing communication (e.g. sharing notes or alerts) — may be Phase 2.
- Notifications **to the teacher** when students haven’t revised (separate user story #43); this spec focuses on teacher-initiated drill-down and actions.
- Exact thresholds (e.g. “7 days”, “exam in 14 days”) and notification channel (in-app only vs email) — to be confirmed with product.

---

## 7. Acceptance criteria (summary)

- [x] Teacher can open Class Dashboard and select class/subject; KPIs and roster load for that context.
- [x] Hotspots list shows students needing attention with a short reason; clicking opens Student Dashboard.
- [x] Class roster shows learning and exam metrics per student; clicking row or “View” opens Student Dashboard.
- [x] Student Dashboard shows learning progress, exam prep, recent activity, and areas to focus for the selected student.
- [ ] “Diagnostics & intervention” opens Diagnostics with summary and suggested actions (placeholder page in place; full flow TBD).
- [ ] Teacher can Send reminder / Send nudge (student receives in-app notification); can Add note (stored, not sent).
- [ ] Teacher can Dismiss a suggestion (state persisted).
- [x] Breadcrumbs and Back buttons support the navigation flow above.

**Implementation note:** Class Dashboard and Student Dashboard are implemented. Data is from daily aggregation (pg_cron job `refresh_class_dashboard_daily()`). Diagnostics & intervention is a placeholder; reminder/nudge/note and dismiss are not yet implemented.

---

## 8. References

- docs/functional-spec.md — Teacher: “View a consolidated dashboard of a class by subject… highlight any hot spots… Drill down into a dashboard for an individual students.”
- docs/user-stories.md — #39 (Phase 2): Teacher snapshot of class progress and identify students needing attention.
- Mockup: docs/School Teacher/mockups/class-dashboard-student-diagnostics-mockup.html
