import { DailyStudentClassMetrics, DailyClassDashboardSummary } from '@/lib/types/dataModels';

/**
 * Repository interface for reading daily aggregated dashboard data.
 * Data is populated by the pg_cron nightly job (refresh_class_dashboard_daily).
 */
export interface DashboardAggregationRepository {
  /**
   * Get the most recent class dashboard summary for a teacher's subject/grade.
   * Returns the latest available row (may be today or a previous date).
   */
  getLatestClassSummary(
    teacherId: string,
    boardGradeSubjectId: string,
    schoolGradeId: string
  ): Promise<DailyClassDashboardSummary | null>;

  /**
   * Get all class dashboard summaries for a teacher (across subjects/grades).
   * Returns the latest available date's rows.
   */
  getLatestClassSummariesForTeacher(
    teacherId: string
  ): Promise<DailyClassDashboardSummary[]>;

  /**
   * Get per-student metrics for a specific subject/grade on the latest available date.
   */
  getLatestStudentMetrics(
    boardGradeSubjectId: string,
    schoolGradeId: string
  ): Promise<DailyStudentClassMetrics[]>;

  /**
   * Get per-student metrics for a specific student and subject on the latest date.
   */
  getLatestStudentMetricsByUser(
    userId: string,
    boardGradeSubjectId: string
  ): Promise<DailyStudentClassMetrics | null>;
}
