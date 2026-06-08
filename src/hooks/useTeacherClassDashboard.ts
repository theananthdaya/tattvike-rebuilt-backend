import { useEffect, useState } from 'react';
import { useAuth } from './useAuth';
import {
  getClassDashboardSummaries,
  getClassDashboardSummary,
  getStudentClassMetrics,
  getHotspotStudents,
  getStudentMetricsForUser,
} from '@/services/teacherClassDashboardService';
import { UIClassDashboardSummary, UIStudentClassMetrics } from '@/lib/types/uiModels';

/**
 * Hook for fetching all class dashboard summaries for the logged-in teacher.
 * Returns summaries across all assigned subjects/grades.
 */
export function useTeacherClassSummaries() {
  const { user } = useAuth();
  const [data, setData] = useState<UIClassDashboardSummary[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!user?.id) {
      setData(null);
      return;
    }

    const fetch = async () => {
      setIsLoading(true);
      try {
        const summaries = await getClassDashboardSummaries(user.id);
        setData(summaries);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch class summaries'));
        setData(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetch();
  }, [user?.id]);

  return { data, isLoading, error };
}

/**
 * Hook for fetching a single class dashboard summary for a specific subject/grade.
 */
export function useTeacherClassSummary(
  boardGradeSubjectId: string | undefined,
  schoolGradeId: string | undefined
) {
  const { user } = useAuth();
  const [data, setData] = useState<UIClassDashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!user?.id || !boardGradeSubjectId || !schoolGradeId) {
      setData(null);
      return;
    }

    const fetch = async () => {
      setIsLoading(true);
      try {
        const summary = await getClassDashboardSummary(user.id, boardGradeSubjectId, schoolGradeId);
        setData(summary);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch class summary'));
        setData(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetch();
  }, [user?.id, boardGradeSubjectId, schoolGradeId]);

  return { data, isLoading, error };
}

/**
 * Hook for fetching per-student metrics (class roster) for a subject/grade.
 */
export function useStudentClassMetrics(
  boardGradeSubjectId: string | undefined,
  schoolGradeId: string | undefined
) {
  const [data, setData] = useState<UIStudentClassMetrics[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!boardGradeSubjectId || !schoolGradeId) {
      setData(null);
      return;
    }

    const fetch = async () => {
      setIsLoading(true);
      try {
        const metrics = await getStudentClassMetrics(boardGradeSubjectId, schoolGradeId);
        setData(metrics);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch student metrics'));
        setData(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetch();
  }, [boardGradeSubjectId, schoolGradeId]);

  return { data, isLoading, error };
}

/**
 * Hook for fetching hotspot students (those needing attention or at exam risk).
 */
export function useHotspotStudents(
  boardGradeSubjectId: string | undefined,
  schoolGradeId: string | undefined
) {
  const [data, setData] = useState<UIStudentClassMetrics[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!boardGradeSubjectId || !schoolGradeId) {
      setData(null);
      return;
    }

    const fetch = async () => {
      setIsLoading(true);
      try {
        const hotspots = await getHotspotStudents(boardGradeSubjectId, schoolGradeId);
        setData(hotspots);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch hotspot students'));
        setData(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetch();
  }, [boardGradeSubjectId, schoolGradeId]);

  return { data, isLoading, error };
}

/**
 * Hook for fetching a single student's metrics for the Student Dashboard drill-down.
 */
export function useStudentDashboardMetrics(
  userId: string | undefined,
  boardGradeSubjectId: string | undefined
) {
  const [data, setData] = useState<UIStudentClassMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!userId || !boardGradeSubjectId) {
      setData(null);
      return;
    }

    const fetch = async () => {
      setIsLoading(true);
      try {
        const metrics = await getStudentMetricsForUser(userId, boardGradeSubjectId);
        setData(metrics);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch student metrics'));
        setData(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetch();
  }, [userId, boardGradeSubjectId]);

  return { data, isLoading, error };
}
