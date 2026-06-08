import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { UIPastPlannedTopicGroup, UIPastPlannedTopicItem } from '@/lib/types/uiModels';
import { format, parseISO } from 'date-fns';
import { BookOpen, Check } from 'lucide-react';

interface PastPlannedTopicsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: UIPastPlannedTopicGroup[];
  onMarkTaught: (topic: UIPastPlannedTopicItem) => void | Promise<void>;
  markingTopicId: string | null;
}

/**
 * Modal shown when a school teacher has topics that were planned in the past
 * (from academic year start through end of current week) and not yet marked as taught.
 * Single "Mark as taught" per topic; taught date defaults to the planned end date.
 */
export function PastPlannedTopicsModal({
  open,
  onOpenChange,
  groups,
  onMarkTaught,
  markingTopicId,
}: PastPlannedTopicsModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] flex flex-col max-w-lg">
        <DialogHeader>
          <DialogTitle>Have you taught these topics?</DialogTitle>
          <DialogDescription>
            These topics were planned by the end of this week but are not yet marked as taught.
            Mark them as taught if you have covered them.
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {groups.map((group) => (
            <div key={group.subjectId} className="space-y-2">
              <h3 className="text-sm font-semibold text-foreground border-b pb-1">
                {group.subjectName}
              </h3>
              <ul className="space-y-2">
                {group.topics.map((topic) => (
                  <li
                    key={`${topic.schoolSubjectId}-${topic.topicId}`}
                    className="flex items-start justify-between gap-2 p-2 rounded-lg border bg-muted/30"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <span className="font-medium text-sm">{topic.topicTitle}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 ml-6 text-left">
                        {format(parseISO(topic.scheduledStartDate), 'MMM d')} –{' '}
                        {format(parseISO(topic.scheduledEndDate), 'MMM d, yyyy')}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="flex-shrink-0"
                      onClick={() => onMarkTaught(topic)}
                      disabled={markingTopicId === topic.topicId}
                    >
                      {markingTopicId === topic.topicId ? (
                        'Marking…'
                      ) : (
                        <>
                          <Check className="h-3.5 w-3.5 mr-1" />
                          Mark as taught
                        </>
                      )}
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex justify-end pt-2 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
