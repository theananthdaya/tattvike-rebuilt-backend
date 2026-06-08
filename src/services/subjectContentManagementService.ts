import { subjectRepository } from '@/repositories/implementations/SubjectRepositoryImpl';
import { topicRepository } from '@/repositories/implementations/TopicRepositoryImpl';
import { conceptRepository } from '@/repositories/implementations/ConceptRepositoryImpl';
import { generalLogRepository } from '@/repositories/implementations/GeneralLogRepositoryImpl';
import { practiceConfigurationRepository } from '@/repositories/implementations/PracticeConfigurationRepositoryImpl';
import {
  BoardGradeSubjects,
  BoardGradeSubjectLessons,
  BoardGradeSubjectLessonTopics,
  BoardGradeSubjectLessonTopicConcepts,
  PracticeConfiguration
} from '@/lib/types/dataModels';
import {
  UISubjectManagementOverview,
  UITextbookUpload,
  UIExtractedContent,
  UIContentValidation,
  UISchoolEnablement,
  UILessonContent,
  UITopicContent,
  UILessonCreateRequest,
  UILessonUpdateRequest,
  UITopicCreateRequest,
  UITopicUpdateRequest,
  UIConceptCreateRequest,
  UIConceptUpdateRequest,
  UIPracticeConfiguration,
  UILesson,
  UITopic,
  UIConcept,
  UIConceptAIContent,
  UIConceptAIExplanation,
  UIConceptAIExample,
  UIConceptAIAssessmentQuestion,
  UIPreloadRequest,
  UIPreloadResponse,
  UISubtopicMapping
} from '@/lib/types/uiModels';
import {
  mapUiLessonCreateRequestToDbLesson,
  mapUiLessonUpdateRequestToDbLesson,
  mapUiTopicCreateRequestToDbTopic,
  mapUiTopicUpdateRequestToDbTopic,
  mapUiConceptCreateRequestToDbConcept,
  mapUiConceptUpdateRequestToDbConcept,
  mapDbBoardSubjectToUIBoardSubject,
  mapDbLessonToUILesson,
  mapDbTopicToUITopic,
  mapDbConceptToUIConcept,
  mapDbPracticeConfigurationToUIPracticeConfiguration
} from '@/lib/utils/dataMappers';
import { getTopics } from './topicService';
import { getTopicConcepts } from './conceptService';
import { schoolRepository } from '@/repositories/implementations/SchoolRepositoryImpl';

/**
 * Subject Content Management Service
 * Consolidated service for managing subject content, textbook uploads, and validation
 * Combines: Content Management, Textbook Upload, and Content Validation
 */

/**
 * Get comprehensive subject management overview
 */
export async function getSubjectManagementOverview(
  platformTeacherId: string,
  subjectId: string
): Promise<UISubjectManagementOverview> {
  try {
    // Platform Teachers can only access subjects they are assigned to
    const subject = await subjectRepository.getSubjectById(subjectId);
    if (!subject) {
      throw new Error('Subject not found');
    }

    // Get lessons with topics and concepts
    const lessons = await subjectRepository.getLessons(subjectId);
    const lessonContents: UILessonContent[] = await Promise.all(
      lessons.map(async (lesson) => {
        const topics = await getTopics(lesson.id);
        const topicContents: UITopicContent[] = await Promise.all(
          topics.map(async (topic) => {
            const concepts = await getTopicConcepts(topic.id);
            return {
              topic: topic, // Already a UITopic, no mapping needed
              concepts: concepts, // Already UIConcept[], no mapping needed
              totalConcepts: concepts.length,
              status: topic.status,
              order: topic.order // UI model uses 'order' not 'order_number'
            };
          })
        );

        return {
          lesson: mapDbLessonToUILesson(lesson),
          topics: topicContents,
          totalTopics: topics.length,
          status: lesson.status,
          order: lesson.order_number
        };
      })
    );

    // Calculate totals
    const totalTopics = lessonContents.reduce((sum, lesson) => sum + lesson.totalTopics, 0);
    const totalConcepts = lessonContents.reduce(
      (sum, lesson) => sum + lesson.topics.reduce((topicSum, topic) => topicSum + topic.totalConcepts, 0),
      0
    );

    // Get textbook upload info (if exists)
    const textbookUpload: UITextbookUpload | undefined = subject.textbook_file
      ? {
        subjectId: subject.id,
        fileName: subject.textbook_file.split('/').pop() || 'textbook.pdf',
        fileSize: 0, // Would need to fetch from storage
        fileUrl: subject.textbook_file,
        uploadStatus: 'extracted',
        uploadedAt: subject.updated_at,
        validationRequired: false
      }
      : undefined;

    // Get content validation status (mock for now)
    const contentValidation: UIContentValidation = {
      subjectId: subject.id,
      validationStatus: subject.status === 'published' ? 'complete' : 'pending',
      validationSteps: [],
      overallScore: subject.status === 'published' ? 100 : 0,
      needsManualReview: false
    };

    // Get school enablement info
    const schoolGradeSubjects = await schoolRepository.getSchoolGradeSubjectsByBoardSubjectId(subjectId);
    const schoolsUsing = schoolGradeSubjects.length;

    const schoolEnablement: UISchoolEnablement = {
      subjectId: subject.id,
      enablementStatus: subject.status === 'published' ? 'enabled' : 'not_ready',
      enabledDate: subject.published_at || undefined,
      enabledBy: subject.published_by || undefined,
      schoolsUsing
    };

    return {
      subject: mapDbBoardSubjectToUIBoardSubject(subject),
      lessons: lessonContents,
      totalTopics,
      totalConcepts,
      status: subject.status,
      textbookUpload,
      contentValidation,
      schoolEnablement
    };
  } catch (error) {
    console.error('[SubjectContentManagementService] Error getting subject management overview:', error);
    throw error;
  }
}

/**
 * Create lesson content
 */
export async function createLessonContent(
  platformTeacherId: string,
  request: UILessonCreateRequest
): Promise<UILesson> {
  try {
    // Map UI model to data model using data mapper
    const lessonData = mapUiLessonCreateRequestToDbLesson(request);

    const createdLesson = await subjectRepository.createLesson({
      ...lessonData,
      status: 'active',
      created_by: platformTeacherId,
      updated_by: platformTeacherId
    });

    // Log the creation
    await generalLogRepository.createLog(
      'CreateLessonContent',
      `${platformTeacherId},${new Date().toISOString()},Lesson,${createdLesson.id},${JSON.stringify(request)}`,
      platformTeacherId
    );

    // Map data model to UI model before returning
    return mapDbLessonToUILesson(createdLesson);
  } catch (error) {
    console.error('[SubjectContentManagementService] Error creating lesson content:', error);
    throw error;
  }
}

/**
 * Validate that all concepts in a topic are active before marking topic as active
 */
async function validateTopicConceptsActive(topicId: string): Promise<void> {
  const concepts = await conceptRepository.getTopicConcepts(topicId);
  const inactiveConcepts = concepts.filter(c => c.status !== 'active');

  if (inactiveConcepts.length > 0) {
    const conceptTitles = inactiveConcepts.map(c => c.title).join(', ');
    throw new Error(`Cannot mark topic as active. The following concepts are not active: ${conceptTitles}`);
  }
}

/**
 * Validate that all topics in a lesson are active before marking lesson as active
 */
async function validateLessonTopicsActive(lessonId: string): Promise<void> {
  const topics = await topicRepository.getTopics(lessonId);
  const inactiveTopics = topics.filter(t => t.status !== 'active');

  if (inactiveTopics.length > 0) {
    const topicTitles = inactiveTopics.map(t => t.title).join(', ');
    throw new Error(`Cannot mark lesson as active. The following topics are not active: ${topicTitles}`);
  }
}

/**
 * Validate that all lessons in a subject are active before marking subject as complete
 */
async function validateSubjectLessonsActive(subjectId: string): Promise<void> {
  const lessons = await subjectRepository.getLessons(subjectId);
  const inactiveLessons = lessons.filter(l => l.status !== 'active');

  if (inactiveLessons.length > 0) {
    const lessonTitles = inactiveLessons.map(l => l.title).join(', ');
    throw new Error(`Cannot mark subject as complete. The following lessons are not active: ${lessonTitles}`);
  }
}

/**
 * Update lesson content
 */
export async function updateLessonContent(
  platformTeacherId: string,
  lessonId: string,
  request: UILessonUpdateRequest
): Promise<UILesson> {
  try {
    // If status is being set to 'active', validate all topics are active
    if (request.status === 'active') {
      await validateLessonTopicsActive(lessonId);
    }

    // Map UI model to data model using data mapper
    const lessonData = mapUiLessonUpdateRequestToDbLesson({
      ...request,
      id: lessonId
    });

    const updatedLesson = await subjectRepository.updateLesson(lessonId, {
      ...lessonData,
      updated_by: platformTeacherId
    });

    // Log the change
    await generalLogRepository.createLog(
      'UpdateLessonContent',
      `${platformTeacherId},${new Date().toISOString()},Lesson,${lessonId},${JSON.stringify(request)}`,
      platformTeacherId
    );

    // Map data model to UI model before returning
    return mapDbLessonToUILesson(updatedLesson);
  } catch (error) {
    console.error('[SubjectContentManagementService] Error updating lesson content:', error);
    throw error;
  }
}

/**
 * Create topic content
 */
export async function createTopicContent(
  platformTeacherId: string,
  request: UITopicCreateRequest
): Promise<UITopic> {
  try {
    // Map UI model to data model using data mapper
    const topicData = mapUiTopicCreateRequestToDbTopic(request);

    const createdTopic = await topicRepository.createTopic({
      ...topicData,
      status: 'active'
    });

    // Log the creation
    await generalLogRepository.createLog(
      'CreateTopicContent',
      `${platformTeacherId},${new Date().toISOString()},Topic,${createdTopic.id},${JSON.stringify(request)}`,
      platformTeacherId
    );

    // Map data model to UI model before returning
    return mapDbTopicToUITopic(createdTopic);
  } catch (error) {
    console.error('[SubjectContentManagementService] Error creating topic content:', error);
    throw error;
  }
}

/**
 * Update topic content
 */
export async function updateTopicContent(
  platformTeacherId: string,
  topicId: string,
  request: UITopicUpdateRequest
): Promise<UITopic> {
  try {
    // If status is being set to 'active', validate all concepts are active
    if (request.status === 'active') {
      await validateTopicConceptsActive(topicId);
    }

    // Map UI model to data model using data mapper
    const topicData = mapUiTopicUpdateRequestToDbTopic({
      ...request,
      id: topicId
    });

    const updatedTopic = await topicRepository.updateTopic(topicId, topicData);

    // Log the change
    await generalLogRepository.createLog(
      'UpdateTopicContent',
      `${platformTeacherId},${new Date().toISOString()},Topic,${topicId},${JSON.stringify(request)}`,
      platformTeacherId
    );

    // Map data model to UI model before returning
    return mapDbTopicToUITopic(updatedTopic);
  } catch (error) {
    console.error('[SubjectContentManagementService] Error updating topic content:', error);
    throw error;
  }
}

/**
 * Create concept content
 */
export async function createConceptContent(
  platformTeacherId: string,
  request: UIConceptCreateRequest
): Promise<UIConcept> {
  try {
    // Map UI model to data model using data mapper
    const conceptData = mapUiConceptCreateRequestToDbConcept(request);

    const createdConcept = await conceptRepository.createConcept({
      ...conceptData,
      status: 'active'
    });

    // Log the creation
    await generalLogRepository.createLog(
      'CreateConceptContent',
      `${platformTeacherId},${new Date().toISOString()},Concept,${createdConcept.id},${JSON.stringify(request)}`,
      platformTeacherId
    );

    // Map data model to UI model before returning
    return mapDbConceptToUIConcept(createdConcept);
  } catch (error) {
    console.error('[SubjectContentManagementService] Error creating concept content:', error);
    throw error;
  }
}

/**
 * Update concept content
 */
export async function updateConceptContent(
  platformTeacherId: string,
  conceptId: string,
  request: UIConceptUpdateRequest
): Promise<UIConcept> {
  try {
    // Map UI model to data model using data mapper
    const conceptData = mapUiConceptUpdateRequestToDbConcept({
      ...request,
      id: conceptId
    });

    const updatedConcept = await conceptRepository.updateConcept(conceptId, conceptData);

    // Log the change
    await generalLogRepository.createLog(
      'UpdateConceptContent',
      `${platformTeacherId},${new Date().toISOString()},Concept,${conceptId},${JSON.stringify(request)}`,
      platformTeacherId
    );

    // Map data model to UI model before returning
    return mapDbConceptToUIConcept(updatedConcept);
  } catch (error) {
    console.error('[SubjectContentManagementService] Error updating concept content:', error);
    throw error;
  }
}

/**
 * Upload textbook file
 * This service method saves only file metadata to the database (textbook_file field)
 * The actual file will be sent to AI service for processing (integration to be done later)
 */
export async function uploadTextbook(
  platformTeacherId: string,
  subjectId: string,
  fileName: string,
  fileSize: number,
  fileType: string
): Promise<UITextbookUpload> {
  try {
    // Store file metadata as JSON string in textbook_file field
    // Format: JSON string with fileName, fileSize, fileType, uploadedAt
    const fileMetadata = JSON.stringify({
      fileName,
      fileSize,
      fileType,
      uploadedAt: new Date().toISOString(),
      uploadedBy: platformTeacherId
    });

    // Update subject with textbook file metadata (not URL - file goes to AI service)
    await subjectRepository.updateTextbookFile(subjectId, fileMetadata);

    // Log the upload
    await generalLogRepository.createLog(
      'UploadTextbook',
      `${platformTeacherId},${new Date().toISOString()},Subject,${subjectId},Textbook uploaded: ${fileName} (${(fileSize / 1024 / 1024).toFixed(2)}MB)`,
      platformTeacherId
    );

    // Return UI model with placeholder URL (file will be sent to AI service)
    return {
      subjectId,
      fileName,
      fileSize,
      fileUrl: `ai-service://${subjectId}/${fileName}`, // Placeholder - indicates file is with AI service
      uploadStatus: 'processing', // File is being processed by AI service
      validationRequired: true
    };
  } catch (error) {
    console.error('[SubjectContentManagementService] Error uploading textbook:', error);
    throw error;
  }
}

/**
 * Process textbook extraction (calls AI Topics Extraction service)
 *
 * Endpoint: POST /topics/raw/extract
 *
 * This endpoint:
 * - Accepts a PDF chapter file upload (pdf_file)
 * - Extracts text and detects topic boundaries
 * - Creates topic chunks with metadata and stores them in MongoDB (raw_collection)
 * - Returns a list of topic objects with titles, descriptions, content, and subtopics
 *
 * We call this endpoint from the frontend and adapt the response into our
 * existing UIExtractedContent / UIExtractedLesson / UIExtractedTopic models so
 * that the Board Subject pages can show a topic list for the uploaded chapter.
 */
export async function processTextbookExtraction(
  subjectId: string,
  file: File
): Promise<UIExtractedContent> {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

  try {
    // Fetch subject details so we can pass subject/grade metadata to the API
    const subject = await subjectRepository.getSubjectById(subjectId);
    if (!subject) {
      throw new Error('Subject not found');
    }

    // Derive chapter number from filename if possible (e.g. "Chapter-4.pdf" → 4)
    const chapterMatch = file.name.match(/(\d+)/);
    const chapterNumber = chapterMatch ? parseInt(chapterMatch[1], 10) : 0;

    // Build multipart/form-data payload
    const formData = new FormData();
    formData.append('pdf_file', file);
    formData.append('chapter_number', String(Number.isFinite(chapterNumber) ? chapterNumber : 0));
    formData.append('subject', subject.title || 'Science');
    // Many board grade subject records have grade on the joined board grade;
    // if not present, fall back to 8 as a sensible default.
    // @ts-ignore - grade may not be present on all subject shapes
    const gradeValue: number | undefined = subject.grade;
    formData.append('grade', String(gradeValue ?? 8));
    formData.append('detection_method', 'hybrid');

    console.log('[SubjectContentManagementService] Calling /topics/raw/extract', {
      apiBaseUrl: API_BASE_URL,
      subjectId,
      fileName: file.name,
      fileSize: file.size,
      chapterNumber: chapterNumber || 0
    });

    const response = await fetch(`${API_BASE_URL}/topics/raw/extract`, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(
        `Failed to extract topics from PDF: ${response.status} ${response.statusText} ${errorText}`
      );
    }

    // The endpoint returns a list of topic objects saved to MongoDB.
    const rawTopics: any[] = await response.json();

    console.log('[SubjectContentManagementService] /topics/raw/extract response', {
      count: Array.isArray(rawTopics) ? rawTopics.length : 0
    });

    if (!Array.isArray(rawTopics) || rawTopics.length === 0) {
      // Graceful fallback – no topics extracted
      return {
        lessons: [
          {
            title: file.name,
            description: 'No topics were detected in this chapter PDF.',
            order: 1,
            topics: [],
            confidence: 0
          }
        ],
        confidence: 0,
        needsManualReview: true,
        extractedAt: new Date().toISOString()
      };
    }

    // Map raw topics into a single lesson for this chapter.
    const mappedTopics = rawTopics.map((t, index) => {
      const topicOrder =
        typeof t.topic_number !== 'undefined' && t.topic_number !== null
          ? Number(t.topic_number)
          : index + 1;

      const subtopics = Array.isArray(t.subtopics) ? t.subtopics : [];

      return {
        title: t.title || `Topic ${topicOrder}`,
        description: t.description || '',
        order: Number.isFinite(topicOrder) ? topicOrder : index + 1,
        confidence: typeof t.confidence === 'number' ? t.confidence : 0,
        chunkId: t._id || t.id,  // Store MongoDB chunk ID from topic_chunks_raw
        concepts: subtopics.map((s: any, cIndex: number) => ({
          title: s.title || `Subtopic ${cIndex + 1}`,
          order: cIndex + 1,
          aiExplanation: Array.isArray(s.content) ? s.content.join('\n\n') : s.content || '',
          aiAssessment: Array.isArray(s.assessment_questions) ? s.assessment_questions : [],
          confidence: typeof s.confidence === 'number' ? s.confidence : 0
        }))
      };
    });

    const extractedContent: UIExtractedContent = {
      lessons: [
        {
          title:
            (chapterNumber
              ? `Chapter ${chapterNumber}: ${subject.title || 'Lesson'}`
              : subject.title || file.name),
          description: `Topics extracted from ${file.name}`,
          order: chapterNumber || 1,
          topics: mappedTopics,
          confidence: 0
        }
      ],
      // Overall confidence is currently not provided by backend;
      // keep 0 and require manual review.
      confidence: 0,
      needsManualReview: true,
      extractedAt: new Date().toISOString()
    };

    return extractedContent;
  } catch (error) {
    console.error('[SubjectContentManagementService] Error processing textbook extraction:', error);
    throw error;
  }
}

/**
 * Validate extracted content
 */
export async function validateExtractedContent(
  subjectId: string,
  extractedData: UIExtractedContent
): Promise<UIContentValidation> {
  try {
    // Run validation checks
    const validationSteps: UIContentValidation['validationSteps'] = [];

    // Check 1: All lessons have topics
    const hasTopicsForAllLessons = extractedData.lessons.every(lesson => lesson.topics.length > 0);
    validationSteps.push({
      step: 'All lessons have topics',
      status: hasTopicsForAllLessons ? 'passed' : 'failed',
      details: hasTopicsForAllLessons
        ? 'All lessons have at least one topic'
        : 'Some lessons are missing topics',
      issues: hasTopicsForAllLessons ? undefined : ['Some lessons have no topics']
    });

    // Check 2: All topics have concepts
    const hasConceptsForAllTopics = extractedData.lessons.every(lesson =>
      lesson.topics.every(topic => topic.concepts.length > 0)
    );
    validationSteps.push({
      step: 'All topics have concepts',
      status: hasConceptsForAllTopics ? 'passed' : 'failed',
      details: hasConceptsForAllTopics
        ? 'All topics have at least one concept'
        : 'Some topics are missing concepts',
      issues: hasConceptsForAllTopics ? undefined : ['Some topics have no concepts']
    });

    // Check 3: Confidence threshold
    const confidenceCheck = extractedData.confidence >= 80;
    validationSteps.push({
      step: 'Extraction confidence',
      status: confidenceCheck ? 'passed' : 'needs_review',
      details: `Confidence score: ${extractedData.confidence}%`,
      issues: confidenceCheck ? undefined : ['Low confidence score, manual review recommended']
    });

    const overallScore = validationSteps.filter(step => step.status === 'passed').length * 33.33;
    const needsManualReview = extractedData.needsManualReview || overallScore < 80;

    return {
      subjectId,
      validationStatus: needsManualReview ? 'failed' : 'complete',
      validationSteps,
      overallScore: Math.round(overallScore),
      needsManualReview,
      validatedAt: new Date().toISOString()
    };
  } catch (error) {
    console.error('[SubjectContentManagementService] Error validating extracted content:', error);
    throw error;
  }
}

/**
 * Approve and import extracted content into subject structure
 * 
 * Workflow:
 * 1. Initial extraction: Subject ID + textbook file → sent to AI service
 * 2. After approval: Create lessons/topics/concepts in Supabase → pass IDs back to AI service for correlation
 * 3. Future AI content: Use Supabase IDs (subject->lesson->topic->concept) as unique key to fetch from AI service
 * 
 * Creates lessons, topics, and concepts from extracted content,
 * then sends the created IDs to AI service for correlation
 * 
 * @param pdfFile - Optional PDF file for figure extraction. If not provided, will attempt to fetch from stored URL
 */
export async function approveExtractedContent(
  platformTeacherId: string,
  subjectId: string,
  extractedContent: UIExtractedContent,
  pdfFile?: File | Blob
): Promise<void> {
  try {
    // Platform Teachers can only access subjects they are assigned to
    
    // Step 1: Extract figures from the PDF BEFORE creating lessons/topics/concepts
    // Get subject to access textbook file URL
    const subject = await subjectRepository.getSubjectById(subjectId);
    if (!subject) {
      throw new Error('Subject not found');
    }

    // Extract figures from PDF if file is provided or textbook file exists
    let pdfBlobForExtraction: Blob | null = null;
    
    if (pdfFile) {
      // Use the provided PDF file directly
      pdfBlobForExtraction = pdfFile;
      console.log('[SubjectContentManagementService] Using provided PDF file for figure extraction');
    } else if (subject.textbook_file) {
      // Fall back to fetching from URL (may not work with placeholder URLs)
      try {
        // @ts-ignore - textbook_file may be UITextbookUpload or similar structure
        const textbookFileUrl: string = subject.textbook_file.fileUrl || subject.textbook_file;
        
        if (textbookFileUrl && typeof textbookFileUrl === 'string' && !textbookFileUrl.startsWith('ai-service://')) {
          console.log('[SubjectContentManagementService] Fetching PDF for figure extraction:', textbookFileUrl);
          
          // Fetch the PDF file from the URL
          const pdfResponse = await fetch(textbookFileUrl);
          if (!pdfResponse.ok) {
            throw new Error(`Failed to fetch PDF: ${pdfResponse.statusText}`);
          }
          
          pdfBlobForExtraction = await pdfResponse.blob();
        } else {
          console.warn('[SubjectContentManagementService] Cannot fetch PDF from placeholder URL:', textbookFileUrl);
        }
      } catch (fetchError) {
        console.warn('[SubjectContentManagementService] Failed to fetch PDF from URL:', fetchError);
      }
    }

    if (pdfBlobForExtraction) {
      try {
        // Extract chapter number from the first lesson title or filename
        let chapterNumber: number | undefined;
        if (extractedContent.lessons.length > 0) {
          const chapterMatch = extractedContent.lessons[0].title.match(/(\d+)/);
          chapterNumber = chapterMatch ? parseInt(chapterMatch[1], 10) : undefined;
        }
        
        console.log('[SubjectContentManagementService] Extracting figures from PDF', {
          chapterNumber,
          lessonCount: extractedContent.lessons.length,
          pdfSize: pdfBlobForExtraction.size,
          note: 'Extracting from ALL pages (page_number not specified)'
        });
        
        // Call extract-figures endpoint
        // Note: page_number is intentionally omitted to extract from ALL pages
        const figuresResult = await extractFiguresFromPDF({
          pdf_file: pdfBlobForExtraction,
          // page_number: undefined,  // Omitted = extract from all pages
          save_to_db: true,  // Save to database for future use
          chapter_number: chapterNumber,
          collection_name: 'image_v1'
        });
        
        console.log('[SubjectContentManagementService] Figures extracted successfully', {
          rawImageCount: figuresResult.raw_image_count,
          acceptedCount: figuresResult.accepted_count,
          rejectedCount: figuresResult.rejected_count,
          imageCount: figuresResult.images.length,
          savedToDb: figuresResult.saved_to_db,
          dbImageIds: figuresResult.db_image_ids
        });
        
        // Log figure extraction with diagnostic info
        const figureMessage = figuresResult.raw_image_count === 0
          ? `No images found in PDF (raw_image_count: 0)`
          : figuresResult.accepted_count === 0
            ? `Found ${figuresResult.raw_image_count} raw images but all were rejected by filters`
            : `Extracted ${figuresResult.images.length} figures from textbook PDF (${figuresResult.accepted_count} accepted, ${figuresResult.rejected_count} rejected from ${figuresResult.raw_image_count} raw images)`;
        
        await generalLogRepository.createLog(
          'ExtractFigures',
          `${platformTeacherId},${new Date().toISOString()},Subject,${subjectId},${figureMessage}`,
          platformTeacherId
        );
      } catch (figureError) {
        // Log the error but don't fail the entire approval process
        console.error('[SubjectContentManagementService] Error extracting figures (non-blocking):', figureError);
        await generalLogRepository.createLog(
          'ExtractFiguresWarning',
          `${platformTeacherId},${new Date().toISOString()},Subject,${subjectId},Figure extraction failed (non-blocking): ${figureError instanceof Error ? figureError.message : 'Unknown error'}`,
          platformTeacherId
        );
      }
    } else {
      console.warn('[SubjectContentManagementService] No PDF file available for figure extraction');
    }
    
    // Step 2: Import lessons, topics, and concepts
    const correlationData: Array<{
      subjectId: string;
      lessonId: string;
      topicId: string;
      conceptId: string;
      extractedConceptTitle: string;
    }> = [];

    // Collect MongoDB chunk IDs and concept mappings for preload generation
    // Map: chunk_id -> array of subtopic mappings
    const chunkConceptMappings = new Map<string, UISubtopicMapping[]>();

    for (const extractedLesson of extractedContent.lessons) {
      // Create lesson in Supabase
      const lesson = await subjectRepository.createLesson({
        board_grade_subject_id: subjectId,
        title: extractedLesson.title,
        description: extractedLesson.description || null,
        order_number: extractedLesson.order,
        status: 'active'
      });

      // Create topics for this lesson
      for (const extractedTopic of extractedLesson.topics) {
        const topic = await topicRepository.createTopic({
          board_grade_subject_lesson_id: lesson.id,
          title: extractedTopic.title,
          description: extractedTopic.description || null,
          order_number: extractedTopic.order,
          status: 'active'
        });

        // Store MongoDB chunk ID if available for preload generation
        const chunkId = extractedTopic.chunkId;
        if (chunkId) {
          if (!chunkConceptMappings.has(chunkId)) {
            chunkConceptMappings.set(chunkId, []);
          }

          // Create concepts for this topic and collect mappings
          for (const extractedConcept of extractedTopic.concepts) {
            const concept = await conceptRepository.createConcept({
              board_grade_subject_lesson_topic_id: topic.id,
              title: extractedConcept.title,
              order_number: extractedConcept.order,
              status: 'active'
              // Note: AI explanations and assessments are stored in AI service, not Supabase
              // They will be fetched from AI service using the correlation IDs
            });

            // CRITICAL: Map Supabase concept ID to backend subtopic
            // This ensures backend uses the same ID, preventing ID mismatches
            chunkConceptMappings.get(chunkId)!.push({
              concept_id: concept.id,      // Supabase UUID becomes MongoDB subtopic_id
              title: concept.title,
              order: concept.order_number
            });

            // Store correlation data to send to AI service
            correlationData.push({
              subjectId,
              lessonId: lesson.id,
              topicId: topic.id,
              conceptId: concept.id,
              extractedConceptTitle: extractedConcept.title
            });
          }
        } else {
          // No chunk ID - create concepts without preload mapping
          for (const extractedConcept of extractedTopic.concepts) {
            const concept = await conceptRepository.createConcept({
              board_grade_subject_lesson_topic_id: topic.id,
              title: extractedConcept.title,
              order_number: extractedConcept.order,
              status: 'active'
            });

            // Store correlation data
            correlationData.push({
              subjectId,
              lessonId: lesson.id,
              topicId: topic.id,
              conceptId: concept.id,
              extractedConceptTitle: extractedConcept.title
            });
          }
        }
      }
    }

    // TODO: Send correlation data to AI service
    // This will correlate the extracted content with the created Supabase IDs
    // The unique key for AI service will be: subject->lesson->topic->concept
    // Example API call (placeholder):
    // await aiService.correlateExtractedContent({
    //   subjectId,
    //   correlations: correlationData.map(c => ({
    //     lessonId: c.lessonId,
    //     topicId: c.topicId,
    //     conceptId: c.conceptId,
    //     extractedConceptTitle: c.extractedConceptTitle
    //   }))
    // });
    console.log('[SubjectContentManagementService] Correlation data ready for AI service:', {
      subjectId,
      totalCorrelations: correlationData.length,
      note: 'AI service integration pending - correlation data prepared'
    });

    // Generate preloaded content for all chunks in parallel
    if (chunkConceptMappings.size > 0) {
      console.log('[SubjectContentManagementService] Preload generation summary:', {
        totalUniqueChunks: chunkConceptMappings.size,
        chunkDetails: Array.from(chunkConceptMappings.entries()).map(([chunkId, mappings]) => ({
          chunkId,
          conceptCount: mappings.length,
          conceptIds: mappings.map(m => m.concept_id)
        }))
      });

      // Call preload endpoint for each chunk ID with concept mappings
      const preloadResults = await Promise.allSettled(
        Array.from(chunkConceptMappings.entries()).map(([chunkId, mappings]) => {
          console.log(`[SubjectContentManagementService] Calling preload for chunk ${chunkId} with ${mappings.length} concepts`);
          return generatePreloadContent({
            chunk_id: chunkId,
            topic_ids: [],  // Backend will process all topics in chunk
            grade_level: undefined,
            subtopic_mappings: mappings  // ✅ CRITICAL: Pass Supabase concept IDs to backend
          });
        })
      );

      const successCount = preloadResults.filter(r => r.status === 'fulfilled' && r.value.success).length;
      const failureCount = preloadResults.filter(r => r.status === 'rejected' || (r.status === 'fulfilled' && !r.value.success)).length;

      const preloadResult = {
        success: failureCount === 0,
        message: `Preload generation: ${successCount} succeeded, ${failureCount} failed`,
        topics_processed: successCount,
        errors: preloadResults
          .filter(r => r.status === 'rejected' || (r.status === 'fulfilled' && !r.value.success))
          .map(r => r.status === 'rejected' ? r.reason.message : (r as PromiseFulfilledResult<UIPreloadResponse>).value.message)
      };

      console.log('[SubjectContentManagementService] Preload generation result:', {
        success: preloadResult.success,
        topicsProcessed: preloadResult.topics_processed,
        message: preloadResult.message,
        errors: preloadResult.errors
      });

      // Log preload generation status
      if (preloadResult.success) {
        await generalLogRepository.createLog(
          'PreloadContentGenerated',
          `${platformTeacherId},${new Date().toISOString()},Subject,${subjectId},Preload content generated for ${preloadResult.topics_processed} topics.`,
          platformTeacherId
        );
      } else {
        await generalLogRepository.createLog(
          'PreloadContentFailed',
          `${platformTeacherId},${new Date().toISOString()},Subject,${subjectId},Preload content generation failed: ${preloadResult.message}`,
          platformTeacherId
        );
      }
    }

    // Log the approval action
    await generalLogRepository.createLog(
      'ApproveExtractedContent',
      `${platformTeacherId},${new Date().toISOString()},Subject,${subjectId},Extracted content approved and imported: ${extractedContent.lessons.length} lessons, ${extractedContent.lessons.reduce((sum, l) => sum + l.topics.length, 0)} topics, ${extractedContent.lessons.reduce((sum, l) => sum + l.topics.reduce((tSum, t) => tSum + t.concepts.length, 0), 0)} concepts. Correlation data prepared for AI service.`,
      platformTeacherId
    );
  } catch (error) {
    console.error('[SubjectContentManagementService] Error approving extracted content:', error);
    throw error;
  }
}

/**
 * Generate preloaded content for all topics in a chunk (subject)
 * 
 * This endpoint generates preloaded content for all topics inside the given chunk using the provided chunk_id.
 * It runs the preload generation process for all topics in parallel.
 * 
 * @param request - Preload request containing chunk_id (MongoDB chunk ID from topic_chunks_raw), optional grade_level, and optional topic_ids
 * @returns Response indicating success/failure and number of topics processed
 */
export async function generatePreloadContent(
  request: UIPreloadRequest
): Promise<UIPreloadResponse> {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
  
  try {
    console.log('[SubjectContentManagementService] Generating preload content', {
      chunk_id: request.chunk_id,
      grade_level: request.grade_level,
      topic_ids: request.topic_ids,
      note: 'Calling POST /preload/generate endpoint'
    });

    const response = await fetch(`${API_BASE_URL}/preload/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chunk_id: request.chunk_id,
        grade_level: request.grade_level || null,
        topic_ids: request.topic_ids || [],
        subtopic_mappings: request.subtopic_mappings || []  // ✅ Pass concept ID mappings
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(`Preload generation failed: ${errorData.detail || response.statusText}`);
    }

    const result = await response.json();
    console.log('[SubjectContentManagementService] Preload generation completed', result);

    return {
      success: true,
      message: result.message || 'Preload content generated successfully',
      topics_processed: result.topics_processed || 0,
      errors: result.errors || []
    };
  } catch (error) {
    console.error('[SubjectContentManagementService] Error generating preload content:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error occurred',
      topics_processed: 0,
      errors: [error instanceof Error ? error.message : 'Unknown error']
    };
  }
}

/**
 * Regenerate all AI explanations for a concept
 * 
 * AI Service Integration:
 * - Uses Supabase IDs (subject->lesson->topic->concept) as unique key
 * - Sends custom prompt options to AI service
 * - AI service regenerates all explanations and stores them with concept correlation
 * 
 * @param conceptId - Concept ID from Supabase (used as correlation key)
 * @param options - Regeneration options (predefined prompt, custom prompt, related content links)
 * @returns Updated AI content with regenerated explanations
 */
export async function regenerateConceptExplanations(
  conceptId: string,
  options: {
    predefinedPrompt?: string;
    customPrompt?: string;
    relatedContentLinks?: string;
  }
): Promise<UIConceptAIContent> {
  try {
    // TODO: Call AI service to regenerate all explanations
    // Example API call (placeholder):
    // const response = await aiService.regenerateExplanations({
    //   conceptId, // Supabase concept ID for correlation
    //   predefinedPrompt: options.predefinedPrompt,
    //   customPrompt: options.customPrompt,
    //   relatedContentLinks: options.relatedContentLinks
    // });
    // return response.content; // Full UIConceptAIContent

    console.log('[SubjectContentManagementService] Regenerating concept explanations (placeholder)', {
      conceptId,
      options,
      note: 'AI service integration pending - will use conceptId as correlation key'
    });

    // Get current content and return updated version
    // AI service will regenerate explanations for all supported languages
    const currentContent = await getConceptAIContent(conceptId);
    const updatedExplanations: Record<string, UIConceptAIExplanation[]> = {};

    for (const lang of currentContent.supportedLanguages || []) {
      const langExplanations = currentContent.explanations[lang] || [];
      updatedExplanations[lang] = langExplanations.map((exp, idx) => ({
        ...exp,
        text: `[AI Service Integration Pending] Regenerated explanation ${idx + 1} (${lang}) will appear here after AI service integration.`
      }));
    }

    return {
      ...currentContent,
      explanations: updatedExplanations
    };
  } catch (error) {
    console.error('[SubjectContentManagementService] Error regenerating concept explanations:', error);
    throw error;
  }
}

/**
 * Regenerate a single AI explanation for a concept
 * 
 * @param conceptId - Concept ID from Supabase
 * @param explanationId - ID of the explanation to regenerate
 * @param options - Regeneration options
 * @returns Updated AI content with regenerated explanation
 */
export async function regenerateConceptExplanationItem(
  conceptId: string,
  explanationId: string,
  options: {
    predefinedPrompt?: string;
    customPrompt?: string;
    relatedContentLinks?: string;
  }
): Promise<UIConceptAIContent> {
  try {
    // TODO: Call AI service to regenerate specific explanation
    console.log('[SubjectContentManagementService] Regenerating concept explanation item (placeholder)', {
      conceptId,
      explanationId,
      options
    });

    // AI service will regenerate the specific explanation for all supported languages
    const currentContent = await getConceptAIContent(conceptId);
    const updatedExplanations: Record<string, UIConceptAIExplanation[]> = {};

    for (const lang of currentContent.supportedLanguages || []) {
      const langExplanations = currentContent.explanations[lang] || [];
      updatedExplanations[lang] = langExplanations.map(exp =>
        exp.id === explanationId
          ? { ...exp, text: `[AI Service Integration Pending] Regenerated explanation (${lang}) will appear here after AI service integration.` }
          : exp
      );
    }

    return {
      ...currentContent,
      explanations: updatedExplanations
    };
  } catch (error) {
    console.error('[SubjectContentManagementService] Error regenerating concept explanation item:', error);
    throw error;
  }
}

/**
 * Regenerate all AI examples for a concept
 * 
 * @param conceptId - Concept ID from Supabase
 * @param options - Regeneration options
 * @returns Updated AI content with regenerated examples
 */
export async function regenerateConceptExamples(
  conceptId: string,
  options: {
    predefinedPrompt?: string;
    customPrompt?: string;
    relatedContentLinks?: string;
  }
): Promise<UIConceptAIContent> {
  try {
    // TODO: Call AI service to regenerate all examples
    console.log('[SubjectContentManagementService] Regenerating concept examples (placeholder)', {
      conceptId,
      options
    });

    // AI service will regenerate examples for all supported languages
    const currentContent = await getConceptAIContent(conceptId);
    const updatedExamples: Record<string, UIConceptAIExample[]> = {};

    for (const lang of currentContent.supportedLanguages || []) {
      const langExamples = currentContent.examples[lang] || [];
      updatedExamples[lang] = langExamples.map((exp, idx) => ({
        ...exp,
        text: `[AI Service Integration Pending] Regenerated example ${idx + 1} (${lang}) will appear here after AI service integration.`
      }));
    }

    return {
      ...currentContent,
      examples: updatedExamples
    };
  } catch (error) {
    console.error('[SubjectContentManagementService] Error regenerating concept examples:', error);
    throw error;
  }
}

/**
 * Regenerate a single AI example for a concept
 * 
 * @param conceptId - Concept ID from Supabase
 * @param exampleId - ID of the example to regenerate
 * @param options - Regeneration options
 * @returns Updated AI content with regenerated example
 */
export async function regenerateConceptExampleItem(
  conceptId: string,
  exampleId: string,
  options: {
    predefinedPrompt?: string;
    customPrompt?: string;
    relatedContentLinks?: string;
  }
): Promise<UIConceptAIContent> {
  try {
    // TODO: Call AI service to regenerate specific example
    console.log('[SubjectContentManagementService] Regenerating concept example item (placeholder)', {
      conceptId,
      exampleId,
      options
    });

    // AI service will regenerate the specific example for all supported languages
    const currentContent = await getConceptAIContent(conceptId);
    const updatedExamples: Record<string, UIConceptAIExample[]> = {};

    for (const lang of currentContent.supportedLanguages || []) {
      const langExamples = currentContent.examples[lang] || [];
      updatedExamples[lang] = langExamples.map(exp =>
        exp.id === exampleId
          ? { ...exp, text: `[AI Service Integration Pending] Regenerated example (${lang}) will appear here after AI service integration.` }
          : exp
      );
    }

    return {
      ...currentContent,
      examples: updatedExamples
    };
  } catch (error) {
    console.error('[SubjectContentManagementService] Error regenerating concept example item:', error);
    throw error;
  }
}

/**
 * Regenerate AI explanation for a concept (legacy - kept for backward compatibility)
 * @deprecated Use regenerateConceptExplanations or regenerateConceptExplanationItem instead
 */
export async function regenerateConceptExplanation(
  conceptId: string,
  options: {
    predefinedPrompt?: string;
    customPrompt?: string;
    relatedContentLinks?: string;
  }
): Promise<string> {
  const result = await regenerateConceptExplanations(conceptId, options);
  // Get first explanation from first supported language
  const firstLang = result.supportedLanguages?.[0] || 'en';
  return result.explanations[firstLang]?.[0]?.text || '';
}

/**
 * Regenerate all AI assessment questions for a concept
 * 
 * AI Service Integration:
 * - Uses Supabase IDs (subject->lesson->topic->concept) as unique key
 * - Sends custom prompt options to AI service
 * - AI service regenerates all assessment questions and stores them with concept correlation
 * 
 * @param conceptId - Concept ID from Supabase (used as correlation key)
 * @param options - Regeneration options (predefined prompt, custom prompt, related content links)
 * @returns Updated AI content with regenerated assessment questions
 */
export async function regenerateConceptAssessments(
  conceptId: string,
  options: {
    predefinedPrompt?: string;
    customPrompt?: string;
    relatedContentLinks?: string;
  }
): Promise<UIConceptAIContent> {
  try {
    // TODO: Call AI service to regenerate all assessment questions
    console.log('[SubjectContentManagementService] Regenerating concept assessments (placeholder)', {
      conceptId,
      options,
      note: 'AI service integration pending - will use conceptId as correlation key'
    });

    // AI service will regenerate assessment questions for all supported languages
    const currentContent = await getConceptAIContent(conceptId);
    const updatedQuestions: Record<string, UIConceptAIAssessmentQuestion[]> = {};

    for (const lang of currentContent.supportedLanguages || []) {
      const langQuestions = currentContent.assessmentQuestions[lang] || [];
      updatedQuestions[lang] = langQuestions.map((q, idx) => ({
        ...q,
        text: `[AI Service Integration Pending] Regenerated assessment question ${idx + 1} (${lang}) will appear here after AI service integration.`,
        explanation: `[AI Service Integration Pending] Explanation for question ${idx + 1} (${lang}).`
      }));
    }

    return {
      ...currentContent,
      assessmentQuestions: updatedQuestions
    };
  } catch (error) {
    console.error('[SubjectContentManagementService] Error regenerating concept assessments:', error);
    throw error;
  }
}

/**
 * Regenerate a single AI assessment question for a concept
 * 
 * @param conceptId - Concept ID from Supabase
 * @param questionId - ID of the question to regenerate
 * @param options - Regeneration options
 * @returns Updated AI content with regenerated question
 */
export async function regenerateConceptAssessmentItem(
  conceptId: string,
  questionId: string,
  options: {
    predefinedPrompt?: string;
    customPrompt?: string;
    relatedContentLinks?: string;
  }
): Promise<UIConceptAIContent> {
  try {
    // TODO: Call AI service to regenerate specific question
    console.log('[SubjectContentManagementService] Regenerating concept assessment item (placeholder)', {
      conceptId,
      questionId,
      options
    });

    // AI service will regenerate the specific question for all supported languages
    const currentContent = await getConceptAIContent(conceptId);
    const updatedQuestions: Record<string, UIConceptAIAssessmentQuestion[]> = {};

    for (const lang of currentContent.supportedLanguages || []) {
      const langQuestions = currentContent.assessmentQuestions[lang] || [];
      updatedQuestions[lang] = langQuestions.map(q =>
        q.id === questionId
          ? {
            ...q,
            text: `[AI Service Integration Pending] Regenerated assessment question (${lang}) will appear here after AI service integration.`,
            explanation: `[AI Service Integration Pending] Explanation for question (${lang}).`
          }
          : q
      );
    }

    return {
      ...currentContent,
      assessmentQuestions: updatedQuestions
    };
  } catch (error) {
    console.error('[SubjectContentManagementService] Error regenerating concept assessment item:', error);
    throw error;
  }
}

/**
 * Regenerate AI assessment questions for a concept (legacy - kept for backward compatibility)
 * @deprecated Use regenerateConceptAssessments or regenerateConceptAssessmentItem instead
 */
export async function regenerateConceptAssessment(
  conceptId: string,
  options: {
    predefinedPrompt?: string;
    customPrompt?: string;
    relatedContentLinks?: string;
  }
): Promise<string[]> {
  const result = await regenerateConceptAssessments(conceptId, options);
  // Get questions from first supported language
  const firstLang = result.supportedLanguages?.[0] || 'en';
  return result.assessmentQuestions[firstLang]?.map(q => q.text) || [];
}

/**
 * Get concept AI content (explanations, examples, and assessments)
 * 
 * AI Service Integration:
 * - Uses Supabase concept ID as subtopic_id in preload endpoints
 * - Fetches AI-generated content from preload endpoints
 * - Supports multi-language content
 * 
 * @param conceptId - Concept ID from Supabase (used as subtopic_id)
 * @param language - Language code (default: 'en')
 * @returns Concept AI content (explanations, examples, and assessment questions)
 */
export async function getConceptAIContent(
  conceptId: string,
  language: string = 'en'
): Promise<UIConceptAIContent> {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

  try {
    console.log('[SubjectContentManagementService] Fetching concept AI content from preload endpoints', {
      conceptId,
      language,
      apiBaseUrl: API_BASE_URL
    });

    // Fetch all content in parallel for better performance
    const [explanationsRes, examplesRes, questionsRes] = await Promise.all([
      fetch(`${API_BASE_URL}/preload/subtopic/${conceptId}/explanations?language=${language}`),
      fetch(`${API_BASE_URL}/preload/subtopic/${conceptId}/examples?language=${language}`),
      fetch(`${API_BASE_URL}/preload/subtopic/${conceptId}/questions?language=${language}`)
    ]);

    // Check for errors
    if (!explanationsRes.ok || !examplesRes.ok || !questionsRes.ok) {
      throw new Error('Failed to fetch content from preload endpoints');
    }

    // Parse responses
    const explanationsData = await explanationsRes.json();
    const examplesData = await examplesRes.json();
    const questionsData = await questionsRes.json();

    console.log('[SubjectContentManagementService] Preload API responses:', {
      explanations: explanationsData,
      examples: examplesData,
      questions: questionsData
    });

    // Collect all images from all endpoints
    const allImages: any[] = [];

    // Extract images from explanations endpoint
    if (explanationsData.images && Array.isArray(explanationsData.images)) {
      allImages.push(...explanationsData.images);
    }

    // Extract images from examples endpoint
    if (examplesData.images && Array.isArray(examplesData.images)) {
      allImages.push(...examplesData.images);
    }

    // Extract images from questions endpoint
    if (questionsData.images && Array.isArray(questionsData.images)) {
      allImages.push(...questionsData.images);
    }

    console.log('[SubjectContentManagementService] Collected images:', {
      count: allImages.length,
      tags: allImages.map(img => img.image_tag)
    });

    // Map explanations: initial_explanation + additional_explanations
    const explanations: UIConceptAIExplanation[] = [];

    // Add initial explanation (Always add, even if empty, to reserve index 0)
    explanations.push({
      id: 'exp-1',
      text: explanationsData.initial_explanation || '',
      images: []
    });

    // Add additional explanations (array of arrays)
    if (explanationsData.additional_explanations && Array.isArray(explanationsData.additional_explanations)) {
      explanationsData.additional_explanations.forEach((paragraphs: string[], index: number) => {
        // Join paragraphs with double newline
        const text = Array.isArray(paragraphs) ? paragraphs.join('\n\n') : String(paragraphs);
        explanations.push({
          id: `exp-${index + 2}`,
          text,
          images: []
        });
      });
    }

    // Map examples: initial_examples + additional_examples
    const examples: UIConceptAIExample[] = [];

    // Add initial examples (Always add, even if empty, to reserve index 0)
    examples.push({
      id: 'ex-1',
      text: examplesData.initial_examples || '',
      images: []
    });

    // Add additional examples (array of strings)
    if (examplesData.additional_examples && Array.isArray(examplesData.additional_examples)) {
      examplesData.additional_examples.forEach((example: string, index: number) => {
        examples.push({
          id: `ex-${index + 2}`,
          text: example,
          images: []
        });
      });
    }

    // Map questions
    const assessmentQuestions: UIConceptAIAssessmentQuestion[] = [];

    if (questionsData.questions && Array.isArray(questionsData.questions)) {
      questionsData.questions.forEach((q: any, index: number) => {
        assessmentQuestions.push({
          id: `q-${index + 1}`,
          text: q.question || '',
          images: [],
          explanation: q.expected_keywords
            ? `Expected keywords: ${q.expected_keywords.join(', ')}`
            : 'No explanation provided'
        });
      });
    }

    // Return multi-language structure
    // For now, we only have the requested language
    return {
      explanations: {
        [language]: explanations
      },
      examples: {
        [language]: examples
      },
      assessmentQuestions: {
        [language]: assessmentQuestions
      },
      images: {
        [language]: allImages
      },
      supportedLanguages: [language],
      status: 'Draft'
    };

  } catch (error) {
    console.error('[SubjectContentManagementService] Error getting concept AI content:', error);

    // Fallback to placeholder data on error
    console.warn('[SubjectContentManagementService] Falling back to placeholder data');

    const placeholderExplanations = [
      {
        id: '1',
        text: '[Error loading from AI service] Please check if the backend is running and try again.',
        images: []
      }
    ];

    const placeholderExamples = [
      {
        id: '1',
        text: '[Error loading from AI service] Please check if the backend is running and try again.',
        images: []
      }
    ];

    const placeholderQuestions = [
      {
        id: '1',
        text: '[Error loading from AI service] Please check if the backend is running and try again.',
        images: [],
        explanation: 'Error details: ' + (error instanceof Error ? error.message : 'Unknown error')
      }
    ];

    return {
      explanations: {
        [language]: placeholderExplanations
      },
      examples: {
        [language]: placeholderExamples
      },
      assessmentQuestions: {
        [language]: placeholderQuestions
      },
      images: {
        [language]: []
      },
      supportedLanguages: [language],
      status: 'Draft'
    };
  }
}

/**
 * Update a specific explanation item using PATCH endpoint
 * @param subtopicId - The subtopic (concept) ID
 * @param index - 0-based index of the explanation to update
 * @param language - Language code ('en' or 'ta')
 * @param content - Array of markdown strings for the explanation
 * @returns Updated subtopic data
 */
export async function updateExplanationItem(
  subtopicId: string,
  index: number,
  language: string,
  content: string[]
): Promise<any> {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

  try {
    console.log('[SubjectContentManagementService] Updating explanation item', {
      subtopicId,
      index,
      language,
      contentLength: content.length
    });

    const response = await fetch(
      `${API_BASE_URL}/preload/subtopic/${subtopicId}/explanation/${index}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          language,
          content
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to update explanation: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    console.log('[SubjectContentManagementService] Explanation updated successfully');
    return data;
  } catch (error) {
    console.error('[SubjectContentManagementService] Error updating explanation:', error);
    throw error;
  }
}

/**
 * Update a specific example item using PATCH endpoint
 * @param subtopicId - The subtopic (concept) ID
 * @param index - 0-based index of the example to update
 * @param language - Language code ('en' or 'ta')
 * @param content - Single markdown string for the example
 * @returns Updated subtopic data
 */
export async function updateExampleItem(
  subtopicId: string,
  index: number,
  language: string,
  content: string
): Promise<any> {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

  try {
    console.log('[SubjectContentManagementService] Updating example item', {
      subtopicId,
      index,
      language,
      contentLength: content.length
    });

    const response = await fetch(
      `${API_BASE_URL}/preload/subtopic/${subtopicId}/example/${index}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          language,
          content
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to update example: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    console.log('[SubjectContentManagementService] Example updated successfully');
    return data;
  } catch (error) {
    console.error('[SubjectContentManagementService] Error updating example:', error);
    throw error;
  }
}

/**
 * Update a specific assessment question item using PATCH endpoint
 * @param subtopicId - The subtopic (concept) ID
 * @param index - 0-based index of the question to update
 * @param language - Language code ('en' or 'ta')
 * @param question - Question text
 * @param expectedKeywords - Array of expected keywords
 * @param difficulty - Difficulty level ('basic', 'medium', or 'advanced')
 * @returns Updated subtopic data
 */
export async function updateQuestionItem(
  subtopicId: string,
  index: number,
  language: string,
  question: string,
  expectedKeywords: string[],
  difficulty: 'basic' | 'medium' | 'advanced'
): Promise<any> {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

  try {
    console.log('[SubjectContentManagementService] Updating question item', {
      subtopicId,
      index,
      language,
      difficulty
    });

    const response = await fetch(
      `${API_BASE_URL}/preload/subtopic/${subtopicId}/question/${index}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          language,
          question,
          expected_keywords: expectedKeywords,
          difficulty
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to update question: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    console.log('[SubjectContentManagementService] Question updated successfully');
    return data;
  } catch (error) {
    console.error('[SubjectContentManagementService] Error updating question:', error);
    throw error;
  }
}

/**
 * Update a specific field in the initial presentation content
 * @param subtopicId - The subtopic (concept) ID
 * @param field - The field path to update (e.g. "preloaded_interactions.initial_presentation.en.examples")
 * @param value - The new value for the field
 * @returns Updated subtopic data
 */
export async function updateInitialContent(
  subtopicId: string,
  field: string,
  value: string
): Promise<any> {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

  try {
    console.log('[SubjectContentManagementService] Updating initial content field', {
      subtopicId,
      field
    });

    const response = await fetch(
      `${API_BASE_URL}/preload/subtopic/${subtopicId}/field`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          field,
          value
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to update initial content: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    console.log('[SubjectContentManagementService] Initial content updated successfully');
    return data;
  } catch (error) {
    console.error('[SubjectContentManagementService] Error updating initial content:', error);
    throw error;
  }
}

/**
 * Add a new explanation to a subtopic (not in initial presentation)
 * @param subtopicId - The subtopic (concept) ID
 * @param language - Language code ('en' or 'ta')
 * @param content - Array of markdown strings for the explanation
 * @returns Response with updated subtopic data and extracted images
 */
export async function addExplanation(
  subtopicId: string,
  language: string,
  content: string[]
): Promise<any> {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

  try {
    console.log('[SubjectContentManagementService] Adding explanation', {
      subtopicId,
      language,
      contentLength: content.length
    });

    const response = await fetch(
      `${API_BASE_URL}/preload/subtopic/${subtopicId}/add-explanation`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          language,
          content
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to add explanation: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    console.log('[SubjectContentManagementService] Explanation added successfully');
    return data;
  } catch (error) {
    console.error('[SubjectContentManagementService] Error adding explanation:', error);
    throw error;
  }
}

/**
 * Add a new example to a subtopic (not in initial presentation)
 * @param subtopicId - The subtopic (concept) ID
 * @param language - Language code ('en' or 'ta')
 * @param content - Single markdown string for the example
 * @returns Response with updated subtopic data and extracted images
 */
export async function addExample(
  subtopicId: string,
  language: string,
  content: string
): Promise<any> {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

  try {
    console.log('[SubjectContentManagementService] Adding example', {
      subtopicId,
      language,
      contentLength: content.length
    });

    const response = await fetch(
      `${API_BASE_URL}/preload/subtopic/${subtopicId}/add-example`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          language,
          content
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to add example: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    console.log('[SubjectContentManagementService] Example added successfully');
    return data;
  } catch (error) {
    console.error('[SubjectContentManagementService] Error adding example:', error);
    throw error;
  }
}

/**
 * Add a new assessment question to a subtopic
 * @param subtopicId - The subtopic (concept) ID
 * @param language - Language code ('en' or 'ta')
 * @param question - Question text
 * @param expectedKeywords - Array of expected keywords
 * @param difficulty - Difficulty level ('basic', 'medium', or 'advanced')
 * @returns Response with updated subtopic data and extracted images
 */
export async function addAssessment(
  subtopicId: string,
  language: string,
  question: string,
  expectedKeywords: string[],
  difficulty: 'basic' | 'medium' | 'advanced'
): Promise<any> {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

  try {
    console.log('[SubjectContentManagementService] Adding assessment', {
      subtopicId,
      language,
      difficulty
    });

    const response = await fetch(
      `${API_BASE_URL}/preload/subtopic/${subtopicId}/add-assessment`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          language,
          question,
          expected_keywords: expectedKeywords,
          difficulty
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to add assessment: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    console.log('[SubjectContentManagementService] Assessment added successfully');
    return data;
  } catch (error) {
    console.error('[SubjectContentManagementService] Error adding assessment:', error);
    throw error;
  }
}

/**
 * Validation result for AI content approval
 */
export interface AIContentValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Validate AI content for approval
 * Requirements:
 * - At least 1 explanation
 * - At least 2 examples
 * - At least 5 assessment questions
 * - All fields must be valid and populated
 * 
 * @param content - The AI content to validate
 * @returns Validation result with errors if any
 */
/**
 * Validate AI content for approval
 * Requirements (per language):
 * - At least 1 explanation
 * - At least 2 examples
 * - At least 5 assessment questions
 * - All fields must be valid and populated
 * 
 * @param content - The AI content to validate
 * @param languageCode - Optional: validate for a specific language. If not provided, validates all languages
 * @returns Validation result with errors if any
 */
export function validateAIContentForApproval(
  content: UIConceptAIContent,
  languageCode?: string
): AIContentValidationResult {
  const errors: string[] = [];
  const languagesToValidate = languageCode
    ? [languageCode]
    : (content.supportedLanguages || Object.keys(content.explanations || {}));

  // Validate each language
  for (const lang of languagesToValidate) {
    const explanations = content.explanations[lang] || [];
    const examples = content.examples[lang] || [];
    const assessmentQuestions = content.assessmentQuestions[lang] || [];

    // Check explanations for this language
    if (explanations.length === 0) {
      errors.push(`Language ${lang}: At least 1 explanation is required`);
    } else {
      explanations.forEach((explanation, index) => {
        if (!explanation.text || explanation.text.trim().length === 0) {
          errors.push(`Language ${lang}: Explanation ${index + 1} is empty or invalid`);
        }
      });
    }

    // Check examples for this language
    if (examples.length < 2) {
      errors.push(`Language ${lang}: At least 2 examples are required`);
    } else {
      examples.forEach((example, index) => {
        if (!example.text || example.text.trim().length === 0) {
          errors.push(`Language ${lang}: Example ${index + 1} is empty or invalid`);
        }
      });
    }

    // Check assessment questions for this language
    if (assessmentQuestions.length < 3) {
      errors.push(`Language ${lang}: At least 3 assessment questions are required`);
    } else {
      assessmentQuestions.forEach((question, index) => {
        if (!question.text || question.text.trim().length === 0) {
          errors.push(`Language ${lang}: Assessment question ${index + 1} is empty or invalid`);
        }
        if (!question.explanation || question.explanation.trim().length === 0) {
          errors.push(`Language ${lang}: Assessment question ${index + 1} is missing an explanation`);
        }
      });
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Approve concept AI content
 * 
 * AI Service Integration:
 * - Updates status to 'Approved' in AI service
 * - Uses Supabase concept ID as correlation key
 * 
 * @param conceptId - Concept ID from Supabase (used as correlation key)
 * @returns Updated AI content with 'Approved' status
 */
/**
 * Approve and save entire AI concept content to AI service
 * This is the ONLY method that should persist changes to AI content.
 * All create/update/delete operations should modify local state first,
 * then call this method to validate, save, and approve everything atomically.
 * 
 * @param conceptId - Concept ID from Supabase
 * @param content - Complete AI content object with all explanations, examples, and questions
 * @returns Updated AI content with Approved status
 */
export async function approveConceptAIContent(
  conceptId: string,
  content: UIConceptAIContent
): Promise<UIConceptAIContent> {
  try {
    // Validate content before saving and approving
    const validation = validateAIContentForApproval(content);
    if (!validation.isValid) {
      throw new Error(`Cannot approve content: ${validation.errors.join('; ')}`);
    }

    // TODO: Call AI service to save entire content atomically
    // Example API call (placeholder):
    // await aiService.saveConceptContent({
    //   conceptId, // Supabase concept ID for correlation
    //   content: {
    //     explanations: content.explanations,
    //     examples: content.examples,
    //     assessmentQuestions: content.assessmentQuestions
    //   },
    //   status: 'Approved'
    // });

    // Calculate totals across all languages
    const totalExplanations = Object.values(content.explanations || {}).reduce((sum, arr) => sum + arr.length, 0);
    const totalExamples = Object.values(content.examples || {}).reduce((sum, arr) => sum + arr.length, 0);
    const totalQuestions = Object.values(content.assessmentQuestions || {}).reduce((sum, arr) => sum + arr.length, 0);

    console.log('[SubjectContentManagementService] Saving and approving concept AI content (placeholder)', {
      conceptId,
      supportedLanguages: content.supportedLanguages || [],
      totalExplanations,
      totalExamples,
      totalQuestions,
      note: 'AI service integration pending - will save entire content atomically and set status to Approved'
    });

    // Return content with Approved status
    return {
      ...content,
      status: 'Approved'
    };
  } catch (error) {
    console.error('[SubjectContentManagementService] Error approving concept AI content:', error);
    throw error;
  }
}


/**
 * Get all concepts for a subject (without AI content)
 * This is used for listing concepts in the concepts tab
 * AI content is only fetched when viewing a specific concept's AI content page
 * 
 * @param platformTeacherId - Platform teacher ID
 * @param subjectId - Subject ID
 * @returns Array of concepts (without AI content)
 */
export async function getConceptsForSubject(
  platformTeacherId: string,
  subjectId: string
): Promise<UIConcept[]> {
  try {
    // Get all lessons for the subject
    const lessons = await subjectRepository.getLessons(subjectId);
    const concepts: UIConcept[] = [];

    for (const lesson of lessons) {
      const topics = await getTopics(lesson.id);
      for (const topic of topics) {
        const topicConcepts = await getTopicConcepts(topic.id);
        for (const concept of topicConcepts) {
          concepts.push(concept); // Already a UIConcept, no mapping needed
        }
      }
    }

    return concepts;
  } catch (error) {
    console.error('[SubjectContentManagementService] Error getting concepts:', error);
    throw error;
  }
}



/**
 * Validate subject content (comprehensive validation)
 */
export async function validateSubjectContent(
  platformTeacherId: string,
  subjectId: string
): Promise<UIContentValidation> {
  try {
    const subject = await subjectRepository.getSubjectById(subjectId);
    if (!subject) {
      throw new Error('Subject not found');
    }

    const lessons = await subjectRepository.getLessons(subjectId);
    const validationSteps: UIContentValidation['validationSteps'] = [];

    // Check 1: Subject has lessons
    validationSteps.push({
      step: 'Subject has lessons',
      status: lessons.length > 0 ? 'passed' : 'failed',
      details: lessons.length > 0 ? `${lessons.length} lessons found` : 'No lessons found',
      issues: lessons.length === 0 ? ['Subject has no lessons'] : undefined
    });

    // Check 2: All lessons have topics
    let allLessonsHaveTopics = true;
    for (const lesson of lessons) {
      const topics = await getTopics(lesson.id);
      if (topics.length === 0) {
        allLessonsHaveTopics = false;
        break;
      }
    }
    validationSteps.push({
      step: 'All lessons have topics',
      status: allLessonsHaveTopics ? 'passed' : 'failed',
      details: allLessonsHaveTopics ? 'All lessons have topics' : 'Some lessons are missing topics',
      issues: allLessonsHaveTopics ? undefined : ['Some lessons have no topics']
    });

    // Check 3: All topics have concepts
    let allTopicsHaveConcepts = true;
    for (const lesson of lessons) {
      const topics = await getTopics(lesson.id);
      for (const topic of topics) {
        const concepts = await getTopicConcepts(topic.id);
        if (concepts.length === 0) {
          allTopicsHaveConcepts = false;
          break;
        }
      }
      if (!allTopicsHaveConcepts) break;
    }
    validationSteps.push({
      step: 'All topics have concepts',
      status: allTopicsHaveConcepts ? 'passed' : 'failed',
      details: allTopicsHaveConcepts ? 'All topics have concepts' : 'Some topics are missing concepts',
      issues: allTopicsHaveConcepts ? undefined : ['Some topics have no concepts']
    });

    // Check 4: Practice configuration validation (ensure all topics have configuration)
    // Practice configuration is at subject level, so all topics inherit it
    // We need to check if the subject has a practice configuration assigned
    const hasPracticeConfiguration = !!subject.practice_configuration_id;
    const practiceConfigIssues: string[] = [];

    if (!hasPracticeConfiguration) {
      practiceConfigIssues.push('Subject has no practice configuration assigned');
    } else {
      // Verify the practice configuration exists and is valid
      const practiceConfig = await practiceConfigurationRepository.getPracticeConfigurationById(subject.practice_configuration_id);
      if (!practiceConfig) {
        practiceConfigIssues.push('Practice configuration assigned to subject does not exist or is invalid');
      }
    }

    validationSteps.push({
      step: 'Practice configuration validation',
      status: hasPracticeConfiguration && practiceConfigIssues.length === 0 ? 'passed' : 'failed',
      details: hasPracticeConfiguration
        ? 'All topics inherit practice configuration from subject'
        : 'Subject has no practice configuration assigned',
      issues: practiceConfigIssues.length > 0 ? practiceConfigIssues : undefined
    });

    // Calculate overall score (now 4 checks, so 25% each)
    const passedSteps = validationSteps.filter(step => step.status === 'passed').length;
    const overallScore = (passedSteps / validationSteps.length) * 100;
    const needsManualReview = validationSteps.some(step => step.status === 'failed' || step.status === 'needs_review');

    // Log validation
    await generalLogRepository.createLog(
      'ValidateSubjectContent',
      `${platformTeacherId},${new Date().toISOString()},Subject,${subjectId},Validation completed: ${Math.round(overallScore)}%`,
      platformTeacherId
    );

    return {
      subjectId,
      validationStatus: needsManualReview ? 'failed' : 'complete',
      validationSteps,
      overallScore: Math.round(overallScore),
      needsManualReview,
      validatedAt: new Date().toISOString()
    };
  } catch (error) {
    console.error('[SubjectContentManagementService] Error validating subject content:', error);
    throw error;
  }
}

/**
 * Get practice configuration for a subject
 * Returns the practice configuration linked to the subject
 * Note: Subjects only use Daily type practice configurations
 * Topics in the subject automatically inherit this configuration during daily practice
 */
export async function getSubjectPracticeConfiguration(
  subjectId: string
): Promise<UIPracticeConfiguration | null> {
  try {
    // Use repository to fetch practice configuration
    const config = await subjectRepository.getSubjectPracticeConfiguration(subjectId);
    if (!config) {
      return null;
    }

    // Map to UI model
    return mapDbPracticeConfigurationToUIPracticeConfiguration(config);
  } catch (error) {
    console.error('[SubjectContentManagementService] Error getting subject practice configuration:', error);
    return null;
  }
}

/**
 * Get practice configuration by ID
 * Returns the practice configuration by its ID (any type)
 * Note: For subject display, this will typically be Daily type
 */
export async function getPracticeConfigurationById(
  practiceConfigurationId: string
): Promise<UIPracticeConfiguration | null> {
  try {
    // Use PracticeConfigurationRepository to fetch practice configuration
    const config = await practiceConfigurationRepository.getPracticeConfigurationById(practiceConfigurationId);
    if (!config) {
      return null;
    }

    // Map to UI model
    return mapDbPracticeConfigurationToUIPracticeConfiguration(config);
  } catch (error) {
    console.error('[SubjectContentManagementService] Error getting practice configuration by ID:', error);
    return null;
  }
}

/**
 * Image extraction types for /images/extract-figures endpoint
 */
export interface ExtractFiguresRequest {
  pdf_file: File | Blob;
  page_number?: number;  // Optional: if omitted, extracts from ALL pages
  figure_text?: string;  // Optional: specific figure text to search for
  save_to_db?: boolean;  // Whether to save extracted images to MongoDB
  chapter_number?: number;  // Chapter number for organization
  collection_name?: string;  // MongoDB collection name
}

export interface ExtractedFigure {
  image_index: number;
  page_number: number;
  caption: string;
  base64_data: string;
  width: number;
  height: number;
  aspect_ratio: number;
  filter_status: string;
  filter_reason: string;
  sub_label: string | null;
}

export interface ExtractFiguresResponse {
  page_number: number;
  total_pages: number;
  raw_image_count: number;
  accepted_count: number;
  rejected_count: number;
  composite_count: number;
  images: ExtractedFigure[];
  text_blocks: any[];
  caption_candidates: any[];
  composite_figures?: any[];  // Optional for backward compatibility
  saved_to_db: boolean;
  db_image_ids: string[];
}

/**
 * Extract figures from a PDF file
 * 
 * Calls POST /images/extract-figures to extract all figures/images from a PDF
 * with their captions, filters out QR codes and low-quality images.
 * 
 * @param request - Extract figures request with PDF file and optional parameters
 * @returns Response with extracted images in base64 format
 */
export async function extractFiguresFromPDF(
  request: ExtractFiguresRequest
): Promise<ExtractFiguresResponse> {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
  
  try {
    console.log('[SubjectContentManagementService] Extracting figures from PDF', {
      hasFile: !!request.pdf_file,
      page_number: request.page_number ?? 'ALL PAGES',
      figure_text: request.figure_text || 'none',
      save_to_db: request.save_to_db,
      chapter_number: request.chapter_number,
      note: 'Calling POST /images/extract-figures endpoint'
    });

    const formData = new FormData();
    formData.append('pdf_file', request.pdf_file);
    
    if (request.page_number !== undefined) {
      formData.append('page_number', request.page_number.toString());
    }
    if (request.figure_text) {
      formData.append('figure_text', request.figure_text);
    }
    if (request.save_to_db !== undefined) {
      formData.append('save_to_db', request.save_to_db.toString());
    }
    if (request.chapter_number !== undefined) {
      formData.append('chapter_number', request.chapter_number.toString());
    }
    if (request.collection_name) {
      formData.append('collection_name', request.collection_name);
    }

    const response = await fetch(`${API_BASE_URL}/images/extract-figures`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(`Figure extraction failed: ${errorData.detail || response.statusText}`);
    }

    const result: ExtractFiguresResponse = await response.json();
    console.log('[SubjectContentManagementService] Figure extraction completed', {
      pageNumber: result.page_number,
      totalPages: result.total_pages,
      rawImageCount: result.raw_image_count,
      acceptedCount: result.accepted_count,
      rejectedCount: result.rejected_count,
      compositeCount: result.composite_count,
      imageCount: result.images.length,
      savedToDb: result.saved_to_db,
      dbImageIds: result.db_image_ids
    });

    // Warning if no images were found
    if (result.raw_image_count === 0) {
      console.warn('[SubjectContentManagementService] ⚠️ Figure extraction found 0 raw images. PDF may not contain extractable images.');
    } else if (result.accepted_count === 0 && result.raw_image_count > 0) {
      console.warn(`[SubjectContentManagementService] ⚠️ Found ${result.raw_image_count} raw images but all were rejected by filters.`);
    }

    return result;
  } catch (error) {
    console.error('[SubjectContentManagementService] Error extracting figures from PDF:', error);
    throw error;
  }
}

