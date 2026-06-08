# Platform Teacher - End-to-End User Journey & Flow

## Overview
This document outlines the complete user journey for a Platform Teacher, from initial assignment to publishing subjects and ongoing AI training. This confirms that the implementation plan aligns with the expected requirements.

---

## Journey Map: Complete Platform Teacher Workflow

### **Prerequisites (Platform Admin Actions)**
Before a Platform Teacher can start working, Platform Admin must:
1. ✅ Create Platform Teacher account
2. ✅ Assign subjects to Platform Teacher (via `board_grade_subject_teachers` table)
3. ✅ Platform Teacher receives login credentials

---

## **Journey 1: Initial Setup & Subject Creation**

### **Step 1.1: Platform Teacher Login**
**User Action**: Platform Teacher logs into the platform
**System Response**: 
- Redirects to Platform Teacher Dashboard
- Shows dashboard with 3 main cards:
  - **Subject Management** (shows assigned subjects count)
  - **Question Bank** (shows total questions)
  - **AI Training** (shows pending reviews)

**UI**: `PlatformTeacherDashboard.tsx`
**Status**: ✅ Implemented

---

### **Step 1.2: View Assigned Subjects**
**User Action**: Platform Teacher clicks "Manage Subjects" or navigates to Subject Management
**System Response**: 
- Shows list of assigned subjects
- Each subject shows:
  - Title, Board/Grade
  - Status: `incomplete` | `complete` | `published`
  - Total lessons, topics, concepts
  - Last updated date

**UI**: `BoardSubjectManagementPage.tsx` (subject list view)
**Status**: ✅ Implemented

---

### **Step 1.3: Select Subject to Work On**
**User Action**: Platform Teacher clicks on a subject (or creates new one)
**System Response**: 
- Opens subject management interface
- Shows subject overview with:
  - Subject details
  - Lessons hierarchy (expandable)
  - Topics under each lesson
  - Concepts under each topic
  - Current status indicators

**UI**: `BoardSubjectDetailPage.tsx` (subject detail view)
**Status**: ✅ Implemented

---

## **Journey 2: Textbook Upload & Content Extraction**

### **Step 2.1: Upload Textbook PDF**
**User Action**: Platform Teacher clicks "Upload Textbook" button
**System Response**: 
- Opens file upload dialog
- Accepts PDF files only
- Shows file selection (drag-and-drop or browse)
- Displays file name and size

**UI**: `TextbookUploadDialog.tsx`
**Status**: ✅ Screen Implemented, ⚠️ AI Service Integration Pending

**User Action**: Platform Teacher selects PDF and clicks "Upload"
**System Response**: 
- File is sent directly to AI service for processing
- Shows upload progress
- Stores only file metadata (name, size, upload date) in database
- Updates subject with textbook file metadata
- Shows success message

**Backend**: `uploadTextbook()` service method
**Status**: ✅ Screen Implemented, ⚠️ AI Service Integration Pending
**Note**: File goes directly to AI service, not Supabase Storage. Only metadata is stored in database. UI screen is implemented but integration with AI service is pending.

---

### **Step 2.2: Extract Content from Textbook**
**User Action**: After upload, Platform Teacher clicks "Extract Content"
**System Response**: 
- Starts extraction process
- Shows extraction status: `in_progress`
- Processes PDF to extract:
  - Chapter/Lesson structure
  - Topics and subtopics
  - Key concepts
  - AI concept explanation and assessment of each concept
  - Extracted text book questions (and answers)  fo Concept , Topic or Lesson level and AI processed for multiple versions of similar questions. 
- Returns extracted content structure

**Backend**: `processTextbookExtraction()` service method
**Status**: ❌ Not Implemented (Step 4.7 in plan - placeholder)

**Note**: Actual PDF extraction will use external service or AI. Platform Teacher can review and edit.

---

### **Step 2.3: Review Extracted Content**
**User Action**: Platform Teacher reviews extracted content
**System Response**: 
- Displays extracted structure:
  - Lessons with titles
  - Topics under each lesson
  - Concepts under each topic
  - AI generated Concept Explanation and Assessment questions
  - Text book extracted questions and answers for the concept, topic or lesson to be added to the Question Bank.
- Allow manual review manual review of all of the above
- Allows Platform Teacher to:
  - Accept extracted structure
  - Edit lesson/topic/concept/AI explanations/ AI assessment/ Questions and Answers.
  - For Concepts (which is ai generated). Allow to regenerate (with a custom prompt Ex: Definition of a concept), add, edit, delete. 
  - For Concept explanationa and assessment . Allow to regenerate (with a pre configured prompt modification options and a free text custom prompt Ex: More detailed, less detailed, Include context of additional concepts in explanation, maybe a link to some related content to consider etc)
  - Reorder items
  - Add missing items
  - Remove incorrect items

**UI**: `ExtractedContentPreview.tsx`
**Status**: ✅ Screen Implemented, ⚠️ AI Service Integration Pending
**Note**: UI screen for reviewing and approving extracted content is implemented. Integration with AI service for actual extraction is pending.

---

## **Journey 3: Content Structure Creation & Editing**

### **Step 3.1: Create/Edit Lesson Structure**
**User Action**: Platform Teacher creates new lesson or edits existing one
**System Response**: 
- Opens lesson edit dialog/form
- Fields: Title, Description, Order Number
- Validates required fields
- Saves lesson to database
- Updates UI with new/edited lesson

**UI**: `LessonEditDialog.tsx`
**Backend**: `createLessonContent()`, `updateLessonContent()` service methods
**Status**: ✅ Implemented

---

### **Step 3.2: Create/Edit Topic Structure**
**User Action**: Platform Teacher creates/edits topics under a lesson
**System Response**: 
- Opens topic edit dialog/form
- Fields: Title, Description, Order Number
- Shows parent lesson
- Validates required fields
- Saves topic to database
- Updates UI

**UI**: `TopicEditDialog.tsx`
**Backend**: `createTopicContent()`, `updateTopicContent()` service methods
**Status**: ✅ Implemented

---

### **Step 3.3: Create/Edit Concept Structure**
**User Action**: Platform Teacher creates/edits concepts under a topic
**System Response**: 
- Opens concept edit dialog/form
- Fields: Title, Order Number
- Shows parent topic
- Validates required fields
- Saves concept to database
- Updates UI

**UI**: `ConceptEditDialog.tsx`
**Backend**: `createConceptContent()`, `updateConceptContent()` service methods
**Status**: ✅ Implemented

---

### **Step 3.4: Validate Content Completeness**
**User Action**: Platform Teacher clicks "Validate Content" button
**System Response**: 
- Runs validation checks:
  - ✅ All lessons have at least one topic
  - ✅ All topics have at least one concept
  - ✅ All required fields are filled
  - ✅ Content structure is complete
- Displays validation results:
  - Overall status: `pending` | `in_progress` | `complete` | `failed`
  - Validation score (percentage)
  - List of validation steps with status
  - Issues/errors found (if any)
  - Actionable feedback

**UI**: `ContentValidationModal.tsx`
**Backend**: `validateSubjectContent()` service method
**Status**: ✅ Implemented

**User Action**: Platform Teacher reviews validation results and fixes issues
**System Response**: 
- Highlights issues in the content structure
- Allows quick navigation to problematic items
- Updates validation status after fixes

---

### **Step 3.5: Mark Subject as Complete**
**User Action**: After validation passes, Platform Teacher clicks "Mark as Complete"
**System Response**: 
- Updates subject status to `complete`
- Enables "Publish" button
- Shows confirmation message
- Updates dashboard statistics

**Backend**: `markSubjectComplete()` service method
**Status**: ✅ Implemented

---

## **Journey 4: Question Bank Management**

### **Step 4.1: Navigate to Question Bank**
**User Action**: Platform Teacher clicks "Question Bank" card or navigates to Question Bank page
**System Response**: 
- Shows Question Bank page
- Displays question bank overview:
  - Total questions for the subject
  - Practice questions count
  - Exam questions count
  - Questions needing review
  - Questions categorized by marks
  - Questions categorized by topic

**UI**: `QuestionBankPage.tsx`
**Status**: ✅ Page exists, ⚠️ Needs full functionality (Step 5.5)

---

### **Step 4.2: Add Practice Questions**
**User Action**: Platform Teacher clicks "Add Question" → "Practice Question"
**System Response**: 
- Opens question creation form
- Fields:
  - Question text (with image upload support)
  - Answer type: Free text or Multiple choice
  - Answer content
  - Topic mapping (select from subject->lesson-> topics)
  - Marks category (1-2, 5, 10, 15 marks)
  - Difficulty level
- Validates required fields
- Saves question to database
- Updates question bank statistics

**UI**: `QuestionFormDialog.tsx`
**Backend**: `addQuestion()` service method
**Status**: ✅ Implemented

---

### **Step 4.3: Add Exam Questions**
**User Action**: Platform Teacher clicks "Add Question" → "Exam Question"
**System Response**: 
- Opens same question form
- Marks question as exam type
- Allows mapping to specific subject->lesson->topics for exam practice papers
- Saves to question bank
- Updates statistics

**UI**: `QuestionFormDialog.tsx`
**Backend**: `addQuestion()` service method
**Status**: ✅ Implemented

---

### **Step 4.4: Upload Historical Question Papers**
**User Action**: Platform Teacher clicks "Upload Question Paper" (optional feature)
**System Response**: 
- Opens file upload dialog
- Accepts PDF/image files
- Extracts questions from uploaded file (or manual entry)
- Creates questions in bulk
- Have option to upload corresponding answer paper PDF/Image/Word, corelated using the question number.
- Extract and populate the corresponding answers for each question 
- Shows review interface for extracted questions and answers
- Platform Teacher reviews and approves/rejects each question and answer
- Platform Teacher can add answers manually for the questions where not populated


**UI**: Question paper upload interface
**Status**: ❌ Not Implemented (Future enhancement)

---

### **Step 4.5: Review and Edit Questions**
**User Action**: Platform Teacher clicks on a question to edit
**System Response**: 
- Opens question edit form
- Pre-fills with existing question data
- Allows editing all fields including answers
- Validates changes
- Updates question in database
- Shows success message

**UI**: `QuestionFormDialog.tsx` (edit mode)
**Backend**: `updateQuestion()` service method
**Status**: ✅ Implemented

---

### **Step 4.6: Map Questions to Topics**
**User Action**: Platform Teacher maps questions to specific topics/chapters
**System Response**: 
- Shows question list with topic mapping options
- Allows selecting multiple topics per question (many-to-many mapping)
- Saves mappings to database
- Used for generating exam practice papers

**UI**: Question-topic mapping interface
**Status**: ⚠️ Partially Implemented - Needs completion for many-to-many functionality
**Note**: Questions are currently mapped to a single topic during creation. Many-to-many mapping interface (multiple questions to multiple topics) needs to be completed.

---

## **Journey 5: Subject Publishing**

### **Step 5.1: Final Validation Before Publishing**
**User Action**: Platform Teacher clicks "Validate" before publishing
**System Response**: 
- Runs comprehensive validation:
  - Content structure complete
  - All lessons have topics
  - All topics have concepts
  - Question bank has minimum questions
  - Content quality checks
- Shows validation report
- Highlights any remaining issues

**Backend**: `validateSubjectContent()` (enhanced)
**Status**: ❌ Not Implemented (Step 3.5 in plan)

---

### **Step 5.2: Publish Subject**
**User Action**: After validation passes, Platform Teacher clicks "Publish Subject"
**System Response**: 
- Confirms publishing action
- Updates subject status to `published`
- Makes subject available for schools to use
- Updates dashboard statistics (published subjects count)
- Shows success message
- Subject appears in Platform Admin's school onboarding flow

**Backend**: `markSubjectPublished()` service method
**Status**: ✅ Implemented

**Note**: Once published, subject content is available for:
- Schools to select during onboarding
- Students to access for learning
- Teachers to use for teaching

---

### **Step 5.3: Unpublish Subject (Optional)**
**User Action**: Platform Teacher clicks "Unpublish Subject" for a published subject
**System Response**: 
- Checks if subject is in use by any schools
- If in use, shows warning with list of schools using it
- Confirms unpublishing action
- Updates subject status to `complete` (unpublished)
- Enables "Modify" button to allow editing
- Logs all changes in audit trail

**UI**: `UnpublishSubjectDialog.tsx`
**Backend**: `unpublishSubject()`, `checkSubjectUsage()` service methods
**Status**: ✅ Implemented

**Note**: Unpublishing allows Platform Teacher to modify published subjects. If subject is in use, warning is shown before unpublishing. All changes are logged in `general_log` table for audit trail.

---

## **Journey 6: Practice Configuration Management**

### **Step 6.1: Navigate to Practice Configuration**
**User Action**: Platform Teacher navigates to Practice Configuration page
**System Response**: 
- Shows Practice Configuration management page
- Displays list of existing configurations
- Shows configuration details:
  - Type: Daily or Exam
  - Mark distribution (1, 2, 5, 10, 15 marks)
  - Total marks
  - Total time (for Exam type)
  - Subjects using the configuration

**UI**: `PracticeConfigurationPage.tsx`
**Status**: ✅ Implemented

---

### **Step 6.2: Create Practice Configuration**
**User Action**: Platform Teacher clicks "Create Configuration"
**System Response**: 
- Opens practice configuration dialog
- Fields:
  - Type: Daily or Exam
  - Number of questions by mark category (1, 2, 5, 10, 15 marks)
  - Total marks (auto-calculated)
  - Total time (required for Exam type, null for Daily type)
- Validates required fields
- Saves configuration to database
- Updates configuration list

**UI**: `PracticeConfigurationDialog.tsx`
**Backend**: `createPracticeConfiguration()` service method
**Status**: ✅ Implemented

**Note**: Daily practice configurations are assigned to subjects. Topics automatically inherit the configuration from their subject during daily practice.

---

### **Step 6.3: Assign Configuration to Subject**
**User Action**: Platform Teacher assigns practice configuration to a subject
**System Response**: 
- Shows subject list
- Allows selecting a practice configuration (Daily type)
- Updates subject with configuration ID
- All topics in the subject inherit this configuration

**UI**: `PracticeConfigurationDisplay.tsx`
**Backend**: `assignPracticeConfigurationToSubject()` service method
**Status**: ✅ Implemented

---

## **Journey 7: Concept AI Content Management**

### **Step 7.1: Navigate to Concept AI Content**
**User Action**: Platform Teacher clicks on a concept to view AI-generated content
**System Response**: 
- Opens Concept AI Content page
- Displays:
  - Concept details
  - AI-generated explanation
  - AI-generated assessment questions
  - Prompt history
  - Related content links

**UI**: `ConceptAIContentPage.tsx`
**Route**: `/platform-teacher/subjects/:subjectId/concepts/:conceptId/ai-content`
**Status**: ✅ Implemented

---

### **Step 7.2: Regenerate Concept Explanation**
**User Action**: Platform Teacher clicks "Regenerate Explanation"
**System Response**: 
- Opens regeneration dialog
- Provides options:
  - Pre-configured prompts (More Detailed, Less Detailed, etc.)
  - Custom prompt text
  - Related content links (internal or external)
- Submits regeneration request to AI service
- Updates explanation after regeneration

**UI**: Regeneration dialog in `ConceptAIContentPage.tsx`
**Backend**: `regenerateExplanation()` service method
**Status**: ✅ Screen Implemented, ⚠️ AI Service Integration Pending

---

### **Step 7.3: Regenerate Concept Assessment**
**User Action**: Platform Teacher clicks "Regenerate Assessment"
**System Response**: 
- Opens regeneration dialog
- Provides options:
  - Pre-configured prompts
  - Custom prompt text
  - Related content links
- Submits regeneration request to AI service
- Updates assessment questions after regeneration

**UI**: Regeneration dialog in `ConceptAIContentPage.tsx`
**Backend**: `regenerateAssessment()` service method
**Status**: ✅ Screen Implemented, ⚠️ AI Service Integration Pending

---

## **Journey 8: AI Training & Continuous Improvement**

### **Step 8.1: Navigate to AI Training**
**User Action**: Platform Teacher clicks "AI Training" card or navigates to AI Training page
**System Response**: 
- Shows AI Training dashboard
- Displays:
  - AI responses pending review
  - Training data statistics
  - Model performance metrics
  - Recent reviews

**UI**: `AITrainingPage.tsx`
**Status**: ⚠️ Screen Available, Implementation Pending
**Note**: UI screen is available but full functionality will be implemented later. Currently shows placeholder/mock data.

---

### **Step 8.2: Review AI Explanations**
**User Action**: Platform Teacher clicks on an AI response to review
**System Response**: 
- Shows AI response details:
  - Original student question
  - AI-generated explanation
  - Context (subject, topic, concept)
  - Confidence score
  - Student feedback (if any)
- Provides review options:
  - Approve (response is correct)
  - Reject (response needs improvement)
  - Edit (modify response)
  - Flag for retraining

**UI**: `AITrainingPage.tsx`
**Backend**: `reviewAIResponse()` service method
**Status**: ⚠️ Screen Available, Implementation Pending
**Note**: UI screen is available but full functionality will be implemented later. Currently shows placeholder/mock data.

---

### **Step 8.3: Review Assessment Feedback**
**User Action**: Platform Teacher reviews AI-graded assessments
**System Response**: 
- Shows assessment details:
  - Student answer
  - AI grade/feedback
  - Expected answer
  - Marks awarded
- Allows Platform Teacher to:
  - Approve AI grading
  - Override grade
  - Add contextual feedback
  - Flag for model improvement

**UI**: `AITrainingPage.tsx`
**Backend**: `reviewAIResponse()` with assessment type
**Status**: ⚠️ Screen Available, Implementation Pending
**Note**: UI screen is available but full functionality will be implemented later.

---

### **Step 8.4: Provide Feedback for Model Training**
**User Action**: Platform Teacher provides feedback on AI responses
**System Response**: 
- Captures feedback:
  - What was wrong
  - What should be correct
  - Suggested improvements
- Flags response for retraining
- Updates training data statistics
- Shows confirmation message

**UI**: `AITrainingPage.tsx`
**Backend**: `reviewAIResponse()` with feedback data
**Status**: ⚠️ Screen Available, Implementation Pending
**Note**: UI screen is available but full functionality will be implemented later.

---

### **Step 8.5: View Training Statistics**
**User Action**: Platform Teacher views training statistics
**System Response**: 
- Displays:
  - Total responses reviewed
  - Approval rate
  - Rejection rate
  - Responses flagged for retraining
  - Model improvement trends
  - Recent training data updates

**UI**: `AITrainingPage.tsx`
**Backend**: `getTrainingDataStatistics()` service method
**Status**: ⚠️ Screen Available, Implementation Pending
**Note**: UI screen is available but full functionality will be implemented later. Currently shows placeholder/mock statistics.

---

## **Complete Workflow Summary**

### **Primary Workflow: Subject Setup (One-time)**
```
1. Login → Dashboard
2. Select Subject → Subject Management
3. Upload Textbook PDF (Screen ready, AI integration pending)
4. Extract Content → Review & Edit (Screen ready, AI integration pending)
5. Create/Edit Lesson → Topic → Concept hierarchy ✅
6. Validate Content → Fix Issues ✅
7. Configure Practice Settings (Optional) ✅
8. Add Questions to Question Bank ✅
9. Final Validation ✅
10. Publish Subject ✅
11. (Optional) Unpublish & Modify if needed ✅
```

### **Secondary Workflow: Practice Configuration**
```
1. Login → Dashboard
2. Navigate to Practice Configuration
3. Create/Edit practice configurations
4. Assign configuration to subjects
5. Topics automatically inherit configuration
```

### **Secondary Workflow: Ongoing AI Training**
```
1. Login → Dashboard
2. Navigate to AI Training
3. Review AI Responses
4. Approve/Reject/Edit responses
5. Provide feedback for model improvement
6. Monitor training statistics
```
**Note**: AI Training workflow screens are available but full functionality will be implemented later.

---

## **Alignment with Requirements**

### ✅ **User Story #5: Textbook Upload & Extraction**
- **Requirement**: "Upload textbook PDFs and extract structured content"
- **Implementation**: 
  - Step 2.1: Upload PDF ✅ (planned)
  - Step 2.2: Extract content ✅ (planned)
  - Step 2.3: Review extracted content ✅ (planned)
- **Status**: Aligned ✅

### ✅ **User Story #6: Question Bank Management**
- **Requirement**: "Add validated questions to the Question Bank"
- **Implementation**:
  - Step 4.2: Add practice questions ✅ Implemented
  - Step 4.3: Add exam questions ✅ Implemented
  - Step 4.5: Review and edit questions ✅ Implemented
  - Step 4.6: Map questions to topics ⚠️ Partially implemented (needs many-to-many)
- **Status**: Mostly Aligned ✅

### ✅ **User Story #46: Practice Configuration**
- **Requirement**: "Configure daily practice settings for topics and lessons"
- **Implementation**:
  - Step 6.1: Navigate to Practice Configuration ✅ Implemented
  - Step 6.2: Create practice configuration ✅ Implemented
  - Step 6.3: Assign configuration to subject ✅ Implemented
- **Status**: Aligned ✅

### ⚠️ **User Story #7: AI Training**
- **Requirement**: "Review AI explanations and assessment feedback for initial training"
- **Implementation**:
  - Step 8.1: Navigate to AI Training ⚠️ Screen available, implementation pending
  - Step 8.2: Review AI explanations ⚠️ Screen available, implementation pending
  - Step 8.3: Review assessment feedback ⚠️ Screen available, implementation pending
  - Step 8.4: Provide feedback ⚠️ Screen available, implementation pending
  - Step 8.5: View training statistics ⚠️ Screen available, implementation pending
- **Status**: Screens Available, Full Implementation Pending

### ✅ **Functional Spec Requirements**
- **Subject Setup**: ✅ Covered in Journey 3
- **Textbook Details**: ✅ Covered in Journey 2 (screens implemented, AI integration pending)
- **Lesson/Topic/Concept Structure**: ✅ Covered in Journey 3
- **Daily Practice Configuration**: ✅ Covered in Journey 6
- **Practice Questions**: ✅ Covered in Journey 4
- **Question Bank**: ✅ Covered in Journey 4
- **Concept AI Content**: ✅ Covered in Journey 7 (screens implemented, AI integration pending)
- **AI Training**: ⚠️ Covered in Journey 8 (screens available, implementation pending)

---

## **Key Design Decisions Confirmed**

### 1. **Consolidated Subject Management**
- ✅ All subject-related work in one interface
- ✅ Textbook upload, content creation, validation, publishing in one place
- ✅ No separate workflows

### 2. **One-time Setup Focus**
- ✅ Platform Teacher sets up content once
- ✅ Content is then available for all schools
- ✅ No ongoing content management per school

### 3. **Status-Driven Workflow**
- ✅ `incomplete` → Work in progress
- ✅ `complete` → Ready for review/publishing
- ✅ `published` → Available for schools

### 4. **Validation Before Publishing**
- ✅ Content validation ensures quality
- ✅ Question bank validation ensures completeness
- ✅ Only validated content can be published

---

## **Questions for Confirmation**

1. **Textbook Extraction**: Should extraction be fully automated, or should Platform Teacher manually create structure after viewing extracted content?
   - **Current Plan**: Extraction returns structure that Platform Teacher reviews and edits

2. **Question Bank**: Should questions be added topic-by-topic, or can Platform Teacher add questions in bulk?
   - **Current Plan**: Individual question creation and bulk upload

3. **AI Training**: Should AI responses be reviewed in real-time as they come in, or in batches?
   - **Current Plan**: Batch review with filtering options

4. **Content Editing**: Can Platform Teacher edit published subjects, or are they locked?
   - **Current Plan**: Each subject and its content is created using a bunch of files 1) One Textbook file (PDF/Image) 2) One or more Q&A files for creatting the question bank 3) AI generated content and assessment based on the Textbook. Scenario 1 - Once published allow platform teacher to unpublish and modify and existing subject if no school is using it already. If a school is already using it, show a warning message before unpublishing and republishing. All changes done in this case should be logged for a clear audit trail of who did what and when. Scenario 2-  platform teacher want to create a completely new one based on a new Text book edition ( It is possible new curriculum and textbook editions are release every few years) . Then create a new subject. Have some fields to distinguish them Ex: Math CBSE - V1 - 2021 - Textbookv1.pdf, Math CBSE - V1 - 2024 - Textbookv2.pdf.  Scenario 3 - platform teacher want toe create a new subject based on an existing subject to be used only by new schools. Ex: Math CBSE - V2 - 2024 - Textbookv2.pdf. Schools once assigned a board subject can only change if not used by any of the school or student tables. Have a status for the school grade subject to board grade subject table as "Assigned", "InUse". The minute any of the schoolfunctions like School Exam Topics, School Exam Practice, Student Revision Progress tables etc use it the status should be changed to "InUse" and do not allow changing of the board grade subject for a school.

5. **School Enablement**: Is publishing the same as enabling for schools, or is there a separate step?
   - **Current Plan**: Publishing makes subject available for Platform Admin to assign to schools

---

## **Next Steps**

Please review this user journey and confirm:
1. ✅ Does this match your expected workflow?
2. ✅ Are there any missing steps or features?
3. ✅ Are the design decisions correct?
4. ✅ Should we proceed with the implementation plan as outlined?

Once confirmed, we can proceed with Step 3.1 of the implementation plan.

