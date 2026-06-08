import React, { useState } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { UITeachingSchedule, UITeachingScheduleTopic } from '@/lib/types/uiModels';
import { format, isWithinInterval, startOfDay, endOfDay, parseISO } from 'date-fns';
import { BookOpen, Edit, Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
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

interface TeachingScheduleCalendarProps {
  schedule: UITeachingSchedule;
  academicYearStartDate: string;
  academicYearEndDate: string;
  onUpdateTopic?: (topicId: string, startDate: string, endDate: string) => void;
  onDeleteTopic?: (topicId: string) => void;
}

export function TeachingScheduleCalendar({
  schedule,
  academicYearStartDate,
  academicYearEndDate,
  onUpdateTopic,
  onDeleteTopic,
}: TeachingScheduleCalendarProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedTopic, setSelectedTopic] = useState<UITeachingScheduleTopic | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [overlapWarning, setOverlapWarning] = useState<string | null>(null);
  const [topicToDelete, setTopicToDelete] = useState<UITeachingScheduleTopic | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const startDate = parseISO(academicYearStartDate);
  const endDate = parseISO(academicYearEndDate);

  // Get topics for a specific date
  const getTopicsForDate = (date: Date): UITeachingScheduleTopic[] => {
    return schedule.schedule.filter((topic) => {
      const topicStart = parseISO(topic.scheduledStartDate);
      const topicEnd = parseISO(topic.scheduledEndDate);
      return isWithinInterval(date, {
        start: startOfDay(topicStart),
        end: endOfDay(topicEnd),
      });
    });
  };

  const handleDateSelect = (date: Date | undefined) => {
    if (!date) return;
    setSelectedDate(date);
  };

  const handleEditTopic = (topic: UITeachingScheduleTopic) => {
    setSelectedTopic(topic);
    setEditStartDate(topic.scheduledStartDate);
    setEditEndDate(topic.scheduledEndDate);
    setIsEditDialogOpen(true);
    setOverlapWarning(null);
  };

  const handleSaveEdit = async () => {
    if (!selectedTopic || !onUpdateTopic) return;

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

  // Get all unique dates with topics for highlighting
  const datesWithTopics = schedule.schedule.flatMap((topic) => {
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
                  hasTopics: datesWithTopics,
                }}
                modifiersClassNames={{
                  hasTopics: 'bg-primary/10',
                }}
                components={{
                  DayContent: ({ date }) => {
                    const topics = getTopicsForDate(date);
                    const dateKey = format(date, 'yyyy-MM-dd');
                    
                    // If there are topics, wrap the entire day in a Tooltip
                    if (topics.length > 0) {
                      return (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="relative h-full w-full flex items-center justify-center cursor-pointer">
                              {format(date, 'd')}
                              <div className="absolute bottom-0 left-0 right-0 flex gap-0.5 px-0.5 z-10 pointer-events-none">
                                {topics.slice(0, 2).map((topic) => (
                                  <span
                                    key={topic.topicId}
                                    className="h-1.5 flex-1 bg-primary rounded hover:bg-primary/80 transition-colors block min-h-[6px] py-0.5 pointer-events-auto"
                                    style={{ minHeight: '6px', paddingTop: '2px', paddingBottom: '2px' }}
                                  />
                                ))}
                                {topics.length > 2 && (
                                  <span
                                    className="h-1.5 w-1.5 bg-primary/60 rounded block min-h-[6px] pointer-events-auto"
                                    style={{ minHeight: '6px', padding: '2px' }}
                                  />
                                )}
                              </div>
                            </div>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-xs">
                            <div className="space-y-1">
                              {topics.slice(0, 3).map((topic) => (
                                <div key={topic.topicId}>
                                  <p className="font-medium text-sm">{topic.topicTitle}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {format(parseISO(topic.scheduledStartDate), 'MMM d')} - {format(parseISO(topic.scheduledEndDate), 'MMM d, yyyy')}
                                  </p>
                                </div>
                              ))}
                              {topics.length > 3 && (
                                <p className="text-xs text-muted-foreground mt-1">
                                  +{topics.length - 3} more topic{topics.length - 3 !== 1 ? 's' : ''}
                                </p>
                              )}
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      );
                    }
                  
                    // No topics, just render the date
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
                    {getTopicsForDate(selectedDate).map((topic) => {
                      const topicStart = parseISO(topic.scheduledStartDate);
                      const topicEnd = parseISO(topic.scheduledEndDate);
                      const dateKey = format(selectedDate, 'yyyy-MM-dd');
                      const isStart = format(topicStart, 'yyyy-MM-dd') === dateKey;
                      const isEnd = format(topicEnd, 'yyyy-MM-dd') === dateKey;
                      
                      return (
                        <div
                          key={topic.topicId}
                          className="p-3 border rounded-lg hover:bg-accent/50 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1.5">
                                <BookOpen className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                <p className="font-medium text-sm">{topic.topicTitle}</p>
                              </div>
                              <div className="flex items-center gap-2 flex-wrap ml-6">
                                <span className="text-xs text-muted-foreground">
                                  {format(topicStart, 'MMM d')} - {format(topicEnd, 'MMM d, yyyy')}
                                </span>
                                {isStart && <Badge variant="outline" className="text-xs">Start</Badge>}
                                {isEnd && <Badge variant="outline" className="text-xs">End</Badge>}
                              </div>
                              <p className="text-xs text-muted-foreground mt-1 ml-6">
                                {topic.durationDays} day{topic.durationDays !== 1 ? 's' : ''}
                              </p>
                            </div>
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
                              {onDeleteTopic && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                                      onClick={() => {
                                        setTopicToDelete(topic);
                                        setIsDeleteDialogOpen(true);
                                      }}
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Delete from schedule</p>
                                  </TooltipContent>
                                </Tooltip>
                              )}
                            </div>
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

        {/* Delete Topic Confirmation Dialog */}
        {onDeleteTopic && (
          <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Topic from Schedule</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to remove <strong>{topicToDelete?.topicTitle}</strong> from the teaching schedule? 
                  This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setTopicToDelete(null)}>Cancel</AlertDialogCancel>
                <AlertDialogAction 
                  onClick={() => {
                    if (topicToDelete && onDeleteTopic) {
                      onDeleteTopic(topicToDelete.topicId);
                      setIsDeleteDialogOpen(false);
                      setTopicToDelete(null);
                    }
                  }}
                  className="bg-red-600 hover:bg-red-700"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
    </TooltipProvider>
  );
}
