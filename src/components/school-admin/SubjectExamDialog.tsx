import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UISubjectExam, UISubjectExamCreateRequest, UISubjectExamUpdateRequest } from '@/lib/types/uiModels';
import { useCreateSubjectExam, useUpdateSubjectExam } from '@/hooks/useSubjectExam';
import { schoolRepository } from '@/repositories/implementations/SchoolRepositoryImpl';
import { boardRepository } from '@/repositories/implementations/BoardRepositoryImpl';
import { UISchoolSubject } from '@/lib/types/uiModels';
import { mapDbSchoolGradeSubjectToUISchoolSubject } from '@/lib/utils/dataMappers';

interface SubjectExamDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  examScheduleId: string;
  examScheduleStartDate: string;
  examScheduleEndDate: string;
  schoolGradeId: string;
  subjectExam?: UISubjectExam | null; // If provided, this is an edit operation
}

export function SubjectExamDialog({ 
  open, 
  onOpenChange, 
  examScheduleId,
  examScheduleStartDate,
  examScheduleEndDate,
  schoolGradeId,
  subjectExam 
}: SubjectExamDialogProps) {
  const isEditMode = !!subjectExam;
  
  const [formData, setFormData] = useState<UISubjectExamCreateRequest>({
    schoolGradeExamScheduleId: examScheduleId,
    schoolGradeSubjectId: '',
    date: '',
  });

  const [availableSubjects, setAvailableSubjects] = useState<UISchoolSubject[]>([]);
  const [isLoadingSubjects, setIsLoadingSubjects] = useState(false);

  const createMutation = useCreateSubjectExam();
  const updateMutation = useUpdateSubjectExam();

  // Load available subjects for this grade
  useEffect(() => {
    const loadSubjects = async () => {
      if (!schoolGradeId) return;
      
      setIsLoadingSubjects(true);
      try {
        // Get all subjects for this grade (both 'assigned' and 'in_use')
        const allSchoolGradeSubjects = await schoolRepository.getSchoolGradeSubjectsBySchoolGradeId(schoolGradeId);
        
        // Filter to only 'assigned' or 'in_use' status
        const activeSubjects = allSchoolGradeSubjects.filter(
          subject => subject.status === 'assigned' || subject.status === 'in_use'
        );

        const subjectsList: UISchoolSubject[] = [];
        for (const subject of activeSubjects) {
          const schoolGrade = await schoolRepository.getSchoolGradeById(subject.school_grade_id || '');
          if (schoolGrade && subject.board_grade_subject_id) {
            const boardSubject = await boardRepository.getBoardGradeSubjectById(subject.board_grade_subject_id);
            if (boardSubject) {
              subjectsList.push(
                mapDbSchoolGradeSubjectToUISchoolSubject(subject, schoolGrade, boardSubject)
              );
            }
          }
        }
        
        setAvailableSubjects(subjectsList);
      } catch (error) {
        console.error('Error loading subjects:', error);
      } finally {
        setIsLoadingSubjects(false);
      }
    };
    
    if (open && schoolGradeId) {
      loadSubjects();
    }
  }, [open, schoolGradeId]);

  // Populate form when editing
  useEffect(() => {
    if (subjectExam) {
      setFormData({
        schoolGradeExamScheduleId: examScheduleId,
        schoolGradeSubjectId: subjectExam.schoolGradeSubjectId,
        date: subjectExam.date,
      });
    } else {
      // Reset form for create mode
      setFormData({
        schoolGradeExamScheduleId: examScheduleId,
        schoolGradeSubjectId: '',
        date: '',
      });
    }
  }, [subjectExam, examScheduleId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.schoolGradeSubjectId || !formData.date) {
      return;
    }

    try {
      if (isEditMode && subjectExam) {
        const updateRequest: UISubjectExamUpdateRequest = {
          id: subjectExam.id,
          date: formData.date,
        };
        await updateMutation.mutateAsync(updateRequest);
      } else {
        await createMutation.mutateAsync(formData);
      }
      onOpenChange(false);
    } catch (error) {
      console.error('Error saving subject exam:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Subject Exam' : 'Add Subject Exam'}</DialogTitle>
          <DialogDescription>
            {isEditMode 
              ? 'Update the subject exam date. Date must fall within the exam schedule date range.'
              : 'Create a new subject exam for this exam schedule. Date must fall within the exam schedule date range.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject *</Label>
              {isLoadingSubjects ? (
                <div className="h-10 w-full bg-gray-100 animate-pulse rounded" />
              ) : (
                <Select
                  value={formData.schoolGradeSubjectId}
                  onValueChange={(value) => setFormData({ ...formData, schoolGradeSubjectId: value })}
                  disabled={isEditMode}
                  required
                >
                  <SelectTrigger id="subject">
                    <SelectValue placeholder="Select a subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableSubjects.length === 0 ? (
                      <SelectItem value="__no_subjects__" disabled>No subjects available</SelectItem>
                    ) : (
                      availableSubjects.map((subject) => (
                        <SelectItem key={subject.id} value={subject.id}>
                          {subject.subjectName} {subject.grade && `(Grade ${subject.grade})`}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">Exam Date *</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                min={examScheduleStartDate}
                max={examScheduleEndDate}
                required
              />
              <p className="text-xs text-muted-foreground">
                Must be between {new Date(examScheduleStartDate).toLocaleDateString()} and {new Date(examScheduleEndDate).toLocaleDateString()}
              </p>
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
                ? (updateMutation.isPending ? 'Updating...' : 'Update Subject Exam')
                : (createMutation.isPending ? 'Creating...' : 'Create Subject Exam')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
