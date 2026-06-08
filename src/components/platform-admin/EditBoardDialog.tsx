import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { X, Plus } from 'lucide-react';
import { useBoardManagement } from '@/hooks/useBoardManagement';
import { BoardsWithGradesAndSubjects } from '@/lib/types/uiModels';
import { UIBoardUpdateRequest } from '@/lib/types/uiModels';

interface EditBoardDialogProps {
  board: BoardsWithGradesAndSubjects | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditBoardDialog({ board, open, onOpenChange }: EditBoardDialogProps) {
  const [formData, setFormData] = useState<UIBoardUpdateRequest>({
    title: '',
    description: '',
    countryCode: '',
    grades: []
  });

  const { updateBoardMutation, countries, isLoadingCountries } = useBoardManagement();

  useEffect(() => {
    if (open && board) {
      setFormData({
        title: board.title,
        description: board.description || '',
        countryCode: board.country?.code || '',
        grades: board.board_grades.map(g => g.grade)
      });
    }
  }, [open, board]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!board) return;
    
    try {
      await updateBoardMutation.mutateAsync({ boardId: board.id, request: formData });
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to update board:', error);
    }
  };

  const handleGradeToggle = (grade: number) => {
    setFormData(prev => ({
      ...prev,
      grades: prev.grades?.includes(grade)
        ? prev.grades.filter(g => g !== grade)
        : [...(prev.grades || []), grade]
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Board: {board?.title}</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Board Name</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter board name"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Enter board description"
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="country">Country</Label>
              <Select
                value={formData.countryCode}
                onValueChange={(value) => setFormData(prev => ({ ...prev, countryCode: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem key={country.code} value={country.code}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Grades</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((grade) => (
                  <Badge
                    key={grade}
                    variant={formData.grades?.includes(grade) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => handleGradeToggle(grade)}
                  >
                    Grade {grade}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updateBoardMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateBoardMutation.isPending}>
              {updateBoardMutation.isPending ? 'Updating...' : 'Update Board'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
