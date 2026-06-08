# Platform Admin - End-to-End User Journey & Flow

## Overview
This document outlines the complete user journey for a Platform Admin, from initial platform setup to ongoing management of boards, schools, teachers, and platform configuration. This confirms that the implementation plan aligns with the expected requirements from the functional specification and user stories.

---

## Journey Map: Complete Platform Admin Workflow

### **Prerequisites**
Before a Platform Admin can start working, they must:
1. ✅ Have platform admin account created
2. ✅ Receive login credentials
3. ✅ Access to platform admin dashboard

---

## **Journey 1: Platform Setup - Board Management**

### **Step 1.1: Platform Admin Login**
**User Action**: Platform Admin logs into the platform
**System Response**: 
- Redirects to Platform Admin Dashboard
- Shows dashboard with 6 main cards:
  - **Board Management** (configure educational boards, grades, and subjects)
  - **Subject Management** (manage subjects for each board and grade)
  - **School Onboarding** (enroll new schools and configure their settings)
  - **Expert Teachers** (manage platform expert teachers and their subjects)
  - **Language Settings** (configure supported languages and AI responses)
  - **Academic Calendar** (set up academic calendar templates for boards)

**UI**: `PlatformAdminDashboard.tsx`
**Status**: ✅ Implemented

---

### **Step 1.2: Navigate to Board Management**
**User Action**: Platform Admin clicks "Board Management" card or navigates to Board Management page
**System Response**: 
- Shows Board Management page
- Displays list of all configured boards
- Each board shows:
  - Title and description
  - Country
  - Number of grades configured
  - List of grades
- Provides "Add Board" button

**UI**: `BoardManagementPage.tsx`
**Status**: ✅ Implemented

---

### **Step 1.3: Create New Board**
**User Action**: Platform Admin clicks "Add Board" button
**System Response**: 
- Opens Create Board dialog
- Fields:
  - Title (required) - e.g., "CBSE", "ICSE", "IB"
  - Description (optional) - Board description
  - Country (required) - Select from country lookup
- Validates required fields
- Saves board to database
- Updates board list

**UI**: `CreateBoardDialog.tsx`
**Backend**: `createBoard()` service method
**Status**: ✅ Implemented

---

### **Step 1.4: Edit Board**
**User Action**: Platform Admin clicks "Edit" button on a board
**System Response**: 
- Opens Edit Board dialog
- Pre-fills with existing board data
- Allows editing all fields
- Validates changes
- Updates board in database
- Shows success message

**UI**: `EditBoardDialog.tsx`
**Backend**: `updateBoard()` service method
**Status**: ✅ Implemented

---

### **Step 1.5: Delete Board**
**User Action**: Platform Admin clicks "Delete" button on a board
**System Response**: 
- Shows confirmation dialog
- Warns that deletion will also delete all associated grades and subjects
- Confirms deletion
- Deletes board and all related data (cascade delete)
- Updates board list

**Backend**: `deleteBoard()` service method
**Status**: ✅ Implemented

**Note**: Board deletion is a destructive operation that removes all associated grades and subjects. Confirmation is required.

---

### **Step 1.6: Manage Board Grades**
**User Action**: Platform Admin needs to add grades to a board (e.g., CBSE - 6th to 10th)
**System Response**: 
- Platform Admin can add grades to boards
- Each grade is associated with a board
- Grades are displayed in board details
- Allows creating, editing, and deleting grades

**Backend**: `createBoardGrade()`, `updateBoardGrade()`, `deleteBoardGrade()` service methods
**Status**: ✅ Implemented (via board management interface)

---

## **Journey 2: Platform Setup - Subject Management**

### **Step 2.1: Navigate to Subject Management**
**User Action**: Platform Admin clicks "Subject Management" card or navigates to Subject Management page
**System Response**: 
- Shows Subject Management page
- Displays summary cards:
  - Total Boards
  - Total Grades
  - Total Subjects
  - Total Lessons
- Shows subjects organized by board and grade
- Each subject shows:
  - Title and description
  - Board and grade
  - Number of lessons
  - Status indicators

**UI**: `SubjectManagementPage.tsx`
**Status**: ✅ Implemented

---

### **Step 2.2: Create New Subject**
**User Action**: Platform Admin clicks "Add Subject" button
**System Response**: 
- Opens Create Subject dialog
- Fields:
  - Board (required) - Select from available boards
  - Grade (required) - Select from board's grades
  - Title (required) - e.g., "Mathematics", "Physics", "Science"
  - Description (optional) - Subject description
  - Image URL (optional) - URL to subject image
- Validates required fields
- Creates `board_grade_subject` record
- Saves to database
- Updates subject list

**UI**: `CreateSubjectDialog.tsx`
**Backend**: `createBoardGradeSubject()` service method
**Status**: ✅ Implemented

**Note**: Subject creation is the first step. Platform Teacher will then add lessons, topics, concepts, and questions.

---

### **Step 2.3: Edit Subject**
**User Action**: Platform Admin clicks "Edit" button on a subject
**System Response**: 
- Opens Edit Subject dialog
- Pre-fills with existing subject data
- Allows editing all fields
- Validates changes
- Updates subject in database
- Shows success message

**UI**: `EditSubjectDialog.tsx`
**Backend**: `updateBoardGradeSubject()` service method
**Status**: ✅ Implemented

---

### **Step 2.4: Delete Subject**
**User Action**: Platform Admin clicks "Delete" button on a subject
**System Response**: 
- Shows confirmation dialog
- Warns that deletion will also delete all associated lessons, topics, and concepts
- Confirms deletion
- Deletes subject and all related content (cascade delete)
- Updates subject list

**Backend**: `deleteBoardGradeSubject()` service method
**Status**: ✅ Implemented

**Note**: Subject deletion is a destructive operation. Confirmation is required.

---

## **Journey 3: Platform Setup - Expert Teachers (Platform Teachers) Management**

### **Step 3.1: Navigate to Expert Teachers**
**User Action**: Platform Admin clicks "Expert Teachers" card or navigates to Expert Teachers page
**System Response**: 
- Shows Platform Teachers management page
- Displays statistics cards:
  - Total Teachers
  - Subject Assignments
  - Unassigned Subjects
  - Active Teachers
- Shows list of all platform teachers
- Each teacher shows:
  - Name, username, contact details
  - Status (active, inactive, suspended)
  - Number of assigned subjects
  - Experience years
  - Qualifications

**UI**: `PlatformTeachersPage.tsx`
**Status**: ✅ Implemented

---

### **Step 3.2: Create Platform Teacher**
**User Action**: Platform Admin clicks "Add Teacher" button
**System Response**: 
- Opens Create Platform Teacher page
- Fields:
  - Personal Details:
    - First Name (required)
    - Last Name (required)
    - Username (required, unique)
    - Email (required)
    - Phone (optional)
    - Qualifications (optional)
    - Experience Years (optional)
    - Avatar URL (optional)
  - Account Status (required) - active, inactive, suspended
- Validates required fields
- Creates platform teacher profile
- Saves to database
- Redirects to teacher details page

**UI**: `CreatePlatformTeacherPage.tsx`
**Backend**: `createPlatformTeacher()` service method
**Status**: ✅ Implemented

---

### **Step 3.3: View Platform Teacher Details**
**User Action**: Platform Admin clicks "View" button on a teacher
**System Response**: 
- Opens Platform Teacher Details page
- Shows:
  - Teacher profile information
  - Assigned subjects list
  - Subject assignment statistics
  - Activity history
- Allows assigning/unassigning subjects
- Provides edit and delete options

**UI**: `PlatformTeacherDetailsPage.tsx`
**Status**: ✅ Implemented

---

### **Step 3.4: Assign Subjects to Platform Teacher**
**User Action**: Platform Admin assigns subjects to a platform teacher
**System Response**: 
- Opens Subject Assignment dialog
- Shows available subjects (not yet assigned)
- Allows selecting multiple subjects
- Creates `board_grade_subject_teachers` records
- Updates teacher's assigned subjects count
- Shows success message

**UI**: `SubjectAssignmentDialog.tsx`
**Backend**: `assignSubjectsToTeacher()` service method
**Status**: ✅ Implemented

**Note**: Platform Teacher can only work on subjects assigned to them. Assignment is done by Platform Admin.

---

### **Step 3.5: Edit Platform Teacher**
**User Action**: Platform Admin clicks "Edit" button on a teacher
**System Response**: 
- Opens Edit Platform Teacher page
- Pre-fills with existing teacher data
- Allows editing all fields
- Validates changes
- Updates teacher profile in database
- Shows success message

**UI**: `EditPlatformTeacherPage.tsx`
**Backend**: `updatePlatformTeacher()` service method
**Status**: ✅ Implemented

---

### **Step 3.6: Delete Platform Teacher**
**User Action**: Platform Admin clicks "Delete" button on a teacher
**System Response**: 
- Shows confirmation dialog
- Warns that deletion will remove teacher and their subject assignments
- Checks if teacher has active subject assignments
- Confirms deletion
- Deletes teacher profile
- Removes all subject assignments
- Updates teacher list

**Backend**: `deletePlatformTeacher()` service method
**Status**: ✅ Implemented

---

## **Journey 4: School Onboarding**

### **Step 4.1: Navigate to School Onboarding**
**User Action**: Platform Admin clicks "School Onboarding" card or navigates to School Onboarding page
**System Response**: 
- Shows School Onboarding page
- Displays summary cards:
  - Total Schools
  - Total Students
  - Total Teachers
  - Active Schools
- Shows list of all onboarded schools
- Each school shows:
  - School name and group
  - Board
  - Number of grades and subjects configured
  - Student and teacher counts
  - Status (active, pending, inactive)
  - Onboarded date

**UI**: `SchoolOnboardingPage.tsx`
**Status**: ✅ Implemented

---

### **Step 4.2: Create Group (Prerequisite for School)**
**User Action**: Platform Admin needs to create a group before onboarding a school
**System Response**: 
- Platform Admin can create groups (organizations that own schools)
- Fields:
  - Title (required) - Name of the organization/group
- Creates group record
- Groups are used when creating schools

**Backend**: `createGroup()` service method
**Status**: ⚠️ Service Implemented, ❌ UI Page Missing

**Note**: Group management service exists but there's no dedicated UI page. Groups are created during school onboarding process.

---

### **Step 4.3: Onboard New School**
**User Action**: Platform Admin clicks "Onboard School" button
**System Response**: 
- Opens Create School dialog
- Fields:
  - Group (required) - Select existing group or create new
  - Board (required) - Select from available boards
  - School Title (required) - Name of the school
  - Contact Details (optional):
    - Address
    - Phone
    - Email
  - Status (required) - active, pending, inactive
- Validates required fields
- Creates school record
- Saves to database
- Updates school list

**UI**: `CreateSchoolDialog.tsx`
**Backend**: `createSchool()` service method
**Status**: ✅ Implemented

---

### **Step 4.4: Configure School Grades**
**User Action**: Platform Admin configures grades for an onboarded school
**System Response**: 
- Platform Admin can add grades to a school
- Grades must match the board's supported grades
- Creates `school_grade` records
- Each grade can have multiple subjects assigned

**Backend**: `createSchoolGrade()` service method
**Status**: ✅ Implemented (via school onboarding/edit interface)

---

### **Step 4.5: Configure School Subjects**
**User Action**: Platform Admin assigns subjects to school grades
**System Response**: 
- Platform Admin selects subjects from published board subjects
- Maps board subjects to school grade subjects
- Creates `school_grade_subject` records
- Links school subjects to board subjects
- Makes content available to school

**Backend**: `createSchoolGradeSubject()` service method
**Status**: ✅ Implemented (via school onboarding/edit interface)

**Note**: Only published board subjects are available for assignment to schools.

---

### **Step 4.6: Edit School**
**User Action**: Platform Admin clicks "Edit" button on a school
**System Response**: 
- Opens Edit School dialog
- Pre-fills with existing school data
- Allows editing:
  - School details
  - Contact information
  - Status
  - Grades and subjects configuration
- Validates changes
- Updates school in database
- Shows success message

**UI**: `EditSchoolDialog.tsx`
**Backend**: `updateSchool()` service method
**Status**: ✅ Implemented

---

### **Step 4.7: Delete School**
**User Action**: Platform Admin clicks "Delete" button on a school
**System Response**: 
- Shows confirmation dialog
- Warns that deletion will also delete all associated data (grades, subjects, students, teachers)
- Confirms deletion
- Deletes school and all related data (cascade delete)
- Updates school list

**Backend**: `deleteSchool()` service method
**Status**: ✅ Implemented

**Note**: School deletion is a destructive operation. Confirmation is required.

---

## **Journey 5: Language Settings**

### **Step 5.1: Navigate to Language Settings**
**User Action**: Platform Admin clicks "Language Settings" card or navigates to Language Settings page
**System Response**: 
- Shows Language Settings page
- Displays summary cards:
  - Total Languages
  - Active Languages
  - AI Supported Languages
- Shows list of all configured languages
- Each language shows:
  - Language name and native name
  - Language code
  - Status (active, pending, inactive)
  - AI Support indicator
  - Default language indicator
  - Last updated date

**UI**: `LanguageSettingsPage.tsx`
**Status**: ✅ Implemented

---

### **Step 5.2: Add Language**
**User Action**: Platform Admin clicks "Add Language" button
**System Response**: 
- Opens Create Language dialog
- Fields:
  - Name (required) - e.g., "English", "Tamil"
  - Native Name (required) - e.g., "English", "தமிழ்"
  - Language Code (required) - ISO code, e.g., "en", "ta"
  - AI Support (required) - Checkbox to enable AI support
  - Status (required) - active, pending, inactive
  - Is Default (optional) - Mark as default language
- Validates required fields
- Validates language code format
- Saves language to database
- Updates language list

**UI**: `CreateLanguageDialog.tsx`
**Backend**: `createLanguage()` service method
**Status**: ✅ Implemented

---

### **Step 5.3: Edit Language**
**User Action**: Platform Admin clicks "Edit" button on a language
**System Response**: 
- Opens Edit Language dialog
- Pre-fills with existing language data
- Allows editing all fields except default language (if it's the default)
- Validates changes
- Updates language in database
- Shows success message

**UI**: `EditLanguageDialog.tsx`
**Backend**: `updateLanguage()` service method
**Status**: ✅ Implemented

---

### **Step 5.4: Delete Language**
**User Action**: Platform Admin clicks "Delete" button on a language
**System Response**: 
- Prevents deletion if language is marked as default
- Shows confirmation dialog if not default
- Warns that deletion will affect all associated content
- Confirms deletion
- Deletes language from database
- Updates language list

**Backend**: `deleteLanguage()` service method
**Status**: ✅ Implemented

**Note**: Default language cannot be deleted. Must set another language as default first.

---

## **Journey 6: Academic Calendar Management**

### **Step 6.1: Navigate to Academic Calendar**
**User Action**: Platform Admin clicks "Academic Calendar" card or navigates to Academic Calendar page
**System Response**: 
- Should show Academic Calendar management page
- Should display calendar templates by board and grade
- Should allow creating, editing, and deleting exam schedules
- Should show exam templates with:
  - Exam name (e.g., "Term 1 Exam", "Half Yearly", "Final Exam")
  - Start date
  - End date
  - Board and grade

**UI**: `AcademicCalendarPage.tsx` (Expected)
**Status**: ❌ Not Implemented

**Note**: Route exists in navigation (`/platform-admin/calendar`) but page is not implemented.

---

### **Step 6.2: Create Academic Calendar Template**
**User Action**: Platform Admin creates academic calendar template for a board grade
**System Response**: 
- Should open Create Calendar Template dialog
- Fields:
  - Board (required) - Select from available boards
  - Grade (required) - Select from board's grades
  - Exam Name (required) - e.g., "Term 1 Exam"
  - Start Date (required)
  - End Date (required)
- Should validate dates
- Should create `board_grade_exam_schedule` record
- Should save to database

**Backend**: `createBoardGradeExamSchedule()` service method
**Status**: ❌ Not Implemented

**Note**: This is a suggested calendar template. Schools can select and override this to create their own academic calendar.

---

### **Step 6.3: Edit Academic Calendar Template**
**User Action**: Platform Admin edits an existing calendar template
**System Response**: 
- Should open Edit Calendar Template dialog
- Pre-fills with existing template data
- Allows editing all fields
- Validates changes
- Updates template in database

**Backend**: `updateBoardGradeExamSchedule()` service method
**Status**: ❌ Not Implemented

---

### **Step 6.4: Delete Academic Calendar Template**
**User Action**: Platform Admin deletes a calendar template
**System Response**: 
- Shows confirmation dialog
- Warns that deletion will remove the template
- Confirms deletion
- Deletes template from database

**Backend**: `deleteBoardGradeExamSchedule()` service method
**Status**: ❌ Not Implemented

---

## **Journey 7: Plan Details & Billing Management (Future Enhancement)**

### **Step 7.1: Plan Management**
**User Action**: Platform Admin manages subscription plans
**System Response**: 
- Should show Plan Management page
- Should display available plans (Basic, Premium)
- Should allow:
  - Creating new plans
  - Editing plan details
  - Setting pricing (per student per year per subject)
  - Mapping features to plans
- Currently both plans have same functionality

**Status**: ❌ Not Implemented (Future Enhancement)

**Note**: According to functional spec, there will be 2 plans (Basic, Premium) with same functionality for now. In future, some functionality will be mapped to specific plans.

---

### **Step 7.2: Assign Plan to School**
**User Action**: Platform Admin assigns subscription plan to a school
**System Response**: 
- Should allow selecting plan during school onboarding
- Should track plan status
- Should show billing history
- Should show payment history

**Status**: ❌ Not Implemented (Phase 2 - User Story #31, #32)

---

### **Step 7.3: Billing & Payment Tracking**
**User Action**: Platform Admin tracks payments and billing
**System Response**: 
- Should show billing history per school
- Should show payment history
- Should generate invoices
- Should send payment reminders
- Should track renewals

**Status**: ❌ Not Implemented (Phase 2 - User Story #33, #34)

---

## **Complete Workflow Summary**

### **Primary Workflow: Platform Setup (One-time)**
```
1. Login → Dashboard ✅
2. Create Boards → Add Grades ✅
3. Create Subjects (for each board/grade) ✅
4. Create Platform Teachers → Assign Subjects ✅
5. Create Groups (if needed) ⚠️ Service exists, UI missing
6. Onboard Schools → Configure Grades & Subjects ✅
7. Configure Languages ✅
8. Set up Academic Calendar Templates ❌ Not Implemented
9. Configure Plans (Future) ❌ Not Implemented
```

### **Secondary Workflow: Ongoing Management**
```
1. Login → Dashboard ✅
2. Monitor Platform Teachers ✅
3. Monitor Schools ✅
4. Update Board/Subject configurations ✅
5. Manage Languages ✅
6. Update Academic Calendar Templates ❌ Not Implemented
7. Manage Plans & Billing (Future) ❌ Not Implemented
```

---

## **Alignment with Requirements**

### ✅ **User Story #1: Board & Subject Configuration**
- **Requirement**: "Configure supported boards and subjects so that schools can align with their curriculum"
- **Implementation**: 
  - Step 1.3-1.6: Board Management ✅ Implemented
  - Step 2.1-2.4: Subject Management ✅ Implemented
- **Status**: Aligned ✅

### ✅ **User Story #2: School Onboarding**
- **Requirement**: "Onboard schools with their grades and subjects so that the platform is ready for use"
- **Implementation**:
  - Step 4.1-4.7: School Onboarding ✅ Implemented
  - Step 4.2: Group Management ⚠️ Service exists, UI missing
- **Status**: Mostly Aligned ✅

### ✅ **User Story #3: Multi-Language Support (Text)**
- **Requirement**: "Enable multiple languages so that schools can use vernacular content text explanation"
- **Implementation**:
  - Step 5.1-5.4: Language Settings ✅ Implemented
- **Status**: Aligned ✅

### ⚠️ **User Story #4: Multi-Language Support (Audio)**
- **Requirement**: "Enable multiple languages so that schools can use vernacular and english content audio explanation"
- **Status**: ❌ Not Implemented (Phase 2)

### ❌ **Academic Calendar Templates**
- **Requirement**: "Set up academic calendar templates for boards" (Functional Spec Section 4.a.i)
- **Implementation**:
  - Step 6.1-6.4: Academic Calendar Management ❌ Not Implemented
- **Status**: Missing ❌

### ❌ **Plan Details & Billing**
- **Requirement**: "Plan Details – One or more plans a client can sign up" (Functional Spec Section 4.a.i)
- **Implementation**:
  - Step 7.1-7.3: Plan & Billing Management ❌ Not Implemented
- **Status**: Missing ❌ (Phase 2 - User Stories #31, #32, #33, #34)

### ⚠️ **Group Management**
- **Requirement**: "Group Details – Setup the group details who owns the one or more schools" (Functional Spec Section 4.b.i)
- **Implementation**:
  - Step 4.2: Group Management ⚠️ Service exists, UI page missing
- **Status**: Partially Implemented ⚠️

---

## **Implementation Status Summary**

### ✅ **Fully Implemented Features**
1. ✅ Platform Admin Dashboard
2. ✅ Board Management (Create, Read, Update, Delete)
3. ✅ Board Grades Management
4. ✅ Subject Management (Create, Read, Update, Delete)
5. ✅ Platform Teacher Management (Create, Read, Update, Delete)
6. ✅ Subject Assignment to Platform Teachers
7. ✅ School Onboarding (Create, Read, Update, Delete)
8. ✅ School Grades Configuration
9. ✅ School Subjects Configuration
10. ✅ Language Settings (Create, Read, Update, Delete)
11. ✅ Group Management Service (Backend only)

### ⚠️ **Partially Implemented Features**
1. ⚠️ Group Management - Service exists but no dedicated UI page (groups are created during school onboarding)

### ❌ **Not Implemented Features**
1. ❌ Academic Calendar Management
   - No UI page exists
   - Route exists but leads to 404
   - Backend service methods not implemented
   - Required for: `board_grade_exam_schedule` table management
   
2. ❌ Plan Details & Billing Management
   - No UI pages exist
   - No backend services exist
   - Required for: Subscription plan management, billing, payment tracking
   - Status: Phase 2 (User Stories #31, #32, #33, #34)

3. ❌ School Monitoring & Analytics (Future Enhancement)
   - User Story #30: Track curriculum coverage progress across schools
   - Status: Future Enhancement

---

## **Pending Implementation Items**

### **High Priority (Core Functionality)**
1. **Academic Calendar Management** ❌
   - Create `AcademicCalendarPage.tsx`
   - Implement calendar template CRUD operations
   - Create service methods for `board_grade_exam_schedule` table
   - Add route: `/platform-admin/calendar`
   - **Functional Spec Reference**: Section 4.a.i - "Board Year Calendar Details – A academic calendar template based on experts"
   - **Data Model**: `board_grade_exam_schedule` table (docs/datamodel.md)

2. **Group Management UI** ⚠️
   - Create dedicated `GroupManagementPage.tsx`
   - Add route: `/platform-admin/groups`
   - Use existing `useGroupManagement` hook
   - **Functional Spec Reference**: Section 4.b.i - "Group Details – Setup the group details who owns the one or more schools"

### **Medium Priority (Phase 2)**
3. **Plan Management** ❌
   - Create `PlanManagementPage.tsx`
   - Implement plan CRUD operations
   - Create service methods for plan management
   - Add route: `/platform-admin/plans`
   - **Functional Spec Reference**: Section 4.a.i - "Plan Details – One or more plans a client can sign up"
   - **User Stories**: #31, #32

4. **Billing & Payment Management** ❌
   - Create `BillingManagementPage.tsx`
   - Implement billing history tracking
   - Implement payment tracking
   - Add invoice generation
   - Add route: `/platform-admin/billing`
   - **User Stories**: #33, #34

### **Low Priority (Future Enhancement)**
5. **School Monitoring & Analytics** ❌
   - Create analytics dashboard
   - Track curriculum coverage progress
   - Benchmark reports across schools/boards/grades
   - **User Stories**: #30, #34

---

## **Key Design Decisions Confirmed**

### 1. **Hierarchical Structure**
- ✅ Boards → Grades → Subjects
- ✅ Groups → Schools → Grades → Subjects
- ✅ Platform Teachers → Assigned Subjects

### 2. **Subject Lifecycle**
- ✅ Subjects created by Platform Admin
- ✅ Content added by Platform Teacher
- ✅ Subjects published by Platform Teacher
- ✅ Published subjects available for school assignment

### 3. **School Onboarding Flow**
- ✅ Create Group (if needed)
- ✅ Create School
- ✅ Configure Grades
- ✅ Assign Subjects (from published board subjects)
- ✅ School ready for use

### 4. **Platform Teacher Assignment**
- ✅ Platform Admin creates Platform Teacher accounts
- ✅ Platform Admin assigns subjects to Platform Teachers
- ✅ Platform Teachers work on assigned subjects only

---

## **Questions for Confirmation**

1. **Academic Calendar**: Should calendar templates be board-specific, grade-specific, or both?
   - **Current Plan**: Templates are board-grade specific (`board_grade_exam_schedule`)
   - **Question**: Should there be a default template that schools can override?

2. **Group Management**: Should groups have a dedicated management page, or is creating groups during school onboarding sufficient?
   - **Current State**: Groups can be created during school onboarding
   - **Question**: Do we need a separate group management interface?

3. **Plan Management**: When should plan management be implemented?
   - **Current State**: Not implemented
   - **Question**: Is this needed for MVP or can it wait for Phase 2?

4. **Subject Assignment to Schools**: Can schools change assigned subjects after initial setup?
   - **Current Plan**: Subject assignment is done during onboarding
   - **Question**: Should schools be able to add/remove subjects later?

---

## **Next Steps**

Please review this user journey and confirm:
1. ✅ Does this match your expected workflow?
2. ✅ Are there any missing steps or features?
3. ✅ Are the design decisions correct?
4. ✅ Should we proceed with implementing the pending items?

**Priority Order for Implementation:**
1. Academic Calendar Management (High Priority)
2. Group Management UI (High Priority)
3. Plan Management (Phase 2)
4. Billing & Payment Management (Phase 2)

---

## **Appendix: User Stories Mapping**

| User Story # | Title | Status | Implementation |
|-------------|-------|--------|---------------|
| #1 | Configure boards and subjects | ✅ Implemented | Journey 1, 2 |
| #2 | Onboard schools | ✅ Implemented | Journey 4 |
| #3 | Multi-language (text) | ✅ Implemented | Journey 5 |
| #4 | Multi-language (audio) | ❌ Phase 2 | Not implemented |
| #30 | School monitoring | ❌ Future | Not implemented |
| #31 | Assign subscription plans | ❌ Phase 2 | Not implemented |
| #32 | Manage plans | ❌ Phase 2 | Not implemented |
| #33 | Track payments | ❌ Phase 2 | Not implemented |
| #34 | Benchmarking reports | ❌ Low Priority | Not implemented |

---

**Document Version**: 1.0  
**Last Updated**: 2024  
**Status**: Ready for Review

