import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UITeachingScheduleTopic } from '@/lib/types/uiModels';
import { useUpdateTeachingSchedule } from '@/hooks/useTeachingSchedule';
import { format, parseISO, addDays, isWeekend, isWithinInterval, startOfDay, endOfDay } from 'date-fns';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

interface TopicDurationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  topic: UITeachingScheduleTopic;
  academicYearStartDate: string;
  academicYearEndDate: string;
  subjectId: string;
  academicYearId: string;
  examDates?: Array<{ startDate: string; endDate: string }>;
  holidayDates?: Array<{ startDate: string; endDate: string }>;
  onSuccess?: () => void;
}

export function TopicDurationDialog({
  open,
  onOpenChange,
  topic,
  academicYearStartDate,
  academicYearEndDate,
  subjectId,
  academicYearId,
  examDates = [],
  holidayDates = [],
  onSuccess,
}: TopicDurationDialogProps) {
  const [startDate, setStartDate] = useState(topic.scheduledStartDate);
  const [endDate, setEndDate] = useState(topic.scheduledEndDate);
  const [durationDays, setDurationDays] = useState(topic.durationDays);
  const [warnings, setWarnings] = useState<string[]>([]);
  const updateMutation = useUpdateTeachingSchedule();

  useEffect(() => {
    if (open && topic) {
      setStartDate(topic.scheduledStartDate);
      setEndDate(topic.scheduledEndDate);
      setDurationDays(topic.durationDays);
      setWarnings([]);
    }
  }, [open, topic]);

  const validateDates = () => {
    const newWarnings: string[] = [];
    const start = parseISO(startDate);
    const end = parseISO(endDate);
    const yearStart = parseISO(academicYearStartDate);
    const yearEnd = parseISO(academicYearEndDate);

    // Check if dates are within academic year
    if (start < yearStart || end > yearEnd) {
      newWarnings.push('Dates must fall within the academic year');
    }

    // Check for weekends
    let current = start;
    let weekendCount = 0;
    while (current <= end) {
      if (isWeekend(current)) {
        weekendCount++;
      }
      current = addDays(current, 1);
    }
    if (weekendCount > 0) {
      newWarnings.push(`Schedule includes ${weekendCount} weekend day(s)`);
    }

    // Check for exam periods
    const overlapsExam = examDates.some(exam => {
      const examStart = parseISO(exam.startDate);
      const examEnd = parseISO(exam.endDate);
      return (
        isWithinInterval(start, { start: examStart, end: examEnd }) ||
        isWithinInterval(end, { start: examStart, end: examEnd }) ||
        (start <= examStart && end >= examEnd)
      );
    });
    if (overlapsExam) {
      newWarnings.push('Schedule overlaps with an exam period');
    }

    // Check for holidays
    const overlapsHoliday = holidayDates.some(holiday => {
      const holidayStart = parseISO(holiday.startDate);
      const holidayEnd = parseISO(holiday.endDate);
      return (
        isWithinInterval(start, { start: holidayStart, end: holidayEnd }) ||
        isWithinInterval(end, { start: holidayStart, end: holidayEnd }) ||
        (start <= holidayStart && end >= holidayEnd)
      );
    });
    if (overlapsHoliday) {
      newWarnings.push('Schedule overlaps with a holiday');
    }

    setWarnings(newWarnings);
  };

  useEffect(() => {
    if (startDate && endDate) {
      validateDates();
    }
  }, [startDate, endDate]);

  const handleDurationChange = (days: number) => {
    if (days < 1) return;
    setDurationDays(days);
    const start = parseISO(startDate);
    const newEnd = addDays(start, days - 1); // -1 because start day counts as day 1
    setEndDate(format(newEnd, 'yyyy-MM-dd'));
  };

  const handleStartDateChange = (newStartDate: string) => {
    setStartDate(newStartDate);
    if (durationDays > 0) {
      const start = parseISO(newStartDate);
      const newEnd = addDays(start, durationDays - 1);
      setEndDate(format(newEnd, 'yyyy-MM-dd'));
    }
  };

  const handleEndDateChange = (newEndDate: string) => {
    setEndDate(newEndDate);
    const start = parseISO(startDate);
    const end = parseISO(newEndDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    setDurationDays(days);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!startDate || !endDate) {
      return;
    }

    try {
      await updateMutation.mutateAsync({
        topicId: topic.topicId,
        boardGradeSubjectId: subjectId,
        academicYearId,
        scheduledStartDate: startDate,
        scheduledEndDate: endDate,
      });
      onSuccess?.();
      onOpenChange(false);
    } catch (error) {
      console.error('Error updating topic duration:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Adjust Topic Duration</DialogTitle>
          <DialogDescription>
            Update the scheduled dates and duration for {topic.topicTitle}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            {warnings.length > 0 && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <ul className="list-disc list-inside space-y-1">
                    {warnings.map((warning, idx) => (
                      <li key={idx}>{warning}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="duration">Duration (days) *</Label>
              <Input
                id="duration"
                type="number"
                min="1"
                value={durationDays}
                onChange={(e) => handleDurationChange(parseInt(e.target.value) || 1)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date *</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                min={academicYearStartDate}
                max={academicYearEndDate}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">End Date *</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => handleEndDateChange(e.target.value)}
                min={startDate}
                max={academicYearEndDate}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Updating...' : 'Update Duration'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
