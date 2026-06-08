import React, { useState } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { UITeachingSchedule, UITeachingScheduleTopic } from '@/lib/types/uiModels';
import { format, isWithinInterval, startOfDay, endOfDay, parseISO } from 'date-fns';
import { BookOpen, Edit } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

/** Options when updating a topic (e.g. mark as taught and set taught date). */
export type TeachingScheduleUpdateOptions = {
  isTaught?: boolean;
  taughtDate?: string | null;
};

interface SchoolTeachingScheduleCalendarProps {
  schedule: UITeachingSchedule;
  academicYearStartDate: string;
  academicYearEndDate: string;
  onUpdateTopic?: (
    topicId: string,
    startDate: string,
    endDate: string,
    options?: TeachingScheduleUpdateOptions
  ) => void | Promise<void>;
}

export function SchoolTeachingScheduleCalendar({
  schedule,
  academicYearStartDate,
  academicYearEndDate,
  onUpdateTopic,
}: SchoolTeachingScheduleCalendarProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedTopic, setSelectedTopic] = useState<UITeachingScheduleTopic | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [overlapWarning, setOverlapWarning] = useState<string | null>(null);

  const isEditable = schedule.source === 'school' && !!onUpdateTopic;
  const startDate = parseISO(academicYearStartDate);
  const endDate = parseISO(academicYearEndDate);

  /** Topic on a date with display type: green when taught on this date, blue when planned (scheduled). */
  type TopicOnDate = { topic: UITeachingScheduleTopic; onThisDateAs: 'taught' | 'planned' };

  /** Get topics that appear on a date: taught topics on their taught_date (green), others on scheduled range (blue). */
  const getTopicsForDate = (date: Date): TopicOnDate[] => {
    const dateKey = format(date, 'yyyy-MM-dd');
    const result: TopicOnDate[] = [];
    for (const topic of schedule.schedule) {
      const topicStart = parseISO(topic.scheduledStartDate);
      const topicEnd = parseISO(topic.scheduledEndDate);
      const isTaughtOnThisDate =
        topic.isTaught === true && topic.taughtDate != null && topic.taughtDate === dateKey;
      const isInScheduledRange = isWithinInterval(date, {
        start: startOfDay(topicStart),
        end: endOfDay(topicEnd),
      });
      if (isTaughtOnThisDate) {
        result.push({ topic, onThisDateAs: 'taught' });
      } else if (isInScheduledRange) {
        result.push({ topic, onThisDateAs: 'planned' });
      }
    }
    return result;
  };

  const handleDateSelect = (date: Date | undefined) => {
    if (!date) return;
    setSelectedDate(date);
  };

  const handleEditTopic = (topic: UITeachingScheduleTopic) => {
    if (!isEditable) return;
    setSelectedTopic(topic);
    setEditStartDate(topic.scheduledStartDate);
    setEditEndDate(topic.scheduledEndDate);
    setIsEditDialogOpen(true);
    setOverlapWarning(null);
  };

  const handleSaveEdit = async () => {
    if (!selectedTopic || !onUpdateTopic || !isEditable) return;

    // Check for overlaps with other topics on the same dates
    const newStartDate = parseISO(editStartDate);
    const newEndDate = parseISO(editEndDate);
    
    const overlappingTopics = schedule.schedule
      .filter(t => t.topicId !== selectedTopic.topicId)
      .filter(t => {
        const tStart = parseISO(t.scheduledStartDate);
        const tEnd = parseISO(t.scheduledEndDate);
        return (
          (newStartDate <= tEnd && newEndDate >= tStart) ||
          (tStart <= newEndDate && tEnd >= newStartDate)
        );
      });

    if (overlappingTopics.length > 0) {
      const topicNames = overlappingTopics.map(t => t.topicTitle).join(', ');
      const warningMessage = `This schedule overlaps with ${overlappingTopics.length} other topic(s): ${topicNames}. Do you want to continue?`;
      
      if (!confirm(warningMessage)) {
        return; // User cancelled
      }
    }

    try {
      await onUpdateTopic(selectedTopic.topicId, editStartDate, editEndDate);
      setIsEditDialogOpen(false);
      setSelectedTopic(null);
      setOverlapWarning(null);
    } catch (error) {
      console.error('Error updating topic schedule:', error);
    }
  };

  const handleMarkTaught = async (
    topic: UITeachingScheduleTopic,
    isTaught: boolean,
    taughtDate: string | null
  ) => {
    if (!onUpdateTopic || !isEditable) return;
    try {
      await onUpdateTopic(topic.topicId, topic.scheduledStartDate, topic.scheduledEndDate, {
        isTaught,
        taughtDate,
      });
    } catch (error) {
      console.error('Error updating topic taught status:', error);
    }
  };

  // Dates with planned topics (blue) and taught topics (green) for calendar highlighting
  const datesWithPlannedTopics = schedule.schedule.flatMap((topic) => {
    if (topic.isTaught && topic.taughtDate) return []; // Taught topics show on taught_date only as green
    const start = parseISO(topic.scheduledStartDate);
    const end = parseISO(topic.scheduledEndDate);
    const dates: Date[] = [];
    let current = startOfDay(start);
    while (current <= endOfDay(end)) {
      dates.push(new Date(current));
      current = new Date(current.getTime() + 24 * 60 * 60 * 1000);
    }
    return dates;
  });
  const datesWithTaughtTopics = schedule.schedule
    .filter((t) => t.isTaught && t.taughtDate)
    .map((t) => parseISO(t.taughtDate!));

  return (
    <TooltipProvider delayDuration={0}>
      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-6">
        {/* Calendar Column */}
        <div>
          <Card>
            <CardContent className="p-6">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={handleDateSelect}
                fromDate={startDate}
                toDate={endDate}
                className="rounded-md border"
                modifiers={{
                  hasPlanned: datesWithPlannedTopics,
                  hasTaught: datesWithTaughtTopics,
                }}
                modifiersClassNames={{
                  hasPlanned: 'bg-blue-500/10',
                  hasTaught: 'bg-green-500/10',
                }}
                components={{
                  DayContent: ({ date }) => {
                    const topicsOnDate = getTopicsForDate(date);
                    const taughtOnDate = topicsOnDate.filter((t) => t.onThisDateAs === 'taught');
                    const plannedOnDate = topicsOnDate.filter((t) => t.onThisDateAs === 'planned');

                    if (topicsOnDate.length > 0) {
                      return (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="relative h-full w-full flex items-center justify-center cursor-pointer">
                              {format(date, 'd')}
                              <div className="absolute bottom-0 left-0 right-0 flex gap-0.5 px-0.5 z-10 pointer-events-none">
                                {taughtOnDate.slice(0, 3).map(({ topic }) => (
                                  <span
                                    key={topic.topicId}
                                    className="h-1.5 flex-1 bg-green-500 rounded block min-h-[6px] min-w-[4px]"
                                    style={{ minHeight: '6px', paddingTop: '2px', paddingBottom: '2px' }}
                                  />
                                ))}
                                {plannedOnDate.slice(0, 3).map(({ topic }) => (
                                  <span
                                    key={topic.topicId}
                                    className="h-1.5 flex-1 bg-blue-500 rounded block min-h-[6px] min-w-[4px]"
                                    style={{ minHeight: '6px', paddingTop: '2px', paddingBottom: '2px' }}
                                  />
                                ))}
                                {topicsOnDate.length > 6 && (
                                  <span
                                    className="h-1.5 w-1.5 bg-muted-foreground/50 rounded block min-h-[6px]"
                                    style={{ minHeight: '6px', padding: '2px' }}
                                  />
                                )}
                              </div>
                            </div>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-xs text-left">
                            <div className="space-y-1 text-left">
                              {topicsOnDate.slice(0, 3).map(({ topic, onThisDateAs }) => (
                                <div key={topic.topicId} className="flex items-center gap-1.5 text-left">
                                  <span
                                    className={`shrink-0 w-2 h-2 rounded-full ${onThisDateAs === 'taught' ? 'bg-green-500' : 'bg-blue-500'}`}
                                  />
                                  <div className="text-left min-w-0">
                                    <p className="font-medium text-sm">{topic.topicTitle}</p>
                                    <p className="text-xs text-muted-foreground text-left">
                                      {onThisDateAs === 'taught' && topic.taughtDate
                                        ? `Taught on ${format(parseISO(topic.taughtDate), 'MMM d, yyyy')}`
                                        : `${format(parseISO(topic.scheduledStartDate), 'MMM d')} - ${format(parseISO(topic.scheduledEndDate), 'MMM d, yyyy')}`}
                                    </p>
                                  </div>
                                </div>
                              ))}
                              {topicsOnDate.length > 3 && (
                                <p className="text-xs text-muted-foreground mt-1 text-left">
                                  +{topicsOnDate.length - 3} more topic{topicsOnDate.length - 3 !== 1 ? 's' : ''}
                                </p>
                              )}
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      );
                    }

                    return (
                      <div className="relative h-full w-full flex items-center justify-center">
                        {format(date, 'd')}
                      </div>
                    );
                  },
                }}
              />
            </CardContent>
          </Card>
        </div>

        {/* Topics List Column */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                {selectedDate ? `Topics on ${format(selectedDate, 'MMMM d, yyyy')}` : 'Select a Date'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedDate ? (
                getTopicsForDate(selectedDate).length === 0 ? (
                  <p className="text-sm text-muted-foreground">No topics scheduled for this date</p>
                ) : (
                  <div className="space-y-3">
                    {getTopicsForDate(selectedDate).map(({ topic, onThisDateAs }) => {
                      const topicStart = parseISO(topic.scheduledStartDate);
                      const topicEnd = parseISO(topic.scheduledEndDate);
                      const dateKey = format(selectedDate, 'yyyy-MM-dd');
                      const isStart = format(topicStart, 'yyyy-MM-dd') === dateKey;
                      const isEnd = format(topicEnd, 'yyyy-MM-dd') === dateKey;
                      const isTaught = topic.isTaught === true && topic.taughtDate != null;
                      const borderColor = isTaught ? 'border-l-green-500' : 'border-l-blue-500';

                      return (
                        <div
                          key={topic.topicId}
                          className={`p-3 border rounded-lg border-l-4 ${borderColor} hover:bg-accent/50 transition-colors`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1.5">
                                <BookOpen className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                <p className="font-medium text-sm">{topic.topicTitle}</p>
                                <Badge
                                  variant="secondary"
                                  className={`text-xs ${isTaught ? 'bg-green-500/20 text-green-700 dark:text-green-400' : 'bg-blue-500/20 text-blue-700 dark:text-blue-400'}`}
                                >
                                  {isTaught ? 'Taught' : 'Planned'}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-2 flex-wrap ml-6">
                                <span className="text-xs text-muted-foreground">
                                  {format(topicStart, 'MMM d')} - {format(topicEnd, 'MMM d, yyyy')}
                                </span>
                                {isStart && <Badge variant="outline" className="text-xs">Start</Badge>}
                                {isEnd && <Badge variant="outline" className="text-xs">End</Badge>}
                              </div>
                              {isTaught && topic.taughtDate && (
                                <p className="text-xs text-muted-foreground mt-1 ml-6">
                                  Taught on {format(parseISO(topic.taughtDate), 'MMM d, yyyy')}
                                </p>
                              )}
                              <p className="text-xs text-muted-foreground mt-1 ml-6">
                                {topic.durationDays} day{topic.durationDays !== 1 ? 's' : ''}
                              </p>
                              {isEditable && schedule.source === 'school' && (
                                <div className="mt-3 ml-6 flex flex-wrap items-center gap-3">
                                  <div className="flex items-center gap-2">
                                    <Label htmlFor={`taught-${topic.topicId}`} className="text-xs font-medium">
                                      Taught
                                    </Label>
                                    <Switch
                                      id={`taught-${topic.topicId}`}
                                      checked={isTaught}
                                      onCheckedChange={(checked) => {
                                        const newDate = checked
                                          ? (topic.taughtDate ?? topic.scheduledEndDate)
                                          : null;
                                        handleMarkTaught(topic, checked, newDate);
                                      }}
                                    />
                                  </div>
                                  {isTaught && (
                                    <div className="flex items-center gap-2">
                                      <Label htmlFor={`taught-date-${topic.topicId}`} className="text-xs">
                                        Taught date
                                      </Label>
                                      <Input
                                        id={`taught-date-${topic.topicId}`}
                                        type="date"
                                        value={topic.taughtDate ?? topic.scheduledEndDate ?? ''}
                                        onChange={(e) => {
                                          const v = e.target.value || null;
                                          handleMarkTaught(topic, true, v);
                                        }}
                                        className="h-8 w-[140px]"
                                      />
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                            {isEditable && (
                              <div className="flex gap-1 flex-shrink-0">
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-7 w-7 p-0"
                                      onClick={() => handleEditTopic(topic)}
                                    >
                                      <Edit className="h-3.5 w-3.5" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Edit schedule</p>
                                  </TooltipContent>
                                </Tooltip>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
              ) : (
                <p className="text-sm text-muted-foreground">Click on a date in the calendar to view scheduled topics</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Edit Topic Dialog */}
      {isEditable && (
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Topic Schedule</DialogTitle>
              <DialogDescription>
                Update the scheduled dates for {selectedTopic?.topicTitle}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {overlapWarning && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{overlapWarning}</AlertDescription>
                </Alert>
              )}
              <div className="space-y-2">
                <Label htmlFor="editStartDate">Start Date *</Label>
                <Input
                  id="editStartDate"
                  type="date"
                  value={editStartDate}
                  onChange={(e) => {
                    setEditStartDate(e.target.value);
                    setOverlapWarning(null);
                  }}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editEndDate">End Date *</Label>
                <Input
                  id="editEndDate"
                  type="date"
                  value={editEndDate}
                  onChange={(e) => {
                    setEditEndDate(e.target.value);
                    setOverlapWarning(null);
                  }}
                  min={editStartDate}
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => {
                setIsEditDialogOpen(false);
                setOverlapWarning(null);
              }}>
                Cancel
              </Button>
              <Button onClick={handleSaveEdit}>
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </TooltipProvider>
  );
}
