import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BoardsWithGradesAndSubjects } from '@/lib/types/uiModels';
import { UISubjectCreateRequest } from '@/lib/types/uiModels';
import { useSubjectManagement } from '@/hooks/useSubjectManagement';

interface CreateSubjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  boards: BoardsWithGradesAndSubjects[];
}

export function CreateSubjectDialog({ open, onOpenChange, boards }: CreateSubjectDialogProps) {
  const [formData, setFormData] = useState<UISubjectCreateRequest>({
    boardGradeId: '',
    title: '',
    description: '',
    imageUrl: '',
    totalLessons: 1
  });

  const { createSubjectMutation } = useSubjectManagement();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.boardGradeId.trim() || !formData.title.trim() || formData.totalLessons < 1) {
      return;
    }

    try {
      await createSubjectMutation.mutateAsync(formData);
      onOpenChange(false);
      
      // Reset form
      setFormData({
        boardGradeId: '',
        title: '',
        description: '',
        imageUrl: '',
        totalLessons: 1
      });
    } catch (error) {
      console.error('Error creating subject:', error);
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
          <DialogTitle>Add New Subject</DialogTitle>
          <DialogDescription>
            Create a new subject for a specific board and grade.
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

          {/* Subject Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Subject Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="e.g., Mathematics, Physics, Biology"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Brief description of the subject"
              rows={3}
            />
          </div>

          {/* Image URL */}
          <div className="space-y-2">
            <Label htmlFor="imageUrl">Image URL</Label>
            <Input
              id="imageUrl"
              value={formData.imageUrl}
              onChange={(e) => setFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
              placeholder="e.g., /images/math.svg"
            />
          </div>

          {/* Total Lessons */}
          <div className="space-y-2">
            <Label htmlFor="totalLessons">Total Lessons *</Label>
            <Input
              id="totalLessons"
              type="number"
              min="1"
              value={formData.totalLessons}
              onChange={(e) => setFormData(prev => ({ ...prev, totalLessons: parseInt(e.target.value) || 1 }))}
              placeholder="1"
              required
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createSubjectMutation.isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createSubjectMutation.isLoading}>
              {createSubjectMutation.isLoading ? 'Creating...' : 'Create Subject'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
