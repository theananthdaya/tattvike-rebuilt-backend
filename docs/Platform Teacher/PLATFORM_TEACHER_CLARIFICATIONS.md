# Platform Teacher Implementation - Clarifications Needed

Based on your updates to the user journey document, I need clarification on the following points before proceeding with implementation:

---

## 1. **AI-Generated Content Structure**

### ✅ **ANSWERED: Question 1.1 & 1.2 - AI Content Storage**
- **Answer**: PDF processing is done by external AI service (MongoDB, LangGraph, LLM)
- **Supabase Storage**: Only textbook structure and key fields stored in Supabase
- **AI Service Storage**: All AI-generated content (concept explanations, assessments) persisted in AI service's own backend
- **No Supabase fields needed** for AI explanations/assessments
- **Integration**: Need API integration with AI service to fetch/update AI-generated content

### ✅ **ANSWERED: Question 1.3 - Multiple Question Versions**
- **Answer**: 
  - **Initial Extraction**: Number of variations configured in AI service, handled automatically during PDF processing (no app configuration needed)
  - **Teacher Actions**:
    - Modify or delete specific questions
    - Create new questions manually from scratch
    - Request AI to create new questions for a topic (with custom instructions)
    - Select existing question and request more variations (with custom instructions)
  - **Custom Instructions**: When requesting AI generation (new or variations), teacher can specify custom instructions
  - **Integration**: All question operations via API calls to AI service

---

## 2. **Concept Regeneration & Prompt Management**

### ✅ **ANSWERED: Question 2.1 - Concept Regeneration**
- **Answer**:
  - **Prompt Storage**: AI service stores prompts and history, app fetches and displays when viewing concept
  - **History View**: Separate history tab to show system and custom prompts used for specific AI-generated content
  - **Prompt Templates**: Allow Platform Teachers to save prompt templates for reuse
  - **Storage for Templates**: Need to decide - store in Supabase or AI service? (TBD)

### ✅ **ANSWERED: Question 2.2 - Explanation/Assessment Regeneration**
- **Answer**:
  - **Pre-configured Options**: "More Detailed", "Less Detailed" - use dropdown options
  - **Reusability**: Where possible, make frequently used brief prompts reusable as pre-configured prompts (like tags)
  - **Free Text Prompts**: 
    - No validation or length limit for now (maybe in future)
    - Can save successful prompts for reuse if they become frequently used

### ✅ **ANSWERED: Question 2.3 - Related Content Links**
- **Answer**:
  - **Internal Content References**: 
    - Support references to Topics and Concepts
    - Topic/Concept names should be deep links (clickable)
    - Clicking deep link navigates to that Topic/Concept screen
    - Back button returns to previous page
  - **External URLs**:
    - Can be pasted in custom prompt text
    - Example: "also consider this link [URL]" in the prompt
    - AI service will combine textbook content + external link content to regenerate explanation/assessment
  - **Storage**: Links are part of the prompt text, stored by AI service (not separately stored)

---

## 3. **Question Bank Enhancements**

### ✅ **ANSWERED: Question 3.1 - Answer Paper Upload & Correlation**
- **Answer**:
  - **Extraction**: AI Service handles extraction from PDF/Image/Word files (no app-level OCR needed)
  - **Correlation Method**: Both - auto-match by question number, then allow manual verification and correction
  - **Numbering Mismatch**: 
    - If question/answer numbering doesn't match, show message asking for confirmation to proceed
    - After confirmation, proceed with extraction only (no auto-match)
    - User manually maps questions to answers

### ✅ **ANSWERED: Question 3.2 - Question Mapping Hierarchy**
- **Answer**:
  - **Mapping Level**: Questions are mapped only to Topics (not to lessons or concepts directly)
  - **Single Topic Mapping**: Topic Practice Questions are mapped to a single topic (the topic being revised)
  - **Multiple Topic Mapping**: Exam questions can cover multiple topics in a single question (one question mapped to multiple topics)
  - **UI**: Subject → Lesson → Topics hierarchy used for selection/navigation, but mapping is at topic level only

### ✅ **ANSWERED: Question 3.3 - Bulk Upload Workflow**
- **Answer**:
  - **Workflow**: Separate steps with intermediate saves (not one continuous flow)
  - **Can Pause & Resume**: Yes, can save and resume at any point
  - **Example Flow**:
    1. Upload question paper → Extract questions
    2. Review and modify questions (optional step)
    3. Upload answer paper → Extract answers (or both Q&A in same file)
    4. Correlate questions with answers
    5. Review and approve
  - **Flexibility**: Can save progress after each step and resume later

---

## 4. **Subject Versioning & Lifecycle Management**

### ✅ **ANSWERED: Question 4.1 - Subject Versioning Fields**
- **Answer**:
  - **Fields to add to `board_grade_subjects` table**:
    - `version` (text, e.g., "V1", "V2")
    - `published_year` (text, e.g., "2021", "2024")
    - `textbook_file` (text, URL to the actual textbook file)
  - **No `parent_subject_id`**: Copy/edit is only a convenience feature, no need to track parent relationship
  - **Display Name**: Manually entered (not auto-generated from fields)
  - **No separate versioning table needed**

### ✅ **ANSWERED: Question 4.2 - Status Field in school_grade_subjects**
- **Answer**:
  - **Add Status Field**: Yes, add `status` field to `school_grade_subjects` table (enum: 'assigned', 'in_use')
  - **Triggers for "InUse" Status**: All of the following trigger status change:
    - When any student accesses content
    - When teacher maps exam topics
    - When student starts revision
    - When exam practice is generated
    - When topic practice is used (see note below)
  - **Status Update**: Automatically updated (not manual)
  - **Important Note**: Topic practice is currently hardcoded - need to create table/configuration for topic practice per topic (similar to exam practice functionality)

### ✅ **ANSWERED: Question 4.3 - Status Change Detection**
- **Answer**:
  - **Tables to Check**: Only the listed tables (no others):
    - `school_grade_exam_topics` (teacher mapped topics)
    - `school_grade_exam_practices` (practice papers generated)
    - `student_topic_progress` (student started revision)
    - `student_topic_practice` (student completed practice)
  - **Detection Method**: On-demand check (when trying to change subject/unpublish)
  - **No Tracking**: Don't track timestamp or who triggered status change

### ✅ **ANSWERED: Question 4.4 - Unpublish & Modify Workflow**
- **Answer**:
  - **Unpublish Action**:
    - Check status of all `school_grade_subjects` linked to this `board_grade_subject`
    - If any are "InUse", show warning with: **List of schools using it**
  - **Two-Step Process**:
    1. First step: Unpublish (changes status to unpublished)
    2. Second step: Enable "Modify" button to allow editing
  - **Audit Trail**:
    - Create a **general log table** (reusable for other logging in future)
    - Table structure:
      - `function_topic` (text) - identifies the function/topic, e.g., "ModifyPublishedSubject"
      - `message` (text) - comma-separated values containing:
        - who (user who made change)
        - when (timestamp)
        - what changed: Object (subject, lesson, topic, concept), Field (Title, Description, etc.), old value, new value

### ✅ **ANSWERED: Question 4.5 - New Subject Creation (Scenario 2 & 3)**
- **Answer**:
  - **Scenario 2** (new textbook edition): Start from scratch (new subject)
  - **Scenario 3** (new subject based on existing for new schools):
    - Have a "Clone Subject" feature
    - Clone all data of the existing subject (lessons/topics/concepts/questions)
    - Then allow edit after cloning

---

## 5. **Database Schema Changes Needed**

### ✅ **UPDATED: Question 5.1 - New Tables/Fields Required**
Based on your answers, here's the updated schema:

**For `board_grade_subjects` table:**
- `status` (enum: 'incomplete', 'complete', 'published') ✅
- `version` (text, optional) ✅
- `published_year` (text, optional) ✅
- `textbook_file` (text, optional, URL to textbook file) ✅
- `published_at` (timestamp, optional) ✅
- `published_by` (uuid, optional, foreign key to profiles) ✅
- ~~`parent_subject_id`~~ ❌ (not needed - clone is convenience feature only)

**For `board_grade_subject_lesson_topic_concept` table:**
- ~~AI-related fields~~ ❌ (AI service stores explanations, not Supabase)

**For `board_grade_subject_topic_question` table:**
- ~~AI-related fields~~ ❌ (AI service stores questions, not Supabase)
- **Note**: Questions mapped to topics only (single or multiple topics)

**For `school_grade_subjects` table:**
- `status` (enum: 'assigned', 'in_use', default 'assigned') ✅
- `assigned_at` (timestamp) ✅
- `first_used_at` (timestamp, optional) ✅

**New table: `general_log` (reusable for all logging)**
- `id` (uuid, primary key)
- `function_topic` (text) - e.g., "ModifyPublishedSubject" ✅
- `message` (text) - comma-separated values: who, when, what changed ✅
- `created_at` (timestamp)
- **Note**: Can be used for other logging in future

**✅ All schema questions answered!**

---

## 6. **Implementation Priority**

### ✅ **ANSWERED: Question 6.1 - MVP Scope**
- **Answer**:
  - **AI Generation Features**: 
    - AI generation is a separate service (not implemented in this project)
    - Web app will integrate with remote AI service
    - Create service in this project that calls remote AI service and returns data as UI models
    - **For MVP**: Mock the data/responses
    - **Later**: Integrate with real remote service and map response to UI models
  - **Full Versioning System**: Yes, implement all scenarios (1, 2, 3) ✅
  - **Complete Audit Trail**: Yes, implement general_log table ✅

### ✅ **ANSWERED: Question 6.2 - External Services**
- **Answer**:
  - **Service Architecture**: 
    - In this project, create a service that orchestrates:
      - Calling remote AI service (returns JSON)
      - Local database operations
    - Service handles coordination between remote service and local DB
  - **MVP Approach**: Yes, use mocked/stubbed responses for MVP
  - **Async Processing**: 
    - Keep extraction async (submit request, don't wait for completion)
    - Have a refresh button to check status
    - For now, manual refresh (later can add polling/auto-refresh)

---

## 7. **UI/UX Questions**

### ✅ **ANSWERED: Question 7.1 - Content Review Interface**
- **Answer**: Use combination of tabs and expandable sections (following project design guidelines)
  - **Tabs**: For different content types (Structure, Explanations, Questions)
  - **Expandable Sections (Accordion)**: For hierarchical content within each tab (lessons → topics → concepts)
  - **Pattern**: Similar to existing `TopicNavTabs` and accordion patterns in the codebase

### ✅ **ANSWERED: Question 7.2 - Regeneration Interface**
- **Answer**: Use **Modal dialog with prompt editor**
  - Inline button next to each concept/explanation opens modal
  - Modal contains:
    - Pre-configured prompt options (dropdown: "More Detailed", "Less Detailed", etc.)
    - Free text custom prompt field
    - Related content links input (for external URLs or internal references)
    - Submit/Cancel buttons

### ✅ **ANSWERED: Question 7.3 - Question Mapping Interface**
- **Answer**: Support **many-to-many mapping** (multiple questions to multiple topics)
  - **Interface Requirements**:
    - Select one or more questions (checkboxes or multi-select)
    - Map selected questions to one or more topics
    - Topics displayed in tree view or expandable sections (subject → lesson → topics)
    - Use checkboxes for topics to allow multiple selection
  - **Workflow**: 
    1. Select questions (can select multiple)
    2. Choose topics (can select multiple topics across different lessons)
    3. Apply mapping (creates mappings for all selected question-topic combinations)
  - **UI Pattern**: Similar to bulk operations - select items, then apply action to all selected

---

## ✅ Summary - All Questions Answered

All clarification questions have been answered. Key decisions:

### **AI Service Integration**
- AI service is separate (MongoDB, LangGraph, LLM)
- Web app creates orchestration service that calls remote AI service
- For MVP: Mock responses, later integrate with real service
- All AI-generated content stored in AI service, not Supabase

### **Database Schema**
- `board_grade_subjects`: Add `status`, `version`, `published_year`, `textbook_file`, `published_at`, `published_by`
- `school_grade_subjects`: Add `status`, `assigned_at`, `first_used_at`
- New `general_log` table for audit trail
- No AI-related fields in Supabase (handled by AI service)

### **UI/UX Patterns**
- Content review: Tabs + expandable sections (accordion)
- Regeneration: Modal dialog with prompt editor
- Question mapping: Many-to-many with bulk selection interface

### **Next Steps**
1. ✅ Update `PLATFORM_TEACHER_IMPLEMENTATION_PLAN.md` with detailed steps
2. ✅ Create database migration scripts
3. ✅ Update UI component specifications
4. ✅ Revise effort estimates based on clarifications

