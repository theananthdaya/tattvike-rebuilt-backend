import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UIAcademicCalendarSchedule, UIAcademicCalendarUpdateRequest } from '@/lib/types/uiModels';
import { useAcademicCalendarManagement } from '@/hooks/useAcademicCalendarManagement';

interface EditAcademicCalendarDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schedule: UIAcademicCalendarSchedule | null;
}

export function EditAcademicCalendarDialog({ open, onOpenChange, schedule }: EditAcademicCalendarDialogProps) {
  const [formData, setFormData] = useState<UIAcademicCalendarUpdateRequest>({
    id: '',
    examName: '',
    startDate: '',
    endDate: ''
  });

  const { updateScheduleMutation } = useAcademicCalendarManagement();

  useEffect(() => {
    if (schedule) {
      setFormData({
        id: schedule.id,
        examName: schedule.examName,
        startDate: schedule.startDate,
        endDate: schedule.endDate
      });
    }
  }, [schedule]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!schedule || !formData.examName?.trim() || !formData.startDate || !formData.endDate) {
      return;
    }

    try {
      await updateScheduleMutation.mutateAsync({ id: schedule.id, request: formData });
      onOpenChange(false);
    } catch (error) {
      console.error('Error updating exam schedule:', error);
    }
  };

  if (!schedule) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Exam Schedule</DialogTitle>
          <DialogDescription>
            Update exam schedule for {schedule.boardTitle} - Grade {schedule.grade}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Exam Name */}
          <div className="space-y-2">
            <Label htmlFor="examName">Exam Name *</Label>
            <Input
              id="examName"
              placeholder="e.g., Term 1 Exam, Half Yearly, Final Exam"
              value={formData.examName || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, examName: e.target.value }))}
              required
            />
          </div>

          {/* Start Date */}
          <div className="space-y-2">
            <Label htmlFor="startDate">Start Date *</Label>
            <Input
              id="startDate"
              type="date"
              value={formData.startDate || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
              required
            />
          </div>

          {/* End Date */}
          <div className="space-y-2">
            <Label htmlFor="endDate">End Date *</Label>
            <Input
              id="endDate"
              type="date"
              value={formData.endDate || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
              min={formData.startDate}
              required
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={updateScheduleMutation.isPending}>
              {updateScheduleMutation.isPending ? 'Updating...' : 'Update Schedule'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

