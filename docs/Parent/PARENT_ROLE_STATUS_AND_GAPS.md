# Parent Role: Current Status and Specification Gaps

This document summarizes the current status of the parent role across specifications, documentation, and implementation, and recommends gaps to address for a complete parent experience.

**Sync with main docs:** Parent and Guided AI Chat are now reflected in `functional-spec.md`, `user-stories.md`, and `datamodel.md`. When adding or changing parent functionality, keep those in sync per `docs/DOCUMENTATION_SYNC.md`.

---

## 1. Sources Reviewed

| Source | Content relevant to parent |
|--------|----------------------------|
| `docs/functional-spec.md` | **Parent subsection** (Section 4.iv) – Registration and linking, dashboard (Chat + Learning monitoring), strict mode, weekly digest (planned). |
| `docs/user-stories.md` | **One story** – #45 (Parent, Low Priority): weekly digest. Additional parent stories may be added per DOCUMENTATION_SYNC. |
| `docs/datamodel.md` | Parent tables may be referenced in Guided AI Chat migration; add or reference in datamodel.md for single source of truth. |
| `docs/Tattvik Guided AI Chat.md` | **Parent role** – Parent Visibility (Integrity Dashboard), Parent Role Implementation (linking flow, UI), Strict Mode, schema extensions for parent tables. |
| `docs/Parent/GUIDED_AI_CHAT_PARENT_JOURNEY.md` | **Full parent journey** – Many steps now implemented (registration, login redirect, My Children, Chat Monitoring, strict mode, Child Dashboard). |
| `docs/School Student/STUDENT_SELF_REGISTRATION.md` | **Parent linking** – Prerequisite: student must register before parent can link; parent invitation flow and handling. |

---

## 2. Current Implementation Status

### 2.1 Implemented

| Area | Status | Notes |
|------|--------|------|
| **Role and types** | ✅ | `parent` in `UserRole`, UI/data models, `AppLayout`, `RoleSidebar`, `RoleBranding`, `RoleBottomNavigation`. |
| **Database** | ✅ | Migration `create_guided_ai_chat_tables.sql`: `parent_student_invitation`, `parent_student_link`, `parent_strict_mode_settings` with indexes and comments. |
| **Repositories** | ✅ | ParentStudentInvitation, ParentStudentLink, ParentStrictMode implementations. |
| **Data mappers** | ✅ | DB ↔ UI mappers for invitation, link, strict mode. |
| **parentService** | ✅ | `sendStudentInvitation`, `linkStudentWithCode`, `getLinkedStudents`, `unlinkStudent`, `getStrictModeSettings`, `toggleStrictMode`, `getAuthenticityDashboard`, `getStudentThreads`, `getChildDashboardMetrics`. Invitation email sent via Edge Function `send-parent-invitation-email` (Resend). |
| **Routes** | ✅ | `/parent`, `/parent/chat-monitoring`, `/parent/children`, `/parent/child/:studentId`, `/parent/thread-viewer/:threadId`, `/register/parent` in `App.tsx`. |
| **Pages** | ✅ | `ParentDashboardPage`, `ChatMonitoringPage`, `ParentChildrenPage` (My Children), `ParentChildDashboardPage`, `ThreadViewerPage`, `ParentRegistrationPage`. |
| **Strict mode in chat** | ✅ | Enforced in chat; toggle on Chat Monitoring (in-page dialog) and on My Children (per-child dialog). |
| **Post-login redirect** | ✅ | `RoleBasedRedirect` sends `parent` to `/parent`. |
| **Parent registration** | ✅ | `ParentRegistrationPage` at `/register/parent`; `complete-parent-registration` Edge Function creates profile with role `parent` (no approval). |
| **My Children page** | ✅ | `/parent/children`: list linked children, send invitation, enter linking code, unlink, strict mode per child. |
| **Child Dashboard** | ✅ | `/parent/child/:studentId`: combined learning view grouped by subject (same metrics as teacher student dashboard). |
| **Invitation email** | ✅ | Edge Function `send-parent-invitation-email` sends linking code to student email (Resend; requires `RESEND_API_KEY`). |

### 2.2 Not Implemented / Gaps

| Area | Status | Notes |
|------|--------|------|
| **Settings / Profile / Help** | ❌ | Sidebar/nav point to `/parent/settings`, `/parent/profile`, `/parent/help`; routes not defined → 404. Add pages or remove nav links. |
| **Low-integrity / notifications** | ❌ | Journey: parent notified when integrity score drops; no implementation. |
| **Weekly digest (user story #45)** | ❌ | Not implemented. |
| **DB enum** | ⚠️ | Ensure `user_role` includes `parent` (migration `migrations/add_parent_to_user_role_enum.sql`). |

---

## 3. Specification Gaps (Recommended for Parent)

The following are recommended to make the parent role coherent and implementable.

### 3.1 Functional specification (`docs/functional-spec.md`)

- **Add a "Parent" subsection under "4) Detailed Roles and Functionality"** (e.g. under Transactions or a new "Parent" block) that defines:
  - Parent registration and login.
  - Parent–student linking (invitation by email, code entry, optional student self-registration prerequisite).
  - Parent dashboard scope: linked students, Chat Mode monitoring (authenticity score, threads, strict mode), Learning Mode monitoring (subject/exam progress, recent activity).
  - Read-only access to linked students’ data; no edit/delete of student data.
  - Optional: weekly digest (progress, upcoming exams, areas needing attention) per user story #45.

### 3.2 Data model (`docs/datamodel.md`)

- **Add parent-related tables** (or a reference to the Guided AI Chat migration) so that `datamodel.md` is the single source of truth:
  - `parent_student_invitation` (parent_id, student_email, linking_code, expires_at, used_at, etc.)
  - `parent_student_link` (parent_id, student_id, invitation_id)
  - `parent_strict_mode_settings` (parent_id, student_id, enabled)
- **Document relationships**: parent ↔ profiles, parent_student_link ↔ student (auth.users/profiles).

### 3.3 User stories (`docs/user-stories.md`)

- **Add parent user stories** (beyond #45) for:
  - Parent registration and login.
  - Linking to a student (send invitation, enter code; handle "student not found").
  - Viewing dashboard with linked students and authenticity/learning summary.
  - Viewing Chat Mode monitoring (threads, authenticity score, read-only thread detail).
  - Toggling Strict Mode per student.
  - Viewing Learning Mode monitoring (subject progress, exam progress, recent activity).
  - Managing linked students (list, unlink, link new).
- **Keep #45** (weekly digest) and add acceptance criteria (channel: email/SMS/in-app, content, frequency).

### 3.4 Parent journey (`docs/Parent/GUIDED_AI_CHAT_PARENT_JOURNEY.md`)

- **Align status with implementation**: Mark implemented steps (e.g. Parent Dashboard, Chat Monitoring, Thread Viewer, backend linking and strict mode) as implemented; keep "To be implemented" only where no UI/flow exists.
- **Clarify**:
  - Where Strict Mode is toggled (e.g. from Chat Monitoring or from My Students).
  - Learning Mode tab content and data sources (reuse student dashboard APIs vs new parent APIs).
  - Notification channels and triggers (low integrity, weekly digest).

### 3.5 Student self-registration and linking

- **docs/School Student/STUDENT_SELF_REGISTRATION.md**: Already describes parent invitation and "student not found"; ensure it is referenced from the parent spec and that email template and code delivery (email to student) are specified.
- **Single place** for "how a parent links to a student" (prerequisites, steps, error messages) referenced by both parent and student docs.

### 3.6 Cross-cutting

- **Login and redirect**: Document that after login, parent role must redirect to `/parent` (and fix `RoleBasedRedirect`).
- **Navigation**: Either add routes for `/parent/students`, `/parent/settings`, `/parent/profile`, `/parent/help` or remove these from sidebar/bottom nav until those pages exist.
- **Email**: Specify and implement sending of invitation email (with linking code) to student; document in parent journey and student registration doc.

---

## 4. Summary Table

| Category | Status | Action |
|----------|--------|--------|
| **Functional spec** | Done | Parent subsection present (Section 4.iv). |
| **Datamodel** | Pending | Add or reference parent tables and `user_role` enum in datamodel.md. |
| **User stories** | Partial | #45 (weekly digest) exists; add more parent stories if desired. |
| **Post-login redirect** | Done | Parent redirects to `/parent`. |
| **Routes** | Done | `/parent/children`, `/parent/child/:studentId`, `/register/parent` implemented. Settings/Profile/Help still 404. |
| **Linking UI** | Done | My Children page: invitation form, linking code form, unlink, strict mode. |
| **Child Dashboard** | Done | Combined view by subject at `/parent/child/:studentId`. |
| **Invitation email** | Done | Edge Function + Resend; set `RESEND_API_KEY` for delivery. |
| **Weekly digest** | Not implemented | Implement when prioritized. |

---

## 5. References

- `docs/functional-spec.md` – Main product spec (Parent in Section 4.iv).
- `docs/user-stories.md` – User story #45 (Parent weekly digest).
- `docs/datamodel.md` – Core data model; add parent tables reference if needed.
- `docs/Tattvik Guided AI Chat.md` – Parent role, linking, UI, strict mode, schema.
- `docs/Parent/GUIDED_AI_CHAT_PARENT_JOURNEY.md` – Full parent journey.
- `docs/School Student/STUDENT_SELF_REGISTRATION.md` – Student registration and parent invitation handling.
- `migrations/create_guided_ai_chat_tables.sql` – Parent table definitions.
- `migrations/add_parent_to_user_role_enum.sql` – Add `parent` to `user_role` enum.
- `src/components/auth/RoleBasedRedirect.tsx` – Parent redirect to `/parent`.
- `src/App.tsx` – Parent routes.
- `src/services/parentService.ts` – Parent service API.
- `supabase/functions/send-parent-invitation-email/index.ts` – Invitation email (Resend).
- `supabase/functions/complete-parent-registration/index.ts` – Parent profile creation.
