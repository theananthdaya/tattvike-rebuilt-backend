import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Info } from 'lucide-react';
import { UITeachingScheduleGenerateRequest, UITeachingScheduleSaveRequest } from '@/lib/types/uiModels';
import { useGenerateTeachingSchedule, useSaveTeachingSchedule, useTeachingSchedule } from '@/hooks/useTeachingSchedule';
import { useAcademicYearsByBoardGrade } from '@/hooks/useAcademicCalendarManagement';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { AlertCircle } from 'lucide-react';
import { getSubjectSummary } from '@/services/subjectManagementService';
import { getHolidaysByAcademicYear, getExamSchedulesByAcademicYear } from '@/services/academicCalendarService';

interface GenerateTeachingScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  boardGradeSubjectId: string;
  boardGradeId: string;
  onSuccess?: (academicYearId: string) => void;
}

export function GenerateTeachingScheduleDialog({
  open,
  onOpenChange,
  boardGradeSubjectId,
  boardGradeId,
  onSuccess,
}: GenerateTeachingScheduleDialogProps) {
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<string>('');
  const [examBufferDays, setExamBufferDays] = useState<number | ''>(7);

  // Get academic years for the board-grade
  const { academicYears, isLoading: isLoadingAcademicYears } = useAcademicYearsByBoardGrade(boardGradeId);

  // Get subject details with board, grade, and topic count information
  const { data: subjectDetails, isLoading: isLoadingSubject } = useQuery({
    queryKey: ['subject-summary', boardGradeSubjectId],
    queryFn: () => getSubjectSummary(boardGradeSubjectId),
    enabled: open && !!boardGradeSubjectId,
  });

  // Get exam schedules and holidays for selected academic year
  const { data: examSchedules = [], isLoading: isLoadingExams } = useQuery({
    queryKey: ['exam-schedules', selectedAcademicYearId],
    queryFn: () => getExamSchedulesByAcademicYear(selectedAcademicYearId),
    enabled: open && !!selectedAcademicYearId,
  });

  const { data: holidays = [], isLoading: isLoadingHolidays } = useQuery({
    queryKey: ['holidays', selectedAcademicYearId],
    queryFn: () => getHolidaysByAcademicYear(selectedAcademicYearId),
    enabled: open && !!selectedAcademicYearId,
  });

  const { user } = useAuth();
  const generateMutation = useGenerateTeachingSchedule();
  const saveMutation = useSaveTeachingSchedule();

  // Check if schedule already exists for selected academic year
  const { schedule: existingSchedule } = useTeachingSchedule(
    boardGradeSubjectId,
    selectedAcademicYearId || undefined
  );

  // Auto-select current or next academic year when dialog opens
  useEffect(() => {
    if (open && academicYears.length > 0 && !selectedAcademicYearId) {
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      
      // Filter out past academic years (end date is in the past)
      const futureYears = academicYears.filter(year => {
        const endDate = new Date(year.endDate);
        endDate.setHours(23, 59, 59, 999);
        return endDate >= now;
      });

      if (futureYears.length === 0) {
        // No future years available
        return;
      }

      // Sort by start date
      futureYears.sort((a, b) => 
        new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
      );

      // Find current year (now is between start and end date)
      const currentYear = futureYears.find(year => {
        const startDate = new Date(year.startDate);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(year.endDate);
        endDate.setHours(23, 59, 59, 999);
        return now >= startDate && now <= endDate;
      });

      // Select current year if available, otherwise select next year
      const yearToSelect = currentYear || futureYears[0];
      setSelectedAcademicYearId(yearToSelect.id);
    }
  }, [open, academicYears, selectedAcademicYearId]);

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (open) {
      setExamBufferDays(7);
    }
  }, [open]);

  const selectedAcademicYear = academicYears.find(y => y.id === selectedAcademicYearId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedAcademicYearId || !user?.id) {
      return;
    }

    // Check for overlapping academic years with existing schedules
    if (academicYears.length > 0) {
      const selectedYear = academicYears.find(y => y.id === selectedAcademicYearId);
      if (selectedYear) {
        const selectedStart = new Date(selectedYear.startDate);
        const selectedEnd = new Date(selectedYear.endDate);
        
        // Check all other academic years for this subject to see if they overlap
        for (const year of academicYears) {
          if (year.id === selectedAcademicYearId) continue;
          
          const yearStart = new Date(year.startDate);
          const yearEnd = new Date(year.endDate);
          
          // Check if dates overlap
          const overlaps = (
            (selectedStart <= yearEnd && selectedEnd >= yearStart) ||
            (yearStart <= selectedEnd && yearEnd >= selectedStart)
          );
          
          if (overlaps) {
            // Check if there's an existing schedule for this overlapping year
            try {
              const { getTeachingSchedule } = await import('@/services/teachingScheduleService');
              const existingScheduleForOverlap = await getTeachingSchedule(
                boardGradeSubjectId,
                year.id
              );
              
              if (existingScheduleForOverlap) {
                alert(
                  `Cannot create schedule: Academic year "${selectedYear.name}" overlaps with "${year.name}" which already has a teaching schedule. Please select a non-overlapping academic year.`
                );
                return;
              }
            } catch (error) {
              // If check fails, continue (don't block user)
              console.warn('Could not check for overlapping schedules:', error);
            }
          }
        }
      }
    }

    try {
      // Step 1: Generate the schedule
      const generateRequest: UITeachingScheduleGenerateRequest = {
        boardGradeSubjectId,
        academicYearId: selectedAcademicYearId,
        examBufferDays: (examBufferDays === '' || examBufferDays === undefined) ? 0 : examBufferDays,
      };

      const generatedSchedule = await generateMutation.mutateAsync(generateRequest);

      // Step 2: Automatically save the generated schedule
      const saveRequest: UITeachingScheduleSaveRequest = {
        boardGradeSubjectId,
        academicYearId: selectedAcademicYearId,
        schedule: generatedSchedule.schedule,
        createdBy: user.id,
      };

      await saveMutation.mutateAsync(saveRequest);

      onSuccess?.(selectedAcademicYearId);
      onOpenChange(false);
    } catch (error) {
      console.error('Error generating teaching schedule:', error);
    }
  };

  const handleClose = () => {
    if (!generateMutation.isPending) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>Generate Teaching Schedule</DialogTitle>
          <DialogDescription>
            Generate a teaching schedule that distributes topics evenly across available teaching days, excluding weekends, holidays, and exam periods.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="space-y-4 py-4 overflow-y-auto flex-1">
            {/* Academic Year Selection */}
            <div className="space-y-2">
              <Label htmlFor="academicYear">Academic Year *</Label>
              {isLoadingAcademicYears ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading academic years...
                </div>
              ) : (
                <Select
                  value={selectedAcademicYearId}
                  onValueChange={setSelectedAcademicYearId}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select an academic year" />
                  </SelectTrigger>
                  <SelectContent>
                    {academicYears.length === 0 ? (
                      <SelectItem value="__no_years__" disabled>No academic years available</SelectItem>
                    ) : (
                      academicYears.map((year) => (
                        <SelectItem key={year.id} value={year.id}>
                          {year.name} ({year.startDate} - {year.endDate})
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Exam Buffer Days */}
            <div className="space-y-2">
              <Label htmlFor="examBufferDays">Exam Buffer Days</Label>
              <Input
                id="examBufferDays"
                type="number"
                min="0"
                value={examBufferDays}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '') {
                    setExamBufferDays('');
                  } else {
                    const numValue = parseInt(value, 10);
                    if (!isNaN(numValue) && numValue >= 0) {
                      setExamBufferDays(numValue);
                    }
                  }
                }}
              />
              <p className="text-xs text-muted-foreground">
                Number of days before each exam period to exclude from teaching schedule (default: 0 if empty)
              </p>
            </div>

            {/* Warning if schedule already exists */}
            {existingSchedule && (
              <Alert className="border-yellow-500 bg-yellow-50">
                <AlertCircle className="h-4 w-4 text-yellow-600" />
                <AlertDescription className="text-sm text-yellow-800">
                  A teaching schedule already exists for this academic year. Generating a new schedule will replace the existing one.
                </AlertDescription>
              </Alert>
            )}

            {/* Preview Information */}
            {selectedAcademicYear && (
              <div className="space-y-3 pt-2 border-t">
                <div className="flex items-start gap-2">
                  <Info className="h-4 w-4 mt-0.5 text-blue-500" />
                  <div className="flex-1 space-y-2 text-sm">
                    {subjectDetails && (
                      <>
                        <div>
                          <span className="font-medium">Subject:</span>{' '}
                          {isLoadingSubject ? (
                            <span className="text-muted-foreground">Loading...</span>
                          ) : (
                            <span>{subjectDetails.title}</span>
                          )}
                        </div>
                        <div>
                          <span className="font-medium">Board:</span>{' '}
                          {isLoadingSubject ? (
                            <span className="text-muted-foreground">Loading...</span>
                          ) : (
                            <span>{subjectDetails.boardTitle}</span>
                          )}
                        </div>
                        <div>
                          <span className="font-medium">Grade:</span>{' '}
                          {isLoadingSubject ? (
                            <span className="text-muted-foreground">Loading...</span>
                          ) : (
                            <span>{subjectDetails.grade}</span>
                          )}
                        </div>
                        <div>
                          <span className="font-medium">Subject Topics:</span>{' '}
                          {isLoadingSubject ? (
                            <span className="text-muted-foreground">Loading...</span>
                          ) : (
                            <span>{subjectDetails.totalTopics ?? 0} topics</span>
                          )}
                        </div>
                      </>
                    )}
                    <div>
                      <span className="font-medium">Academic Year:</span>{' '}
                      {selectedAcademicYear.startDate} to {selectedAcademicYear.endDate}
                    </div>
                    {selectedAcademicYearId && (
                      <>
                        <div>
                          <span className="font-medium">Exam Periods:</span>{' '}
                          {isLoadingExams ? (
                            <span className="text-muted-foreground">Loading...</span>
                          ) : examSchedules.length === 0 ? (
                            <span className="text-muted-foreground">None</span>
                          ) : (
                            <span>{examSchedules.length} exam period{examSchedules.length !== 1 ? 's' : ''}</span>
                          )}
                        </div>
                        <div>
                          <span className="font-medium">Holidays:</span>{' '}
                          {isLoadingHolidays ? (
                            <span className="text-muted-foreground">Loading...</span>
                          ) : holidays.length === 0 ? (
                            <span className="text-muted-foreground">None</span>
                          ) : (
                            <span>{holidays.length} holiday{holidays.length !== 1 ? 's' : ''}</span>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <Alert>
                  <AlertDescription className="text-xs">
                    Topics will be distributed evenly across available teaching days (excluding weekends, holidays, and exam periods with buffer days).
                    {subjectDetails && subjectDetails.totalTopics && subjectDetails.totalTopics > 0 && selectedAcademicYearId && (
                      <span className="block mt-1">
                        Example: If {subjectDetails.totalTopics} topics and 100 teaching days, each topic will be spaced approximately {Math.floor(100 / subjectDetails.totalTopics)} days apart.
                      </span>
                    )}
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </div>

          <DialogFooter className="flex-shrink-0">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={generateMutation.isPending || saveMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!selectedAcademicYearId || generateMutation.isPending || saveMutation.isPending || isLoadingSubject}
            >
              {generateMutation.isPending || saveMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {generateMutation.isPending ? 'Generating...' : 'Saving...'}
                </>
              ) : (
                'Generate Schedule'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
