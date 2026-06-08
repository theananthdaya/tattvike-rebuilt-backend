/**
 * Teaching Schedule Service
 * 
 * Generates teaching schedules for subjects based on academic year, exams, and holidays.
 * Uses a simple sequential distribution algorithm.
 * 
 * To change the algorithm, modify the generateTeachingSchedule function.
 */

import {
  UITeachingSchedule,
  UITeachingScheduleTopic,
  UITeachingScheduleGenerateRequest,
  UITeachingScheduleValidation,
  UITeachingScheduleMetadata,
  UITeachingScheduleSaveRequest,
  UITeachingScheduleUpdateRequest,
  UISchoolTeachingScheduleSaveRequest,
  UISchoolTeachingScheduleUpdateRequest,
  UIPastPlannedTopicGroup,
  UIPastPlannedTopicItem,
} from '@/lib/types/uiModels';
import { academicCalendarRepository } from '@/repositories/implementations/AcademicCalendarRepositoryImpl';
import { schoolAcademicCalendarRepository } from '@/repositories/implementations/SchoolAcademicCalendarRepositoryImpl';
import { teachingScheduleRepository } from '@/repositories/implementations/TeachingScheduleRepositoryImpl';
import { topicRepository } from '@/repositories/implementations/TopicRepositoryImpl';
import { schoolRepository } from '@/repositories/implementations/SchoolRepositoryImpl';
import {
  BoardGradeAcademicYear,
  BoardGradeExamSchedule,
  BoardGradeAcademicYearHoliday,
  SchoolGradeAcademicYear,
  SchoolGradeExamSchedule,
  SchoolGradeAcademicYearHoliday,
} from '@/lib/types/dataModels';
import {
  mapDbTeachingScheduleToUITeachingScheduleTopic,
  mapDbSchoolTeachingScheduleToUITeachingScheduleTopic,
  mapUITeachingScheduleTopicToDbTeachingSchedule,
  mapUITeachingScheduleTopicToDbSchoolTeachingSchedule,
  mapUISchoolTeachingScheduleUpdateRequestToDbSchoolTeachingSchedule,
} from '@/lib/utils/dataMappers';
import { getSchoolTeacherAssignedSubjects } from '@/services/schoolUserManagementService';
import { getAcademicCalendarForSchool } from '@/services/academicCalendarService';

/**
 * Internal interface for algorithm input (not exposed to UI)
 */
interface TeachingScheduleAlgorithmInput {
  academicYearStartDate: Date;
  academicYearEndDate: Date;
  examPeriods: Array<{
    name: string;
    startDate: Date;
    endDate: Date;
  }>;
  holidays: Array<{
    name: string;
    startDate: Date;
    endDate: Date;
  }>;
  topics: Array<{
    id: string;
    title: string;
    orderNumber: number;
  }>;
  examBufferDays?: number;
  workWeekDays?: number[];
}

/**
 * Generate a teaching schedule
 * 
 * Algorithm: Equal distribution of topics across available teaching days
 * - Excludes weekends (assumes 5-day work week: Monday-Friday)
 * - Excludes holidays
 * - Excludes exam periods and buffer days before exams
 * - Distributes topics evenly: if 5 topics and 10 teaching days, schedules 1 topic every 2 days
 * - Each topic is scheduled for 1 day
 */
export async function generateTeachingSchedule(
  request: UITeachingScheduleGenerateRequest
): Promise<UITeachingSchedule> {
  // Fetch required data from repositories
  const [academicYear, exams, holidays, topics] = await Promise.all([
    academicCalendarRepository.getAcademicYearById(request.academicYearId),
    academicCalendarRepository.getExamSchedulesByAcademicYear(request.academicYearId),
    academicCalendarRepository.getHolidaysByAcademicYear(request.academicYearId),
    topicRepository.getTopicsByBoardSubjectId(request.boardGradeSubjectId),
  ]);

  if (!academicYear) {
    throw new Error('Academic year not found');
  }

  // Prepare algorithm input
  const algorithmInput: TeachingScheduleAlgorithmInput = {
    academicYearStartDate: new Date(academicYear.start_date),
    academicYearEndDate: new Date(academicYear.end_date),
    examPeriods: exams.map((exam) => ({
      name: exam.exam_name,
      startDate: new Date(exam.start_date),
      endDate: new Date(exam.end_date),
    })),
    holidays: holidays.map((holiday) => ({
      name: holiday.name,
      startDate: new Date(holiday.start_date),
      endDate: new Date(holiday.end_date),
    })),
    topics: topics.map((topic) => ({
      id: topic.id,
      title: topic.title,
      orderNumber: topic.order_number || 0,
    })),
    examBufferDays: request.examBufferDays || 7,
    workWeekDays: [1, 2, 3, 4, 5], // Monday-Friday
  };

  // Calculate available teaching days
  const availableDays = calculateAvailableTeachingDays(algorithmInput);

  // Distribute topics sequentially
  const schedule = distributeTopicsSequentially(algorithmInput.topics, availableDays);

  // Validate schedule
  const validation = validateSchedule(schedule, algorithmInput, availableDays);

  // Calculate metadata
  const metadata = calculateMetadata(schedule, availableDays, algorithmInput.topics.length);

  // Convert to UI model
  return {
    schedule: schedule.map((s) => ({
      topicId: s.topicId,
      topicTitle: s.topicTitle,
      scheduledStartDate: s.scheduledStartDate.toISOString().split('T')[0],
      scheduledEndDate: s.scheduledEndDate.toISOString().split('T')[0],
      durationDays: s.durationDays,
    })),
    validation: {
      isValid: validation.isValid,
      warnings: validation.warnings,
      errors: validation.errors,
    },
    metadata: {
      totalTopics: metadata.totalTopics,
      scheduledTopics: metadata.scheduledTopics,
      totalTeachingDays: metadata.totalTeachingDays,
      usedTeachingDays: metadata.usedTeachingDays,
      coveragePercentage: metadata.coveragePercentage,
      averageTopicsPerDay: metadata.averageTopicsPerDay,
    },
  };
}

/**
 * Calculate available teaching days excluding weekends, holidays, and exam periods
 */
function calculateAvailableTeachingDays(input: TeachingScheduleAlgorithmInput): Date[] {
  const availableDays: Date[] = [];
  const workWeekDays = input.workWeekDays || [1, 2, 3, 4, 5]; // Monday-Friday

  const startDate = new Date(input.academicYearStartDate);
  const endDate = new Date(input.academicYearEndDate);

  // Create set of holiday dates for quick lookup
  const holidayDates = new Set<string>();
  input.holidays.forEach((holiday) => {
    const holidayStart = new Date(holiday.startDate);
    const holidayEnd = new Date(holiday.endDate);
    for (let d = new Date(holidayStart); d <= holidayEnd; d.setDate(d.getDate() + 1)) {
      holidayDates.add(d.toISOString().split('T')[0]);
    }
  });

  // Create set of exam period dates (including buffer)
  const examPeriodDates = new Set<string>();
  const bufferDays = input.examBufferDays || 7;
  input.examPeriods.forEach((exam) => {
    const examStart = new Date(exam.startDate);
    const examEnd = new Date(exam.endDate);
    
    // Add buffer days before exam
    const bufferStart = new Date(examStart);
    bufferStart.setDate(bufferStart.getDate() - bufferDays);
    
    for (let d = new Date(bufferStart); d <= examEnd; d.setDate(d.getDate() + 1)) {
      examPeriodDates.add(d.toISOString().split('T')[0]);
    }
  });

  // Iterate through all dates in academic year
  for (let currentDate = new Date(startDate); currentDate <= endDate; currentDate.setDate(currentDate.getDate() + 1)) {
    const dayOfWeek = currentDate.getDay(); // 0 = Sunday, 1 = Monday, etc.
    const dateString = currentDate.toISOString().split('T')[0];

    // Check if it's a work week day
    if (!workWeekDays.includes(dayOfWeek)) {
      continue; // Skip weekends
    }

    // Check if it's a holiday
    if (holidayDates.has(dateString)) {
      continue; // Skip holidays
    }

    // Check if it's during exam period (including buffer)
    if (examPeriodDates.has(dateString)) {
      continue; // Skip exam periods and buffer days
    }

    availableDays.push(new Date(currentDate));
  }

  return availableDays;
}

/**
 * Distribute topics equally across available teaching days
 * Example: If 5 topics and 10 teaching days, schedules 1 topic every 2 days
 */
function distributeTopicsSequentially(
  topics: TeachingScheduleAlgorithmInput['topics'],
  availableDays: Date[]
): Array<{
  topicId: string;
  topicTitle: string;
  scheduledStartDate: Date;
  scheduledEndDate: Date;
  durationDays: number;
}> {
  const schedule: Array<{
    topicId: string;
    topicTitle: string;
    scheduledStartDate: Date;
    scheduledEndDate: Date;
    durationDays: number;
  }> = [];

  // Sort topics by order number
  const sortedTopics = [...topics].sort((a, b) => a.orderNumber - b.orderNumber);

  if (sortedTopics.length === 0 || availableDays.length === 0) {
    return schedule;
  }

  // Calculate equal spacing: if 5 topics and 10 days, space = 10/5 = 2 days between topics
  // We want to distribute topics evenly across the entire available period
  const spacing = availableDays.length / sortedTopics.length;

  for (let i = 0; i < sortedTopics.length; i++) {
    const topic = sortedTopics[i];
    
    // Calculate day index: distribute evenly across available days
    // For topic 0: dayIndex = 0 * spacing = 0
    // For topic 1: dayIndex = 1 * spacing = 2 (if spacing = 2)
    // For topic 2: dayIndex = 2 * spacing = 4
    const dayIndex = Math.floor(i * spacing);
    
    // Ensure we don't exceed available days
    const actualDayIndex = Math.min(dayIndex, availableDays.length - 1);
    const startDate = availableDays[actualDayIndex];
    const durationDays = 1; // 1 day per topic
    const endDate = new Date(startDate);

    schedule.push({
      topicId: topic.id,
      topicTitle: topic.title,
      scheduledStartDate: new Date(startDate),
      scheduledEndDate: endDate,
      durationDays: durationDays,
    });
  }

  return schedule;
}

/**
 * Validate the generated schedule
 */
function validateSchedule(
  schedule: Array<{
    topicId: string;
    topicTitle: string;
    scheduledStartDate: Date;
    scheduledEndDate: Date;
    durationDays: number;
  }>,
  input: TeachingScheduleAlgorithmInput,
  availableDays: Date[]
): UITeachingScheduleValidation {
  const warnings: string[] = [];
  const errors: string[] = [];

  // Check if all topics are scheduled
  if (schedule.length < input.topics.length) {
    errors.push(`Only ${schedule.length} out of ${input.topics.length} topics are scheduled`);
  }

  // Check for overlaps (warnings only, not errors - multiple topics per day are allowed)
  const sortedSchedule = [...schedule].sort(
    (a, b) => a.scheduledStartDate.getTime() - b.scheduledStartDate.getTime()
  );
  for (let i = 0; i < sortedSchedule.length - 1; i++) {
    const current = sortedSchedule[i];
    const next = sortedSchedule[i + 1];
    if (current.scheduledEndDate >= next.scheduledStartDate) {
      warnings.push(`Topic "${current.topicTitle}" overlaps with "${next.topicTitle}" - multiple topics scheduled on the same day`);
    }
  }

  // Check if schedule fits within academic year
  if (schedule.length > 0) {
    const lastTopic = schedule[schedule.length - 1];
    if (lastTopic.scheduledEndDate > input.academicYearEndDate) {
      errors.push('Schedule extends beyond academic year end date');
    }
  }

  // Check exam preparation time
  // Note: This validation only makes sense if topics are mapped to specific exams.
  // During initial schedule generation, topics are not yet mapped to exams,
  // so we skip this validation. This check would be useful in a future enhancement
  // where topics can be tagged/mapped to specific exams.
  // For now, we skip this validation during initial generation.

  // Check if enough days available
  const totalDaysNeeded = schedule.reduce((sum, s) => sum + s.durationDays, 0);
  if (totalDaysNeeded > availableDays.length) {
    warnings.push(
      `Schedule requires ${totalDaysNeeded} days but only ${availableDays.length} teaching days available`
    );
  }

  return {
    isValid: errors.length === 0,
    warnings: warnings,
    errors: errors,
  };
}

/**
 * Calculate schedule metadata
 */
function calculateMetadata(
  schedule: Array<{
    topicId: string;
    topicTitle: string;
    scheduledStartDate: Date;
    scheduledEndDate: Date;
    durationDays: number;
  }>,
  availableDays: Date[],
  totalTopics: number
): UITeachingScheduleMetadata {
  const scheduledTopics = schedule.length;
  const totalTeachingDays = availableDays.length;
  const usedDays = new Set<string>();
  
  schedule.forEach((s) => {
    const start = new Date(s.scheduledStartDate);
    const end = new Date(s.scheduledEndDate);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      usedDays.add(d.toISOString().split('T')[0]);
    }
  });

  const usedTeachingDays = usedDays.size;
  const coveragePercentage = totalTopics > 0 ? (scheduledTopics / totalTopics) * 100 : 0;
  const averageTopicsPerDay = usedTeachingDays > 0 ? scheduledTopics / usedTeachingDays : 0;

  return {
    totalTopics,
    scheduledTopics,
    totalTeachingDays,
    usedTeachingDays,
    coveragePercentage,
    averageTopicsPerDay,
  };
}

// Board-level methods (Platform Teacher)

/**
 * Save a generated teaching schedule to the database
 */
export async function saveTeachingSchedule(
  request: UITeachingScheduleSaveRequest
): Promise<void> {
  try {
    // Validate all topics are scheduled
    if (!request.schedule || request.schedule.length === 0) {
      throw new Error('Schedule must contain at least one topic');
    }

    // Delete existing schedules for subject+academic year
    await teachingScheduleRepository.deleteTeachingSchedulesBySubject(
      request.boardGradeSubjectId,
      request.academicYearId
    );

    // Create new schedule records in bulk
    const dbSchedules = request.schedule.map((topic) =>
      mapUITeachingScheduleTopicToDbTeachingSchedule(
        topic,
        request.boardGradeSubjectId,
        request.academicYearId,
        request.createdBy
      )
    );

    await teachingScheduleRepository.createTeachingSchedulesBulk(dbSchedules);
  } catch (error) {
    console.error('[teachingScheduleService] Error saving teaching schedule:', error);
    throw error;
  }
}

/**
 * Get existing teaching schedule from database
 */
export async function getTeachingSchedule(
  subjectId: string,
  academicYearId: string
): Promise<UITeachingSchedule | null> {
  try {
    // Fetch existing schedules from database
    const schedules = await teachingScheduleRepository.getTeachingSchedulesBySubject(
      subjectId,
      academicYearId
    );

    if (schedules.length === 0) {
      return null;
    }

    // Fetch academic year, exams, holidays for context
    const [academicYear, exams, holidays, topics] = await Promise.all([
      academicCalendarRepository.getAcademicYearById(academicYearId),
      academicCalendarRepository.getExamSchedulesByAcademicYear(academicYearId),
      academicCalendarRepository.getHolidaysByAcademicYear(academicYearId),
      topicRepository.getTopicsByBoardSubjectId(subjectId),
    ]);

    if (!academicYear) {
      throw new Error('Academic year not found');
    }

    // Convert to UI model and populate topic titles
    const uiSchedule: UITeachingScheduleTopic[] = schedules.map((s) => {
      const mapped = mapDbTeachingScheduleToUITeachingScheduleTopic(s);
      const topic = topics.find((t) => t.id === mapped.topicId);
      return {
        ...mapped,
        topicTitle: topic?.title || '',
      };
    });

    // Prepare algorithm input for validation
    const algorithmInput = {
      academicYearStartDate: new Date(academicYear.start_date),
      academicYearEndDate: new Date(academicYear.end_date),
      examPeriods: exams.map((exam) => ({
        name: exam.exam_name,
        startDate: new Date(exam.start_date),
        endDate: new Date(exam.end_date),
      })),
      holidays: holidays.map((holiday) => ({
        name: holiday.name,
        startDate: new Date(holiday.start_date),
        endDate: new Date(holiday.end_date),
      })),
      topics: topics.map((topic) => ({
        id: topic.id,
        title: topic.title,
        orderNumber: topic.order_number || 0,
      })),
      examBufferDays: 7,
      workWeekDays: [1, 2, 3, 4, 5],
    };

    // Calculate available teaching days for validation
    const availableDays = calculateAvailableTeachingDays(algorithmInput);

    // Convert schedules to Date objects for validation
    const scheduleWithDates = uiSchedule.map((s) => ({
      topicId: s.topicId,
      topicTitle: s.topicTitle,
      scheduledStartDate: new Date(s.scheduledStartDate),
      scheduledEndDate: new Date(s.scheduledEndDate),
      durationDays: s.durationDays,
    }));

    // Validate schedule
    const validation = validateSchedule(scheduleWithDates, algorithmInput, availableDays);

    // Calculate metadata
    const metadata = calculateMetadata(scheduleWithDates, availableDays, topics.length);

    return {
      schedule: uiSchedule,
      validation,
      metadata,
    };
  } catch (error) {
    console.error('[teachingScheduleService] Error getting teaching schedule:', error);
    throw error;
  }
}

/**
 * Update individual topic schedule
 */
export async function updateTeachingSchedule(
  request: UITeachingScheduleUpdateRequest
): Promise<void> {
  try {
    // Validate dates
    const startDate = new Date(request.scheduledStartDate);
    const endDate = new Date(request.scheduledEndDate);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      throw new Error('Invalid date format');
    }

    if (startDate > endDate) {
      throw new Error('End date must be on or after start date');
    }

    // Get academic year to validate dates are within range
    const schedule = await teachingScheduleRepository.getTeachingScheduleByTopic(
      request.topicId,
      request.subjectId,
      request.academicYearId
    );

    if (!schedule) {
      throw new Error('Teaching schedule not found');
    }

    const academicYear = await academicCalendarRepository.getAcademicYearById(
      request.academicYearId
    );
    if (!academicYear) {
      throw new Error('Academic year not found');
    }

    const academicYearStart = new Date(academicYear.start_date);
    const academicYearEnd = new Date(academicYear.end_date);

    if (startDate < academicYearStart || endDate > academicYearEnd) {
      throw new Error('Topic dates must fall within academic year');
    }

    // Check for overlaps with other topics (warning only, not blocking)
    // Multiple topics per day are allowed with user confirmation
    const allSchedules = await teachingScheduleRepository.getTeachingSchedulesBySubject(
      request.subjectId,
      request.academicYearId
    );

    const overlapping = allSchedules
      .filter((s) => s.id !== schedule.id)
      .filter((s) => {
        const sStart = new Date(s.scheduled_start_date);
        const sEnd = new Date(s.scheduled_end_date);
        return (
          (startDate <= sEnd && endDate >= sStart) ||
          (sStart <= endDate && sEnd >= startDate)
        );
      });

    // Note: Overlap checking is now handled in the UI with user confirmation
    // We allow the update to proceed even if there are overlaps
    // The UI will show a warning and ask for confirmation before calling this function

    // Update schedule
    await teachingScheduleRepository.updateTeachingSchedule(schedule.id, {
      scheduled_start_date: request.scheduledStartDate,
      scheduled_end_date: request.scheduledEndDate,
      updated_by: request.updatedBy,
    });
  } catch (error) {
    console.error('[teachingScheduleService] Error updating teaching schedule:', error);
    throw error;
  }
}

/**
 * Delete specific topic schedule
 */
export async function deleteTeachingSchedule(
  topicId: string,
  subjectId: string,
  academicYearId: string
): Promise<void> {
  try {
    const schedule = await teachingScheduleRepository.getTeachingScheduleByTopic(
      topicId,
      subjectId,
      academicYearId
    );

    if (!schedule) {
      throw new Error('Teaching schedule not found');
    }

    await teachingScheduleRepository.deleteTeachingSchedule(schedule.id);
  } catch (error) {
    console.error('[teachingScheduleService] Error deleting teaching schedule:', error);
    throw error;
  }
}

/**
 * Delete all schedules for subject+academic year
 */
export async function deleteTeachingScheduleForSubject(
  subjectId: string,
  academicYearId: string
): Promise<void> {
  try {
    await teachingScheduleRepository.deleteTeachingSchedulesBySubject(subjectId, academicYearId);
  } catch (error) {
    console.error('[teachingScheduleService] Error deleting teaching schedule for subject:', error);
    throw error;
  }
}

// School-level methods (School Teacher)

/**
 * Override board-grade teaching schedule for school
 * Creates copy of board teaching schedule in school tables
 */
export async function overrideTeachingScheduleForSchool(
  boardSubjectId: string,
  schoolSubjectId: string,
  academicYearId: string,
  userId: string
): Promise<void> {
  try {
    // Validate school subject exists
    const schoolSubject = await schoolRepository.getSchoolGradeSubjectById(schoolSubjectId);
    if (!schoolSubject) {
      throw new Error('School subject not found');
    }

    // Check if override already exists
    const existingSchedules = await teachingScheduleRepository.getSchoolTeachingSchedulesBySubject(
      schoolSubjectId,
      academicYearId
    );

    if (existingSchedules.length > 0) {
      throw new Error('School override already exists. Please edit the existing override or revert to board template first.');
    }

    // Determine academic year IDs (need both school and board academic year IDs)
    let schoolAcademicYearId = academicYearId;
    let boardAcademicYearId: string | null = null;
    
    const schoolGrade = await schoolRepository.getSchoolGradeById(schoolSubject.school_grade_id || '');
    if (schoolGrade) {
      const schoolYear = await schoolAcademicCalendarRepository.getAcademicYearForSchoolGrade(
        schoolGrade.id
      );
      if (schoolYear) {
        schoolAcademicYearId = schoolYear.id;
        // Get the board academic year ID from the school academic year
        if (schoolYear.board_grade_academic_year_id) {
          boardAcademicYearId = schoolYear.board_grade_academic_year_id;
        }
      }
    }

    // If we don't have a board academic year ID yet, check if academicYearId is a school academic year
    if (!boardAcademicYearId) {
      const schoolYear = await schoolAcademicCalendarRepository.getAcademicYearById(academicYearId);
      if (schoolYear && schoolYear.board_grade_academic_year_id) {
        boardAcademicYearId = schoolYear.board_grade_academic_year_id;
        schoolAcademicYearId = academicYearId;
      } else {
        // The academicYearId might already be a board academic year ID
        // Verify it exists and get the board grade to ensure it matches
        const boardYear = await academicCalendarRepository.getAcademicYearById(academicYearId);
        if (boardYear) {
          boardAcademicYearId = academicYearId;
          // Need to find or create school academic year
          if (schoolGrade) {
            const schoolYear = await schoolAcademicCalendarRepository.getAcademicYearForSchoolGrade(
              schoolGrade.id
            );
            if (schoolYear) {
              schoolAcademicYearId = schoolYear.id;
            } else {
              // No school academic year exists, but we need one for the override
              // This shouldn't happen if the UI is working correctly, but handle it
              throw new Error('School academic year not found. Please ensure the academic calendar is set up for your school.');
            }
          }
        } else {
          // Try to find board academic year by matching name
          if (schoolGrade && schoolGrade.board_grade_id) {
            const boardYears = await academicCalendarRepository.getAcademicYearsByBoardGrade(schoolGrade.board_grade_id);
            if (schoolYear && boardYears.length > 0) {
              const matchingBoardYear = boardYears.find(y => y.name === schoolYear.name);
              if (matchingBoardYear) {
                boardAcademicYearId = matchingBoardYear.id;
              } else if (boardYears.length > 0) {
                boardAcademicYearId = boardYears[0].id;
              }
            } else if (boardYears.length > 0) {
              boardAcademicYearId = boardYears[0].id;
            }
          }
        }
      }
    }

    if (!boardAcademicYearId) {
      throw new Error('Board academic year not found. Please ensure the board teaching schedule exists for this academic year.');
    }

    // Get board teaching schedules using the board academic year ID
    const boardSchedules = await teachingScheduleRepository.getTeachingSchedulesBySubject(
      boardSubjectId,
      boardAcademicYearId
    );

    if (boardSchedules.length === 0) {
      throw new Error('Board teaching schedule not found');
    }

    // Create school teaching schedules
    const schoolSchedules = boardSchedules.map((boardSchedule) => ({
      school_grade_subject_id: schoolSubjectId,
      school_grade_academic_year_id: schoolAcademicYearId,
      board_grade_subject_teaching_schedule_id: boardSchedule.id,
      board_grade_subject_lesson_topic_id: boardSchedule.board_grade_subject_lesson_topic_id,
      scheduled_start_date: boardSchedule.scheduled_start_date,
      scheduled_end_date: boardSchedule.scheduled_end_date,
      created_by: userId,
      updated_by: userId,
    }));

    await teachingScheduleRepository.createSchoolTeachingSchedulesBulk(schoolSchedules);
  } catch (error) {
    console.error('[teachingScheduleService] Error overriding teaching schedule for school:', error);
    throw error;
  }
}

/**
 * Get teaching schedule for school subject (checks school tables first, falls back to board)
 */
export async function getTeachingScheduleForSchoolSubject(
  schoolSubjectId: string,
  academicYearId: string
): Promise<UITeachingSchedule | null> {
  try {
    // Use repository fallback method
    const { schedules, source } = await teachingScheduleRepository.getTeachingScheduleForSchoolSubject(
      schoolSubjectId,
      academicYearId
    );

    if (schedules.length === 0) {
      return null;
    }

    // Get school subject to find board subject
    const schoolSubject = await schoolRepository.getSchoolGradeSubjectById(schoolSubjectId);
    if (!schoolSubject || !schoolSubject.board_grade_subject_id) {
      throw new Error('School subject not found or not linked to board subject');
    }

    // Determine academic year (school-level if overridden, otherwise board-level)
    let actualAcademicYearId = academicYearId;
    let isSchoolLevel = source === 'school';

    if (isSchoolLevel && schedules.length > 0 && 'school_grade_academic_year_id' in schedules[0]) {
      actualAcademicYearId = schedules[0].school_grade_academic_year_id;
    } else if (!isSchoolLevel) {
      // For board-level schedules, we need to find the board academic year ID
      // Check if the academicYearId is a school academic year (has board_grade_academic_year_id reference)
      const schoolYear = await schoolAcademicCalendarRepository.getAcademicYearById(academicYearId);
      if (schoolYear && schoolYear.board_grade_academic_year_id) {
        // School has overridden, use the referenced board academic year
        actualAcademicYearId = schoolYear.board_grade_academic_year_id;
      } else {
        // The academicYearId might already be a board academic year ID
        // Verify it exists in board tables
        const boardYear = await academicCalendarRepository.getAcademicYearById(academicYearId);
        if (!boardYear) {
          // Need to find board academic year by matching name or use first available
          const schoolGrade = await schoolRepository.getSchoolGradeById(schoolSubject.school_grade_id || '');
          if (schoolGrade && schoolGrade.board_grade_id) {
            const boardYears = await academicCalendarRepository.getAcademicYearsByBoardGrade(schoolGrade.board_grade_id);
            if (schoolYear && boardYears.length > 0) {
              // Match by name
              const matchingBoardYear = boardYears.find(y => y.name === schoolYear.name);
              if (matchingBoardYear) {
                actualAcademicYearId = matchingBoardYear.id;
              } else if (boardYears.length > 0) {
                // Use first board year if name doesn't match
                actualAcademicYearId = boardYears[0].id;
              }
            } else if (boardYears.length > 0) {
              // No school year, use first board year
              actualAcademicYearId = boardYears[0].id;
            }
          }
        }
      }
    }

    // Fetch academic year, exams, holidays for context
    const schoolGrade = await schoolRepository.getSchoolGradeById(schoolSubject.school_grade_id || '');
    if (!schoolGrade) {
      throw new Error('School grade not found');
    }

    let academicYear: BoardGradeAcademicYear | SchoolGradeAcademicYear | null = null;
    let exams: Array<BoardGradeExamSchedule | SchoolGradeExamSchedule> = [];
    let holidays: Array<BoardGradeAcademicYearHoliday | SchoolGradeAcademicYearHoliday> = [];

    if (isSchoolLevel) {
      academicYear = await schoolAcademicCalendarRepository.getAcademicYearById(actualAcademicYearId);
      exams = await schoolAcademicCalendarRepository.getExamSchedulesByAcademicYear(
        actualAcademicYearId,
        true
      );
      holidays = await schoolAcademicCalendarRepository.getHolidaysByAcademicYear(
        actualAcademicYearId,
        true
      );
    } else {
      academicYear = await academicCalendarRepository.getAcademicYearById(actualAcademicYearId);
      if (academicYear) {
        exams = await academicCalendarRepository.getExamSchedulesByAcademicYear(actualAcademicYearId);
        holidays = await academicCalendarRepository.getHolidaysByAcademicYear(actualAcademicYearId);
      }
    }

    if (!academicYear) {
      throw new Error('Academic year not found');
    }

    // Get topics
    const topics = await topicRepository.getTopicsByBoardSubjectId(schoolSubject.board_grade_subject_id);

    // Convert to UI model using data mappers; service populates topicTitle from topic lookup
    const uiSchedule: UITeachingScheduleTopic[] = schedules.map((s) => {
      const mapped =
        'school_grade_subject_id' in s
          ? mapDbSchoolTeachingScheduleToUITeachingScheduleTopic(s)
          : mapDbTeachingScheduleToUITeachingScheduleTopic(s);
      const topic = topics.find((t) => t.id === mapped.topicId);
      return {
        ...mapped,
        topicTitle: topic?.title || '',
      };
    });

    // Prepare algorithm input for validation
    const algorithmInput = {
      academicYearStartDate: new Date(academicYear.start_date),
      academicYearEndDate: new Date(academicYear.end_date),
      examPeriods: exams.map((exam) => ({
        name: exam.exam_name,
        startDate: new Date(exam.start_date),
        endDate: new Date(exam.end_date),
      })),
      holidays: holidays.map((holiday) => ({
        name: holiday.name,
        startDate: new Date(holiday.start_date),
        endDate: new Date(holiday.end_date),
      })),
      topics: topics.map((topic) => ({
        id: topic.id,
        title: topic.title,
        orderNumber: topic.order_number || 0,
      })),
      examBufferDays: 7,
      workWeekDays: [1, 2, 3, 4, 5],
    };

    // Calculate available teaching days for validation
    const availableDays = calculateAvailableTeachingDays(algorithmInput);

    // Convert schedules to Date objects for validation
    const scheduleWithDates = uiSchedule.map((s) => ({
      topicId: s.topicId,
      topicTitle: s.topicTitle,
      scheduledStartDate: new Date(s.scheduledStartDate),
      scheduledEndDate: new Date(s.scheduledEndDate),
      durationDays: s.durationDays,
    }));

    // Validate schedule
    const validation = validateSchedule(scheduleWithDates, algorithmInput, availableDays);

    // Calculate metadata
    const metadata = calculateMetadata(scheduleWithDates, availableDays, topics.length);

    return {
      schedule: uiSchedule,
      validation,
      metadata,
      source, // Add source indicator
    };
  } catch (error) {
    console.error('[teachingScheduleService] Error getting teaching schedule for school subject:', error);
    throw error;
  }
}

/**
 * Save school-level teaching schedule
 */
export async function saveSchoolTeachingSchedule(
  request: UISchoolTeachingScheduleSaveRequest
): Promise<void> {
  try {
    // Validate all topics are scheduled
    if (!request.schedule || request.schedule.length === 0) {
      throw new Error('Schedule must contain at least one topic');
    }

    // Delete existing school schedules for subject+academic year
    await teachingScheduleRepository.deleteSchoolTeachingSchedulesBySubject(
      request.schoolGradeSubjectId,
      request.academicYearId
    );

    // Create new school schedule records in bulk via data mapper
    const dbSchedules = request.schedule.map((topic) =>
      mapUITeachingScheduleTopicToDbSchoolTeachingSchedule(
        topic,
        request.schoolGradeSubjectId,
        request.academicYearId,
        request.createdBy
      )
    );

    await teachingScheduleRepository.createSchoolTeachingSchedulesBulk(dbSchedules);
  } catch (error) {
    console.error('[teachingScheduleService] Error saving school teaching schedule:', error);
    throw error;
  }
}

/**
 * Update school-level teaching schedule
 */
export async function updateSchoolTeachingSchedule(
  request: UISchoolTeachingScheduleUpdateRequest
): Promise<void> {
  try {
    // Validate dates
    const startDate = new Date(request.scheduledStartDate);
    const endDate = new Date(request.scheduledEndDate);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      throw new Error('Invalid date format');
    }

    if (startDate > endDate) {
      throw new Error('End date must be on or after start date');
    }

    // Get school schedule
    const schedule = await teachingScheduleRepository.getSchoolTeachingScheduleByTopic(
      request.topicId,
      request.schoolSubjectId,
      request.academicYearId
    );

    if (!schedule) {
      throw new Error('School teaching schedule not found');
    }

    // Get academic year to validate dates
    const academicYear = await schoolAcademicCalendarRepository.getAcademicYearById(
      request.academicYearId
    );
    if (!academicYear) {
      throw new Error('Academic year not found');
    }

    const academicYearStart = new Date(academicYear.start_date);
    const academicYearEnd = new Date(academicYear.end_date);

    if (startDate < academicYearStart || endDate > academicYearEnd) {
      throw new Error('Topic dates must fall within academic year');
    }

    // Check for overlaps (warning only, not blocking)
    // Multiple topics per day are allowed with user confirmation
    // Note: Overlap checking is now handled in the UI with user confirmation
    // We allow the update to proceed even if there are overlaps
    // The UI will show a warning and ask for confirmation before calling this function

    // Business logic: when marking as taught, default taught_date to today if not provided
    const resolvedTaughtDate =
      request.isTaught === true && (request.taughtDate == null || request.taughtDate === undefined)
        ? new Date().toISOString().split('T')[0]
        : request.isTaught === false
          ? null
          : request.taughtDate;

    const payloadForMapper = {
      scheduledStartDate: request.scheduledStartDate,
      scheduledEndDate: request.scheduledEndDate,
      updatedBy: request.updatedBy,
      ...(request.isTaught !== undefined && {
        isTaught: request.isTaught,
        taughtDate: resolvedTaughtDate,
      }),
    };

    const updatePayload =
      mapUISchoolTeachingScheduleUpdateRequestToDbSchoolTeachingSchedule(payloadForMapper);

    await teachingScheduleRepository.updateSchoolTeachingSchedule(schedule.id, updatePayload);
  } catch (error) {
    console.error('[teachingScheduleService] Error updating school teaching schedule:', error);
    throw error;
  }
}

/**
 * Delete school-level topic schedule
 */
export async function deleteSchoolTeachingSchedule(
  topicId: string,
  schoolSubjectId: string,
  academicYearId: string
): Promise<void> {
  try {
    const schedule = await teachingScheduleRepository.getSchoolTeachingScheduleByTopic(
      topicId,
      schoolSubjectId,
      academicYearId
    );

    if (!schedule) {
      throw new Error('School teaching schedule not found');
    }

    await teachingScheduleRepository.deleteSchoolTeachingSchedule(schedule.id);
  } catch (error) {
    console.error('[teachingScheduleService] Error deleting school teaching schedule:', error);
    throw error;
  }
}

/**
 * Revert to board-level teaching schedule (deletes school override)
 */
export async function revertToBoardTeachingSchedule(
  schoolSubjectId: string,
  academicYearId: string
): Promise<void> {
  try {
    await teachingScheduleRepository.deleteSchoolTeachingSchedulesBySubject(
      schoolSubjectId,
      academicYearId
    );
  } catch (error) {
    console.error('[teachingScheduleService] Error reverting to board teaching schedule:', error);
    throw error;
  }
}

/**
 * Returns the end of the current week (Saturday) as YYYY-MM-DD.
 * Week is Sunday–Saturday; if today is Friday Feb 20, returns Feb 21.
 */
function getEndOfCurrentWeekDateString(): string {
  const now = new Date();
  const day = now.getDay(); // 0 = Sunday, 6 = Saturday
  const daysUntilSaturday = (6 - day + 7) % 7;
  const saturday = new Date(now);
  saturday.setDate(now.getDate() + daysUntilSaturday);
  return saturday.toISOString().split('T')[0];
}

/**
 * Get topics that were planned in the past (from academic year start through end of current week)
 * and are not yet marked as taught. Used to prompt the teacher on login.
 * Only considers school-level (overridden) schedules where is_taught is available.
 */
export async function getPastPlannedTopicsForSchoolTeacher(
  teacherId: string
): Promise<UIPastPlannedTopicGroup[]> {
  const endOfWeek = getEndOfCurrentWeekDateString();

  const subjects = await getSchoolTeacherAssignedSubjects(teacherId);
  if (subjects.length === 0) return [];

  const groups: UIPastPlannedTopicGroup[] = [];

  for (const subject of subjects) {
    const academicYear = await getAcademicCalendarForSchool(subject.schoolGradeId);
    if (!academicYear) continue;

    const schedule = await getTeachingScheduleForSchoolSubject(subject.id, academicYear.id);
    if (!schedule || schedule.source !== 'school') continue;

    const yearStart = academicYear.startDate;

    const pastTopics: UIPastPlannedTopicItem[] = schedule.schedule
      .filter(
        (t) =>
          t.isTaught !== true &&
          t.scheduledStartDate <= endOfWeek &&
          t.scheduledEndDate >= yearStart
      )
      .map((t) => ({
        topicId: t.topicId,
        topicTitle: t.topicTitle,
        scheduledStartDate: t.scheduledStartDate,
        scheduledEndDate: t.scheduledEndDate,
        schoolSubjectId: subject.id,
        academicYearId: academicYear.id,
      }));

    if (pastTopics.length > 0) {
      groups.push({
        subjectId: subject.id,
        subjectName: subject.subjectName,
        topics: pastTopics,
      });
    }
  }

  return groups;
}

