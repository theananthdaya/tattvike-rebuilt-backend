# School Teacher - Teaching Schedule Override User Journey

## Overview
This document outlines the user journey for School Teacher to override and customize the board-grade teaching schedule for subjects they teach. This includes viewing the board template, creating a school override, modifying school-level teaching schedule, and reverting to board template.

---

## Journey: Teaching Schedule Override

### **Prerequisites**
Before a School Teacher can override the teaching schedule:
1. ✅ School teacher must be assigned to a subject (school_grade_subject with status 'in_use')
2. ✅ Board-grade teaching schedule must exist for the subject
3. ✅ Academic year must exist (school-level if overridden, otherwise board-level)

---

### **Step 1: Navigate to Teaching Schedule**
**User Action**: School Teacher navigates to Teaching Schedule page from dashboard
**System Response**: 
- Shows Teaching Schedule management page
- Displays list of assigned subjects (school_grade_subject with status 'in_use')
- For each subject shows:
  - Subject name and board-grade
  - Academic year name
  - Schedule status (Board Template, School Override, Not Available)
  - Total topics scheduled
- For subjects with board template:
  - Shows "View Board Schedule" button (read-only)
  - Shows "Override Schedule" button
- For subjects with school override:
  - Shows "School Override" indicator
  - Shows "View/Edit Schedule" button
  - Shows "Revert to Board Template" button

**UI**: `SchoolTeachingSchedulePage.tsx` (Expected)
**Status**: ❌ Not Implemented

---

### **Step 2: View Board Teaching Schedule**
**User Action**: School Teacher clicks "View Board Schedule" for a subject
**System Response**: 
- Opens Teaching Schedule view (read-only)
- Shows "Board Template" indicator (badge/icon)
- Displays board-grade teaching schedule:
  - Calendar view or list view (toggle available but read-only)
  - All topics with scheduled dates
  - Exam periods highlighted
  - Holidays marked
- Shows "Override Schedule" button
- No editing controls available

**UI**: `TeachingScheduleView.tsx` (Expected, read-only mode)
**Status**: ❌ Not Implemented

---

### **Step 3: Override Board Teaching Schedule**
**User Action**: School Teacher clicks "Override Schedule" button
**System Response**: 
- Shows confirmation dialog:
  - "This will create a copy of the board teaching schedule in your school tables. You can then customize it for your school's needs."
  - Lists what will be copied:
    - All topic schedules
    - All scheduled dates
- User confirms
- System creates:
  - `school_grade_subject_teaching_schedule` records for each topic (copies from board, links to originals via `board_grade_subject_teaching_schedule_id`)
- Shows success message
- Updates view to show "School Override" indicator
- Enables editing controls

**UI**: `OverrideTeachingScheduleDialog.tsx` (Expected)
**Backend**: `overrideTeachingScheduleForSchool()` service method
**Status**: ❌ Not Implemented

**Business Rules**:
- Override creates copies in school tables
- School tables reference board tables via foreign keys (for tracking source)
- Once overridden, system uses school-level data (fallback logic checks school first)

---

### **Step 4: View/Edit School Teaching Schedule**
**User Action**: School Teacher clicks "View/Edit Schedule" for a subject with school override
**System Response**: 
- Opens Teaching Schedule view with toggle between Calendar and List views
- Shows "School Override" indicator (badge/icon)
- Calendar view shows:
  - Month/week view toggle
  - Academic year timeline
  - Topics displayed as events on calendar
  - Each topic shows:
    - Topic title
    - Scheduled start and end dates
    - Duration (number of days)
  - Exam periods highlighted (from school academic calendar if overridden, otherwise board)
  - Holidays marked (from school academic calendar if overridden, otherwise board)
- List view shows:
  - Table/list of topics with columns:
    - Topic title
    - Scheduled start date (editable)
    - Scheduled end date (editable)
    - Duration (calculated)
    - Actions (edit, delete)
- Provides actions:
  - Drag topics to different dates (calendar view)
  - Edit dates inline (list view)
  - Delete topic from schedule
  - Add topic to schedule
  - Validate schedule
  - Save changes
  - Revert to Board Template

**UI**: `SchoolTeachingScheduleCalendar.tsx` (Expected) and `SchoolTeachingScheduleList.tsx` (Expected)
**Status**: ❌ Not Implemented

**Technical Notes**:
- Uses same calendar and list components as Platform Teacher, but for school-level data
- Both views stay synchronized
- Changes save to `school_grade_subject_teaching_schedule` table

---

### **Step 5: Modify School Teaching Schedule**
**User Action**: School Teacher drags topic to different date (calendar view) or edits dates (list view)
**System Response**: 
- Validates that new dates:
  - Fall within academic year (school-level if overridden, otherwise board-level)
  - Are not weekends
  - Are not holidays
  - Are not during exam periods
- Updates `school_grade_subject_teaching_schedule` record
- Updates both calendar and list views
- Shows unsaved changes indicator

**Backend**: `updateSchoolTeachingSchedule()` service method
**Status**: ❌ Not Implemented

---

### **Step 6: Save Schedule Changes**
**User Action**: School Teacher clicks "Save Changes" button
**System Response**: 
- Validates schedule before saving
- If validation passes:
  - Updates all modified `school_grade_subject_teaching_schedule` records
  - Records `updated_by` as current School Teacher
  - Updates `updated_at` timestamp
  - Shows success message
- If validation fails:
  - Shows validation errors
  - Prevents saving until issues resolved

**Backend**: `saveSchoolTeachingSchedule()` service method
**Status**: ❌ Not Implemented

---

### **Step 7: Add Topic to School Schedule**
**User Action**: School Teacher clicks "Add Topic" button
**System Response**: 
- Opens Add Topic dialog
- Shows list of topics from subject that are not yet scheduled
- Allows selecting topic(s)
- Allows selecting start date
- System calculates end date based on default duration
- Creates `school_grade_subject_teaching_schedule` record
- Updates calendar and list views

**UI**: `AddTopicToSchoolScheduleDialog.tsx` (Expected)
**Backend**: `addTopicToSchoolSchedule()` service method
**Status**: ❌ Not Implemented

---

### **Step 8: Delete Topic from School Schedule**
**User Action**: School Teacher clicks "Delete" on a scheduled topic
**System Response**: 
- Shows confirmation dialog
- Confirms deletion
- Deletes `school_grade_subject_teaching_schedule` record
- Updates calendar and list views
- Shows warning if topic was required

**Backend**: `deleteSchoolTeachingSchedule()` service method
**Status**: ❌ Not Implemented

---

### **Step 9: Revert to Board Template**
**User Action**: School Teacher clicks "Revert to Board Template" button
**System Response**: 
- Shows confirmation dialog:
  - "This will delete your school override and revert to using the board template. All your customizations will be lost."
  - Warning: "This action cannot be undone."
- User confirms
- System deletes:
  - All `school_grade_subject_teaching_schedule` records for the subject
- Shows success message
- Updates view to show board template (read-only)
- "Override Schedule" button becomes available again

**UI**: `RevertToBoardScheduleDialog.tsx` (Expected)
**Backend**: `revertToBoardTeachingSchedule()` service method
**Status**: ❌ Not Implemented

**Business Rules**:
- Revert deletes all school-level teaching schedule records
- System falls back to board-level teaching schedule
- Fallback logic: When fetching, checks school tables first, then board tables

---

## Fallback Logic

### **How System Determines Which Teaching Schedule to Use**
When fetching teaching schedule data for a school subject:
1. System checks `school_grade_subject_teaching_schedule` table first
2. If found, uses school-level schedule (shows "School Override" indicator)
3. If not found, falls back to `board_grade_subject_teaching_schedule` table (shows "Board Template" indicator)
4. Academic year, exams, and holidays follow same fallback logic (school first, then board)

---

## Daily Practice/Revision Lifecycle

### **How Teaching Schedule is Used for Student Progress**
The daily practice and revision lifecycle for smart learning recommendation and notifications is based on:
1. **Teacher marked as taught**: If teacher has marked a topic as taught, use that status
2. **Student marked as taught**: If teacher hasn't marked it, but student has, use that status
3. **Teaching schedule**: If neither have explicitly marked it as taught, use the teaching schedule for the topic:
   - Check school-level teaching schedule first (if overridden)
   - If not found, check board-level teaching schedule
   - Use scheduled dates to determine if topic should be taught/revised

---

## Error Handling Scenarios

### **Scenario 1: Override Already Exists**
**User Action**: School Teacher tries to override when override already exists
**System Response**: 
- Shows message: "School override already exists. Please edit the existing override or revert to board template first."
- Prevents duplicate override

---

### **Scenario 2: Topic Outside Academic Year**
**User Action**: School Teacher tries to schedule topic with dates outside academic year
**System Response**: 
- Shows validation error: "Topic dates must fall within academic year"
- Prevents saving until dates corrected

---

## UI Components Required

1. **SchoolTeachingSchedulePage.tsx** - Main page for school teaching schedules
2. **OverrideTeachingScheduleDialog.tsx** - Dialog for confirming override
3. **RevertToBoardScheduleDialog.tsx** - Dialog for confirming revert
4. **SchoolTeachingScheduleCalendar.tsx** - Calendar view component (editable)
5. **SchoolTeachingScheduleList.tsx** - List/table view component (editable)
6. **AddTopicToSchoolScheduleDialog.tsx** - Dialog for adding topic to schedule

---

## Integration Points

- **Board Teaching Schedule**: References board-grade teaching schedule as template
- **School Academic Calendar**: Uses school academic calendar (if overridden) or board calendar (if not) for validation
- **Student Dashboard**: Students see teaching schedule based on school override or board template
- **Topic Progress**: Teaching schedule is used for determining when topics should be taught/revised

---

## Success Criteria

✅ School Teacher can view board-grade teaching schedule (read-only)
✅ School Teacher can override board schedule (creates copy in school tables)
✅ School Teacher can modify school-level teaching schedule (calendar and list views)
✅ System shows clear indicator for "School Override" vs "Board Template"
✅ School Teacher can revert to board template (deletes school override)
✅ Fallback logic works correctly (checks school tables first, then board tables)
✅ Teaching schedule is used correctly in daily practice/revision lifecycle
✅ All CRUD operations work correctly for school-level teaching schedule
