import { DashboardAggregationRepository } from '../interfaces/DashboardAggregationRepository';
import { DailyStudentClassMetrics, DailyClassDashboardSummary } from '@/lib/types/dataModels';
import { supabase } from '@/lib/supabase';

/**
 * Implementation of DashboardAggregationRepository.
 * Reads from daily aggregation tables populated by the pg_cron nightly job.
 */
export class DashboardAggregationRepositoryImpl implements DashboardAggregationRepository {

  async getLatestClassSummary(
    _teacherId: string,
    boardGradeSubjectId: string,
    schoolGradeId: string
  ): Promise<DailyClassDashboardSummary | null> {
    try {
      const { data, error } = await supabase
        .from('daily_class_dashboard_summary')
        .select('*')
        .eq('board_grade_subject_id', boardGradeSubjectId)
        .eq('school_grade_id', schoolGradeId)
        .order('aggregation_date', { ascending: false })
        .limit(1)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        console.error('[DashboardAggregationRepository] Error fetching class summary:', error);
        return null;
      }

      return data as DailyClassDashboardSummary;
    } catch (error) {
      console.error('[DashboardAggregationRepository] Error fetching class summary:', error);
      return null;
    }
  }

  async getLatestClassSummariesForTeacher(
    teacherId: string
  ): Promise<DailyClassDashboardSummary[]> {
    try {
      // Resolve teacher's assigned classes (school_grade_id, board_grade_subject_id)
      const { data: subjects, error: subjectsError } = await supabase
        .from('school_grade_subjects')
        .select('school_grade_id, board_grade_subject_id')
        .eq('teacher_id', teacherId);

      if (subjectsError || !subjects?.length) {
        if (subjectsError) {
          console.error('[DashboardAggregationRepository] Error fetching teacher subjects:', subjectsError);
        }
        return [];
      }

      const pairSet = new Set(
        (subjects as { school_grade_id: string; board_grade_subject_id: string }[])
          .map(({ school_grade_id, board_grade_subject_id }) => `${school_grade_id}:${board_grade_subject_id}`)
      );

      const latestDateResult = await supabase
        .from('daily_class_dashboard_summary')
        .select('aggregation_date')
        .order('aggregation_date', { ascending: false })
        .limit(1)
        .single();

      if (latestDateResult.error || !latestDateResult.data?.aggregation_date) {
        return [];
      }

      const aggregationDate = latestDateResult.data.aggregation_date;
      const { data: rows, error } = await supabase
        .from('daily_class_dashboard_summary')
        .select('*')
        .eq('aggregation_date', aggregationDate)
        .order('board_grade_subject_id');

      if (error) {
        console.error('[DashboardAggregationRepository] Error fetching summaries for date:', error);
        return [];
      }

      return (rows ?? []).filter(
        (r) => pairSet.has(`${r.school_grade_id}:${r.board_grade_subject_id}`)
      ) as DailyClassDashboardSummary[];
    } catch (error) {
      console.error('[DashboardAggregationRepository] Error fetching teacher summaries:', error);
      return [];
    }
  }

  async getLatestStudentMetrics(
    boardGradeSubjectId: string,
    schoolGradeId: string
  ): Promise<DailyStudentClassMetrics[]> {
    try {
      // Find the latest aggregation date for this subject/grade
      const { data: latestRow, error: dateError } = await supabase
        .from('daily_student_class_metrics')
        .select('aggregation_date')
        .eq('board_grade_subject_id', boardGradeSubjectId)
        .eq('school_grade_id', schoolGradeId)
        .order('aggregation_date', { ascending: false })
        .limit(1)
        .single();

      if (dateError || !latestRow) {
        if (dateError?.code !== 'PGRST116') {
          console.error('[DashboardAggregationRepository] Error finding latest metrics date:', dateError);
        }
        return [];
      }

      const { data, error } = await supabase
        .from('daily_student_class_metrics')
        .select('*')
        .eq('board_grade_subject_id', boardGradeSubjectId)
        .eq('school_grade_id', schoolGradeId)
        .eq('aggregation_date', latestRow.aggregation_date)
        .order('learning_progress_pct', { ascending: true });

      if (error) {
        console.error('[DashboardAggregationRepository] Error fetching student metrics:', error);
        return [];
      }

      return (data ?? []) as DailyStudentClassMetrics[];
    } catch (error) {
      console.error('[DashboardAggregationRepository] Error fetching student metrics:', error);
      return [];
    }
  }

  async getLatestStudentMetricsByUser(
    userId: string,
    boardGradeSubjectId: string
  ): Promise<DailyStudentClassMetrics | null> {
    try {
      const { data, error } = await supabase
        .from('daily_student_class_metrics')
        .select('*')
        .eq('user_id', userId)
        .eq('board_grade_subject_id', boardGradeSubjectId)
        .order('aggregation_date', { ascending: false })
        .limit(1)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        console.error('[DashboardAggregationRepository] Error fetching student metrics by user:', error);
        return null;
      }

      return data as DailyStudentClassMetrics;
    } catch (error) {
      console.error('[DashboardAggregationRepository] Error fetching student metrics by user:', error);
      return null;
    }
  }
}

export const dashboardAggregationRepository = new DashboardAggregationRepositoryImpl();
