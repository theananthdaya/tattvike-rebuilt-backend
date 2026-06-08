# Platform Teacher - Navigation Flow & Page Linking

This document shows how all Platform Teacher pages and components are linked together.

## Navigation Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    Platform Teacher Dashboard                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Subject    │  │   Question   │  │   AI         │         │
│  │ Management   │  │    Bank      │  │  Training    │         │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘         │
│         │                 │                  │                  │
└─────────┼─────────────────┼──────────────────┼─────────────────┘
          │                 │                  │
          ▼                 ▼                  ▼
┌─────────────────┐  ┌──────────────┐  ┌──────────────┐
│ Subject Editor  │  │ Question     │  │ AI Training  │
│ (All Tabs)      │  │ Bank Page    │  │ Page         │
└────────┬────────┘  └──────┬───────┘  └──────┬───────┘
         │                  │                  │
         │                  │                  │
         ├──────────────────┼──────────────────┤
         │                  │                  │
         ▼                  ▼                  ▼
    ┌─────────┐        ┌─────────┐        ┌─────────┐
    │ Lessons │        │ Topics  │        │ Concepts│
    │  Tab    │        │  Tab    │        │  Tab    │
    └────┬────┘        └────┬────┘        └────┬────┘
         │                  │                  │
         │                  │                  │
         ▼                  ▼                  ▼
    ┌─────────┐        ┌─────────┐        ┌─────────┐
    │ Lesson  │        │ Topic   │        │ Concept │
    │  Edit   │        │  Edit   │        │  Edit   │
    │ Dialog  │        │ Dialog  │        │ Dialog  │
    └─────────┘        └─────────┘        └────┬────┘
                                               │
                                               │ "View AI Content" Button
                                               │
                                               ▼
                                    ┌──────────────────┐
                                    │ Concept AI       │
                                    │ Content View     │
                                    │ (2 Explanations, │
                                    │  2 Examples,     │
                                    │  5 Questions)    │
                                    └──────────────────┘
```

## Detailed Navigation Paths

### 1. Dashboard → Subject Management

**Path:** `PlatformTeacherDashboard` → Click "Manage Subjects" → `BoardSubjectManagementPage`

**Location:** 
- Dashboard: `/platform-teacher`
- Subject Management: `/platform-teacher/subjects/:subjectId?`

**Mockup:** `platform-teacher-dashboard-mockup.html`

---

### 2. Subject Management → Subject Editor (All Tabs)

**Path:** `BoardSubjectManagementPage` → Select Subject → Shows Subject Editor with 6 Tabs

**Tabs Available:**
1. **Lessons Tab** - View/Edit lessons
2. **Topics Tab** - View/Edit topics  
3. **Concepts Tab** - View/Edit concepts
4. **Question Bank Tab** - View questions for this subject (links to full Question Bank page)
5. **Textbook Upload Tab** - Upload and extract content from PDF
6. **Content Validation Tab** - Validate content before publishing

**Mockup:** `platform-teacher-subject-editor-all-tabs-desktop.html`

**Navigation from Tabs:**
- **Lessons Tab** → Click "Add Lesson" or Edit icon → `LessonEditDialog`
- **Topics Tab** → Click "Add Topic" or Edit icon → `TopicEditDialog`
- **Concepts Tab** → Click "Add Concept" or Edit icon → `ConceptEditDialog`
- **Concepts Tab** → Click "View AI Content" (brain icon) → `ConceptAIContentView`
- **Question Bank Tab** → Click "View Full Question Bank" → `QuestionBankPage`

---

### 3. Concept Edit Dialog → AI Content View

**Path:** `ConceptEditDialog` → Click "View AI Content" button → `ConceptAIContentView`

**Features in AI Content View:**
- Shows 2 Explanations (each with text + images)
- Shows 2 Examples (each with text + images)
- Shows 5 Assessment Questions (each with text + images)
- Regenerate buttons for each item
- Approve/Reject actions

**Mockup:** 
- Desktop: `platform-teacher-concept-ai-content-desktop.html`
- Mobile: `platform-teacher-concept-ai-content-mobile.html`

---

### 4. Subject Editor → Question Bank Tab → Question Bank Page

**Path:** 
1. `BoardSubjectManagementPage` → Question Bank Tab
2. Shows questions filtered by subject
3. Each question shows associated topics (1 or more)
4. Click "View Full Question Bank" → `QuestionBankPage`

**Question Bank Tab Features:**
- Questions show their associated topics as badges (one or more topics per question)
- Questions link to topics only, NOT concepts
- Example: "Linear Equations", "Basic Algebra", "Word Problems"
- Link to full Question Bank page for complete management

**Question Bank Page Features:**
- Full question management interface
- Filter by subject, type, marks
- Create/Edit/Delete questions
- Shows all questions with their topic associations (one or more topics per question)
- Questions link to topics only, NOT concepts

**Mockups:**
- Question Bank Tab: Part of `platform-teacher-subject-editor-all-tabs-desktop.html`
- Question Bank Page: 
  - Desktop: `platform-teacher-question-bank-desktop.html`
  - Mobile: `platform-teacher-question-bank-mobile.html`

---

### 5. Dashboard → Question Bank Page

**Path:** `PlatformTeacherDashboard` → Click "Manage Questions" → `QuestionBankPage`

**Direct Access:** `/platform-teacher/question-bank`

---

### 6. Dashboard → AI Training Page

**Path:** `PlatformTeacherDashboard` → Click "Review AI" → `AITrainingPage`

**Direct Access:** `/platform-teacher/ai-training`

**Mockups:**
- Desktop: `platform-teacher-ai-training-desktop.html`
- Mobile: `platform-teacher-ai-training-mobile.html`

---

### 7. Dashboard → Practice Configuration Page

**Path:** `PlatformTeacherDashboard` → (via subject management) → `PracticeConfigurationPage`

**Direct Access:** `/platform-teacher/practice-configuration`

**Mockups:**
- Desktop: `platform-teacher-practice-configuration-desktop.html`
- Mobile: `platform-teacher-practice-configuration-mobile.html`

---

## Edit Dialogs

### Lesson Edit Dialog
**Trigger:** 
- From Lessons Tab: Click "Add Lesson" or Edit icon on a lesson
- Opens modal dialog overlay

**Fields:**
- Lesson Title (required)
- Description (optional)
- Order Number (required)

**Mockup:** `platform-teacher-edit-dialogs.html` (Lesson section)

---

### Topic Edit Dialog
**Trigger:**
- From Topics Tab: Click "Add Topic" or Edit icon on a topic
- From Lessons Tab: Click "Add Topic" under a lesson
- Opens modal dialog overlay

**Fields:**
- Topic Title (required)
- Description (optional)
- Order Number (required)

**Mockup:** `platform-teacher-edit-dialogs.html` (Topic section)

---

### Concept Edit Dialog
**Trigger:**
- From Concepts Tab: Click "Add Concept" or Edit icon on a concept
- From Topics Tab: Click "Add Concept" under a topic
- Opens modal dialog overlay

**Fields:**
- Concept Title (required)
- Order Number (required)
- **AI Content Section:**
  - Shows count of explanations, examples, questions
  - "View AI Content" button → Opens Concept AI Content View

**Mockup:** `platform-teacher-edit-dialogs.html` (Concept section)

---

## Key Navigation Points

### 1. Concept → AI Content
- **From Concept List:** Click brain icon (🧠) next to concept
- **From Concept Edit Dialog:** Click "View AI Content" button
- **Result:** Opens full-screen Concept AI Content View

### 2. Question Bank Tab → Question Bank Page
- **From Subject Editor:** Question Bank Tab → "View Full Question Bank" button
- **Result:** Opens dedicated Question Bank Page with full filtering and management

### 3. Questions Show Topics (NOT Concepts)
- **In Question Bank Tab:** Each question displays associated topics as badges
- **In Question Bank Page:** Questions show their topic associations
- **Multiple Topics:** Questions can be associated with 1 or more topics
- **Important:** Questions link to topics only, never to concepts directly

---

## Complete File Structure

```
mockups/
├── platform-teacher-dashboard-mockup.html
├── platform-teacher-subject-editor-mockup.html (old)
├── platform-teacher-subject-editor-all-tabs-desktop.html (NEW - all tabs)
├── platform-teacher-edit-dialogs.html (NEW - all edit dialogs)
├── platform-teacher-concept-ai-content-desktop.html
├── platform-teacher-concept-ai-content-mobile.html
├── platform-teacher-question-bank-desktop.html
├── platform-teacher-question-bank-mobile.html
├── platform-teacher-ai-training-desktop.html
├── platform-teacher-ai-training-mobile.html
├── platform-teacher-practice-configuration-desktop.html
├── platform-teacher-practice-configuration-mobile.html
└── PLATFORM_TEACHER_NAVIGATION_FLOW.md (this file)
```

---

## User Journey Examples

### Example 1: Editing Concept AI Content
1. Dashboard → Subject Management
2. Select Subject → Concepts Tab
3. Click brain icon on "Solving Linear Equations" concept
4. Opens Concept AI Content View
5. Review/Edit 2 explanations, 2 examples, 5 questions
6. Regenerate individual items or approve all

### Example 2: Managing Questions
1. Dashboard → Subject Management
2. Select Subject → Question Bank Tab
3. See questions with their associated topics
4. Click "View Full Question Bank" for complete management
5. Filter by subject, type, marks
6. Create/Edit/Delete questions

### Example 3: Creating New Content
1. Dashboard → Subject Management
2. Select Subject → Lessons Tab
3. Click "Add Lesson" → Lesson Edit Dialog
4. Fill form → Save
5. Under lesson, click "Add Topic" → Topic Edit Dialog
6. Fill form → Save
7. Under topic, click "Add Concept" → Concept Edit Dialog
8. Fill form → Click "View AI Content" → Manage AI content

---

## Notes

- All dialogs are modal overlays that appear on top of the current page
- AI Content View is a full page (not a dialog)
- Question Bank Tab shows a preview, full management is on Question Bank Page
- Questions must show at least 1 associated topic (can have multiple)
- Navigation is consistent across desktop and mobile (with responsive layouts)

