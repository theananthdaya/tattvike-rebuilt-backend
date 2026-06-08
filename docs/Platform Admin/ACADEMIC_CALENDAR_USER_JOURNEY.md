# Platform Admin - Academic Calendar Management User Journey

## Overview
This document outlines the user journey for Platform Admin to manage academic calendars for board-grades. This includes creating academic years, defining exam schedules, and specifying holidays.

---

## Journey: Academic Calendar Management

### **Step 1: Navigate to Academic Calendar**
**User Action**: Platform Admin clicks "Academic Calendar" card from dashboard or navigates to Academic Calendar page
**System Response**: 
- Shows Academic Calendar management page
- Displays list of academic years by board-grade
- Each academic year shows:
  - Board and grade
  - Academic year name (e.g., "2025-2026")
  - Start date and end date
  - Number of exams scheduled
  - Number of holidays defined
- Provides "Create Academic Year" button

**UI**: `AcademicYearPage.tsx` (Expected)
**Status**: ❌ Not Implemented

---

### **Step 2: Create Academic Year**
**User Action**: Platform Admin clicks "Create Academic Year" button
**System Response**: 
- Opens Create Academic Year dialog
- Fields:
  - Board (required) - Select from available boards
  - Grade (required) - Select from board's grades
  - Academic Year Name (required) - e.g., "2025-2026"
  - Start Date (required) - Academic year start date (e.g., June 4, 2025)
  - End Date (required) - Academic year end date (e.g., March 31, 2026)
- Validates that end date is after start date
- Validates that academic year spans reasonable duration (e.g., 9-12 months)
- Creates `board_grade_academic_year` record
- Saves to database
- Shows success message
- Updates academic year list

**UI**: `CreateAcademicYearDialog.tsx` (Expected)
**Backend**: `createAcademicYear()` service method
**Status**: ❌ Not Implemented

**Business Rules**:
- Assumes 5-day work week (Monday-Friday)
- Academic year must be unique per board-grade
- System validates date ranges

---

### **Step 2a: Copy Academic Year**
**User Action**: Platform Admin clicks "Copy Academic Year" button on an existing academic year
**System Response**: 
- Opens Copy Academic Year dialog
- Fields:
  - Source Academic Year (pre-selected) - The academic year to copy from
  - Target Board (required) - Select from available boards
  - Target Grade (required) - Select from target board's grades
  - New Academic Year Name (required) - e.g., "2026-2027"
- Shows preview of what will be copied:
  - Academic year details (name, dates)
  - Number of exam schedules
  - Number of holidays
- Validates that new name is unique for target board-grade
- Creates new `board_grade_academic_year` record
- Copies all `board_grade_exam_schedule` records (updates board_grade_id and academic_year_id)
- Copies all `board_grade_academic_year_holiday` records (updates board_grade_academic_year_id)
- Saves to database
- Shows success message with summary of copied items
- Updates academic year list

**UI**: `CopyAcademicYearDialog.tsx` (Expected)
**Backend**: `copyAcademicYear()` service method
**Status**: ❌ Not Implemented

**Business Rules**:
- Only copies academic year, exam schedules, and holidays
- Does NOT copy teaching schedules (those are subject-specific)
- New academic year name must be unique for target board-grade
- All copied records maintain their original dates and names

---

### **Step 3: View Academic Calendar**
**User Action**: Platform Admin clicks on an academic year to view details
**System Response**: 
- Opens Academic Calendar View
- Shows calendar visualization with:
  - Academic year timeline (start to end date)
  - Exam periods highlighted
  - Holidays marked
  - Teaching days (excluding weekends and holidays)
- Displays list of exams scheduled
- Displays list of holidays
- Provides actions:
  - Add Exam Schedule
  - Add Holiday
  - Edit Academic Year
  - Delete Academic Year

**UI**: `AcademicCalendarView.tsx` (Expected)
**Status**: ❌ Not Implemented

---

### **Step 4: Add Exam Schedule**
**User Action**: Platform Admin clicks "Add Exam Schedule" button
**System Response**: 
- Opens Add Exam Schedule dialog
- Fields:
  - Exam Name (required) - e.g., "Term 1 Exam", "Half Yearly", "Final Exam"
  - Start Date (required) - Exam start date
  - End Date (required) - Exam end date
- Validates that exam dates fall within academic year
- Validates that exam periods don't overlap
- Creates `board_grade_exam_schedule` record linked to academic year
- Saves to database
- Updates calendar view

**UI**: `AddExamScheduleDialog.tsx` (Expected) - Can reuse/update existing `CreateAcademicCalendarDialog.tsx`
**Backend**: `createExamSchedule()` service method
**Status**: ❌ Not Implemented

**Business Rules**:
- Exam dates must be within academic year dates
- Exam periods cannot overlap
- Multiple exams can be scheduled in sequence

---

### **Step 5: Add Holiday**
**User Action**: Platform Admin clicks "Add Holiday" button
**System Response**: 
- Opens Add Holiday dialog
- Fields:
  - Holiday Name (required) - e.g., "Summer Break", "Diwali Holidays"
  - Start Date (required) - Holiday start date
  - End Date (required) - Holiday end date
- Validates that holiday dates fall within academic year
- Validates that holidays don't conflict with exam periods (warning, not error)
- Creates `board_grade_academic_year_holiday` record
- Saves to database
- Updates calendar view

**UI**: `AddHolidayDialog.tsx` (Expected)
**Backend**: `createHoliday()` service method
**Status**: ❌ Not Implemented

**Business Rules**:
- Holiday dates must be within academic year dates
- System warns if holidays overlap with exam periods (but allows)
- Long holidays are typically multi-day periods

---

### **Step 6: Edit Academic Year**
**User Action**: Platform Admin clicks "Edit Academic Year" button
**System Response**: 
- Opens Edit Academic Year dialog
- Pre-fills with existing academic year data
- Allows editing:
  - Academic Year Name
  - Start Date
  - End Date
- Validates changes
- Warns if changing dates affects existing exams or holidays
- Updates academic year in database
- Updates calendar view

**UI**: `EditAcademicYearDialog.tsx` (Expected)
**Backend**: `updateAcademicYear()` service method
**Status**: ❌ Not Implemented

**Business Rules**:
- Cannot edit if exams/holidays fall outside new date range
- System validates all related records remain valid

---

### **Step 7: Edit Exam Schedule**
**User Action**: Platform Admin clicks "Edit" on an exam schedule
**System Response**: 
- Opens Edit Exam Schedule dialog
- Pre-fills with existing exam data
- Allows editing exam name and dates
- Validates changes
- Updates exam schedule in database
- Updates calendar view

**UI**: `EditExamScheduleDialog.tsx` (Expected)
**Backend**: `updateExamSchedule()` service method
**Status**: ❌ Not Implemented

---

### **Step 8: Delete Exam Schedule**
**User Action**: Platform Admin clicks "Delete" on an exam schedule
**System Response**: 
- Shows confirmation dialog
- Warns that deletion will remove the exam schedule
- Confirms deletion
- Deletes exam schedule from database
- Updates calendar view

**Backend**: `deleteExamSchedule()` service method
**Status**: ❌ Not Implemented

---

### **Step 9: Delete Holiday**
**User Action**: Platform Admin clicks "Delete" on a holiday
**System Response**: 
- Shows confirmation dialog
- Confirms deletion
- Deletes holiday from database
- Updates calendar view

**Backend**: `deleteHoliday()` service method
**Status**: ❌ Not Implemented

---

### **Step 10: Delete Academic Year**
**User Action**: Platform Admin clicks "Delete Academic Year" button
**System Response**: 
- Shows confirmation dialog
- Warns that deletion will also delete all associated exams and holidays
- Confirms deletion
- Deletes academic year and all related records (cascade delete)
- Updates academic year list

**Backend**: `deleteAcademicYear()` service method
**Status**: ❌ Not Implemented

**Note**: Academic year deletion is a destructive operation. Confirmation is required.

---

## Error Handling Scenarios

### **Scenario 1: Overlapping Exam Periods**
**User Action**: Platform Admin tries to create exam schedule that overlaps with existing exam
**System Response**: 
- Shows validation error: "Exam periods cannot overlap"
- Highlights conflicting exam in calendar view
- Prevents saving until conflict resolved

---

### **Scenario 2: Exam Outside Academic Year**
**User Action**: Platform Admin tries to create exam schedule with dates outside academic year
**System Response**: 
- Shows validation error: "Exam dates must fall within academic year"
- Highlights academic year range
- Prevents saving until dates corrected

---

### **Scenario 3: Invalid Date Range**
**User Action**: Platform Admin tries to create academic year with end date before start date
**System Response**: 
- Shows validation error: "End date must be after start date"
- Prevents saving until dates corrected

---

## UI Components Required

1. **AcademicYearPage.tsx** - Main page listing academic years
2. **CreateAcademicYearDialog.tsx** - Dialog for creating academic year
3. **EditAcademicYearDialog.tsx** - Dialog for editing academic year
4. **AcademicCalendarView.tsx** - Calendar visualization component
5. **AddExamScheduleDialog.tsx** - Dialog for adding exam schedule
6. **EditExamScheduleDialog.tsx** - Dialog for editing exam schedule
7. **AddHolidayDialog.tsx** - Dialog for adding holiday
8. **EditHolidayDialog.tsx** - Dialog for editing holiday (if needed)

---

## Integration Points

- **Board Management**: Academic years are created for specific board-grades
- **Teaching Schedule**: Platform Teachers use academic years to generate teaching schedules
- **School Calendar**: School Admins can reference board academic years as templates

---

## Success Criteria

✅ Platform Admin can create academic years for board-grades
✅ Platform Admin can add multiple exam schedules within an academic year
✅ Platform Admin can add holidays that affect teaching schedules
✅ Calendar view shows all dates, exams, and holidays clearly
✅ System validates date ranges and prevents conflicts
✅ All CRUD operations work correctly

