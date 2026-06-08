# Knowledge Transfer: Textbook Upload and Processing Flow

**Document Version:** 1.0  
**Last Updated:** March 16, 2026  
**Owner:** Platform Development Team

---

## Table of Contents
1. [Overview](#overview)
2. [Feature Architecture](#feature-architecture)
3. [Complete Flow Diagram](#complete-flow-diagram)
4. [Backend Endpoints](#backend-endpoints)
5. [Frontend Components](#frontend-components)
6. [Database Schema](#database-schema)
7. [Step-by-Step Flow](#step-by-step-flow)
8. [Data Models](#data-models)
9. [Page Buttons and UI Interactions](#page-buttons-and-ui-interactions)
10. [Key Integration Points](#key-integration-points)
11. [Error Handling](#error-handling)
12. [Future Enhancements](#future-enhancements)

---

## 1. Overview

This document provides comprehensive knowledge transfer for the **Textbook Upload and Processing** feature, which enables Platform Teachers to upload PDF textbooks and automatically extract structured educational content (lessons, topics, concepts) along with images and preloaded AI-generated learning materials.

### Business Purpose
- **Rapid Content Creation**: Transform PDF textbooks into structured digital content
- **AI-Powered Extraction**: Automatically identify lessons, topics, and concepts
- **Image Recognition**: Extract and catalog figures, diagrams, and illustrations
- **Pre-generated Content**: Create AI explanations, examples, and assessments for instant use
- **Quality Assurance**: Review and validate extracted content before publishing

### Technology Stack
- **Frontend**: React + TypeScript + React Query
- **Backend**: Python FastAPI (API_BASE_URL: `http://localhost:8000` or `VITE_API_BASE_URL`)
- **Databases**: 
  - PostgreSQL/Supabase (structured content, metadata)
  - MongoDB (raw PDF chunks, preloaded content)
- **AI Services**: Topic extraction, content generation, image processing

---

## 2. Feature Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     TEXTBOOK UPLOAD FLOW                         │
└─────────────────────────────────────────────────────────────────┘

   Platform Teacher Interface
            │
            ├──► 1. Upload PDF
            │         │
            │         ├──► Validate file (PDF only, size check)
            │         ├──► Store metadata in Supabase
            │         └──► Keep File in browser state
            │
            ├──► 2. Extract Content (POST /topics/raw/extract)
            │         │
            │         ├──► Upload PDF to backend
            │         ├──► AI processes PDF
            │         │    ├──► Text extraction
            │         │    ├──► Topic boundary detection
            │         │    ├──► Concept identification
            │         │    └──► Store in MongoDB (topic_chunks_raw)
            │         │
            │         └──► Return structured data (lessons/topics/concepts)
            │
            └──► 3. Approve & Import Content
                     │
                     ├──► A. Extract Figures (POST /images/extract-figures)
                     │         ├──► Extract all images from PDF
                     │         ├──► Filter QR codes and low-quality images
                     │         ├──► Store in MongoDB (image_v1 collection)
                     │         └──► Return base64 images + DB IDs
                     │
                     ├──► B. Create Database Records
                     │         ├──► Create Lessons (Supabase)
                     │         ├──► Create Topics (Supabase)
                     │         └──► Create Concepts (Supabase)
                     │              └──► Map Supabase UUIDs to MongoDB chunk IDs
                     │
                     └──► C. Generate Preload Content (POST /preload/generate)
                               ├──► For each MongoDB chunk_id
                               ├──► Pass Supabase concept ID mappings
                               ├──► Generate AI explanations
                               ├──► Generate AI examples
                               ├──► Generate AI assessment questions
                               └──► Store in MongoDB with concept correlation
```

---

## 3. Complete Flow Diagram

### High-Level User Journey

```
┌──────────────────┐
│  Platform Teacher │
│  Visits Subject   │
│  Management Page  │
└────────┬─────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│ STEP 1: UPLOAD TEXTBOOK PDF             │
├─────────────────────────────────────────┤
│ • Click "Upload Textbook" button        │
│ • Select PDF file (drag & drop or browse)│
│ • Validate: PDF only, max size check    │
│ • Upload → Store metadata in DB         │
│ • File kept in browser state             │
│                                           │
│ DB: board_grade_subjects.textbook_file   │
│ Format: JSON {fileName, fileSize, ...}   │
└─────────────────┬───────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│ STEP 2: EXTRACT CONTENT (AI Processing) │
├─────────────────────────────────────────┤
│ • Click "Extract Content" button        │
│ • Frontend → POST /topics/raw/extract   │
│                                           │
│ Request:                                 │
│   - pdf_file: File                       │
│   - chapter_number: number               │
│   - subject: string                      │
│   - grade: number                        │
│   - detection_method: "hybrid"           │
│                                           │
│ Backend Processing:                      │
│   1. Extract text from PDF               │
│   2. Detect topic boundaries (AI)        │
│   3. Identify concepts per topic         │
│   4. Store in MongoDB (topic_chunks_raw) │
│   5. Generate chunk_id for each topic    │
│                                           │
│ Response:                                │
│   Array of topics with:                  │
│   - topic_number, title, description     │
│   - content (text)                       │
│   - subtopics[] (concepts)               │
│   - chunk_id (MongoDB reference)         │
│                                          │
│ Frontend:                                │
│   - Display in ExtractedContentPreview   │
│   - Store in React Query cache           │
│   - Enable "Approve & Import" button     │
└─────────────────┬───────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│ STEP 3: REVIEW & EDIT (Optional)        │
├─────────────────────────────────────────┤
│ • Teacher reviews extracted structure    │
│ • Can edit titles, reorder, add/remove   │
│ • Validate quality and completeness      │
└─────────────────┬───────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│ STEP 4: APPROVE & IMPORT                 │
├─────────────────────────────────────────┤
│                                           │
│ PHASE A: EXTRACT FIGURES                 │
│ ────────────────────────                 │
│ POST /images/extract-figures             │
│                                           │
│ Request:                                 │
│   - pdf_file: Blob                       │
│   - page_number: undefined (ALL PAGES)   │
│   - save_to_db: true                     │
│   - chapter_number: number               │
│   - collection_name: "image_v1"          │
│                                           │
│ Processing:                              │
│   1. Extract all images from PDF         │
│   2. Filter QR codes (size checks)       │
│   3. Filter low-quality images           │
│   4. Detect captions for each image      │
│   5. Store in MongoDB (image_v1)         │
│                                           │
│ Response:                                │
│   - raw_image_count: total found         │
│   - accepted_count: passed filters       │
│   - rejected_count: filtered out         │
│   - images[]: base64 encoded images      │
│   - db_image_ids[]: MongoDB IDs          │
│   - saved_to_db: boolean                 │
│                                           │
│ ─────────────────────────────────────    │
│ PHASE B: CREATE SUPABASE RECORDS         │
│ ─────────────────────────────────────    │
│                                           │
│ For each Lesson:                         │
│   → Create in board_grade_subject_lessons│
│   → Get Supabase UUID (lesson_id)        │
│                                           │
│   For each Topic in Lesson:              │
│     → Create in                          │
│       board_grade_subject_lesson_topic   │
│     → Get Supabase UUID (topic_id)       │
│     → Store MongoDB chunk_id on topic    │
│                                           │
│     For each Concept in Topic:           │
│       → Create in                        │
│         board_grade_subject_lesson_      │
│         topic_concept                    │
│       → Get Supabase UUID (concept_id)   │
│       → Build subtopic_mapping:          │
│         {                                │
│           concept_id: UUID (Supabase),   │
│           title: string,                 │
│           order: number                  │
│         }                                │
│                                           │
│ ─────────────────────────────────────    │
│ PHASE C: GENERATE PRELOAD CONTENT        │
│ ─────────────────────────────────────    │
│                                           │
│ Group concepts by chunk_id               │
│ For each unique chunk_id:                │
│                                           │
│   POST /preload/generate                 │
│                                           │
│   Request:                               │
│     - chunk_id: string (MongoDB)         │
│     - topic_ids: [] (empty = all topics) │
│     - grade_level: undefined             │
│     - subtopic_mappings: [               │
│         {concept_id, title, order}       │
│       ]                                  │
│                                           │
│   Backend Processing:                    │
│     1. Fetch chunk from MongoDB          │
│     2. For each topic in chunk:          │
│        a. Generate AI explanations       │
│        b. Generate AI examples           │
│        c. Generate assessment questions  │
│        d. Store in MongoDB with          │
│           subtopic_id = concept_id       │
│                                           │
│   Response:                              │
│     - success: boolean                   │
│     - message: string                    │
│     - topics_processed: number           │
│     - errors[]: string[]                 │
│                                           │
│ All preload requests run in parallel     │
│ using Promise.allSettled()               │
│                                           │
│ ─────────────────────────────────────    │
│ PHASE D: LOGGING & COMPLETION            │
│ ─────────────────────────────────────    │
│                                           │
│   • Log figure extraction results        │
│   • Log preload generation results       │
│   • Log approval action in general_log   │
│   • Invalidate React Query caches        │
│   • Show success message to user         │
│   • Navigate to content management view  │
│                                           │
└─────────────────────────────────────────┘
```

---

## 4. Backend Endpoints

### 4.1 POST `/topics/raw/extract`

**Purpose:** Extract structured content (topics and concepts) from a PDF chapter

**Request:**
```typescript
Content-Type: multipart/form-data

Fields:
  pdf_file: File                    // PDF file to process
  chapter_number: string            // Chapter number (0 if unknown)
  subject: string                   // Subject name (e.g., "Science")
  grade: string                     // Grade level (e.g., "8")
  detection_method: string          // "hybrid" (recommended)
```

**Response:**
```typescript
Array of Topic Objects:
[
  {
    topic_number: number,           // Topic sequence number
    title: string,                  // Topic title (e.g., "Photosynthesis")
    description: string,            // Brief description
    content: string | string[],     // Extracted content text
    subtopics: [                    // Array of concepts
      {
        title: string,              // Concept title
        content: string | string[], // Concept explanation
        assessment_questions: string[] | Question[], // Questions
        confidence: number          // 0.0 to 1.0
      }
    ],
    chunk_id: string,               // MongoDB _id for this topic chunk
    confidence: number              // 0.0 to 1.0
  }
]
```

**Storage:**
- MongoDB collection: `topic_chunks_raw`
- Each topic stored as a document with unique `_id` (chunk_id)

**Error Responses:**
- 400: Invalid file format or parameters
- 422: Unprocessable entity (corrupt PDF, etc.)
- 500: Server error during processing

---

### 4.2 POST `/images/extract-figures`

**Purpose:** Extract all figures/images from a PDF with captions, filtering out QR codes and low-quality images

**Request:**
```typescript
Content-Type: multipart/form-data

Fields:
  pdf_file: File                    // PDF file to extract images from
  page_number?: number              // Optional: specific page (omit for ALL pages)
  figure_text?: string              // Optional: specific figure caption to find
  save_to_db?: boolean              // Save images to MongoDB (default: false)
  chapter_number?: number           // Chapter number for organization
  collection_name?: string          // MongoDB collection (default: "image_v1")
```

**Response:**
```typescript
{
  page_number: number | null,       // Specific page or null if all pages
  total_pages: number,              // Total pages in PDF
  raw_image_count: number,          // Total images found (before filtering)
  accepted_count: number,           // Images passed quality filters
  rejected_count: number,           // Images filtered out (QR codes, etc.)
  composite_count: number,          // Multi-panel images detected
  images: [
    {
      image_base64: string,         // Base64 encoded image data
      caption: string,              // Detected caption text
      page_numbers: number[],       // Pages where image appears
      bbox: [x1, y1, x2, y2],      // Bounding box coordinates
      is_composite: boolean         // Multi-panel image flag
    }
  ],
  saved_to_db: boolean,             // Whether images saved to MongoDB
  db_image_ids: string[]            // MongoDB _id values if saved
}
```

**Processing Logic:**
1. Extract all images from PDF (PyMuPDF)
2. Filter QR codes (size and aspect ratio checks)
3. Filter low-quality images (resolution, clarity)
4. Detect captions near images (OCR + proximity)
5. Identify composite (multi-panel) images
6. Optionally save to MongoDB

**MongoDB Storage:**
```javascript
{
  _id: ObjectId,
  chapter_number: number,
  image_base64: string,
  caption: string,
  page_numbers: [number],
  bbox: [x1, y1, x2, y2],
  is_composite: boolean,
  created_at: ISODate
}
```

---

### 4.3 POST `/preload/generate`

**Purpose:** Generate preloaded AI content (explanations, examples, questions) for all topics in a chunk

**Request:**
```typescript
Content-Type: application/json

{
  chunk_id: string,                 // MongoDB _id from topic_chunks_raw
  grade_level?: string,             // Optional: "8", "9", etc.
  topic_ids?: string[],             // Optional: specific topics (empty = all)
  subtopic_mappings?: [             // CRITICAL: Supabase concept ID mappings
    {
      concept_id: string,           // Supabase UUID (becomes MongoDB subtopic_id)
      title: string,                // Concept title
      order: number                 // Display order
    }
  ]
}
```

**Why subtopic_mappings is Critical:**
- Ensures MongoDB uses same IDs as Supabase
- Enables correlation between databases
- Allows frontend to fetch content using Supabase concept IDs
- Prevents ID mismatch errors

**Response:**
```typescript
{
  success: boolean,
  message: string,
  topics_processed: number,
  errors: string[]                 // Empty array if all successful
}
```

**Backend Processing:**
1. Fetch chunk document from MongoDB
2. For each topic in chunk:
   - For each subtopic (concept):
     - Generate explanation (AI)
     - Generate examples (AI)
     - Generate assessment questions (AI)
     - Store in MongoDB preload collections:
       - `preloaded_explanations`
       - `preloaded_examples`
       - `preloaded_questions`
     - Use `subtopic_id` = `concept_id` from Supabase

**MongoDB Preload Storage:**
```javascript
// preloaded_explanations
{
  _id: ObjectId,
  chunk_id: string,               // Link to topic_chunks_raw
  topic_id: string,               // MongoDB topic identifier
  subtopic_id: string,            // Supabase concept UUID
  grade_level: string,
  language: "en",
  explanations: [
    {
      title: string,
      content: string,
      difficulty: "basic" | "intermediate" | "advanced"
    }
  ],
  created_at: ISODate
}

// preloaded_examples
{
  _id: ObjectId,
  chunk_id: string,
  topic_id: string,
  subtopic_id: string,
  examples: [
    {
      title: string,
      content: string,
      images: [...]
    }
  ],
  created_at: ISODate
}

// preloaded_questions
{
  _id: ObjectId,
  chunk_id: string,
  topic_id: string,
  subtopic_id: string,
  questions: [
    {
      question_text: string,
      options: string[],
      correct_answer: string,
      explanation: string,
      difficulty: string
    }
  ],
  created_at: ISODate
}
```

---

### 4.4 Preload Retrieval Endpoints

After preload generation, frontend can fetch content using concept IDs:

**GET** `/preload/explanations?subtopic_id={concept_id}&language=en`

**GET** `/preload/examples?subtopic_id={concept_id}&language=en`

**GET** `/preload/questions?subtopic_id={concept_id}&language=en`

These endpoints query MongoDB using `subtopic_id` and return preloaded content.

---

## 5. Frontend Components

### 5.1 Key Components

| Component | File Path | Purpose |
|-----------|-----------|---------|
| **TextbookUploadDialog** | `src/components/platform-teacher/TextbookUploadDialog.tsx` | Modal for uploading PDF files |
| **ExtractedContentPreview** | `src/components/platform-teacher/ExtractedContentPreview.tsx` | Display extracted lessons/topics/concepts for review |
| **BoardSubjectManagementPage** | `src/pages/platform-teacher/BoardSubjectManagementPage.tsx` | Main subject management interface (consolidated view) |
| **BoardSubjectDetailPage** | `src/pages/platform-teacher/BoardSubjectDetailPage.tsx` | Detailed subject editing interface |

### 5.2 Custom Hooks

**File:** `src/hooks/useSubjectContentManagement.ts`

```typescript
export function useSubjectContentManagement(
  platformTeacherId: string, 
  subjectId?: string
) {
  // Upload textbook mutation
  const uploadTextbookMutation = useMutation({
    mutationFn: (params: { 
      subjectId: string; 
      fileName: string; 
      fileSize: number; 
      fileType: string 
    }) => uploadTextbook(
      platformTeacherId, 
      params.subjectId, 
      params.fileName, 
      params.fileSize, 
      params.fileType
    ),
    onSuccess: () => toast.success('Textbook uploaded successfully')
  });

  // Extract content mutation
  const processExtractionMutation = useMutation({
    mutationFn: ({ subjectId, file }: { 
      subjectId: string; 
      file: File 
    }) => processTextbookExtraction(subjectId, file),
    onSuccess: () => toast.success('Textbook extraction completed')
  });

  // Approve content mutation
  const approveContentMutation = useMutation({
    mutationFn: (params: {
      subjectId: string;
      extractedContent: UIExtractedContent;
      pdfFile?: File | Blob;
    }) => approveExtractedContent(
      platformTeacherId,
      params.subjectId,
      params.extractedContent,
      params.pdfFile
    ),
    onSuccess: () => toast.success('Content imported successfully')
  });

  return {
    uploadTextbookMutation,
    processExtractionMutation,
    approveContentMutation
  };
}
```

### 5.3 Service Layer

**File:** `src/services/subjectContentManagementService.ts`

**Key Functions:**

1. **uploadTextbook()** - Store file metadata in Supabase
2. **processTextbookExtraction()** - Call `/topics/raw/extract`
3. **approveExtractedContent()** - Orchestrate import process:
   - Extract figures
   - Create Supabase records
   - Generate preload content
4. **extractFiguresFromPDF()** - Call `/images/extract-figures`
5. **generatePreloadContent()** - Call `/preload/generate`

---

## 6. Database Schema

### 6.1 Supabase (PostgreSQL) Tables

**board_grade_subjects**
```sql
CREATE TABLE board_grade_subjects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  board_grade_id UUID REFERENCES board_grades(id),
  title VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'draft',
  textbook_file TEXT,              -- JSON string: {fileName, fileSize, fileUrl, ...}
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**board_grade_subject_lessons**
```sql
CREATE TABLE board_grade_subject_lessons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  board_grade_subject_id UUID REFERENCES board_grade_subjects(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  order_number INT NOT NULL,
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**board_grade_subject_lesson_topic**
```sql
CREATE TABLE board_grade_subject_lesson_topic (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  board_grade_subject_lesson_id UUID REFERENCES board_grade_subject_lessons(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  order_number INT NOT NULL,
  status VARCHAR(50) DEFAULT 'active',
  mongo_chunk_id VARCHAR(255),     -- MongoDB chunk_id reference (optional)
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**board_grade_subject_lesson_topic_concept**
```sql
CREATE TABLE board_grade_subject_lesson_topic_concept (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  board_grade_subject_lesson_topic_id UUID REFERENCES board_grade_subject_lesson_topic(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  order_number INT NOT NULL,
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
  -- NOTE: AI content (explanations, examples, questions) stored in MongoDB
);
```

### 6.2 MongoDB Collections

**topic_chunks_raw**
```javascript
{
  _id: ObjectId,                   // Referenced as chunk_id
  chapter_number: number,
  subject: string,
  grade: number,
  topic_number: number,
  title: string,
  description: string,
  content: string,                 // Extracted text
  subtopics: [
    {
      title: string,
      content: string,
      assessment_questions: [...]
    }
  ],
  detection_method: string,        // "hybrid"
  created_at: ISODate
}
```

**image_v1**
```javascript
{
  _id: ObjectId,
  chapter_number: number,
  image_base64: string,            // Base64 encoded image
  caption: string,
  page_numbers: [number],
  bbox: [x1, y1, x2, y2],
  is_composite: boolean,
  created_at: ISODate
}
```

**preloaded_explanations**, **preloaded_examples**, **preloaded_questions**
- See section 4.3 for schema details

---

## 7. Step-by-Step Flow

### 7.1 Step 1: Upload Textbook PDF

**User Action:** Platform Teacher clicks "Upload Textbook" button

**UI Flow:**
1. `TextbookUploadDialog` opens
2. User selects PDF file (drag & drop or browse)
3. Frontend validates:
   - File type: `.pdf` only
   - File size: reasonable limit (e.g., max 50 MB)
4. User clicks "Upload"

**Code Flow:**
```typescript
// Page component
const handleTextbookUpload = (file: File, fileName: string, fileSize: number, fileType: string) => {
  uploadTextbookMutation.mutate({
    subjectId: selectedSubjectId,
    fileName,
    fileSize,
    fileType
  });
  setExtractedContentFile(file);  // Store for extraction
};

// Service layer: uploadTextbook()
async function uploadTextbook(
  platformTeacherId: string,
  subjectId: string,
  fileName: string,
  fileSize: number,
  fileType: string
): Promise<UITextbookUpload> {
  // Create metadata JSON
  const textbookMetadata = JSON.stringify({
    fileName,
    fileSize,
    fileType,
    uploadedAt: new Date().toISOString(),
    uploadedBy: platformTeacherId
  });

  // Update subject with metadata
  await subjectRepository.updateSubject(subjectId, {
    textbook_file: textbookMetadata
  });

  // Log action
  await generalLogRepository.createLog(
    'TextbookUploaded',
    `${platformTeacherId},${new Date().toISOString()},Subject,${subjectId},Textbook uploaded: ${fileName}`,
    platformTeacherId
  );

  return {
    subjectId,
    fileName,
    fileSize,
    fileUrl: `ai-service://${subjectId}/${fileName}`,  // Placeholder
    uploadStatus: 'processing',
    validationRequired: true
  };
}
```

**Result:**
- Metadata stored in `board_grade_subjects.textbook_file`
- File retained in browser state (`extractedContentFile`)
- "Extract Content" button enabled

---

### 7.2 Step 2: Extract Content

**User Action:** Platform Teacher clicks "Extract Content" button

**UI Flow:**
1. Loading indicator appears
2. File sent to backend
3. Progress message: "Extracting content from textbook..."
4. On completion, preview appears

**Code Flow:**
```typescript
// Page component
const handleExtractContent = () => {
  setProcessingType('extraction');
  setProcessingDialogOpen(true);
  processExtractionMutation.mutate({
    subjectId,
    file: extractedContentFile
  });
};

// Service layer: processTextbookExtraction()
async function processTextbookExtraction(
  subjectId: string,
  file: File
): Promise<UIExtractedContent> {
  const subject = await subjectRepository.getSubjectById(subjectId);
  
  // Derive chapter number from filename
  const chapterMatch = file.name.match(/(\d+)/);
  const chapterNumber = chapterMatch ? parseInt(chapterMatch[1], 10) : 0;

  // Build FormData
  const formData = new FormData();
  formData.append('pdf_file', file);
  formData.append('chapter_number', String(chapterNumber));
  formData.append('subject', subject.title || 'Science');
  formData.append('grade', String(subject.grade ?? 8));
  formData.append('detection_method', 'hybrid');

  // Call backend
  const response = await fetch(`${API_BASE_URL}/topics/raw/extract`, {
    method: 'POST',
    body: formData
  });

  if (!response.ok) {
    throw new Error(`Failed to extract topics from PDF`);
  }

  const rawTopics: any[] = await response.json();

  // Map to UI models
  const mappedTopics = rawTopics.map((t, index) => ({
    title: t.title || `Topic ${index + 1}`,
    description: t.description,
    order: t.topic_number ?? index + 1,
    chunkId: t.chunk_id,  // MongoDB reference
    concepts: (t.subtopics || []).map((s: any, cIndex: number) => ({
      title: s.title || `Concept ${cIndex + 1}`,
      order: cIndex + 1,
      aiExplanation: Array.isArray(s.content) ? s.content.join('\n\n') : s.content,
      aiAssessment: s.assessment_questions || [],
      confidence: s.confidence || 0
    })),
    confidence: t.confidence || 0
  }));

  return {
    lessons: [{
      title: `Chapter ${chapterNumber}: ${subject.title}`,
      description: `Topics extracted from ${file.name}`,
      order: chapterNumber || 1,
      topics: mappedTopics,
      confidence: 0
    }],
    confidence: 0,
    needsManualReview: true,
    extractedAt: new Date().toISOString()
  };
}
```

**Result:**
- Structured data stored in React Query cache
- `ExtractedContentPreview` displays lessons/topics/concepts
- "Approve & Import Content" button enabled

---

### 7.3 Step 3: Review & Edit (Optional)

**User Action:** Platform Teacher reviews extracted content

**Features:**
- View lesson/topic/concept hierarchy
- Edit titles and descriptions
- Reorder items
- Add/remove entries
- Review AI-generated explanations and questions
- Regenerate AI content with custom prompts (future)

**UI Component:** `ExtractedContentPreview`

---

### 7.4 Step 4: Approve & Import Content

**User Action:** Platform Teacher clicks "Approve & Import Content"

**Code Flow:** Multi-phase orchestration

#### Phase A: Extract Figures

```typescript
// If PDF file is available
if (pdfBlobForExtraction) {
  const chapterNumber = extractedContent.lessons[0].title.match(/(\d+)/)?.[1];
  
  const figuresResult = await extractFiguresFromPDF({
    pdf_file: pdfBlobForExtraction,
    // page_number: undefined,  // Extract from ALL pages
    save_to_db: true,
    chapter_number: chapterNumber,
    collection_name: 'image_v1'
  });

  console.log('Figures extracted:', {
    rawImageCount: figuresResult.raw_image_count,
    acceptedCount: figuresResult.accepted_count,
    rejectedCount: figuresResult.rejected_count,
    imageCount: figuresResult.images.length,
    dbImageIds: figuresResult.db_image_ids
  });
}
```

#### Phase B: Create Supabase Records

```typescript
const chunkConceptMappings = new Map<string, UISubtopicMapping[]>();

for (const extractedLesson of extractedContent.lessons) {
  // Create lesson
  const lesson = await subjectRepository.createLesson({
    board_grade_subject_id: subjectId,
    title: extractedLesson.title,
    description: extractedLesson.description,
    order_number: extractedLesson.order,
    status: 'active'
  });

  for (const extractedTopic of extractedLesson.topics) {
    // Create topic
    const topic = await topicRepository.createTopic({
      board_grade_subject_lesson_id: lesson.id,
      title: extractedTopic.title,
      description: extractedTopic.description,
      order_number: extractedTopic.order,
      status: 'active'
    });

    const chunkId = extractedTopic.chunkId;
    if (chunkId) {
      if (!chunkConceptMappings.has(chunkId)) {
        chunkConceptMappings.set(chunkId, []);
      }

      for (const extractedConcept of extractedTopic.concepts) {
        // Create concept
        const concept = await conceptRepository.createConcept({
          board_grade_subject_lesson_topic_id: topic.id,
          title: extractedConcept.title,
          order_number: extractedConcept.order,
          status: 'active'
        });

        // CRITICAL: Map Supabase UUID to MongoDB
        chunkConceptMappings.get(chunkId)!.push({
          concept_id: concept.id,  // Supabase UUID
          title: concept.title,
          order: concept.order_number
        });
      }
    }
  }
}
```

#### Phase C: Generate Preload Content

```typescript
// For each chunk, generate preload content
const preloadResults = await Promise.allSettled(
  Array.from(chunkConceptMappings.entries()).map(([chunkId, mappings]) => {
    return generatePreloadContent({
      chunk_id: chunkId,
      topic_ids: [],  // Process all topics in chunk
      grade_level: undefined,
      subtopic_mappings: mappings  // Pass Supabase concept IDs
    });
  })
);

const successCount = preloadResults.filter(
  r => r.status === 'fulfilled' && r.value.success
).length;
const failureCount = preloadResults.length - successCount;

console.log(`Preload: ${successCount} succeeded, ${failureCount} failed`);
```

#### Phase D: Logging & Completion

```typescript
// Log figure extraction
await generalLogRepository.createLog(
  'ExtractFigures',
  `Extracted ${figuresResult.images.length} figures`,
  platformTeacherId
);

// Log preload generation
await generalLogRepository.createLog(
  'PreloadContentGenerated',
  `Preload generated for ${successCount} topics`,
  platformTeacherId
);

// Log approval
await generalLogRepository.createLog(
  'ApproveExtractedContent',
  `Content approved: ${lessonCount} lessons, ${topicCount} topics, ${conceptCount} concepts`,
  platformTeacherId
);

// Invalidate caches
queryClient.invalidateQueries({ queryKey: ['subject-management-overview'] });

// Show success
toast.success('Content imported successfully');
```

---

## 8. Data Models

### 8.1 UI Models (TypeScript Interfaces)

**File:** `src/lib/types/uiModels.ts`

```typescript
// Textbook Upload
export interface UITextbookUpload {
  subjectId: string;
  fileName: string;
  fileSize: number;
  fileUrl: string;
  uploadStatus: 'uploading' | 'processing' | 'extracted' | 'failed';
  uploadedAt?: string;
  extractedContent?: UIExtractedContent;
  validationRequired: boolean;
}

// Extracted Content Structure
export interface UIExtractedContent {
  lessons: UIExtractedLesson[];
  confidence: number;
  needsManualReview: boolean;
  extractedAt?: string;
}

export interface UIExtractedLesson {
  title: string;
  description?: string;
  order: number;
  topics: UIExtractedTopic[];
  confidence: number;
}

export interface UIExtractedTopic {
  title: string;
  description?: string;
  order: number;
  concepts: UIExtractedConcept[];
  confidence: number;
  chunkId?: string;  // MongoDB chunk ID reference
}

export interface UIExtractedConcept {
  title: string;
  order: number;
  aiExplanation?: string;
  aiAssessment?: string[];
  confidence: number;
}

// Preload Request/Response
export interface UISubtopicMapping {
  concept_id: string;  // Supabase UUID
  title: string;
  order: number;
}

export interface UIPreloadRequest {
  chunk_id: string;              // MongoDB chunk ID
  grade_level?: string;
  topic_ids?: string[];
  subtopic_mappings?: UISubtopicMapping[];
}

export interface UIPreloadResponse {
  success: boolean;
  message: string;
  topics_processed?: number;
  errors?: string[];
}

// Figure Extraction
export interface ExtractFiguresRequest {
  pdf_file: File | Blob;
  page_number?: number;
  figure_text?: string;
  save_to_db?: boolean;
  chapter_number?: number;
  collection_name?: string;
}

export interface ExtractFiguresResponse {
  page_number: number | null;
  total_pages: number;
  raw_image_count: number;
  accepted_count: number;
  rejected_count: number;
  composite_count: number;
  images: {
    image_base64: string;
    caption: string;
    page_numbers: number[];
    bbox: [number, number, number, number];
    is_composite: boolean;
  }[];
  saved_to_db: boolean;
  db_image_ids: string[];
}
```

---

## 9. Page Buttons and UI Interactions

### 9.1 BoardSubjectManagementPage

**Location:** `src/pages/platform-teacher/BoardSubjectManagementPage.tsx`

| Button/Action | State Condition | Event Handler | Result |
|---------------|----------------|---------------|---------|
| **"Upload Textbook"** | No textbook uploaded | Opens `TextbookUploadDialog` | File selection dialog |
| **"Extract Content"** | Textbook uploaded & file in state | `handleExtractContent()` | Calls `/topics/raw/extract` |
| **"Approve & Import Content"** | Extraction complete | `handleApproveExtractedContent()` | Runs all import phases |
| **"Regenerate Explanation"** | In concept preview | (Future feature) | Calls regeneration endpoint |
| **"Regenerate Assessment"** | In concept preview | (Future feature) | Calls regeneration endpoint |

### 9.2 TextbookUploadDialog

| Button/Action | Event Handler | Validation | Result |
|---------------|---------------|------------|---------|
| **Drag & Drop Zone** | `handleDrop()` | PDF only, size check | Sets `selectedFile` |
| **"Browse Files"** | Opens file input | N/A | Sets `selectedFile` |
| **"Upload Textbook"** | `handleUpload()` | File must be selected | Calls `uploadTextbook()` |
| **"Cancel"** | `onOpenChange(false)` | N/A | Closes dialog |
| **"Replace File"** | Resets selection | N/A | Clears `selectedFile` |

### 9.3 ExtractedContentPreview

| Button/Action | Condition | Event Handler | Result |
|---------------|-----------|---------------|---------|
| **"Approve & Import"** | `showActions=true` | `onApprove()` | Import all content |
| **"Reject"** | `showActions=true` | `onReject()` | Cancel extraction |
| **Expand/Collapse Lesson** | Any | Toggle state | Show/hide topics |
| **Expand/Collapse Topic** | Any | Toggle state | Show/hide concepts |
| **Edit Concept** | (Future) | Opens edit dialog | Modify extracted data |

---

## 10. Key Integration Points

### 10.1 React Query Integration

**Cache Keys:**
```typescript
// Subject overview (includes textbook status)
['subject-management-overview', platformTeacherId, subjectId]

// Extracted content (temporary, cleared after approval)
['extracted-content', subjectId]

// Lessons/topics/concepts (after import)
['lessons', subjectId]
['topics', lessonId]
['concepts', topicId]
```

**Invalidation Strategy:**
- After textbook upload: Invalidate `subject-management-overview`
- After extraction: Store in `extracted-content` key
- After approval: Invalidate all subject-related keys

### 10.2 State Management

**Page-Level State:**
```typescript
const [extractedContentFile, setExtractedContentFile] = useState<File | null>(null);
const [textbookUploadDialogOpen, setTextbookUploadDialogOpen] = useState(false);
const [processingDialogOpen, setProcessingDialogOpen] = useState(false);
const [processingType, setProcessingType] = useState<'extraction' | 'preload'>('extraction');
```

### 10.3 Error Boundaries

- File validation errors: Show toast immediately
- Network errors: Show toast with retry option
- Partial failures (preload): Log errors but complete import
- Non-blocking failures (figure extraction): Log warning, continue

---

## 11. Error Handling

### 11.1 Frontend Error Handling

```typescript
// Upload errors
try {
  await uploadTextbook(...);
  toast.success('Upload successful');
} catch (error) {
  toast.error(`Upload failed: ${error.message}`);
}

// Extraction errors
try {
  const extracted = await processTextbookExtraction(...);
  if (extracted.needsManualReview) {
    toast.warning('Extraction completed with warnings. Please review.');
  }
} catch (error) {
  toast.error(`Extraction failed: ${error.message}`);
}

// Approval errors (with partial success handling)
try {
  await approveExtractedContent(...);
  toast.success('Content imported successfully');
} catch (error) {
  // Check if partial import succeeded
  if (error.message.includes('preload failed')) {
    toast.warning('Content imported but some AI generation failed');
  } else {
    toast.error(`Import failed: ${error.message}`);
  }
}
```

### 11.2 Backend Error Responses

| Error Code | Scenario | Frontend Handling |
|------------|----------|------------------|
| 400 | Invalid file format | Show validation message |
| 413 | File too large | Show size limit message |
| 422 | Corrupt PDF | Suggest re-upload |
| 500 | Server error | Show retry option |
| 503 | AI service unavailable | Queue for later processing |

### 11.3 Logging Strategy

All critical actions logged to `general_log` table:
- TextbookUploaded
- ExtractFigures / ExtractFiguresWarning
- PreloadContentGenerated / PreloadContentFailed
- ApproveExtractedContent

**Log Format:**
```
{platformTeacherId},{timestamp},{entityType},{entityId},{message}
```

---

## 12. Future Enhancements

### 12.1 Planned Features

1. **Regenerate AI Content**
   - Custom prompts for explanations
   - Difficulty level adjustment
   - Context-aware generation

2. **Batch Processing**
   - Upload multiple chapters at once
   - Parallel extraction
   - Progress tracking

3. **Advanced Figure Management**
   - Manual caption editing
   - Figure categorization
   - OCR correction

4. **Content Validation**
   - Automated quality checks
   - Plagiarism detection
   - Concept completeness scoring

5. **Version Control**
   - Track content revisions
   - Rollback capability
   - Change history

### 12.2 Technical Improvements

1. **Streaming Responses**
   - Real-time extraction progress
   - Incremental UI updates

2. **Chunked Uploads**
   - Large file handling
   - Resume capability

3. **Caching Strategy**
   - CDN for images
   - Redis for AI responses

4. **Background Jobs**
   - Async preload generation
   - Email notifications

---

## Appendix A: Environment Variables

```env
# Backend API Base URL
VITE_API_BASE_URL=http://localhost:8000

# Feature Flags
VITE_ENABLE_TEXTBOOK_UPLOAD=true
VITE_ENABLE_FIGURE_EXTRACTION=true
VITE_ENABLE_PRELOAD_GENERATION=true

# Limits
VITE_MAX_PDF_SIZE_MB=50
VITE_MAX_IMAGES_PER_PAGE=20
```

---

## Appendix B: Testing Checklist

### Manual Testing Steps

- [ ] Upload PDF (valid file)
- [ ] Upload non-PDF (should reject)
- [ ] Upload oversized PDF (should reject)
- [ ] Extract content (successful)
- [ ] Extract content (error handling)
- [ ] Review extracted content in preview
- [ ] Edit titles in preview
- [ ] Approve & import content
- [ ] Verify Supabase records created
- [ ] Verify MongoDB chunks exist
- [ ] Verify images extracted
- [ ] Verify preload content generated
- [ ] Fetch AI content using concept IDs
- [ ] Check error logs for warnings
- [ ] Verify audit log entries

---

## Appendix C: Quick Reference

### API Endpoints Summary

| Method | Endpoint | Purpose | Request Body | Response |
|--------|----------|---------|--------------|----------|
| POST | `/topics/raw/extract` | Extract topics from PDF | multipart/form-data | Topic array |
| POST | `/images/extract-figures` | Extract figures from PDF | multipart/form-data | Image array |
| POST | `/preload/generate` | Generate AI content | JSON | Success status |
| GET | `/preload/explanations` | Fetch explanations | Query params | Explanation array |
| GET | `/preload/examples` | Fetch examples | Query params | Example array |
| GET | `/preload/questions` | Fetch questions | Query params | Question array |

### Database Tables Quick Reference

**Supabase:**
- `board_grade_subjects` → Subject metadata + textbook_file
- `board_grade_subject_lessons` → Lessons
- `board_grade_subject_lesson_topic` → Topics (with mongo_chunk_id)
- `board_grade_subject_lesson_topic_concept` → Concepts (IDs used for preload)

**MongoDB:**
- `topic_chunks_raw` → Extracted topic chunks
- `image_v1` → Extracted figures
- `preloaded_explanations` → AI explanations
- `preloaded_examples` → AI examples
- `preloaded_questions` → AI questions

---

**End of Document**

*For questions or clarifications, contact the Platform Development Team.*
