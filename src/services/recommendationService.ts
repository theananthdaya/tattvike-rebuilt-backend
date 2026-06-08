import { getProfile } from './profileService';
import { getSubjectsByGradeBySchoolByStatus, getAllProgressForSubject } from './subjectService';
import { getSubjectProgressSummary } from './subjectService';
import { getExamProgressSummary, getExamAssessments, getExamTopicsWithProgress } from './examService';
import { getDailyCachedRecommendations, cacheDailyRecommendations } from './recommendationCacheService';
import { generateAIRecommendations, StudentDataForAI, checkAIServiceAvailability } from './aiRecommendationService';
import { getUserPerformanceMetrics } from './performanceMetricsService';
import { getLearningPatterns } from './learningPatternsService';
import { subjectRepository } from '@/repositories/implementations/SubjectRepositoryImpl';
import { getTopics } from './topicService';
import { getTeachingScheduleForSchoolSubject } from './teachingScheduleService';
import { schoolRepository } from '@/repositories/implementations/SchoolRepositoryImpl';
import { getAcademicCalendarForSchool } from './academicCalendarService';

export interface LearningRecommendation {
  id: string;
  title: string;
  subject: string;
  subjectId: string;
  priority: 1 | 2 | 3 | 4 | 5;
  reason: string;
  timeEstimate: number;
  type: 'revision' | 'practice' | 'exam-prep' | 'catch-up' | 'preparation' | 'spaced-repetition';
  targetPath: string;
  urgency: 'high' | 'medium' | 'low';
}

export interface RecommendationResult {
  recommendations: LearningRecommendation[];
  source: 'ai' | 'rule-based';
  fallbackReason?: string;
  aiConfidence?: number;
  fromCache?: boolean; // true if served from daily cache
}

export interface RecommendationOptions {
  forceRegenerate?: boolean; // Force regeneration even if cache exists
  // Note: Exam data is now fetched internally in gatherStudentData
}



/**
 * Calculate comprehensive exam readiness for a specific subject
 */
async function calculateExamReadiness(subjectId: string, examId: string, userId: string) {
  try {
    const summary = await getExamProgressSummary(userId, examId);
    
    // Comprehensive readiness calculation
    const totalTopics = summary.totalTopics || 0;
    const revised = summary.revised || 0;
    const practiced = summary.practiced || 0;
    
    // Content readiness (how much of the syllabus is covered)
    const contentReadiness = totalTopics > 0 ? Math.round((revised / totalTopics) * 100) : 0;
    
    // Practice readiness (how well prepared through practice)
    const practiceReadiness = revised > 0 ? Math.round((practiced / revised) * 100) : 0;
    
    // Overall readiness (weighted average: 60% content, 40% practice)
    const overallReadiness = Math.round(contentReadiness * 0.6 + practiceReadiness * 0.4);
    
    // Identify weak areas
    const weakAreas = [];
    if (contentReadiness < 70) weakAreas.push('content-coverage');
    if (practiceReadiness < 60) weakAreas.push('practice');
    if (overallReadiness < 50) weakAreas.push('overall-preparation');
    
    // Determine preparation phase
    let preparationPhase = 'not-started';
    if (overallReadiness >= 80) preparationPhase = 'excellent';
    else if (overallReadiness >= 60) preparationPhase = 'good';
    else if (overallReadiness >= 40) preparationPhase = 'moderate';
    else if (overallReadiness >= 20) preparationPhase = 'needs-work';
    else preparationPhase = 'critical';
    
    return { 
      readiness: overallReadiness, 
      contentReadiness,
      practiceReadiness,
      summary,
      weakAreas,
      preparationPhase,
      totalTopics,
      revised,
      practiced
    };
  } catch (error) {
    console.error('Error calculating exam readiness:', error);
    return { 
      readiness: 0, 
      contentReadiness: 0,
      practiceReadiness: 0,
      summary: { revised: 0, totalTopics: 0, practiced: 0 },
      weakAreas: ['content-coverage', 'practice'],
      preparationPhase: 'critical',
      totalTopics: 0,
      revised: 0,
      practiced: 0
    };
  }
}

/**
 * Analyze a subject for comprehensive learning recommendations
 */
async function analyzeSubjectForRecommendations(
  subject: any, 
  progress: any, 
  nextExam: any,
  userId: string
): Promise<LearningRecommendation[]> {
  const recommendations: LearningRecommendation[] = [];
  
  // Check if this subject is part of an upcoming exam
  const isExamSubject = nextExam && nextExam.subjectsProgress && nextExam.subjectsProgress.some((s: any) => s.subjectId === subject.id);
  const examSubject = isExamSubject ? nextExam.subjectsProgress.find((s: any) => s.subjectId === subject.id) : null;
  const examProgress = examSubject ? await calculateExamReadiness(subject.id, examSubject.examId, userId) : null;
  const daysRemaining = nextExam?.daysRemaining;
  
  // ===== EXAM PREPARATION RECOMMENDATIONS =====
  if (isExamSubject && examProgress && daysRemaining !== undefined) {
    
    // PRIORITY 1: Critical Exam Gaps (2 weeks before)
    if (daysRemaining <= 14) {
      // Unrevised exam topics (highest priority)
      if (examProgress.revised < examProgress.totalTopics) {
        const unrevisedTopics = examProgress.totalTopics - examProgress.revised;
        recommendations.push({
          id: `critical-gaps-${subject.id}`,
          title: `CRITICAL: Complete ${subject.title} exam topics`,
          subject: subject.title,
          subjectId: subject.id,
          priority: 1,
          reason: `${unrevisedTopics} exam topics not revised - ${examProgress.contentReadiness}% content ready`,
          timeEstimate: unrevisedTopics * 20,
          type: 'exam-prep',
          targetPath: `/assessments/${nextExam.id}`,
          urgency: 'high'
        });
      }
      
      // Weak areas focus
      if (examProgress.weakAreas.includes('practice') && examProgress.revised > 0) {
        const unpracticedTopics = examProgress.revised - examProgress.practiced;
        recommendations.push({
          id: `weak-areas-${subject.id}`,
          title: `Focus on weak areas in ${subject.title}`,
          subject: subject.title,
          subjectId: subject.id,
          priority: 1,
          reason: `${unpracticedTopics} topics need practice - ${examProgress.practiceReadiness}% practice ready`,
          timeEstimate: unpracticedTopics * 15,
          type: 'exam-prep',
          targetPath: `/assessments/${nextExam.id}`,
          urgency: 'high'
        });
      }
    }
    
    // PRIORITY 2: Intensive Preparation (1 week before)
    if (daysRemaining <= 7) {
      if (examProgress.readiness < 70) {
        recommendations.push({
          id: `intensive-prep-${subject.id}`,
          title: `Intensive ${subject.title} exam preparation`,
          subject: subject.title,
          subjectId: subject.id,
          priority: 2,
          reason: `${daysRemaining} days left - ${examProgress.readiness}% overall ready`,
          timeEstimate: 60,
          type: 'exam-prep',
          targetPath: `/assessments/${nextExam.id}`,
          urgency: 'high'
        });
      }
      
      // Mock exam practice
      if (examProgress.readiness >= 50) {
        recommendations.push({
          id: `mock-exam-${subject.id}`,
          title: `Practice ${subject.title} mock exam`,
          subject: subject.title,
          subjectId: subject.id,
          priority: 2,
          reason: `Build confidence and test readiness`,
          timeEstimate: 45,
          type: 'exam-prep',
          targetPath: `/assessments/${nextExam.id}`,
          urgency: 'high'
        });
      }
    }
    
    // PRIORITY 3: Final Preparation (2-3 days before)
    if (daysRemaining <= 3) {
      recommendations.push({
        id: `final-revision-${subject.id}`,
        title: `Final revision for ${subject.title}`,
        subject: subject.title,
        subjectId: subject.id,
        priority: 3,
        reason: `Last chance to review key concepts - ${examProgress.readiness}% ready`,
        timeEstimate: 45,
        type: 'exam-prep',
        targetPath: `/assessments/${nextExam.id}`,
        urgency: 'high'
      });
      
      // Time management practice
      if (examProgress.readiness >= 60) {
        recommendations.push({
          id: `time-management-${subject.id}`,
          title: `Time management practice for ${subject.title}`,
          subject: subject.title,
          subjectId: subject.id,
          priority: 3,
          reason: `Practice answering questions within time limits`,
          timeEstimate: 30,
          type: 'exam-prep',
          targetPath: `/assessments/${nextExam.id}`,
          urgency: 'medium'
        });
      }
    }
    
    // PRIORITY 4: Early Preparation (3-4 weeks before)
    if (daysRemaining <= 28 && daysRemaining > 14) {
      if (examProgress.readiness < 40) {
        recommendations.push({
          id: `early-prep-${subject.id}`,
          title: `Start ${subject.title} exam preparation`,
          subject: subject.title,
          subjectId: subject.id,
          priority: 4,
          reason: `Plan ahead - exam in ${daysRemaining} days`,
          timeEstimate: 30,
          type: 'exam-prep',
          targetPath: `/assessments/${nextExam.id}`,
          urgency: 'medium'
        });
      }
    }
  }
  
  // ===== REGULAR LEARNING RECOMMENDATIONS =====
  
  // PRIORITY 4: Daily revision for non-exam subjects or ongoing learning
  if (progress.taught > progress.revised) {
    const pendingRevisions = progress.taught - progress.revised;
    const isUrgent = isExamSubject && daysRemaining <= 7;
    
    recommendations.push({
      id: `daily-revision-${subject.id}`,
      title: `Complete daily revision for ${subject.title}`,
      subject: subject.title,
      subjectId: subject.id,
      priority: isUrgent ? 1 : 4,
      reason: `${pendingRevisions} topics taught but not revised`,
      timeEstimate: pendingRevisions * 15,
      type: 'revision',
      targetPath: `/subjects/${subject.id}`,
      urgency: isUrgent ? 'high' : 'medium'
    });
  }
  
  // PRIORITY 5: Practice for revised topics
  if (progress.revised > progress.practiced) {
    const pendingPractice = progress.revised - progress.practiced;
    const isUrgent = isExamSubject && daysRemaining <= 3;
    
    recommendations.push({
      id: `practice-${subject.id}`,
      title: `Practice ${subject.title} topics`,
      subject: subject.title,
      subjectId: subject.id,
      priority: isUrgent ? 2 : 5,
      reason: `${pendingPractice} topics revised but not practiced`,
      timeEstimate: pendingPractice * 10,
      type: 'practice',
      targetPath: `/subjects/${subject.id}?tab=practice`,
      urgency: isUrgent ? 'high' : 'medium'
    });
  }
  
  return recommendations;
}

/**
 * Sort recommendations by priority and urgency
 */
function sortRecommendationsByPriority(recommendations: LearningRecommendation[]): LearningRecommendation[] {
  return recommendations.sort((a, b) => {
    // First by priority (1 is highest, 5 is lowest)
    if (a.priority !== b.priority) {
      return a.priority - b.priority;
    }
    
    // Then by urgency
    const urgencyOrder = { high: 0, medium: 1, low: 2 };
    return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
  });
}

/**
 * Generate rule-based recommendations (fallback when AI is unavailable)
 */
async function generateRuleBasedRecommendations(userId: string, nextExam?: any): Promise<LearningRecommendation[]> {
  try {
    const profile = await getProfile(userId);
    if (!profile?.school_id || profile?.grade == null) {
      return [];
    }

    const subjects = await getSubjectsByGradeBySchoolByStatus(profile.school_id, profile.grade, 'active');
    
    // Debug logging
    console.log('Debug - Next Exam:', nextExam);
    console.log('Debug - Subjects:', subjects);
    
    const recommendations: LearningRecommendation[] = [];
    
    // Analyze each subject for gaps and opportunities
    for (const subject of subjects) {
      const progress = await getSubjectProgressSummary(userId, subject.id);
      console.log(`Debug - ${subject.title} progress:`, progress);
      
      const subjectRecommendations = await analyzeSubjectForRecommendations(subject, progress, nextExam, userId);
      console.log(`Debug - ${subject.title} recommendations:`, subjectRecommendations);
      
      recommendations.push(...subjectRecommendations);
    }
    
    // Sort by priority and urgency
    const sortedRecommendations = sortRecommendationsByPriority(recommendations);
    
    // ALWAYS add exam-focused recommendations if there's an upcoming exam
    if (nextExam && nextExam.daysRemaining !== undefined) {
      console.log('Debug - Adding exam recommendations for:', nextExam);
      
      // Force add high-priority exam recommendations
      const examRecommendations: LearningRecommendation[] = [];
      
      examRecommendations.push({
        id: 'exam-prep-urgent',
        title: `URGENT: Prepare for ${nextExam.name || nextExam.title}`,
        subject: 'Exam Preparation',
        subjectId: 'exam',
        priority: 1,
        reason: `Exam in ${nextExam.daysRemaining} days - Start preparation immediately`,
        timeEstimate: 45,
        type: 'exam-prep',
        targetPath: `/assessments/${nextExam.id}`,
        urgency: 'high'
      });
      
      if (subjects.length > 0) {
        const firstSubject = subjects[0];
        examRecommendations.push({
          id: 'exam-subject-focus',
          title: `Focus on ${firstSubject.title} for exam`,
          subject: firstSubject.title,
          subjectId: firstSubject.id,
          priority: 2,
          reason: `Prioritize ${firstSubject.title} topics for ${nextExam.name || nextExam.title}`,
          timeEstimate: 30,
          type: 'exam-prep',
          targetPath: `/subjects/${firstSubject.id}`,
          urgency: 'high'
        });
      }
      
      // Insert exam recommendations at the beginning
      sortedRecommendations.unshift(...examRecommendations);
      console.log('Debug - Added exam recommendations:', examRecommendations);
    } else {
      console.log('Debug - No exam data or daysRemaining is undefined:', nextExam);
    }
    
    // If we have fewer than 5 recommendations, add some general ones
    if (sortedRecommendations.length < 5) {
      const generalRecommendations: LearningRecommendation[] = [];
      
      // Note: Exam-focused recommendations are already added above with higher priority
      // No need to duplicate them here
      
      // Add general study recommendations with lower priority
      if (subjects.length > 0) {
        const firstSubject = subjects[0];
        generalRecommendations.push({
          id: 'general-study-1',
          title: `Review ${firstSubject.title} concepts`,
          subject: firstSubject.title,
          subjectId: firstSubject.id,
          priority: 4,
          reason: 'Regular review helps retention',
          timeEstimate: 20,
          type: 'revision',
          targetPath: `/subjects/${firstSubject.id}`,
          urgency: 'low'
        });
      }
      
      if (subjects.length > 1) {
        const secondSubject = subjects[1];
        generalRecommendations.push({
          id: 'general-study-2',
          title: `Practice ${secondSubject.title} problems`,
          subject: secondSubject.title,
          subjectId: secondSubject.id,
          priority: 4,
          reason: 'Practice makes perfect',
          timeEstimate: 25,
          type: 'practice',
          targetPath: `/subjects/${secondSubject.id}?tab=practice`,
          urgency: 'low'
        });
      }
      
      // Add daily learning habit
      generalRecommendations.push({
        id: 'daily-habit',
        title: 'Build daily learning habit',
        subject: 'Study Skills',
        subjectId: 'general',
        priority: 5,
        reason: 'Consistent study improves performance',
        timeEstimate: 30,
        type: 'revision',
        targetPath: '/subjects',
        urgency: 'low'
      });
      
      // Add time management
      generalRecommendations.push({
        id: 'time-management',
        title: 'Plan your study schedule',
        subject: 'Study Skills',
        subjectId: 'general',
        priority: 5,
        reason: 'Good planning leads to better results',
        timeEstimate: 10,
        type: 'revision',
        targetPath: '/schedule',
        urgency: 'low'
      });
      
      // Combine and sort
      const allRecommendations = [...sortedRecommendations, ...generalRecommendations];
      const finalRecommendations = sortRecommendationsByPriority(allRecommendations).slice(0, 5);
      
      // Ensure exactly 5 recommendations
      if (finalRecommendations.length < 5) {
        // Add generic recommendations to reach 5
        for (let i = finalRecommendations.length; i < 5; i++) {
          if (subjects.length > 0) {
            const subject = subjects[i % subjects.length];
            finalRecommendations.push({
              id: `generic-${Date.now()}-${i}`,
              title: `Continue learning ${subject.title}`,
              subject: subject.title,
              subjectId: subject.id,
              priority: 5,
              reason: 'Keep building your knowledge base',
              timeEstimate: 30,
              type: 'preparation',
              targetPath: `/subjects/${subject.id}`,
              urgency: 'low'
            });
          }
        }
      }
      
      return finalRecommendations.slice(0, 5); // Ensure exactly 5
    }
    
    // Ensure exactly 5 even without general recommendations
    if (sortedRecommendations.length < 5) {
      // Add generic recommendations to reach 5
      for (let i = sortedRecommendations.length; i < 5; i++) {
        if (subjects.length > 0) {
          const subject = subjects[i % subjects.length];
          sortedRecommendations.push({
            id: `generic-${Date.now()}-${i}`,
            title: `Continue learning ${subject.title}`,
            subject: subject.title,
            subjectId: subject.id,
            priority: 5,
            reason: 'Keep building your knowledge base',
            timeEstimate: 30,
            type: 'preparation',
            targetPath: `/subjects/${subject.id}`,
            urgency: 'low'
          });
        }
      }
    }
    
    return sortedRecommendations.slice(0, 5); // Ensure exactly 5
  } catch (error) {
    console.error('Error generating rule-based recommendations:', error);
    return [];
  }
}

/**
 * Gather comprehensive student data for AI recommendations
 * Fetches all data including upcoming exams internally
 */
async function gatherStudentData(userId: string): Promise<StudentDataForAI> {
  const profile = await getProfile(userId);
  if (!profile) {
    throw new Error('Profile not found');
  }

  const subjects = await getSubjectsByGradeBySchoolByStatus(profile.school_id!, profile.grade!, 'active');
  
  // Create a mapping from board subject ID to school subject ID for exam matching
  // We need this because exams use school_grade_subject_id, but subjects are board-level
  const boardToSchoolSubjectMap = new Map<string, string>();
  try {
    if (profile.school_id) {
      const schoolGrade = await schoolRepository.getSchoolGradeBySchoolAndGrade(profile.school_id, profile.grade!);
      if (schoolGrade) {
        const schoolGradeSubjects = await schoolRepository.getSchoolGradeSubjectsBySchoolGradeIdByStatus(schoolGrade.id, 'assigned');
        schoolGradeSubjects.forEach(sgs => {
          if (sgs.board_grade_subject_id) {
            boardToSchoolSubjectMap.set(sgs.board_grade_subject_id, sgs.id);
          }
        });
      }
    }
  } catch (error) {
    console.warn('[gatherStudentData] Error creating subject mapping:', error);
  }
  
  // Get performance metrics
  const performance = await getUserPerformanceMetrics(userId);
  
  // Get learning patterns
  const patterns = await getLearningPatterns(userId);
  
  // Fetch upcoming exams internally
  let nextExam: any = null;
  let examAssessmentsData: any[] = [];
  try {
    if (profile.school_id && profile.grade) {
      const examAssessments = await getExamAssessments(profile.school_id, profile.grade, userId);
      examAssessmentsData = examAssessments;
      // Find the next upcoming exam (first one with status "upcoming")
      const upcomingExams = examAssessments.filter(exam => exam.status === "upcoming");
      if (upcomingExams.length > 0) {
        const exam = upcomingExams[0];
        // Calculate days remaining using the earliest subject exam date
        // examDate is formatted as "May 12, 2025" - parse it to get actual date
        const today = new Date();
        let earliestExamDate: Date | null = null;
        
        // Find the earliest exam date from all subjects
        for (const subject of exam.subjects) {
          if (subject.examDate) {
            // Parse formatted date string like "May 12, 2025"
            const parsedDate = new Date(subject.examDate);
            if (!isNaN(parsedDate.getTime())) {
              if (!earliestExamDate || parsedDate < earliestExamDate) {
                earliestExamDate = parsedDate;
              }
            }
          }
        }
        
        // Calculate days remaining (use earliest date or default to today if parsing fails)
        const daysRemaining = earliestExamDate 
          ? Math.ceil((earliestExamDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
          : 0;
        
        // Transform to the format expected by the rest of the code
        // Include full exam assessment data for detailed subject-level information
        nextExam = {
          id: exam.id, // examScheduleId
          name: exam.title,
          title: exam.title,
          daysRemaining: Math.max(0, daysRemaining),
          subjectsProgress: exam.subjects.map(subject => ({
            subject: subject.name.replace(/ \(.*\)$/, ''),
            subjectId: subject.schoolGradeSubjectId,
            examId: subject.schoolGradeExamId, // subjectExamId (school_grade_exams.id)
            examDate: subject.examDate, // Formatted date string
            revised: subject.topicsRevised,
            practiced: subject.practiced
          })),
          // Store full exam assessment for detailed data
          fullExamData: exam
        };
      }
    }
  } catch (error) {
    console.error('[gatherStudentData] Error fetching upcoming exams:', error);
    // Continue without exam data if fetch fails
  }
  
  // Get all progress for all subjects (for topic status)
  const allProgressBySubject = new Map<string, Map<string, any>>();
  for (const subject of subjects) {
    try {
      const progress = await getAllProgressForSubject(userId, subject.id);
      const progressMap = new Map<string, any>();
      progress.forEach(p => {
        if (p.board_grade_subject_lesson_topic_id) {
          progressMap.set(p.board_grade_subject_lesson_topic_id, p);
        }
      });
      allProgressBySubject.set(subject.id, progressMap);
    } catch (error) {
      console.error(`[gatherStudentData] Error fetching progress for subject ${subject.id}:`, error);
      allProgressBySubject.set(subject.id, new Map());
    }
  }
  
  // Get current academic year for teaching schedules
  let currentAcademicYearId: string | null = null;
  try {
    if (profile.school_id) {
      const schoolGrade = await schoolRepository.getSchoolGradeBySchoolAndGrade(profile.school_id, profile.grade!);
      if (schoolGrade) {
        const academicYear = await getAcademicCalendarForSchool(schoolGrade.id);
        if (academicYear) {
          currentAcademicYearId = academicYear.id;
        }
      }
    }
  } catch (error) {
    console.warn('[gatherStudentData] Could not determine academic year for teaching schedule:', error);
  }
  
  // Fetch available content (lessons and topics) for each subject
  const availableContent = await Promise.all(
    subjects.map(async (subject) => {
      try {
        // Get lessons for this subject (using board_grade_subject_id if available)
        const boardSubjectId = (subject as any).board_grade_subject_id || subject.id;
        const lessons = await subjectRepository.getLessons(boardSubjectId);
        
        // Get school subject ID for teaching schedule lookup
        const schoolSubjectId = boardToSchoolSubjectMap.get(subject.id);
        
        // Get teaching schedule for this subject (if available)
        // Note: getTeachingScheduleForSchoolSubject expects school_grade_subject_id, not board_grade_subject_id
        let teachingSchedule: any = null;
        if (currentAcademicYearId && schoolSubjectId) {
          try {
            teachingSchedule = await getTeachingScheduleForSchoolSubject(schoolSubjectId, currentAcademicYearId);
          } catch (error) {
            // Teaching schedule not available - continue without it
          }
        }
        const scheduleByTopicId = new Map<string, any>();
        if (teachingSchedule?.schedule) {
          teachingSchedule.schedule.forEach((s: any) => {
            scheduleByTopicId.set(s.topicId, s);
          });
        }
        
        // Get progress map for this subject
        const progressMap = allProgressBySubject.get(subject.id) || new Map();
        
        // Get topics for each lesson
        const lessonsWithTopics = await Promise.all(
          lessons.map(async (lesson) => {
            const topics = await getTopics(lesson.id);
            return {
              id: lesson.id,
              title: lesson.title,
              order: lesson.order_number || 0,
              topics: topics.map(t => {
                const progress = progressMap.get(t.id);
                const schedule = scheduleByTopicId.get(t.id);
                return {
                  id: t.id,
                  title: t.title,
                  order: t.order || 0,
                  status: progress?.status || 'Not Started',
                  plannedDate: schedule?.scheduledStartDate || null,
                };
              }),
            };
          })
        );
        
        return {
          id: subject.id,
          name: subject.title,
          lessons: lessonsWithTopics,
        };
      } catch (error) {
        console.error(`[gatherStudentData] Error fetching content for subject ${subject.id}:`, error);
        return {
          id: subject.id,
          name: subject.title,
          lessons: [],
        };
      }
    })
  );
  
  // Build exam context if available
  let examContext: StudentDataForAI['examContext'] = undefined;
  let examTopics: StudentDataForAI['examTopics'] = undefined;
  
  if (nextExam && nextExam.daysRemaining !== undefined) {
    const examSubjects = [];
    const examTopicsData: StudentDataForAI['examTopics'] = [];
    
    for (const subject of subjects) {
      // Get school subject ID for this board subject
      const schoolSubjectId = boardToSchoolSubjectMap.get(subject.id);
      
      // Match by school subject ID (exam uses school_grade_subject_id)
      if (schoolSubjectId && nextExam.subjectsProgress?.some((s: any) => s.subjectId === schoolSubjectId)) {
        const examSubject = nextExam.subjectsProgress.find((s: any) => s.subjectId === schoolSubjectId);
        const examProgress = await calculateExamReadiness(subject.id, examSubject.examId, userId);
        
        // Parse exam date to calculate days remaining for this specific subject exam
        const today = new Date();
        let subjectExamDaysRemaining = nextExam.daysRemaining;
        if (examSubject.examDate) {
          const parsedDate = new Date(examSubject.examDate);
          if (!isNaN(parsedDate.getTime())) {
            subjectExamDaysRemaining = Math.ceil((parsedDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
            subjectExamDaysRemaining = Math.max(0, subjectExamDaysRemaining);
          }
        }
        
        examSubjects.push({
          id: subject.id,
          name: subject.title,
          readiness: examProgress.readiness,
        });
        
        // Get exam topics with progress for this subject
        try {
          const topicsWithProgress = await getExamTopicsWithProgress(examSubject.examId, userId);
          examTopicsData.push({
            subjectId: subject.id,
            subjectName: subject.title,
            examScheduleId: nextExam.id, // exam schedule ID for navigation
            subjectExamId: examSubject.examId, // subject exam ID for navigation
            examDate: examSubject.examDate, // Formatted date string
            daysRemaining: subjectExamDaysRemaining, // Days until this specific subject exam
            topics: topicsWithProgress.map(topic => ({
              topicId: topic.id,
              topicTitle: topic.title,
              status: topic.status || 'Not Revised',
            })),
          });
        } catch (error) {
          console.error(`[gatherStudentData] Error fetching exam topics for subject ${subject.id}:`, error);
        }
      }
    }
    
    examContext = {
      examId: nextExam.id,
      examName: nextExam.name || nextExam.title || 'Upcoming Exam',
      daysRemaining: nextExam.daysRemaining,
      subjects: examSubjects,
    };
    
    if (examTopicsData.length > 0) {
      examTopics = examTopicsData;
    }
  }

  return {
    profile: {
      userId,
      grade: profile.grade!,
      subjects: subjects.map(s => ({ id: s.id, name: s.title })),
    },
    performance,
    patterns,
    context: {
      availableTime: 60, // Default 60 minutes
      energyLevel: 'medium',
      daysUntilExam: nextExam?.daysRemaining,
    },
    examContext,
    availableContent: {
      subjects: availableContent,
    },
    examTopics,
  };
}

/**
 * Check if AI should be used for recommendations
 * Always AI-first (product-level feature), unless AI unavailable or insufficient data
 */
async function shouldUseAIForRecommendations(
  userId: string,
  studentData: StudentDataForAI
): Promise<boolean> {
  // Always AI-first - no user preference check
  // Check if AI service is available
  const aiAvailable = await checkAIServiceAvailability();
  if (!aiAvailable) {
    return false;
  }
  
  // Check minimum data requirements
  // Need at least some performance data or subjects
  const hasMinimumData = 
    studentData.performance.length > 0 || 
    (studentData.profile.subjects.length > 0);
  
  if (!hasMinimumData) {
    return false;
  }
  
  return true;
}

/**
 * Validate AI recommendations (safety checks)
 */
function validateAIRecommendations(
  aiRecommendations: LearningRecommendation[],
  studentData: StudentDataForAI
): LearningRecommendation[] {
  const validSubjectIds = new Set(studentData.profile.subjects.map(s => s.id));
  validSubjectIds.add('exam'); // Allow exam recommendations
  validSubjectIds.add('general'); // Allow general recommendations
  
  // Build sets of valid lesson and topic IDs from availableContent
  const validLessonIds = new Set<string>();
  const validTopicIds = new Set<string>();
  const subjectToLessons = new Map<string, Set<string>>();
  const lessonToTopics = new Map<string, Set<string>>();
  
  if (studentData.availableContent?.subjects) {
    studentData.availableContent.subjects.forEach(subject => {
      const lessonSet = new Set<string>();
      subject.lessons.forEach(lesson => {
        lessonSet.add(lesson.id);
        validLessonIds.add(lesson.id);
        const topicSet = new Set<string>();
        lesson.topics.forEach(topic => {
          topicSet.add(topic.id);
          validTopicIds.add(topic.id);
        });
        lessonToTopics.set(lesson.id, topicSet);
      });
      subjectToLessons.set(subject.id, lessonSet);
    });
  }
  
  return aiRecommendations.filter(rec => {
    let rejectionReason: string | null = null;
    
    // Validate structure
    if (!rec.id || !rec.title || !rec.subjectId) {
      rejectionReason = 'Missing required fields (id, title, or subjectId)';
    }
    
    // Validate priority (1-5)
    if (!rejectionReason && (rec.priority < 1 || rec.priority > 5)) {
      rejectionReason = `Invalid priority: ${rec.priority} (must be 1-5)`;
    }
    
    // Validate time estimate (reasonable)
    if (!rejectionReason && (rec.timeEstimate < 5 || rec.timeEstimate > 180)) {
      rejectionReason = `Invalid timeEstimate: ${rec.timeEstimate} (must be 5-180)`;
    }
    
    // Validate subject exists
    if (!rejectionReason && !validSubjectIds.has(rec.subjectId)) {
      rejectionReason = `Invalid subjectId: ${rec.subjectId}`;
    }
    
    // Validate targetPath uses valid IDs if availableContent is provided
    if (!rejectionReason && studentData.availableContent && rec.subjectId !== 'exam' && rec.subjectId !== 'general') {
      // Parse targetPath - handle different path formats explicitly
      // Format 1: /subjects/{subjectId}
      const simpleSubjectMatch = rec.targetPath.match(/^\/subjects\/([^\/]+)$/);
      if (simpleSubjectMatch) {
        const pathSubjectId = simpleSubjectMatch[1];
        if (pathSubjectId !== rec.subjectId) {
          rejectionReason = `targetPath subjectId mismatch: ${pathSubjectId} vs ${rec.subjectId}`;
        }
        // Simple subject path is valid
      }
      // Format 2: /subjects/{subjectId}/lessons/{lessonId}
      else if (rec.targetPath.match(/^\/subjects\/([^\/]+)\/lessons\/([^\/]+)$/)) {
        const lessonMatch = rec.targetPath.match(/^\/subjects\/([^\/]+)\/lessons\/([^\/]+)$/);
        if (lessonMatch) {
          const [, pathSubjectId, pathLessonId] = lessonMatch;
          if (pathSubjectId !== rec.subjectId) {
            rejectionReason = `targetPath subjectId mismatch: ${pathSubjectId} vs ${rec.subjectId}`;
          } else {
            const subjectLessons = subjectToLessons.get(rec.subjectId);
            if (!subjectLessons || !subjectLessons.has(pathLessonId)) {
              rejectionReason = `Invalid lessonId in targetPath: ${pathLessonId} for subject ${rec.subjectId}`;
            }
          }
        }
      }
      // Format 3: /subjects/{subjectId}/topics/{topicId}
      else if (rec.targetPath.match(/^\/subjects\/([^\/]+)\/topics\/([^\/]+)$/)) {
        const topicMatch = rec.targetPath.match(/^\/subjects\/([^\/]+)\/topics\/([^\/]+)$/);
        if (topicMatch) {
          const [, pathSubjectId, pathTopicId] = topicMatch;
          if (pathSubjectId !== rec.subjectId) {
            rejectionReason = `targetPath subjectId mismatch: ${pathSubjectId} vs ${rec.subjectId}`;
          } else {
            // Topic without lesson - check if it exists in any lesson for this subject
            const subjectLessons = subjectToLessons.get(rec.subjectId);
            let topicFound = false;
            if (subjectLessons) {
              for (const lessonId of subjectLessons) {
                const lessonTopics = lessonToTopics.get(lessonId);
                if (lessonTopics && lessonTopics.has(pathTopicId)) {
                  topicFound = true;
                  break;
                }
              }
            }
            if (!topicFound) {
              rejectionReason = `Invalid topicId in targetPath: ${pathTopicId} for subject ${rec.subjectId}`;
            }
          }
        }
      }
      // Format 4: /subjects/{subjectId}/topics/{topicId}/practice
      else if (rec.targetPath.match(/^\/subjects\/([^\/]+)\/topics\/([^\/]+)\/practice$/)) {
        const practiceMatch = rec.targetPath.match(/^\/subjects\/([^\/]+)\/topics\/([^\/]+)\/practice$/);
        if (practiceMatch) {
          const [, pathSubjectId, pathTopicId] = practiceMatch;
          if (pathSubjectId !== rec.subjectId) {
            rejectionReason = `targetPath subjectId mismatch: ${pathSubjectId} vs ${rec.subjectId}`;
          } else {
            // Topic without lesson - check if it exists in any lesson for this subject
            const subjectLessons = subjectToLessons.get(rec.subjectId);
            let topicFound = false;
            if (subjectLessons) {
              for (const lessonId of subjectLessons) {
                const lessonTopics = lessonToTopics.get(lessonId);
                if (lessonTopics && lessonTopics.has(pathTopicId)) {
                  topicFound = true;
                  break;
                }
              }
            }
            if (!topicFound) {
              rejectionReason = `Invalid topicId in targetPath: ${pathTopicId} for subject ${rec.subjectId}`;
            }
          }
        }
      }
      // Format 5: /topic/{topicId} (new simplified format)
      else if (rec.targetPath.match(/^\/topic\/([^\/]+)$/)) {
        const topicMatch = rec.targetPath.match(/^\/topic\/([^\/]+)$/);
        if (topicMatch) {
          const [, pathTopicId] = topicMatch;
          // Check if topic exists in any subject's lessons
          let topicFound = false;
          for (const [subjectId, lessonSet] of subjectToLessons.entries()) {
            for (const lessonId of lessonSet) {
              const lessonTopics = lessonToTopics.get(lessonId);
              if (lessonTopics && lessonTopics.has(pathTopicId)) {
                topicFound = true;
                break;
              }
            }
            if (topicFound) break;
          }
          // Also check exam topics if available
          if (!topicFound && studentData.examTopics) {
            for (const examSubject of studentData.examTopics) {
              if (examSubject.topics.some(t => t.topicId === pathTopicId)) {
                topicFound = true;
                break;
              }
            }
          }
          if (!topicFound) {
            rejectionReason = `Invalid topicId in targetPath: ${pathTopicId} (not found in available content or exam topics)`;
          }
        }
      }
      // Format 6: /topic/{topicId}/practice
      else if (rec.targetPath.match(/^\/topic\/([^\/]+)\/practice$/)) {
        const practiceMatch = rec.targetPath.match(/^\/topic\/([^\/]+)\/practice$/);
        if (practiceMatch) {
          const [, pathTopicId] = practiceMatch;
          // Check if topic exists in any subject's lessons
          let topicFound = false;
          for (const [subjectId, lessonSet] of subjectToLessons.entries()) {
            for (const lessonId of lessonSet) {
              const lessonTopics = lessonToTopics.get(lessonId);
              if (lessonTopics && lessonTopics.has(pathTopicId)) {
                topicFound = true;
                break;
              }
            }
            if (topicFound) break;
          }
          // Also check exam topics if available
          if (!topicFound && studentData.examTopics) {
            for (const examSubject of studentData.examTopics) {
              if (examSubject.topics.some(t => t.topicId === pathTopicId)) {
                topicFound = true;
                break;
              }
            }
          }
          if (!topicFound) {
            rejectionReason = `Invalid topicId in targetPath: ${pathTopicId} (not found in available content or exam topics)`;
          }
        }
      }
      // Format 7: /exam-topics/{examScheduleId}/{subjectExamId} (exam revision page)
      else if (rec.targetPath.match(/^\/exam-topics\/([^\/]+)\/([^\/]+)$/)) {
        const examMatch = rec.targetPath.match(/^\/exam-topics\/([^\/]+)\/([^\/]+)$/);
        if (examMatch) {
          const [, examScheduleId, subjectExamId] = examMatch;
          // Validate that this exam schedule and subject exam exist in examTopics data
          if (studentData.examTopics) {
            const matchingExam = studentData.examTopics.find(
              e => e.examScheduleId === examScheduleId && e.subjectExamId === subjectExamId
            );
            if (!matchingExam) {
              rejectionReason = `Invalid exam path: examScheduleId ${examScheduleId} or subjectExamId ${subjectExamId} not found in exam data`;
            }
          } else {
            rejectionReason = `Exam path provided but no examTopics data available`;
          }
        }
      }
      // Format 8: /assessments paths (for exam-prep - legacy)
      else if (rec.targetPath === '/assessments' || rec.targetPath.startsWith('/assessments/')) {
        if (rec.type !== 'exam-prep') {
          rejectionReason = `Invalid targetPath format for non-exam-prep: ${rec.targetPath}`;
        }
      }
      // Unknown format
      else {
        rejectionReason = `Invalid targetPath format: ${rec.targetPath} (regex didn't match any known pattern)`;
      }
    }
    
    // Validate urgency
    if (!rejectionReason && !['high', 'medium', 'low'].includes(rec.urgency)) {
      rejectionReason = `Invalid urgency: ${rec.urgency}`;
    }
    
    // Validate type
    if (!rejectionReason) {
      const validTypes = ['revision', 'practice', 'exam-prep', 'catch-up', 'preparation', 'spaced-repetition'];
      if (!validTypes.includes(rec.type)) {
        rejectionReason = `Invalid type: ${rec.type}`;
      }
    }
    
    
    return !rejectionReason;
  });
}

/**
 * Generate dynamic learning recommendations (AI-First Orchestrator)
 * Checks daily cache first, then generates new recommendations using AI (with rule-based fallback)
 */
export async function generateLearningRecommendations(
  userId: string,
  options?: RecommendationOptions
): Promise<RecommendationResult> {
  try {
    // STEP 1: Check daily cache first (unless forceRegenerate)
    if (!options?.forceRegenerate) {
      const cacheStatus = await getDailyCachedRecommendations(userId);
      if (cacheStatus.hasCacheForToday && cacheStatus.cachedRecommendations) {
        // Return cached recommendations immediately
        return {
          recommendations: cacheStatus.cachedRecommendations,
          source: cacheStatus.source || 'rule-based',
          fromCache: true,
          aiConfidence: cacheStatus.aiConfidence || undefined,
          fallbackReason: cacheStatus.fallbackReason || undefined,
        };
      }
    }
    
    // STEP 2: Gather student data (for generation)
    // gatherStudentData now fetches all data including upcoming exams internally
    const studentData = await gatherStudentData(userId);
    
    // STEP 3: Check if AI should be used
    const shouldUseAI = await shouldUseAIForRecommendations(userId, studentData);
    
    let recommendations: LearningRecommendation[];
    let source: 'ai' | 'rule-based';
    let aiConfidence: number | undefined;
    let fallbackReason: string | undefined;
    
    if (shouldUseAI) {
      try {
        // STEP 4a: Generate AI recommendations (PRIMARY PATH)
        const aiResponse = await generateAIRecommendations(studentData);
        
        // STEP 5: Validate AI recommendations
        recommendations = validateAIRecommendations(
          aiResponse.recommendations,
          studentData
        );
        
        // If validation removed all recommendations, fall back to rules
        if (recommendations.length === 0) {
          throw new Error('All AI recommendations failed validation');
        }
        
        // If validation removed some recommendations, pad with rule-based ones to ensure exactly 5
        if (recommendations.length < 5) {
          // Generate rule-based recommendations to pad
          const examContextForRules = studentData.examContext ? {
            id: studentData.examContext.examId,
            name: studentData.examContext.examName,
            title: studentData.examContext.examName,
            daysRemaining: studentData.examContext.daysRemaining,
            subjectsProgress: studentData.examContext.subjects.map(s => ({
              subjectId: s.id,
              examId: studentData.examContext!.examId,
            })),
          } : null;
          const ruleBasedRecs = await generateRuleBasedRecommendations(userId, examContextForRules);
          
          // Filter out duplicates (by targetPath) and add to reach 5
          const existingPaths = new Set(recommendations.map(r => r.targetPath));
          const additionalRecs = ruleBasedRecs
            .filter(r => !existingPaths.has(r.targetPath))
            .slice(0, 5 - recommendations.length);
          
          recommendations = [...recommendations, ...additionalRecs];
          
          // If still not 5, add generic ones
          if (recommendations.length < 5) {
            const genericRecs: LearningRecommendation[] = [];
            const subjects = studentData.availableContent?.subjects || [];
            const firstSubject = subjects[0];
            
            for (let i = recommendations.length; i < 5; i++) {
              if (firstSubject) {
                genericRecs.push({
                  id: `generic-${Date.now()}-${i}`,
                  title: `Explore ${firstSubject.name}`,
                  subject: firstSubject.name,
                  subjectId: firstSubject.id,
                  priority: 5,
                  reason: 'Continue learning and exploring new topics',
                  timeEstimate: 30,
                  type: 'preparation',
                  targetPath: `/subjects/${firstSubject.id}`,
                  urgency: 'low'
                });
              }
            }
            recommendations = [...recommendations, ...genericRecs.slice(0, 5 - recommendations.length)];
          }
        }
        
        source = 'ai';
        aiConfidence = aiResponse.confidence;
        
      } catch (aiError) {
        console.error('[recommendationService] AI generation failed, falling back to rules:', aiError);
        // Fall through to rule-based
        source = 'rule-based';
        fallbackReason = 'AI service error';
      }
    }
    
    // STEP 4b: Generate rule-based recommendations (FALLBACK PATH)
    if (!recommendations || source === 'rule-based') {
      // Pass exam context from studentData (which already has exam data fetched)
      const examContextForRules = studentData.examContext ? {
        id: studentData.examContext.examId,
        name: studentData.examContext.examName,
        title: studentData.examContext.examName,
        daysRemaining: studentData.examContext.daysRemaining,
        subjectsProgress: studentData.examContext.subjects.map(s => ({
          subjectId: s.id,
          examId: studentData.examContext!.examId, // Use examId from context
        })),
      } : null;
      recommendations = await generateRuleBasedRecommendations(userId, examContextForRules);
      source = 'rule-based';
      if (!fallbackReason) {
        fallbackReason = 'AI not available or insufficient data';
      }
    }
    
    // STEP 6: Ensure exactly 5 recommendations before caching
    if (recommendations.length !== 5) {
      // Get subjects for generic recommendations
      const subjects = studentData.availableContent?.subjects || [];
      
      // Add generic recommendations to reach exactly 5
      for (let i = recommendations.length; i < 5; i++) {
        if (subjects.length > 0) {
          const subject = subjects[i % subjects.length];
          recommendations.push({
            id: `final-pad-${Date.now()}-${i}`,
            title: `Explore ${subject.name}`,
            subject: subject.name,
            subjectId: subject.id,
            priority: 5,
            reason: 'Continue your learning journey',
            timeEstimate: 30,
            type: 'preparation',
            targetPath: `/subjects/${subject.id}`,
            urgency: 'low'
          });
        } else {
          // Fallback if no subjects available
          recommendations.push({
            id: `final-pad-${Date.now()}-${i}`,
            title: 'Continue learning',
            subject: 'General',
            subjectId: 'general',
            priority: 5,
            reason: 'Keep building your knowledge',
            timeEstimate: 30,
            type: 'preparation',
            targetPath: '/schedule',
            urgency: 'low'
          });
        }
      }
    }
    
    // STEP 7: Cache recommendations for the day
    // Determine generated_type: 'auto' if not forceRegenerate, 'manual' if forceRegenerate
    const generatedType = options?.forceRegenerate ? 'manual' : 'auto';
    await cacheDailyRecommendations(
      userId,
      recommendations.slice(0, 5), // Ensure exactly 5
      source,
      generatedType,
      {
        aiConfidence,
        fallbackReason,
      }
    );
    
    // STEP 8: Return result (always exactly 5)
    return {
      recommendations: recommendations.slice(0, 5), // Ensure exactly 5
      source,
      fallbackReason,
      aiConfidence,
      fromCache: false,
    };
  } catch (error) {
    console.error('[recommendationService] Error generating learning recommendations:', error);
    // Final fallback: return empty recommendations
    return {
      recommendations: [],
      source: 'rule-based',
      fallbackReason: 'System error',
      fromCache: false,
    };
  }
} 