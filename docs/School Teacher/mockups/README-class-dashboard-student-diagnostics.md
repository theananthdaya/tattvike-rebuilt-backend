# Class Dashboard → Student Dashboard → Diagnostics & Intervention (Mockup)

## Purpose

Interactive HTML mockup for the teacher flow with **three separate screens** and clear navigation:

1. **Class Dashboard** — Snapshot by class/subject; click KPI cards to see detail lists; click a student (hotspots or roster) to open their dashboard.
2. **Student Dashboard** — One student’s progress (learning + exam), recent activity, areas to focus; button to open Diagnostics.
3. **Student Diagnostics & Intervention** — Diagnostic summary and suggested actions (reminders, nudges, notes).

## How to use

1. Open **`class-dashboard-student-diagnostics-mockup.html`** in a browser (no server required).
2. **Screen 1 — Class Dashboard** (default, URL ends with `#class-dashboard`):
   - **Drill down from cards**: Click the **"Needs attention (5)"** or **"Exam at risk (2)"** KPI card to open a **detail panel** below with the list of students. Click a student in that list to go to their **Student Dashboard**.
   - **Hotspots**: Click a row (e.g. Emma Davis, Rahul K.) to go to that student’s **Student Dashboard**.
   - **Class roster**: Click any row to go to that student’s **Student Dashboard**.
   - Use **"Close"** in the detail panel to hide it and stay on Class Dashboard.
   - Sidebar: **"Class Dashboard"** link returns here from any screen.
3. **Screen 2 — Student Dashboard** (URL: `#student-emma`, `#student-rahul`, etc.):
   - **Breadcrumb**: "Class Dashboard > [Student name]". Click **Class Dashboard** to go back to Screen 1.
   - Click **"Diagnostics & intervention"** to go to **Screen 3** for this student.
4. **Screen 3 — Diagnostics & intervention** (URL: `#diagnostics-emma`, etc.):
   - **Breadcrumb**: "Class Dashboard > [Student name] > Diagnostics & intervention". Click **[Student name]** to go back to Student Dashboard; click **Class Dashboard** to go to Class Dashboard.
   - Use **"Back to student dashboard"** or **"Back to class dashboard"** at the bottom.

**Browser back/forward** works: each screen has its own hash (`#class-dashboard`, `#student-<id>`, `#diagnostics-<id>`).

## Design notes

- **Only one screen is visible at a time**; the main content area shows exactly one of the three screens.
- **Class Dashboard**: Breadcrumb "Class Dashboard — Grade 9 A · Chemistry", KPI cards (two are clickable and show a detail panel), hotspots list, class roster. All student links go to **Student Dashboard**.
- **Student Dashboard**: Breadcrumb, student header, learning progress, exam prep, recent activity, areas to focus, and **"Diagnostics & intervention"** button.
- **Diagnostics**: Breadcrumb, diagnostic summary, suggested actions, and back links.

## Related docs

- Functional spec: **Teacher** — "View a consolidated dashboard of a class by subject… highlight any hot spots… Drill down into a dashboard for an individual students" (docs/functional-spec.md).
- User story #39 (Phase 2): "Snapshot of class progress so that i can identify students needing attention."
- Detailed feature spec: **docs/School Teacher/CLASS_DASHBOARD_STUDENT_DIAGNOSTICS_SPEC.md** (when created).
