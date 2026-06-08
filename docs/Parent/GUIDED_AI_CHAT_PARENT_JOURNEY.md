# Parent - Guided AI Chat & Student Monitoring User Journey

## Overview
This document outlines the complete user journey for a Parent monitoring their child's activity in both Chat Mode and Learning Mode, including registration, student linking, integrity monitoring, and intervention controls.

---

## Journey Map: Complete Parent Workflow

### **Prerequisites**
Before a Parent can monitor their child:
1. ✅ Parent account exists (new "parent" role)
2. ✅ Parent has registered and logged in
3. ✅ Parent has linked to student(s) using student ID/code

---

## **Journey 1: Parent Registration & Student Linking**

### **Step 1.1: Parent Registration**
**User Action**: Parent visits registration page
**System Response**: 
- Shows registration form
- Fields: Email, Password, First Name, Last Name
- Role automatically set to "parent"
- Creates parent account

**UI**: `ParentRegistrationPage.tsx` at `/register/parent`; complete-registration flow with `complete-parent-registration` Edge Function.
**Status**: ✅ Implemented

---

### **Step 1.2: Parent Login**
**User Action**: Parent logs into the platform
**System Response**: 
- Redirects to Parent Dashboard
- Checks if parent has linked students
- If no children linked, shows linking prompt
- If children linked, shows dashboard with child cards

**UI**: `ParentDashboardPage.tsx`; `RoleBasedRedirect` sends parent to `/parent`.
**Status**: ✅ Implemented

---

### **Step 1.3: Send Student Invitation**
**User Action**: Parent clicks "Link Child" or "Send invitation" on My Children page
**System Response**: 
- Shows invitation form (student email)
- Parent enters child's email and clicks "Send invitation"

**UI**: `ParentChildrenPage.tsx` at `/parent/children` (Send invitation to child's email form).
**Status**: ✅ Implemented

**User Action**: Parent submits invitation form
**System Response**: 
- Validates email format; checks student exists and role is student
- Generates unique 6-digit linking code; stores invitation; calls Edge Function to send email (Resend)
- Success: "Invitation sent. The linking code was sent to the student's email."
- If student not found: "Student not found. Please ask the student to register first."

**Backend**: `parentService.sendStudentInvitation()`; `send-parent-invitation-email` Edge Function.
**Status**: ✅ Implemented

---

### **Step 1.4: Enter Linking Code**
**User Action**: Parent receives email with linking code (or checks email)
**System Response**: 
- Parent sees "Or enter linking code" form on My Children page
- 6-digit code input; parent enters code and clicks "Link with code"

**UI**: `ParentChildrenPage.tsx` (Enter linking code form).
**Status**: ✅ Implemented

**User Action**: Parent submits linking code
**System Response**: 
- Validates code, expiry, and parent ownership; creates link; marks invitation used
- Success: "Child linked. You can now monitor this child's activity."

**Backend**: `parentService.linkStudentWithCode()`
**Status**: ✅ Implemented

**Error Handling**:
- Invalid code: "Invalid code. Please check and try again."
- Expired code: "Code has expired. Please send a new invitation."
- Code already used: "This code has already been used."

---

## **Journey 2: Parent Dashboard - Overview**

### **Step 2.1: View Parent Dashboard**
**User Action**: Parent accesses dashboard after login
**System Response**: 
- Shows Parent Dashboard with linked children cards and quick actions (Chat Monitoring, Manage Children)
- Each child card: Child dashboard and Chat monitoring buttons

**UI**: `ParentDashboardPage.tsx` at `/parent`.
**Status**: ✅ Implemented

---

### **Step 2.2: Select Student (Multiple Children)**
**User Action**: Parent has multiple linked students, selects one from dropdown
**System Response**: 
- Updates all views to show selected student's data
- Refreshes integrity scores
- Updates thread list
- Updates learning progress

**UI**: Student selector component
**Status**: ⏳ To be implemented

---

## **Journey 3: Chat Mode Monitoring**

### **Step 3.1: View Integrity Dashboard**
**User Action**: Parent clicks "Chat Mode Monitoring" tab
**System Response**: 
- Displays integrity score visualization (0-100%)
- Shows score trend (if historical data available)
- Color coding:
  - Green (80-100%): Good engagement
  - Yellow (50-79%): Moderate engagement
  - Red (0-49%): Low engagement, intervention needed
- Shows thread list with integrity scores

**UI**: `AuthenticityDashboard` on `ChatMonitoringPage` at `/parent/chat-monitoring`.
**Status**: ✅ Implemented

---

### **Step 3.2: View Thread List**
**User Action**: Parent views thread list
**System Response**: 
- Displays all student's chat threads
- Shows for each thread:
  - Thread title
  - Integrity score
  - Last message timestamp
  - Message count
- Allows clicking to view thread details (read-only)

**UI**: Thread list component
**Status**: ⏳ To be implemented

---

### **Step 3.3: View Thread Details (Read-Only)**
**User Action**: Parent clicks on a thread
**System Response**: 
- Opens thread viewer (read-only)
- Displays all messages in conversation
- Shows checkpoint indicators
- Highlights integrity flags (if any)
- Shows metadata (mode, scaffolding stage, etc.)
- No editing capabilities

**UI**: `ThreadViewerPage` at `/parent/thread-viewer/:threadId`.
**Status**: ✅ Implemented

---

### **Step 3.4: Enable Strict Mode**
**User Action**: Parent sees low integrity score (< 50%) and clicks "Enable Strict Mode"
**System Response**: 
- Shows confirmation dialog
- Explains what strict mode does:
  - Shorter AI responses (max 100 words)
  - More frequent checkpoints (every 2-3 messages)
  - Stricter refusal of bulk requests
- Parent confirms
- Updates `parent_strict_mode_settings` table
- Strict mode takes effect immediately for new conversations

**UI**: Strict mode toggle with confirmation on Chat Monitoring (in-page) and My Children (per-child dialog).
**Backend**: `parentService.toggleStrictMode()`
**Status**: ✅ Implemented

---

### **Step 3.5: Disable Strict Mode**
**User Action**: Parent sees improved integrity score and clicks "Disable Strict Mode"
**System Response**: 
- Shows confirmation dialog
- Parent confirms
- Updates settings
- Strict mode disabled for new conversations

**UI**: Strict mode toggle (same as above).
**Backend**: `parentService.toggleStrictMode()`
**Status**: ✅ Implemented

---

## **Journey 4: Learning Mode Monitoring (Child Dashboard)**

### **Step 4.1: View Learning Progress**
**User Action**: Parent opens a child's "Child dashboard" from Dashboard or My Children
**System Response**: 
- Displays learning progress overview
- Shows sections:
  1. **Subject Progress**: Progress across all subjects
  2. **Exam Progress**: Upcoming exam preparation status
  3. **Recent Activity**: Recent learning activities
- Uses same metrics as teacher student dashboard (subject learning progress, exam preparation, areas to focus).

**UI**: `ParentChildDashboardPage` at `/parent/child/:studentId` (combined view grouped by subject).
**Status**: ✅ Implemented

---

### **Step 4.2: View Subject Progress**
**User Action**: Parent views subject progress on Child dashboard
**System Response**: 
- Shows one block per subject (subject name, progress bars: taught / revised / practiced, exam prep, areas to focus).

**UI**: `SubjectMetricsBlock` on `ParentChildDashboardPage`.
**Status**: ✅ Implemented

---

### **Step 4.3: View Exam Progress**
**User Action**: Parent views exam progress section
**System Response**: 
- Shows upcoming exams
- For each exam:
  - Exam name and date
  - Subject
  - Topics revised status
  - Practice attempts
  - Overall readiness indicator
- Highlights exams that need attention

**UI**: Exam progress component
**Status**: ⏳ To be implemented

---

### **Step 4.4: View Recent Activity**
**User Action**: Parent views recent activity section
**System Response**: 
- Shows chronological list of recent activities:
  - Topics revised
  - Practice sessions completed
  - Exams taken
  - Achievements unlocked
- Timestamp for each activity
- Links to relevant content

**UI**: Recent activity component
**Status**: ⏳ To be implemented

---

## **Journey 5: Parent Settings & Preferences**

### **Step 5.1: Manage Linked Students**
**User Action**: Parent clicks "Manage Students" in settings
**System Response**: 
- Shows list of all linked students
- For each student:
  - Student name
  - Student ID/code
  - Link date
  - "Unlink" button (with confirmation)
- "Link New Student" button

**UI**: Student management component
**Status**: ⏳ To be implemented

---

### **Step 5.2: Unlink Student**
**User Action**: Parent clicks "Unlink" for a student
**System Response**: 
- Shows confirmation dialog:
  - "Are you sure you want to unlink [Student Name]?"
  - "You will no longer be able to monitor their progress."
- Parent confirms
- Removes link from database
- Updates dashboard

**UI**: Confirmation dialog
**Backend**: `parentService.unlinkStudent()`
**Status**: ⏳ To be implemented

---

### **Step 5.3: Link Additional Student**
**User Action**: Parent clicks "Link New Student"
**System Response**: 
- Shows student invitation form
- Parent enters student email
- System sends invitation with code
- Parent enters code to complete linking
- Shows success message
- Updates student list

**UI**: Student invitation form (same as Step 1.3)
**Backend**: `parentService.sendStudentInvitation()`, `parentService.linkStudentWithCode()`
**Status**: ⏳ To be implemented

---

## **Journey 6: Notifications & Alerts**

### **Step 6.1: Low Integrity Score Alert**
**User Action**: Student's integrity score drops below threshold (e.g., 50%)
**System Response**: 
- Parent receives notification (if enabled)
- Dashboard shows alert banner
- Suggests enabling strict mode
- Highlights affected threads

**UI**: Alert/notification system
**Status**: ⏳ To be implemented

---

### **Step 6.2: Strict Mode Reminder**
**User Action**: Strict mode enabled, but score continues to drop
**System Response**: 
- Shows additional alert
- Suggests reviewing thread details
- May suggest contacting teacher/school

**UI**: Alert system
**Status**: ⏳ To be implemented

---

## Technical Notes

### Parent-Student Relationship
- **One-to-Many**: One parent can link to multiple students
- **Many-to-One**: Multiple parents can link to the same student (e.g., both parents)
- **Storage**: `parent_student_link` table with `parent_id` and `student_id`

### Strict Mode Application
- **Scope**: Applied per student (not globally)
- **Effect**: Only affects new conversations started after strict mode is enabled
- **Storage**: `parent_strict_mode_settings` table
- **Default**: Strict mode is disabled

### Read-Only Access
- Parents can **view** all student data (Chat and Learning)
- Parents **cannot**:
  - Edit student responses
  - Delete threads or messages
  - Modify student progress
  - Access student account settings

### Data Privacy
- Parents only see data for linked students
- RLS policies enforce access control
- Student can unlink parent (if feature enabled)

---

## Status Legend
- ✅ Implemented
- ⏳ To be implemented
- ⚠️ Partially implemented

