# School Admin - Academic Calendar Override User Journey

## Overview
This document outlines the user journey for School Admin to override and customize the board-grade academic calendar for their school. This includes viewing the board template, creating a school override, modifying school-level calendar, and reverting to board template.

---

## Journey: Academic Calendar Override

### **Prerequisites**
Before a School Admin can override the academic calendar:
1. ✅ School must be onboarded and active
2. ✅ School grade must be configured
3. ✅ Board-grade academic calendar must exist (as template)

---

### **Step 1: Navigate to Academic Calendar**
**User Action**: School Admin navigates to Academic Calendar page from dashboard
**System Response**: 
- Shows Academic Calendar management page
- Displays board-grade academic calendar (read-only, labeled as "Board Template")
- Shows:
  - Academic year name, start date, end date
  - List of exam schedules
  - List of holidays
- Shows "Override Calendar" button
- If already overridden, shows "School Override" indicator and "Revert to Board Template" button

**UI**: `SchoolAcademicCalendarPage.tsx` (Expected)
**Status**: ❌ Not Implemented

---

### **Step 2: Override Board Calendar**
**User Action**: School Admin clicks "Override Calendar" button
**System Response**: 
- Shows confirmation dialog:
  - "This will create a copy of the board calendar in your school tables. You can then customize it for your school's needs."
  - Lists what will be copied:
    - Academic year details
    - All exam schedules
    - All holidays
- User confirms
- System creates:
  - `school_grade_academic_year` record (copies from board, links to original via `board_grade_academic_year_id`)
  - `school_grade_exam_schedule` records (copies all exams, links to originals via `board_grade_exam_schedule_id`)
  - `school_grade_academic_year_holiday` records (copies all holidays, links to originals via `board_grade_academic_year_holiday_id`)
- Shows success message
- Updates view to show "School Override" indicator
- Enables editing controls

**UI**: `OverrideCalendarDialog.tsx` (Expected)
**Backend**: `overrideAcademicCalendarForSchool()` service method
**Status**: ❌ Not Implemented

**Business Rules**:
- Override creates copies in school tables
- School tables reference board tables via foreign keys (for tracking source)
- Once overridden, system uses school-level data (fallback logic checks school first)

---

### **Step 3: View School Override Calendar**
**User Action**: After override, School Admin views the calendar
**System Response**: 
- Shows "School Override" indicator (badge/icon)
- Displays school-level academic calendar
- Shows calendar visualization with:
  - Academic year timeline
  - School exam periods highlighted
  - School holidays marked
  - Board template dates shown in lighter color (for reference)
- Provides actions:
  - Edit Academic Year
  - Add/Edit/Delete Exam Schedules
  - Add/Edit/Delete Holidays
  - Revert to Board Template

**UI**: `SchoolAcademicCalendarView.tsx` (Expected)
**Status**: ❌ Not Implemented

---

### **Step 4: Edit School Academic Year**
**User Action**: School Admin clicks "Edit Academic Year" button
**System Response**: 
- Opens Edit Academic Year dialog
- Pre-fills with school academic year data
- Allows editing:
  - Academic Year Name
  - Start Date
  - End Date
- Validates changes
- Updates `school_grade_academic_year` record
- Updates calendar view

**UI**: `EditSchoolAcademicYearDialog.tsx` (Expected)
**Backend**: `updateSchoolAcademicYear()` service method
**Status**: ❌ Not Implemented

---

### **Step 5: Add/Edit School Exam Schedule**
**User Action**: School Admin clicks "Add Exam Schedule" or "Edit" on existing exam
**System Response**: 
- Opens Add/Edit Exam Schedule dialog
- Fields:
  - Exam Name (required)
  - Start Date (required)
  - End Date (required)
- Validates that exam dates fall within school academic year
- Creates or updates `school_grade_exam_schedule` record
- Updates calendar view

**UI**: `SchoolExamScheduleDialog.tsx` (Expected)
**Backend**: `createSchoolExamSchedule()` or `updateSchoolExamSchedule()` service methods
**Status**: ❌ Not Implemented

---

### **Step 6: Add/Edit School Holiday**
**User Action**: School Admin clicks "Add Holiday" or "Edit" on existing holiday
**System Response**: 
- Opens Add/Edit Holiday dialog
- Fields:
  - Holiday Name (required)
  - Start Date (required)
  - End Date (required)
- Validates that holiday dates fall within school academic year
- Creates or updates `school_grade_academic_year_holiday` record
- Updates calendar view

**UI**: `SchoolHolidayDialog.tsx` (Expected)
**Backend**: `createSchoolHoliday()` or `updateSchoolHoliday()` service methods
**Status**: ❌ Not Implemented

---

### **Step 7: Delete School Exam Schedule or Holiday**
**User Action**: School Admin clicks "Delete" on exam schedule or holiday
**System Response**: 
- Shows confirmation dialog
- Confirms deletion
- Deletes record from school tables
- Updates calendar view

**Backend**: `deleteSchoolExamSchedule()` or `deleteSchoolHoliday()` service methods
**Status**: ❌ Not Implemented

---

### **Step 8: Revert to Board Template**
**User Action**: School Admin clicks "Revert to Board Template" button
**System Response**: 
- Shows confirmation dialog:
  - "This will delete your school override and revert to using the board template. All your customizations will be lost."
  - Warning: "This action cannot be undone."
- User confirms
- System deletes:
  - All `school_grade_academic_year_holiday` records
  - All `school_grade_exam_schedule` records
  - `school_grade_academic_year` record
- Shows success message
- Updates view to show board template (read-only)
- "Override Calendar" button becomes available again

**UI**: `RevertToBoardCalendarDialog.tsx` (Expected)
**Backend**: `revertToBoardAcademicCalendar()` service method
**Status**: ❌ Not Implemented

**Business Rules**:
- Revert deletes all school-level records
- System falls back to board-level calendar
- Fallback logic: When fetching, checks school tables first, then board tables

---

## Fallback Logic

### **How System Determines Which Calendar to Use**
When fetching academic calendar data for a school:
1. System checks `school_grade_academic_year` table first
2. If found, uses school-level calendar (shows "School Override" indicator)
3. If not found, falls back to `board_grade_academic_year` table (shows "Board Template" indicator)
4. Same logic applies to exam schedules and holidays

---

## Error Handling Scenarios

### **Scenario 1: Override Already Exists**
**User Action**: School Admin tries to override when override already exists
**System Response**: 
- Shows message: "School override already exists. Please edit the existing override or revert to board template first."
- Prevents duplicate override

---

### **Scenario 2: Exam Outside Academic Year**
**User Action**: School Admin tries to create exam schedule with dates outside school academic year
**System Response**: 
- Shows validation error: "Exam dates must fall within school academic year"
- Prevents saving until dates corrected

---

## UI Components Required

1. **SchoolAcademicCalendarPage.tsx** - Main page for school academic calendar
2. **OverrideCalendarDialog.tsx** - Dialog for confirming override
3. **RevertToBoardCalendarDialog.tsx** - Dialog for confirming revert
4. **SchoolAcademicCalendarView.tsx** - Calendar visualization component
5. **EditSchoolAcademicYearDialog.tsx** - Dialog for editing school academic year
6. **SchoolExamScheduleDialog.tsx** - Dialog for adding/editing school exam schedules
7. **SchoolHolidayDialog.tsx** - Dialog for adding/editing school holidays

---

## Integration Points

- **Board Calendar**: References board-grade academic calendar as template
- **Teaching Schedule**: School teachers use school academic calendar (if overridden) or board calendar (if not) for teaching schedules
- **Student Dashboard**: Students see academic calendar based on school override or board template

---

## Success Criteria

✅ School Admin can view board-grade academic calendar (read-only)
✅ School Admin can override board calendar (creates copy in school tables)
✅ School Admin can modify school-level academic year, exam schedules, and holidays
✅ System shows clear indicator for "School Override" vs "Board Template"
✅ School Admin can revert to board template (deletes school override)
✅ Fallback logic works correctly (checks school tables first, then board tables)
✅ All CRUD operations work correctly for school-level calendar
