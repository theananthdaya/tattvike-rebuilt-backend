import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { getLinkedStudents, getChildDashboardMetrics, type UIChildDashboardSubject } from '@/services/parentService';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, LayoutDashboard, AlertCircle, BookOpen } from 'lucide-react';

/**
 * Mobile-native child dashboard. Completely separate design from desktop:
 * full-screen layout, brand-gradient header, one compact card per subject with progress bars.
 * Rendered only when isMobile; desktop uses ParentChildDashboardPage desktop branch.
 */
export const MobileParentChildDashboard: React.FC = () => {
  const { studentId } = useParams<{ studentId: string }>();
  const navigate = useNavigate();
  const { profile } = useAuth();

  const { data: linkedStudents, isLoading: isLoadingLinks } = useQuery({
    queryKey: ['parentLinkedStudents', profile?.id],
    queryFn: () => getLinkedStudents(profile?.id || ''),
    enabled: !!profile?.id,
  });

  const { data: subjectMetrics, isLoading: isLoadingMetrics } = useQuery({
    queryKey: ['childDashboardMetrics', profile?.id, studentId],
    queryFn: () => getChildDashboardMetrics(profile!.id, studentId!),
    enabled: !!profile?.id && !!studentId && !!linkedStudents?.some((l) => l.studentId === studentId),
  });

  const link = linkedStudents?.find((l) => l.studentId === studentId);
  const childName = link?.studentName || link?.studentEmail || 'Child';

  if (isLoadingLinks) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="brand-gradient p-6 rounded-b-3xl mb-6">
          <Skeleton className="h-10 w-10 rounded-full bg-white/20 mb-4" />
          <Skeleton className="h-6 w-40 bg-white/20 mb-2" />
          <Skeleton className="h-4 w-56 bg-white/20" />
        </div>
        <div className="px-4 pb-32 space-y-4">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!studentId || !link) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="brand-gradient p-6 rounded-b-3xl mb-6">
          <Button
            variant="ghost"
            size="icon"
            className="w-10 h-10 bg-white/20 rounded-full hover:bg-white/30 text-white mb-4"
            onClick={() => navigate('/parent/children')}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold text-white">Child not found</h1>
          <p className="text-blue-100 text-sm mt-1">This child is not linked to your account.</p>
        </div>
        <div className="px-4 pb-32">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <p className="text-sm text-amber-800 mb-3">Link them from My Children to view their dashboard.</p>
            <Button variant="outline" size="sm" onClick={() => navigate('/parent/children')}>
              My Children
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="brand-gradient p-6 rounded-b-3xl mb-6">
        <Button
          variant="ghost"
          size="icon"
          className="w-10 h-10 bg-white/20 rounded-full hover:bg-white/30 text-white mb-4"
          onClick={() => navigate('/parent/children')}
          aria-label="Back to My Children"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          <LayoutDashboard className="h-5 w-5 text-white/90" />
          <h1 className="text-xl font-bold text-white">{childName}</h1>
        </div>
        <p className="text-blue-100 text-sm mt-1">Learning progress by subject</p>
      </div>

      <div className="px-4 pb-32 space-y-4">
        {isLoadingMetrics ? (
          <>
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-28 w-full rounded-xl" />
          </>
        ) : subjectMetrics && subjectMetrics.length > 0 ? (
          subjectMetrics.map((item) => (
            <MobileSubjectCard key={item.boardGradeSubjectId} item={item} />
          ))
        ) : (
          <div className="bg-white rounded-xl p-6 text-center border border-gray-100">
            <BookOpen className="h-12 w-12 mx-auto text-gray-300 mb-3" />
            <p className="text-sm text-gray-600 mb-3">
              No subjects or progress data yet. They may need to be assigned to a class at school.
            </p>
            <Button variant="outline" size="sm" onClick={() => navigate(`/parent/chat-monitoring?studentId=${studentId}`)}>
              View Chat Monitoring
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

/** Single subject card for mobile: compact progress bars and focus areas. */
function MobileSubjectCard({ item }: { item: UIChildDashboardSubject }) {
  const { subjectName, metrics } = item;

  if (!metrics) {
    return (
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <h2 className="font-semibold text-gray-900 mb-2">{subjectName}</h2>
        <p className="text-sm text-gray-500">No progress data yet for this subject.</p>
      </div>
    );
  }

  const taughtPct = metrics.totalTopics
    ? Math.round((metrics.taughtCount / metrics.totalTopics) * 100)
    : 0;
  const revisionPct =
    metrics.taughtCount && metrics.taughtCount > 0
      ? Math.round((metrics.revisedCount / metrics.taughtCount) * 100)
      : 0;
  const practicePct =
    metrics.taughtCount && metrics.taughtCount > 0
      ? Math.round((metrics.practicedCount / metrics.taughtCount) * 100)
      : 0;

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <h2 className="font-semibold text-gray-900 mb-3">{subjectName}</h2>

      {/* Progress rows */}
      <div className="space-y-3">
        <div>
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Taught</span>
            <span>{metrics.taughtCount} / {metrics.totalTopics}</span>
          </div>
          <div className="h-2 w-full rounded-full bg-gray-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-blue-500 transition-all"
              style={{ width: `${taughtPct}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Revision</span>
            <span>{metrics.revisedCount} / {metrics.taughtCount || metrics.totalTopics}</span>
          </div>
          <div className="h-2 w-full rounded-full bg-gray-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-500 transition-all"
              style={{ width: `${revisionPct}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Practice</span>
            <span>{metrics.practicedCount} / {metrics.taughtCount || metrics.totalTopics}</span>
          </div>
          <div className="h-2 w-full rounded-full bg-gray-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-gray-500 transition-all"
              style={{ width: `${practicePct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Exam snippet */}
      {(metrics.examPracticesTotal > 0 || metrics.nextExamDate) && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <p className="text-xs font-medium text-gray-600">
            {metrics.nextExamDate ? (metrics.nextExamScheduleTitle ?? 'Next exam') : 'Exam practice'}
          </p>
          <p className="text-xs text-gray-500">
            Revision {metrics.examTopicsTotal > 0 ? `${metrics.examTopicsRevised}/${metrics.examTopicsTotal}` : `${metrics.revisedCount}/${metrics.totalTopics}`} · Practice {metrics.examPracticesCompleted}/{metrics.examPracticesTotal}
          </p>
        </div>
      )}

      {/* Areas to focus */}
      {(metrics.needsAttention || metrics.examAtRisk) && (
        <div className="mt-3 pt-3 border-t border-gray-100 space-y-1">
          {metrics.needsAttention && metrics.needsAttentionReason && (
            <p className="text-xs text-amber-700 flex items-center gap-1.5">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {metrics.needsAttentionReason}
            </p>
          )}
          {metrics.examAtRisk && metrics.examAtRiskReason && (
            <p className="text-xs text-amber-700 flex items-center gap-1.5">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {metrics.examAtRiskReason}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
