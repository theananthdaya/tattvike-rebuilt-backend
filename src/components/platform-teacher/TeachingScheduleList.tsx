import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { UITeachingSchedule, UITeachingScheduleTopic } from '@/lib/types/uiModels';
import { format, parseISO } from 'date-fns';
import { Edit, Plus, Save, X, Trash2 } from 'lucide-react';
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

interface TeachingScheduleListProps {
  schedule: UITeachingSchedule;
  onUpdateTopic?: (topicId: string, startDate: string, endDate: string) => void;
  onAddTopic?: () => void;
  onDeleteTopic?: (topicId: string) => void;
}

export function TeachingScheduleList({
  schedule,
  onUpdateTopic,
  onAddTopic,
  onDeleteTopic,
}: TeachingScheduleListProps) {
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [topicToDelete, setTopicToDelete] = useState<UITeachingScheduleTopic | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const handleStartEdit = (topic: UITeachingScheduleTopic) => {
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
    if (onUpdateTopic && editStartDate && editEndDate) {
      // Check for overlaps with other topics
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
        const warningMessage = `This schedule overlaps with ${overlappingTopics.length} other topic(s): ${topicNames}. Do you want to continue?`;
        
        if (!confirm(warningMessage)) {
          return; // User cancelled
        }
      }

      onUpdateTopic(topicId, editStartDate, editEndDate);
      setEditingTopicId(null);
      setEditStartDate('');
      setEditEndDate('');
    }
  };

  // Sort topics by start date
  const sortedTopics = [...schedule.schedule].sort((a, b) => {
    const dateA = parseISO(a.scheduledStartDate);
    const dateB = parseISO(b.scheduledStartDate);
    return dateA.getTime() - dateB.getTime();
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Teaching Schedule - List View</CardTitle>
          {onAddTopic && (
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
                <TableHead className="w-[300px]">Topic Title</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedTopics.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    No topics scheduled
                  </TableCell>
                </TableRow>
              ) : (
                sortedTopics.map((topic) => {
                  const isEditing = editingTopicId === topic.topicId;
                  const startDate = parseISO(topic.scheduledStartDate);
                  const endDate = parseISO(topic.scheduledEndDate);

                  return (
                    <TableRow key={topic.topicId}>
                      <TableCell className="font-medium">{topic.topicTitle}</TableCell>
                      <TableCell>
                        {isEditing ? (
                          <Input
                            type="date"
                            value={editStartDate}
                            onChange={(e) => setEditStartDate(e.target.value)}
                            className="w-full"
                          />
                        ) : (
                          format(startDate, 'MMM d, yyyy')
                        )}
                      </TableCell>
                      <TableCell>
                        {isEditing ? (
                          <Input
                            type="date"
                            value={editEndDate}
                            onChange={(e) => setEditEndDate(e.target.value)}
                            min={editStartDate}
                            className="w-full"
                          />
                        ) : (
                          format(endDate, 'MMM d, yyyy')
                        )}
                      </TableCell>
                      <TableCell>
                        {topic.durationDays} day{topic.durationDays !== 1 ? 's' : ''}
                      </TableCell>
                      <TableCell className="text-right">
                        {isEditing ? (
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleSaveEdit(topic.topicId)}
                              disabled={!editStartDate || !editEndDate}
                            >
                              <Save className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={handleCancelEdit}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleStartEdit(topic)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            {onDeleteTopic && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-destructive hover:text-destructive"
                                onClick={() => {
                                  setTopicToDelete(topic);
                                  setIsDeleteDialogOpen(true);
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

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
    </Card>
  );
}
