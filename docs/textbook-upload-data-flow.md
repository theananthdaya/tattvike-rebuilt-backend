# Textbook Upload – Create Flow (High Level)

This document describes the data flow when a platform teacher uploads a textbook and creates subject content (lessons, topics, concepts) via extraction and approval.

---

## 3. Sequence flow

1. **Upload**
   - User opens Upload Textbook dialog, selects PDF (validated via file service).
   - User clicks "Upload Textbook" in dialog → `prepareFileForAI` runs → page `handleTextbookUpload(file, fileName, fileSize, fileType)` is called.
   - **uploadTextbook** runs: metadata JSON is written to `board_grade_subjects.textbook_file`; the **File** is kept in page state (`extractedContentFile`) for extraction.

2. **Extract**
   - User clicks "Extract Content" (enabled when a textbook exists and no extraction result yet).
   - **processTextbookExtraction(subjectId, file)** runs (currently returns mock UIExtractedContent; no AI service call yet).
   - Result is stored in React Query only (`processExtractionMutation.data`); UI shows ExtractedContentPreview.

3. **Approve & import**
   - User reviews preview and clicks "Approve & Import Content".
   - **approveExtractedContent(platformTeacherId, subjectId, extractedContent)** runs.
   - For each lesson → **createLesson** → `board_grade_subject_lessons`.
   - For each topic → **createTopic** → `board_grade_subject_lesson_topic`.
   - For each concept → **createConcept** → `board_grade_subject_lesson_topic_concept`.
   - Correlation data (subject/lesson/topic/concept IDs) is built for future AI service; audit log entry is written.
   - Subject/overview queries are invalidated so the new structure appears in the management tabs.

---

## 4. Where data lives

| Step              | What gets created/updated                    | Where it lives |
|-------------------|----------------------------------------------|----------------|
| **Upload textbook** | File metadata (name, size, type, uploadedAt, uploadedBy) | **DB:** `board_grade_subjects.textbook_file` (JSON string). **Browser:** Actual `File` in page state (`extractedContentFile`) for extraction. |
| **Extract content** | In-memory structure: lessons → topics → concepts (from AI or mock) | **Not persisted.** In `processExtractionMutation.data` (React Query cache); shown in ExtractedContentPreview. |
| **Approve & import** | One row per lesson, topic, and concept       | **DB:** `board_grade_subject_lessons`, `board_grade_subject_lesson_topic`, `board_grade_subject_lesson_topic_concept`. Correlation list prepared for future AI service (not sent yet). |
