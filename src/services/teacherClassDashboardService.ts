import { dashboardAggregationRepository } from '@/repositories/implementations/DashboardAggregationRepositoryImpl';
import { mapDbStudentClassMetricsToUi, mapDbClassDashboardSummaryToUi } from '@/lib/utils/dataMappers';
import { UIClassDashboardSummary, UIStudentClassMetrics } from '@/lib/types/uiModels';
import { supabase } from '@/lib/supabase';
import { getExamSchedule, getExamDetails } from '@/services/examService';

/**
 * Service for the Teacher Class Dashboard.
 * Reads from pre-aggregated daily tables; never computes on-the-fly.
 * If today's data is unavailable, returns the most recent available data
 * with isOutdated = true so the UI can display a staleness indicator.
 */

function todayDateString(): string {
  return new Date().toISOString().split('T')[0];
}

/**
 * Resolve exam schedule title from next_exam_id.
 * Aggregation stores school_grade_exams.id (subject exam), so we fetch the exam
 * then its schedule to get exam_name.
 */
async function resolveExamScheduleTitle(nextExamId: string | null): Promise<string | null> {
  if (!nextExamId) return null;
  const schedule = await getExamSchedule(nextExamId);
  if (schedule?.exam_name) return schedule.exam_name;
  const subjectExam = await getExamDetails(nextExamId);
  const scheduleId = subjectExam?.school_grade_exam_schedule_id;
  if (!scheduleId) return null;
  const scheduleFromExam = await getExamSchedule(scheduleId);
  return scheduleFromExam?.exam_name ?? null;
}

/**
 * Bulk-resolve student names from profiles for a set of user IDs.
 */
async function resolveStudentNames(userIds: string[]): Promise<Map<string, string>> {
  const nameMap = new Map<string, string>();
  if (userIds.length === 0) return nameMap;

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, first_name, last_name')
    .in('id', userIds);

  if (error) {
    console.error('[teacherClassDashboardService] Error resolving student names:', error);
    return nameMap;
  }

  for (const p of data ?? []) {
    const name = p.full_name || [p.first_name, p.last_name].filter(Boolean).join(' ') || 'Unknown';
    nameMap.set(p.id, name);
  }
  return nameMap;
}

/**
 * Resolve subject display info (name, grade) for a board_grade_subject_id.
 */
async function resolveSubjectInfo(boardGradeSubjectId: string): Promise<{ name: string; grade?: number }> {
  const { data, error } = await supabase
    .from('board_grade_subjects')
    .select('title, board_grade_id, board_grades!inner(grade)')
    .eq('id', boardGradeSubjectId)
    .single();

  if (error || !data) return { name: 'Unknown Subject' };

  const gradeData = data.board_grades as unknown as { grade: number } | null;
  return { name: data.title, grade: gradeData?.grade };
}

/**
 * Get all class-level KPI summaries for a teacher across their subjects.
 * Returns the latest available data (may be today or a previous date).
 */
export async function getClassDashboardSummaries(
  teacherId: string
): Promise<UIClassDashboardSummary[]> {
  const today = todayDateString();
  const rows = await dashboardAggregationRepository.getLatestClassSummariesForTeacher(teacherId);

  if (rows.length === 0) return [];

  const summaries = rows.map(row => mapDbClassDashboardSummaryToUi(row, today, teacherId));

  // Enrich with subject names
  const subjectIds = [...new Set(summaries.map(s => s.boardGradeSubjectId).filter(Boolean))] as string[];
  const subjectInfoPromises = subjectIds.map(async (id) => {
    const info = await resolveSubjectInfo(id);
    return { id, ...info };
  });
  const subjectInfos = await Promise.all(subjectInfoPromises);
  const subjectMap = new Map(subjectInfos.map(s => [s.id, s]));

  for (const summary of summaries) {
    if (summary.boardGradeSubjectId) {
      const info = subjectMap.get(summary.boardGradeSubjectId);
      if (info) {
        summary.subjectName = info.name;
        summary.grade = info.grade;
      }
    }
  }

  return summaries;
}

/**
 * Get a single class-level summary for a specific teacher/subject/grade.
 */
export async function getClassDashboardSummary(
  teacherId: string,
  boardGradeSubjectId: string,
  schoolGradeId: string
): Promise<UIClassDashboardSummary | null> {
  const today = todayDateString();
  const row = await dashboardAggregationRepository.getLatestClassSummary(
    teacherId, boardGradeSubjectId, schoolGradeId
  );

  if (!row) return null;

  const summary = mapDbClassDashboardSummaryToUi(row, today, teacherId);
  const info = await resolveSubjectInfo(boardGradeSubjectId);
  summary.subjectName = info.name;
  summary.grade = info.grade;

  return summary;
}

/**
 * Get per-student metrics for a subject/grade (class roster with progress).
 * Sorted by learning progress ascending (weakest first = hotspots at top).
 */
export async function getStudentClassMetrics(
  boardGradeSubjectId: string,
  schoolGradeId: string
): Promise<UIStudentClassMetrics[]> {
  const rows = await dashboardAggregationRepository.getLatestStudentMetrics(
    boardGradeSubjectId, schoolGradeId
  );

  if (rows.length === 0) return [];

  const metrics = rows.map(mapDbStudentClassMetricsToUi);

  // Bulk resolve student names
  const userIds = metrics.map(m => m.userId);
  const nameMap = await resolveStudentNames(userIds);

  // Bulk resolve exam schedule titles for next_exam_id
  const examIds = [...new Set(rows.map(r => r.next_exam_id).filter(Boolean))] as string[];
  const titlePromises = examIds.map(async (id) => ({ id, title: await resolveExamScheduleTitle(id) }));
  const titleResults = await Promise.all(titlePromises);
  const examTitleMap = new Map(titleResults.map(({ id, title }) => [id, title]));

  for (let i = 0; i < metrics.length; i++) {
    metrics[i].studentName = nameMap.get(metrics[i].userId) ?? null;
    const nextExamId = rows[i].next_exam_id;
    if (nextExamId) metrics[i].nextExamScheduleTitle = examTitleMap.get(nextExamId) ?? null;
  }

  return metrics;
}

/**
 * Get hotspot students: those who need attention or are at exam risk.
 * Returns a subset of per-student metrics filtered to flagged students.
 */
export async function getHotspotStudents(
  boardGradeSubjectId: string,
  schoolGradeId: string
): Promise<UIStudentClassMetrics[]> {
  const allMetrics = await getStudentClassMetrics(boardGradeSubjectId, schoolGradeId);
  return allMetrics.filter(m => m.needsAttention || m.examAtRisk);
}

/**
 * Get a single student's metrics for a subject (for the Student Dashboard drill-down).
 * Returns null if no aggregation data for that student/subject.
 */
export async function getStudentMetricsForUser(
  userId: string,
  boardGradeSubjectId: string
): Promise<UIStudentClassMetrics | null> {
  const row = await dashboardAggregationRepository.getLatestStudentMetricsByUser(
    userId,
    boardGradeSubjectId
  );
  if (!row) return null;

  const metrics = mapDbStudentClassMetricsToUi(row);
  const nameMap = await resolveStudentNames([userId]);
  metrics.studentName = nameMap.get(userId) ?? null;
  if (row.next_exam_id) {
    metrics.nextExamScheduleTitle = await resolveExamScheduleTitle(row.next_exam_id);
  }
  return metrics;
}
