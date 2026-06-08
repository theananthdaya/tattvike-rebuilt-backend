# Platform Teacher - Teaching Schedule Management User Journey

## Overview
This document outlines the user journey for Platform Teacher to generate and manage teaching schedules for their assigned subjects. This includes automatic schedule generation, calendar-based adjustments, and schedule validation.

---

## Journey: Teaching Schedule Generation & Management

### **Prerequisites**
Before a Platform Teacher can generate teaching schedules:
1. ✅ Subject must be published (status = "published")
2. ✅ Academic year must exist for the board-grade
3. ✅ Platform Teacher must be assigned to the subject

---

### **Step 1: Navigate to Teaching Schedule**
**User Action**: Platform Teacher navigates to Teaching Schedule page from dashboard, subject management, or clicks "Create Teaching Plan" button on subject detail page (when subject is published)
**System Response**: 
- Shows Teaching Schedule management page
- Displays list of subjects with teaching schedules
- Each subject shows:
  - Subject name and board-grade
  - Academic year name
  - Schedule status (Generated, Modified, Not Generated)
  - Total topics scheduled
  - Schedule coverage (e.g., "67 topics scheduled")
- Provides "Generate Schedule" or "Create Teaching Plan" button for subjects without schedules
- Provides "View/Edit Schedule" button for subjects with schedules

**UI**: `TeachingSchedulePage.tsx` (Expected)
**Status**: ❌ Not Implemented

**Note**: The "Create Teaching Plan" button also appears on the subject detail page when the subject is published, providing flexible navigation options.

---

### **Step 2: Generate Teaching Schedule**
**User Action**: Platform Teacher clicks "Generate Schedule" for a subject
**System Response**: 
- Opens Generate Schedule dialog
- Fields:
  - Subject (pre-selected, read-only)
  - Academic Year (required) - Select from available academic years for board-grade
  - Generator Type (optional) - Select "Basic" (default) or "AI" (if available)
- Shows subject information:
  - Total topics count
  - Academic year dates
  - Exam periods
  - Holidays
- Provides "Generate" button

**UI**: `GenerateScheduleDialog.tsx` (Expected)
**Status**: ❌ Not Implemented

**User Action**: Platform Teacher clicks "Generate" button
**System Response**: 
- Shows loading indicator
- System fetches:
  - Academic year details (start/end dates)
  - Exam schedules
  - Holidays
  - All topics for the subject (from published subject)
- Calls teaching schedule generator service (Basic or AI)
- Generator distributes topics across available teaching days:
  - Excludes weekends (assumes 5-day work week)
  - Excludes holidays
  - Excludes exam periods (with buffer days before exams)
  - Ensures all topics are scheduled
  - Provides sufficient time before exams for preparation
- Creates `board_grade_subject_teaching_schedule` records for each topic
- Saves schedule to database
- Shows success message with schedule summary
- Redirects to calendar view

**Backend**: `generateTeachingSchedule()` service method
**Status**: ❌ Not Implemented

**Business Rules**:
- Schedule generation uses abstracted interface (ITeachingScheduleGenerator)
- Basic generator assumes 1 day per topic (can be adjusted)
- AI generator (future) can analyze topic content for better duration estimates
- System validates that all topics are scheduled
- System ensures exam preparation buffer (e.g., 1 week before exams)

---

### **Step 3: View Teaching Schedule Calendar**
**User Action**: Platform Teacher clicks "View/Edit Schedule" for a subject
**System Response**: 
- Opens Teaching Schedule view with toggle between Calendar and List views
- Default view: Calendar
- Shows view toggle buttons: "Calendar View" and "List View"
- Calendar view shows:
  - Month/week view toggle
  - Academic year timeline
  - Topics displayed as events on calendar
  - Each topic shows:
    - Topic title
    - Scheduled start and end dates
    - Duration (number of days)
  - Exam periods highlighted
  - Holidays marked
  - Teaching days (excluding weekends/holidays) highlighted
- Provides actions:
  - Drag topics to different dates (calendar view)
  - Adjust topic duration
  - Delete topic from schedule
  - Add topic to schedule
  - Validate schedule
  - Save changes

**UI**: `TeachingScheduleCalendar.tsx` (Expected) and `TeachingScheduleList.tsx` (Expected)
**Status**: ❌ Not Implemented

**Technical Notes**:
- Uses react-big-calendar or similar calendar library
- Supports drag-and-drop using @dnd-kit or similar
- Topics can span multiple days (scheduled_start_date to scheduled_end_date)
- Both views stay synchronized - changes in one view reflect in the other

---

### **Step 3a: View Teaching Schedule List**
**User Action**: Platform Teacher clicks "List View" toggle button
**System Response**: 
- Switches to List/Table view
- Shows table/list of topics with columns:
  - Topic title
  - Scheduled start date (editable)
  - Scheduled end date (editable)
  - Duration (calculated, read-only)
  - Actions (edit, delete)
- Provides inline date editing
- Provides "Add Topic" button
- Shows same validation and actions as calendar view
- Changes sync with calendar view

**UI**: `TeachingScheduleList.tsx` (Expected)
**Status**: ❌ Not Implemented

**Business Rules**:
- List view allows quick editing of dates
- Calendar view allows visual drag-and-drop
- Both views show the same data and stay synchronized

---

### **Step 4: Adjust Schedule via Drag-and-Drop**
**User Action**: Platform Teacher drags a topic to a different date
**System Response**: 
- Highlights drop zone
- Validates that new date:
  - Falls within academic year
  - Is not a weekend
  - Is not a holiday
  - Is not during exam period
- Updates topic's scheduled_start_date and scheduled_end_date
- Maintains topic duration
- Shows preview of change
- Updates calendar view

**UI**: Drag-and-drop functionality in `TeachingScheduleCalendar.tsx`
**Status**: ❌ Not Implemented

**Business Rules**:
- Topics can be moved to any valid teaching day
- System prevents moving topics to invalid dates
- Topic duration is preserved when moving

---

### **Step 5: Adjust Topic Duration**
**User Action**: Platform Teacher clicks on a topic and adjusts its duration
**System Response**: 
- Opens Topic Duration dialog
- Shows:
  - Topic title
  - Current scheduled_start_date and scheduled_end_date
  - Current duration (in days)
- Allows editing:
  - Start date
  - End date (must be >= start date)
  - Or duration (number of days)
- Validates that new dates:
  - Fall within academic year
  - Don't conflict with exams/holidays
- Updates topic schedule
- Adjusts subsequent topics if needed (optional, can be manual)

**UI**: `TopicDurationDialog.tsx` (Expected)
**Status**: ❌ Not Implemented

**Business Rules**:
- Minimum duration: 1 day
- Duration can be multiple days
- System warns if adjusting duration affects exam preparation time

---

### **Step 6: Validate Schedule**
**User Action**: Platform Teacher clicks "Validate Schedule" button
**System Response**: 
- System checks:
  - All topics are scheduled
  - No topics overlap
  - Sufficient time before exams (buffer days)
  - All topics fit within academic year
  - No topics scheduled on weekends/holidays/exam periods
- Shows validation results:
  - ✅ Pass: All validations passed
  - ⚠️ Warnings: Non-critical issues (e.g., tight schedule)
  - ❌ Errors: Critical issues (e.g., topics not scheduled, overlaps)
- Highlights issues in calendar view
- Provides recommendations for fixing issues

**UI**: `ScheduleValidationAlert.tsx` (Expected)
**Backend**: `validateTeachingSchedule()` service method
**Status**: ❌ Not Implemented

---

### **Step 7: Save Schedule Changes**
**User Action**: Platform Teacher clicks "Save Changes" button
**System Response**: 
- Validates schedule before saving
- If validation passes:
  - Updates `board_grade_subject_teaching_schedule` records
  - Records `updated_by` as current Platform Teacher
  - Updates `updated_at` timestamp
  - Shows success message
- If validation fails:
  - Shows validation errors
  - Prevents saving until issues resolved

**Backend**: `updateTeachingSchedule()` service method
**Status**: ❌ Not Implemented

---

### **Step 8: Delete Topic from Schedule**
**User Action**: Platform Teacher clicks "Delete" on a scheduled topic
**System Response**: 
- Shows confirmation dialog
- Confirms deletion
- Removes topic from schedule (deletes `board_grade_subject_teaching_schedule` record)
- Updates calendar view
- Shows warning if topic was required

**Backend**: `deleteTopicFromSchedule()` service method
**Status**: ❌ Not Implemented

---

### **Step 9: Add Topic to Schedule**
**User Action**: Platform Teacher clicks "Add Topic" button
**System Response**: 
- Opens Add Topic dialog
- Shows list of topics from subject that are not yet scheduled
- Allows selecting topic(s)
- Allows selecting start date
- System calculates end date based on default duration
- Adds topic to schedule
- Updates calendar view

**UI**: `AddTopicToScheduleDialog.tsx` (Expected)
**Backend**: `addTopicToSchedule()` service method
**Status**: ❌ Not Implemented

---

### **Step 10: Regenerate Schedule**
**User Action**: Platform Teacher clicks "Regenerate Schedule" button
**System Response**: 
- Shows confirmation dialog
- Warns that regeneration will overwrite existing schedule
- Confirms regeneration
- Deletes existing schedule
- Generates new schedule using current generator settings
- Updates calendar view

**Backend**: `regenerateTeachingSchedule()` service method
**Status**: ❌ Not Implemented

---

## Error Handling Scenarios

### **Scenario 1: No Academic Year Available**
**User Action**: Platform Teacher tries to generate schedule but no academic year exists
**System Response**: 
- Shows error: "No academic year found for this board-grade. Please ask Platform Admin to create one."
- Disables "Generate Schedule" button

---

### **Scenario 2: Subject Not Published**
**User Action**: Platform Teacher tries to generate schedule for unpublished subject
**System Response**: 
- Shows error: "Subject must be published before generating teaching schedule."
- Disables "Generate Schedule" button

---

### **Scenario 3: Schedule Generation Fails**
**User Action**: System fails to generate schedule (e.g., too many topics, insufficient time)
**System Response**: 
- Shows error message with details
- Suggests solutions:
  - Extend academic year dates
  - Reduce topic durations
  - Remove some holidays
- Allows manual schedule creation

---

### **Scenario 4: Invalid Date Range**
**User Action**: Platform Teacher tries to move topic to invalid date
**System Response**: 
- Shows validation error
- Prevents moving topic
- Highlights valid date ranges

---

## UI Components Required

1. **TeachingSchedulePage.tsx** - Main page listing subjects and schedules
2. **GenerateScheduleDialog.tsx** - Dialog for generating schedule
3. **TeachingScheduleCalendar.tsx** - Calendar view with drag-and-drop
4. **TopicDurationDialog.tsx** - Dialog for adjusting topic duration
5. **ScheduleValidationAlert.tsx** - Component showing validation results
6. **AddTopicToScheduleDialog.tsx** - Dialog for adding topics to schedule

---

## Integration Points

- **Academic Calendar**: Uses academic year, exams, and holidays from Platform Admin
- **Subject Management**: Uses published subjects and topics
- **Schedule Generator**: Uses abstracted interface for Basic/AI generators
- **School Calendar**: School Teachers can reference platform teaching schedules

---

## Success Criteria

✅ Platform Teacher can generate automatic teaching schedules for published subjects
✅ Platform Teacher can adjust schedules via drag-and-drop in calendar view
✅ Platform Teacher can modify topic durations
✅ System validates schedules and shows warnings/errors
✅ Schedule generation considers academic year, exams, and holidays
✅ All schedule changes are saved correctly
✅ Schedule generation uses abstracted interface (AI-ready)

