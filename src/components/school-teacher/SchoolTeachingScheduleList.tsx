import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { UITeachingSchedule, UITeachingScheduleTopic } from '@/lib/types/uiModels';
import { format, parseISO } from 'date-fns';
import { Edit, Plus, Save, X, Trash2 } from 'lucide-react';
import type { TeachingScheduleUpdateOptions } from '@/components/school-teacher/SchoolTeachingScheduleCalendar';

interface SchoolTeachingScheduleListProps {
  schedule: UITeachingSchedule;
  onUpdateTopic?: (
    topicId: string,
    startDate: string,
    endDate: string,
    options?: TeachingScheduleUpdateOptions
  ) => void | Promise<void>;
  onAddTopic?: () => void;
  onDeleteTopic?: (topicId: string) => void;
}

export function SchoolTeachingScheduleList({
  schedule,
  onUpdateTopic,
  onAddTopic,
  onDeleteTopic,
}: SchoolTeachingScheduleListProps) {
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [popoverTopicId, setPopoverTopicId] = useState<string | null>(null);
  const [popoverDate, setPopoverDate] = useState('');

  const isEditable = schedule.source === 'school' && !!onUpdateTopic;

  const handleStartEdit = (topic: UITeachingScheduleTopic) => {
    if (!isEditable) return;
    setEditingTopicId(topic.topicId);
    setEditStartDate(topic.scheduledStartDate);
    setEditEndDate(topic.scheduledEndDate);
  };

  const handleCancelEdit = () => {
    setEditingTopicId(null);
    setEditStartDate('');
    setEditEndDate('');
  };

  const handleSaveEdit = (topicId: string) => {
    if (onUpdateTopic && editStartDate && editEndDate && isEditable) {
      const newStartDate = parseISO(editStartDate);
      const newEndDate = parseISO(editEndDate);

      const overlappingTopics = schedule.schedule
        .filter(t => t.topicId !== topicId)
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
        if (!confirm(`This schedule overlaps with ${overlappingTopics.length} other topic(s): ${topicNames}. Continue?`)) {
          return;
        }
      }

      onUpdateTopic(topicId, editStartDate, editEndDate);
      setEditingTopicId(null);
      setEditStartDate('');
      setEditEndDate('');
    }
  };

  const handleMarkTaught = (topic: UITeachingScheduleTopic, isTaught: boolean, taughtDate: string | null) => {
    if (!onUpdateTopic || !isEditable) return;
    onUpdateTopic(topic.topicId, topic.scheduledStartDate, topic.scheduledEndDate, {
      isTaught,
      taughtDate,
    });
  };

  const openTaughtDatePopover = (topic: UITeachingScheduleTopic) => {
    setPopoverTopicId(topic.topicId);
    setPopoverDate(topic.taughtDate ?? topic.scheduledEndDate ?? '');
  };

  const submitTaughtDate = (topic: UITeachingScheduleTopic) => {
    handleMarkTaught(topic, true, popoverDate || topic.scheduledEndDate);
    setPopoverTopicId(null);
  };

  const sortedTopics = [...schedule.schedule].sort((a, b) => {
    const dateA = parseISO(a.scheduledStartDate);
    const dateB = parseISO(b.scheduledStartDate);
    return dateA.getTime() - dateB.getTime();
  });

  const editingTopic = editingTopicId ? sortedTopics.find(t => t.topicId === editingTopicId) : null;

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Teaching Schedule - List View</CardTitle>
            {isEditable && onAddTopic && (
              <Button variant="outline" size="sm" onClick={onAddTopic}>
                <Plus className="h-4 w-4 mr-2" />
                Add Topic
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[min(280px,40%)]">Topic Title</TableHead>
                  <TableHead className="w-[200px]">Status</TableHead>
                  {isEditable && <TableHead className="text-right w-[140px]">Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedTopics.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={isEditable ? 3 : 2} className="text-center text-muted-foreground py-8">
                      No topics scheduled
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedTopics.map((topic) => {
                    const startDate = parseISO(topic.scheduledStartDate);
                    const endDate = parseISO(topic.scheduledEndDate);
                    const isTaught = topic.isTaught === true && topic.taughtDate != null;
                    const isPopoverOpen = popoverTopicId === topic.topicId;

                    return (
                      <TableRow key={topic.topicId}>
                        <TableCell className="font-medium align-top py-3">
                          {topic.topicTitle}
                        </TableCell>
                        <TableCell className="align-top py-3">
                          <div className="flex flex-col gap-0.5">
                            <Badge
                              variant="secondary"
                              className={`w-fit text-xs ${isTaught ? 'bg-green-500/20 text-green-700 dark:text-green-400' : 'bg-blue-500/20 text-blue-700 dark:text-blue-400'}`}
                            >
                              {isTaught ? 'Taught' : 'Planned'}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {isTaught && topic.taughtDate
                                ? `Taught on ${format(parseISO(topic.taughtDate), 'MMM d, yyyy')}`
                                : `${format(startDate, 'MMM d, yyyy')} – ${format(endDate, 'MMM d, yyyy')}`}
                            </span>
                          </div>
                        </TableCell>
                        {isEditable && (
                          <TableCell className="text-right align-top py-3">
                            <div className="flex justify-end items-center gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={() => handleStartEdit(topic)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              {onDeleteTopic && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                  onClick={() => onDeleteTopic(topic.topicId)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                              {schedule.source === 'school' && (
                                <>
                                  <Popover open={isPopoverOpen} onOpenChange={(open) => !open && setPopoverTopicId(null)}>
                                    <PopoverTrigger asChild>
                                      <span className="inline-flex items-center gap-1.5">
                                        <Switch
                                          checked={isTaught}
                                          onCheckedChange={(checked) => {
                                            if (checked) {
                                              openTaughtDatePopover(topic);
                                            } else {
                                              handleMarkTaught(topic, false, null);
                                            }
                                          }}
                                          className="data-[state=checked]:bg-green-500"
                                        />
                                        {isTaught && (
                                          <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-7 px-1.5 text-xs text-muted-foreground"
                                            onClick={(e) => {
                                              e.preventDefault();
                                              openTaughtDatePopover(topic);
                                            }}
                                          >
                                            Change date
                                          </Button>
                                        )}
                                      </span>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-64" align="end">
                                      <div className="space-y-3">
                                        <div className="space-y-1">
                                          <Label htmlFor="taught-date-popover" className="text-xs">
                                            Taught date
                                          </Label>
                                          <Input
                                            id="taught-date-popover"
                                            type="date"
                                            value={popoverDate}
                                            onChange={(e) => setPopoverDate(e.target.value)}
                                            className="h-9"
                                          />
                                        </div>
                                        <div className="flex justify-end gap-2">
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setPopoverTopicId(null)}
                                          >
                                            Cancel
                                          </Button>
                                          <Button
                                            size="sm"
                                            onClick={() => submitTaughtDate(topic)}
                                          >
                                            {isTaught ? 'Update date' : 'Mark as taught'}
                                          </Button>
                                        </div>
                                      </div>
                                    </PopoverContent>
                                  </Popover>
                                </>
                              )}
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit schedule dates dialog */}
      <Dialog open={!!editingTopic} onOpenChange={(open) => !open && handleCancelEdit()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit topic schedule</DialogTitle>
            <DialogDescription>
              {editingTopic && `Update dates for ${editingTopic.topicTitle}`}
            </DialogDescription>
          </DialogHeader>
          {editingTopic && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-start">Start date</Label>
                <Input
                  id="edit-start"
                  type="date"
                  value={editStartDate}
                  onChange={(e) => setEditStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-end">End date</Label>
                <Input
                  id="edit-end"
                  type="date"
                  value={editEndDate}
                  min={editStartDate}
                  onChange={(e) => setEditEndDate(e.target.value)}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={handleCancelEdit}>
              Cancel
            </Button>
            <Button
              onClick={() => editingTopic && handleSaveEdit(editingTopic.topicId)}
              disabled={!editStartDate || !editEndDate}
            >
              <Save className="h-4 w-4 mr-2" />
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
