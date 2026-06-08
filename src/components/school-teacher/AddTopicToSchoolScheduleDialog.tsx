import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { UITeachingSchedule, UITeachingScheduleTopic } from '@/lib/types/uiModels';
import { useSaveSchoolTeachingSchedule } from '@/hooks/useTeachingSchedule';
import { topicRepository } from '@/repositories/implementations/TopicRepositoryImpl';
import { schoolRepository } from '@/repositories/implementations/SchoolRepositoryImpl';
import { format, addDays, parseISO } from 'date-fns';

interface AddTopicToSchoolScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schoolSubjectId: string;
  academicYearId: string;
  existingSchedule: UITeachingSchedule;
  onSuccess?: () => void;
}

export function AddTopicToSchoolScheduleDialog({
  open,
  onOpenChange,
  schoolSubjectId,
  academicYearId,
  existingSchedule,
  onSuccess,
}: AddTopicToSchoolScheduleDialogProps) {
  const [availableTopics, setAvailableTopics] = useState<Array<{ id: string; title: string }>>([]);
  const [selectedTopics, setSelectedTopics] = useState<Set<string>>(new Set());
  const [startDate, setStartDate] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const saveMutation = useSaveSchoolTeachingSchedule();

  // Get board subject ID and fetch topics
  useEffect(() => {
    const fetchTopics = async () => {
      if (!schoolSubjectId) return;
      
      setIsLoading(true);
      try {
        const schoolSubject = await schoolRepository.getSchoolGradeSubjectById(schoolSubjectId);
        if (!schoolSubject || !schoolSubject.board_grade_subject_id) {
          return;
        }

        // Get all topics for the board subject
        const allTopics = await topicRepository.getTopicsByBoardSubjectId(schoolSubject.board_grade_subject_id);
        
        // Filter out topics that are already scheduled
        const scheduledTopicIds = new Set(existingSchedule.schedule.map(t => t.topicId));
        const unscheduledTopics = allTopics.filter(topic => !scheduledTopicIds.has(topic.id));
        
        setAvailableTopics(unscheduledTopics.map(t => ({ id: t.id, title: t.title })));
      } catch (error) {
        console.error('Error fetching topics:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (open && schoolSubjectId) {
      fetchTopics();
    }
  }, [open, schoolSubjectId, existingSchedule]);

  const handleToggleTopic = (topicId: string) => {
    const newSelected = new Set(selectedTopics);
    if (newSelected.has(topicId)) {
      newSelected.delete(topicId);
    } else {
      newSelected.add(topicId);
    }
    setSelectedTopics(newSelected);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedTopics.size === 0 || !startDate) {
      return;
    }

    try {
      const start = parseISO(startDate);
      const newScheduleItems: UITeachingScheduleTopic[] = [];
      
      // Add selected topics with default 1-day duration
      selectedTopics.forEach((topicId) => {
        const topic = availableTopics.find(t => t.id === topicId);
        if (topic) {
          const endDate = addDays(start, 0); // Same day (1 day duration)
          newScheduleItems.push({
            topicId,
            topicTitle: topic.title,
            scheduledStartDate: format(start, 'yyyy-MM-dd'),
            scheduledEndDate: format(endDate, 'yyyy-MM-dd'),
            durationDays: 1,
          });
        }
      });

      // Combine with existing schedule
      const updatedSchedule: UITeachingSchedule = {
        ...existingSchedule,
        schedule: [...existingSchedule.schedule, ...newScheduleItems],
      };

      // Save the updated schedule
      await saveMutation.mutateAsync({
        schoolGradeSubjectId: schoolSubjectId,
        academicYearId,
        schedule: updatedSchedule.schedule,
        createdBy: '', // Will be set by service if needed
      });

      onSuccess?.();
      onOpenChange(false);
      setSelectedTopics(new Set());
      setStartDate('');
    } catch (error) {
      console.error('Error adding topics to schedule:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Topics to Schedule</DialogTitle>
          <DialogDescription>
            Select topics to add to the teaching schedule. Each topic will be scheduled for 1 day starting from the selected date.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date *</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Select Topics to Add</Label>
              {isLoading ? (
                <p className="text-sm text-muted-foreground">Loading topics...</p>
              ) : availableTopics.length === 0 ? (
                <p className="text-sm text-muted-foreground">No unscheduled topics available</p>
              ) : (
                <div className="border rounded-md p-4 max-h-[300px] overflow-y-auto">
                  <div className="space-y-2">
                    {availableTopics.map((topic) => (
                      <div key={topic.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={topic.id}
                          checked={selectedTopics.has(topic.id)}
                          onCheckedChange={() => handleToggleTopic(topic.id)}
                        />
                        <label
                          htmlFor={topic.id}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                        >
                          {topic.title}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={selectedTopics.size === 0 || !startDate || saveMutation.isPending}
            >
              {saveMutation.isPending ? 'Adding...' : `Add ${selectedTopics.size} Topic${selectedTopics.size !== 1 ? 's' : ''}`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
