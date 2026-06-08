import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UIHolidayCreateRequest, UIHolidayUpdateRequest, UIHoliday } from '@/lib/types/uiModels';
import { useCreateSchoolHoliday, useUpdateSchoolHoliday } from '@/hooks/useSchoolAcademicCalendar';

interface SchoolHolidayDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  academicYearId: string;
  schoolGradeId: string;
  holiday?: UIHoliday | null; // If provided, this is an edit operation
}

export function SchoolHolidayDialog({ 
  open, 
  onOpenChange, 
  academicYearId,
  schoolGradeId,
  holiday 
}: SchoolHolidayDialogProps) {
  const isEditMode = !!holiday;
  
  const [formData, setFormData] = useState<UIHolidayCreateRequest>({
    academicYearId,
    name: '',
    startDate: '',
    endDate: ''
  });

  const createMutation = useCreateSchoolHoliday();
  const updateMutation = useUpdateSchoolHoliday();

  // Populate form when editing
  useEffect(() => {
    if (holiday) {
      setFormData({
        academicYearId,
        name: holiday.name,
        startDate: holiday.startDate,
        endDate: holiday.endDate
      });
    } else {
      // Reset form for create mode
      setFormData({
        academicYearId,
        name: '',
        startDate: '',
        endDate: ''
      });
    }
  }, [holiday, academicYearId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.startDate || !formData.endDate) {
      return;
    }

    try {
      if (isEditMode && holiday) {
        const updateRequest: UIHolidayUpdateRequest = {
          id: holiday.id,
          name: formData.name,
          startDate: formData.startDate,
          endDate: formData.endDate
        };
        await updateMutation.mutateAsync({ id: holiday.id, request: updateRequest });
      } else {
        await createMutation.mutateAsync({ 
          schoolGradeId, 
          academicYearId, 
          request: formData 
        });
      }
      onOpenChange(false);
    } catch (error) {
      console.error('Error saving school holiday:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Holiday' : 'Add Holiday'}</DialogTitle>
          <DialogDescription>
            {isEditMode 
              ? 'Update the holiday details. Dates must fall within the school academic year.'
              : 'Create a new holiday for this school academic year. Dates must fall within the school academic year.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Holiday Name *</Label>
              <Input
                id="name"
                placeholder="e.g., Summer Break, Diwali Holidays, Christmas Holidays"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
                ? (updateMutation.isPending ? 'Updating...' : 'Update Holiday')
                : (createMutation.isPending ? 'Creating...' : 'Create Holiday')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
