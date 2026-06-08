import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BoardsWithGradesAndSubjects } from '@/lib/types/uiModels';
import { UIAcademicYear } from '@/lib/types/uiModels';
import { useCopyAcademicYear, useAcademicYearsByBoardGrade } from '@/hooks/useAcademicCalendarManagement';
import { useBoardManagement } from '@/hooks/useBoardManagement';

interface CopyAcademicYearDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sourceAcademicYear?: UIAcademicYear;
  boards: BoardsWithGradesAndSubjects[];
}

export function CopyAcademicYearDialog({ 
  open, 
  onOpenChange, 
  sourceAcademicYear,
  boards 
}: CopyAcademicYearDialogProps) {
  const [targetBoardGradeId, setTargetBoardGradeId] = useState<string>('');
  const [newName, setNewName] = useState<string>('');

  const copyMutation = useCopyAcademicYear();
  const { boards: allBoards } = useBoardManagement();

  // Get source academic year details if not provided
  const [selectedSourceBoardGradeId, setSelectedSourceBoardGradeId] = useState<string>('');
  const { academicYears: sourceYears } = useAcademicYearsByBoardGrade(selectedSourceBoardGradeId || undefined);

  useEffect(() => {
    if (sourceAcademicYear) {
      setSelectedSourceBoardGradeId(sourceAcademicYear.boardGradeId);
    }
  }, [sourceAcademicYear]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const sourceId = sourceAcademicYear?.id || (sourceYears.length > 0 ? sourceYears[0].id : '');
    
    if (!sourceId || !targetBoardGradeId.trim() || !newName.trim()) {
      return;
    }

    try {
      await copyMutation.mutateAsync({
        sourceId,
        targetBoardGradeId,
        newName,
      });
      onOpenChange(false);
      
      // Reset form
      setTargetBoardGradeId('');
      setNewName('');
      setSelectedSourceBoardGradeId('');
    } catch (error) {
      console.error('Error copying academic year:', error);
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

  const sourceBoardGrades = boards.flatMap(board => 
    board.board_grades?.map(grade => ({
      id: grade.id,
      label: `${board.title} - Grade ${grade.grade}`,
    })) || []
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Copy Academic Year</DialogTitle>
          <DialogDescription>
            Copy an existing academic year (including exam schedules and holidays) to a new board-grade.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            {!sourceAcademicYear && (
              <div className="space-y-2">
                <Label htmlFor="sourceBoardGrade">Source Board and Grade *</Label>
                <Select
                  value={selectedSourceBoardGradeId}
                  onValueChange={setSelectedSourceBoardGradeId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select source board and grade" />
                  </SelectTrigger>
                  <SelectContent>
                    {sourceBoardGrades.map((boardGrade) => (
                      <SelectItem key={boardGrade.id} value={boardGrade.id}>
                        {boardGrade.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {selectedSourceBoardGradeId && sourceYears.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="sourceAcademicYear">Source Academic Year *</Label>
                <Select
                  value={sourceAcademicYear?.id || sourceYears[0].id}
                  disabled={!!sourceAcademicYear}
                >
                  <SelectTrigger>
                    <SelectValue>
                      {sourceAcademicYear?.name || sourceYears[0]?.name || 'Select academic year'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {sourceYears.map((year) => (
                      <SelectItem key={year.id} value={year.id}>
                        {year.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {sourceAcademicYear && (
              <div className="p-3 bg-muted rounded-md">
                <p className="text-sm font-medium">Source: {sourceAcademicYear.name}</p>
                <p className="text-xs text-muted-foreground">
                  {sourceAcademicYear.boardTitle} - Grade {sourceAcademicYear.grade}
                </p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="targetBoardGrade">Target Board and Grade *</Label>
              <Select
                value={targetBoardGradeId}
                onValueChange={setTargetBoardGradeId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select target board and grade" />
                </SelectTrigger>
                <SelectContent>
                  {allBoardGrades
                    .filter(bg => !sourceAcademicYear || bg.id !== sourceAcademicYear.boardGradeId)
                    .map((boardGrade) => (
                      <SelectItem key={boardGrade.id} value={boardGrade.id}>
                        {boardGrade.label}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="newName">New Academic Year Name *</Label>
              <Input
                id="newName"
                placeholder="e.g., 2026-2027"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
            </div>

            {(sourceAcademicYear || (selectedSourceBoardGradeId && sourceYears.length > 0)) && (
              <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-md">
                <p className="text-sm font-medium mb-1">What will be copied:</p>
                <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                  <li>Academic year details (name, dates)</li>
                  <li>All exam schedules</li>
                  <li>All holidays</li>
                </ul>
                <p className="text-xs text-muted-foreground mt-2">
                  Note: Teaching schedules are not copied (they are subject-specific)
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={copyMutation.isPending || !targetBoardGradeId || !newName || (!sourceAcademicYear && (!selectedSourceBoardGradeId || sourceYears.length === 0))}
            >
              {copyMutation.isPending ? 'Copying...' : 'Copy Academic Year'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
