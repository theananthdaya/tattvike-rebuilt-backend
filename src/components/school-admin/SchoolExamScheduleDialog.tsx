import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UIAcademicCalendarCreateRequest, UIAcademicCalendarUpdateRequest, UIAcademicCalendarSchedule } from '@/lib/types/uiModels';
import { useCreateSchoolExamSchedule, useUpdateSchoolExamSchedule } from '@/hooks/useSchoolAcademicCalendar';

interface SchoolExamScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  academicYearId: string;
  schoolGradeId: string;
  examSchedule?: UIAcademicCalendarSchedule | null; // If provided, this is an edit operation
}

export function SchoolExamScheduleDialog({ 
  open, 
  onOpenChange, 
  academicYearId,
  schoolGradeId,
  examSchedule 
}: SchoolExamScheduleDialogProps) {
  const isEditMode = !!examSchedule;
  
  const [formData, setFormData] = useState<UIAcademicCalendarCreateRequest>({
    boardGradeId: '',
    academicYearId,
    examName: '',
    startDate: '',
    endDate: ''
  });

  const createMutation = useCreateSchoolExamSchedule();
  const updateMutation = useUpdateSchoolExamSchedule();

  // Populate form when editing
  useEffect(() => {
    if (examSchedule) {
      setFormData({
        boardGradeId: examSchedule.boardGradeId,
        academicYearId,
        examName: examSchedule.examName,
        startDate: examSchedule.startDate,
        endDate: examSchedule.endDate
      });
    } else {
      // Reset form for create mode
      setFormData({
        boardGradeId: '',
        academicYearId,
        examName: '',
        startDate: '',
        endDate: ''
      });
    }
  }, [examSchedule, academicYearId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.examName.trim() || !formData.startDate || !formData.endDate) {
      return;
    }

    try {
      if (isEditMode && examSchedule) {
        const updateRequest: UIAcademicCalendarUpdateRequest = {
          id: examSchedule.id,
          examName: formData.examName,
          startDate: formData.startDate,
          endDate: formData.endDate
        };
        await updateMutation.mutateAsync({ id: examSchedule.id, request: updateRequest });
      } else {
        await createMutation.mutateAsync({ 
          schoolGradeId, 
          academicYearId, 
          request: formData 
        });
      }
      onOpenChange(false);
    } catch (error) {
      console.error('Error saving school exam schedule:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Exam Schedule' : 'Add Exam Schedule'}</DialogTitle>
          <DialogDescription>
            {isEditMode 
              ? 'Update the exam schedule details. Dates must fall within the school academic year.'
              : 'Create a new exam schedule for this school academic year. Dates must fall within the school academic year.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="examName">Exam Name *</Label>
              <Input
                id="examName"
                placeholder="e.g., Term 1 Exam, Half Yearly, Final Exam"
                value={formData.examName}
                onChange={(e) => setFormData({ ...formData, examName: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date *</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">End Date *</Label>
              <Input
                id="endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                min={formData.startDate}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isEditMode ? updateMutation.isPending : createMutation.isPending}
            >
              {isEditMode 
                ? (updateMutation.isPending ? 'Updating...' : 'Update Exam Schedule')
                : (createMutation.isPending ? 'Creating...' : 'Create Exam Schedule')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
