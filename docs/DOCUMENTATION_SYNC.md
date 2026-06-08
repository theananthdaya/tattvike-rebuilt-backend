# Documentation Sync: Main Specs and Module Docs

The platform has **canonical documentation** that must stay in sync when new functionality (or new modules) are added. Module-specific documents provide detailed flows and design; the main docs remain the single source of truth for scope and structure.

## Canonical documents

| Document | Purpose |
|----------|--------|
| **docs/functional-spec.md** | High-level features and **all roles** (Setup, Transactions). Every role and major feature must be summarised here. |
| **docs/user-stories.md** | User stories for **all roles** with priority and acceptance criteria. Module features appear as stories with a **Source** pointing to the module doc. |
| **docs/datamodel.md** | All tables and relationships. Module schemas are either listed here or explicitly referenced (e.g. migration path). |

## Module documents

Modules can have their own detailed specs and journeys. Examples:

- **Guided AI Chat**: `docs/Tattvik Guided AI Chat.md` — student chat (intent discovery, scaffolding, authenticity score), parent role (linking, dashboard, strict mode). Parent journey: `docs/Parent/GUIDED_AI_CHAT_PARENT_JOURNEY.md`.
- **Student self-registration**: `docs/School Student/STUDENT_SELF_REGISTRATION.md` — required for parent linking.

When a **new module** or **new functionality** is added:

1. **functional-spec.md**  
   - Add or update the affected **role(s)** in Section 4 (Detailed Roles and Functionality).  
   - Add a short summary of the capability (e.g. “Guided AI Chat”, “Parent monitoring”).  
   - Add a line: *“See docs/&lt;Module&gt;.md for full specification.”*

2. **user-stories.md**  
   - Add user stories for the new capability. Reference the module doc in the Acceptance Criteria (e.g. `Source: docs/Tattvik Guided AI Chat.md`) or in a Source column if one is used.  
   - Ensures backlog and main spec stay aligned.

3. **datamodel.md**  
   - Add any new **tables** (or a subsection that references the migration) so the data model is complete in one place.  
   - Add **relationships** involving the new tables.

4. **Module doc**  
   - Keep the detailed module document (flows, UI, APIs) as the extended spec.  
   - Reference back to functional-spec for role context (e.g. “Parent is defined in functional-spec Section 4; this doc details the Parent journey.”).

## Checklist when adding new functionality

- [ ] **functional-spec.md**: Role/feature summary + “See docs/&lt;Module&gt;.md”.
- [ ] **user-stories.md**: New stories with **Source** = module doc.
- [ ] **datamodel.md**: New tables/relationships or clear reference to migration.
- [ ] **Module doc**: Detailed spec exists and references main spec where relevant.

This keeps the main documentation in sync with module-specific documents and avoids gaps (e.g. Parent role missing from functional-spec or user-stories).

---

## Recent sync (School Teacher Class Dashboard & nav)

- **functional-spec.md**: Teacher (School) — Class Dashboard and Student Dashboard drill-down marked as implemented; reference to CLASS_DASHBOARD_STUDENT_DIAGNOSTICS_SPEC.md; main nav noted (Class Dashboard, Exam Schedule in main; My Students and Student Progress removed from main nav).
- **datamodel.md**: Added section H2 — Daily Aggregation Tables (`daily_student_class_metrics`, `daily_class_dashboard_summary`) populated by pg_cron.
- **CLASS_DASHBOARD_STUDENT_DIAGNOSTICS_SPEC.md**: Acceptance criteria updated — Class Dashboard, Hotspots, Roster, Student Dashboard, and Breadcrumbs/Back marked done; Diagnostics (placeholder) and reminder/nudge/dismiss left unchecked; implementation note added.
- **user-stories.md**: Story #39 (School Teacher snapshot of class progress) — Acceptance criteria expanded to match implementation (Class Dashboard, Student Dashboard, daily aggregation, Diagnostics placeholder); Source added: docs/School Teacher/CLASS_DASHBOARD_STUDENT_DIAGNOSTICS_SPEC.md.

---

## User stories full review (sync with module docs)

- **Encoding fix**: Story 27 — "i don‚Äôt" corrected to "i don't".
- **Source references added** for stories with existing module docs:
  - **47** (Platform Admin copy academic year): Source: docs/Platform Admin/ACADEMIC_CALENDAR_USER_JOURNEY.md
  - **48, 49** (Platform Teacher teaching schedule views and access): Source: docs/Platform Teacher/TEACHING_SCHEDULE_USER_JOURNEY.md
  - **50, 51** (School Admin academic calendar override/revert): Source: docs/School Admin/ACADEMIC_CALENDAR_OVERRIDE_USER_JOURNEY.md
  - **52, 53** (School Teacher teaching schedule override/revert): Source: docs/School Teacher/TEACHING_SCHEDULE_OVERRIDE_USER_JOURNEY.md
  - **54** (Student conversational UI / Smart Learning Recommendations): Source: docs/School Student/CONVERSATIONAL_UI_PROPOSAL.md
- **Already had Source**: 27–31, 34–36, 39, 42–46, 55–60 (Guided AI Chat, Parent, Class Dashboard, etc.).
- **Story added**: **61** — Student self-registration (B2C and B2B2C) with Source: docs/School Student/STUDENT_SELF_REGISTRATION.md, so the module doc is represented in the backlog.
