import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BoardsWithGradesAndSubjects } from '@/lib/types/uiModels';
import { UIAcademicYearCreateRequest } from '@/lib/types/uiModels';
import { useAcademicYearManagement } from '@/hooks/useAcademicCalendarManagement';

interface CreateAcademicYearDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  boards: BoardsWithGradesAndSubjects[];
}

export function CreateAcademicYearDialog({ open, onOpenChange, boards }: CreateAcademicYearDialogProps) {
  const [formData, setFormData] = useState<UIAcademicYearCreateRequest>({
    boardGradeId: '',
    name: '',
    startDate: '',
    endDate: ''
  });

  const { createMutation } = useAcademicYearManagement();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.boardGradeId.trim() || !formData.name.trim() || !formData.startDate || !formData.endDate) {
      return;
    }

    try {
      await createMutation.mutateAsync(formData);
      onOpenChange(false);
      
      // Reset form
      setFormData({
        boardGradeId: '',
        name: '',
        startDate: '',
        endDate: ''
      });
    } catch (error) {
      console.error('Error creating academic year:', error);
    }
  };

  // Flatten board grades for selection
  const allBoardGrades = boards.flatMap(board => 
    board.board_grades?.map(grade => ({
      id: grade.id,
      label: `${board.title} - Grade ${grade.grade}`,
      boardId: board.id,
      boardTitle: board.title,
      grade: grade.grade
    })) || []
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create Academic Year</DialogTitle>
          <DialogDescription>
            Create a new academic year for a board-grade. This will serve as a template for schools.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="boardGrade">Board and Grade *</Label>
              <Select
                value={formData.boardGradeId}
                onValueChange={(value) => setFormData({ ...formData, boardGradeId: value })}
              >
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

            <div className="space-y-2">
              <Label htmlFor="name">Academic Year Name *</Label>
              <Input
                id="name"
                placeholder="e.g., 2025-2026"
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
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating...' : 'Create Academic Year'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
