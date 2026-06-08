import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BoardsWithGradesAndSubjects } from '@/lib/types/uiModels';
import { UIAcademicCalendarCreateRequest } from '@/lib/types/uiModels';
import { useAcademicCalendarManagement } from '@/hooks/useAcademicCalendarManagement';

interface CreateAcademicCalendarDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  boards: BoardsWithGradesAndSubjects[];
}

export function CreateAcademicCalendarDialog({ open, onOpenChange, boards }: CreateAcademicCalendarDialogProps) {
  const [formData, setFormData] = useState<UIAcademicCalendarCreateRequest>({
    boardGradeId: '',
    examName: '',
    startDate: '',
    endDate: ''
  });

  const { createScheduleMutation } = useAcademicCalendarManagement();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.boardGradeId.trim() || !formData.examName.trim() || !formData.startDate || !formData.endDate) {
      return;
    }

    try {
      await createScheduleMutation.mutateAsync(formData);
      onOpenChange(false);
      
      // Reset form
      setFormData({
        boardGradeId: '',
        examName: '',
        startDate: '',
        endDate: ''
      });
    } catch (error) {
      console.error('Error creating exam schedule:', error);
    }
  };

  // Flatten board grades for selection
  const allBoardGrades = boards.flatMap(board => 
    board.board_grades?.map(grade => ({
      id: grade.id,
      label: `${board.title} - Grade ${grade.grade}`,
      boardTitle: board.title,
      grade: grade.grade
    })) || []
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add Exam Schedule</DialogTitle>
          <DialogDescription>
            Create a new exam schedule template for a board and grade.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Board and Grade Selection */}
          <div className="space-y-2">
            <Label htmlFor="boardGrade">Board and Grade *</Label>
            <Select value={formData.boardGradeId} onValueChange={(value) => setFormData(prev => ({ ...prev, boardGradeId: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Select board and grade" />
              </SelectTrigger>
              <SelectContent>
                {allBoardGrades.map((boardGrade) => (
                  <SelectItem key={boardGrade.id} value={boardGrade.id}>
                    {boardGrade.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Exam Name */}
          <div className="space-y-2">
            <Label htmlFor="examName">Exam Name *</Label>
            <Input
              id="examName"
              placeholder="e.g., Term 1 Exam, Half Yearly, Final Exam"
              value={formData.examName}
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
              value={formData.startDate}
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
              value={formData.endDate}
              onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
              min={formData.startDate}
              required
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createScheduleMutation.isPending}>
              {createScheduleMutation.isPending ? 'Creating...' : 'Create Schedule'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

