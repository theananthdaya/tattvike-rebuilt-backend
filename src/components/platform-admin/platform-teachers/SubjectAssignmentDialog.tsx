import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { BookOpen, Loader2 } from 'lucide-react';
import { BoardGradeSubjects } from '@/lib/types/uiModels';

interface SubjectAssignmentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAssign: (subjectId: string) => Promise<boolean>;
  availableSubjects: BoardGradeSubjects[];
  teacherName: string;
  isLoading?: boolean;
}

export function SubjectAssignmentDialog({
  isOpen,
  onClose,
  onAssign,
  availableSubjects,
  teacherName,
  isLoading = false
}: SubjectAssignmentDialogProps) {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [isAssigning, setIsAssigning] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedSubjectId('');
    }
  }, [isOpen]);

  const handleAssign = async () => {
    if (!selectedSubjectId) return;

    setIsAssigning(true);
    try {
      const success = await onAssign(selectedSubjectId);
      if (success) {
        onClose();
      }
    } finally {
      setIsAssigning(false);
    }
  };

  const handleClose = () => {
    if (!isAssigning) {
      onClose();
    }
  };

  const selectedSubject = availableSubjects.find(subject => subject.id === selectedSubjectId);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Assign Subject</DialogTitle>
          <DialogDescription>
            Select a subject to assign to {teacherName}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="subject-select">Available Subjects</Label>
            <Select 
              value={selectedSubjectId} 
              onValueChange={setSelectedSubjectId}
              disabled={isLoading || isAssigning}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a subject to assign" />
              </SelectTrigger>
              <SelectContent>
                {availableSubjects.length === 0 ? (
                  <div className="p-2 text-sm text-muted-foreground text-center">
                    No subjects available for assignment
                  </div>
                ) : (
                  availableSubjects.map((subject) => (
                    <SelectItem key={subject.id} value={subject.id}>
                      <div className="flex items-center space-x-2">
                        <BookOpen className="h-4 w-4" />
                        <span>{subject.title}</span>
                      </div>
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          {selectedSubject && (
            <div className="p-3 bg-muted rounded-md">
              <div className="text-sm font-medium">{selectedSubject.title}</div>
              <div className="text-xs text-muted-foreground mt-1">
                Subject ID: {selectedSubject.id}
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-2">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={isAssigning}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAssign}
              disabled={!selectedSubjectId || isLoading || isAssigning}
            >
              {isAssigning ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Assigning...
                </>
              ) : (
                'Assign Subject'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
