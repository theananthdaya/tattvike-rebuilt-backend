import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UIAcademicYear, UIAcademicYearUpdateRequest } from '@/lib/types/uiModels';
import { useUpdateSchoolAcademicYear } from '@/hooks/useSchoolAcademicCalendar';

interface EditSchoolAcademicYearDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  academicYear: UIAcademicYear;
  schoolGradeId: string;
}

export function EditSchoolAcademicYearDialog({ 
  open, 
  onOpenChange, 
  academicYear,
  schoolGradeId 
}: EditSchoolAcademicYearDialogProps) {
  const [formData, setFormData] = useState<UIAcademicYearUpdateRequest>({
    id: academicYear.id,
    name: academicYear.name,
    startDate: academicYear.startDate,
    endDate: academicYear.endDate,
  });

  const updateMutation = useUpdateSchoolAcademicYear();

  useEffect(() => {
    if (academicYear) {
      setFormData({
        id: academicYear.id,
        name: academicYear.name,
        startDate: academicYear.startDate,
        endDate: academicYear.endDate,
      });
    }
  }, [academicYear]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name?.trim()) {
      return;
    }

    try {
      await updateMutation.mutateAsync({
        schoolGradeId,
        academicYearId: formData.id,
        request: {
          id: formData.id,
          name: formData.name,
          startDate: formData.startDate,
          endDate: formData.endDate,
        },
      });
      onOpenChange(false);
    } catch (error) {
      console.error('Error updating school academic year:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Academic Year</DialogTitle>
          <DialogDescription>
            Update the school academic year details. Changes will affect all associated exam schedules and holidays.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Academic Year Name *</Label>
              <Input
                id="name"
                placeholder="e.g., 2025-2026"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date *</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate || ''}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">End Date *</Label>
              <Input
                id="endDate"
                type="date"
                value={formData.endDate || ''}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Updating...' : 'Update Academic Year'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
