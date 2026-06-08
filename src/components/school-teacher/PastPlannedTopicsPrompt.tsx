import React, { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { usePastPlannedTopicsForSchoolTeacher, useUpdateSchoolTeachingSchedule } from '@/hooks/useTeachingSchedule';
import { PastPlannedTopicsModal } from '@/components/school-teacher/PastPlannedTopicsModal';
import { UIPastPlannedTopicItem } from '@/lib/types/uiModels';

/**
 * Renders the "Have you taught these topics?" modal when the school teacher has
 * past-planned topics (planned from academic year start through end of current week)
 * that are not yet marked as taught. Only runs when the user is a school teacher.
 */
export function PastPlannedTopicsPrompt() {
  const { user, profile } = useAuth();
  const teacherId = profile?.role === 'school_teacher' ? user?.id : undefined;
  const { groups, isLoading, refetch } = usePastPlannedTopicsForSchoolTeacher(teacherId);
  const updateMutation = useUpdateSchoolTeachingSchedule();
  const [modalOpen, setModalOpen] = useState(false);
  const [markingTopicId, setMarkingTopicId] = useState<string | null>(null);

  const hasPastPlanned = groups.length > 0;
  const SESSION_KEY = 'tattvik_pastPlannedModalShown';

  useEffect(() => {
    if (hasPastPlanned && !isLoading) {
      if (!sessionStorage.getItem(SESSION_KEY)) {
        sessionStorage.setItem(SESSION_KEY, '1');
        setModalOpen(true);
      }
    }
  }, [hasPastPlanned, isLoading]);

  useEffect(() => {
    if (!hasPastPlanned && modalOpen) {
      setModalOpen(false);
    }
  }, [hasPastPlanned, modalOpen]);

  /** Mark as taught using planned end date as the default taught date. */
  const handleMarkTaught = async (topic: UIPastPlannedTopicItem) => {
    if (!user?.id) return;
    setMarkingTopicId(topic.topicId);
    try {
      await updateMutation.mutateAsync({
        topicId: topic.topicId,
        schoolSubjectId: topic.schoolSubjectId,
        academicYearId: topic.academicYearId,
        scheduledStartDate: topic.scheduledStartDate,
        scheduledEndDate: topic.scheduledEndDate,
        updatedBy: user.id,
        isTaught: true,
        taughtDate: topic.scheduledEndDate,
      });
      await refetch();
    } finally {
      setMarkingTopicId(null);
    }
  };

  if (!teacherId || !hasPastPlanned) return null;

  return (
    <PastPlannedTopicsModal
      open={modalOpen}
      onOpenChange={setModalOpen}
      groups={groups}
      onMarkTaught={handleMarkTaught}
      markingTopicId={markingTopicId}
    />
  );
}
