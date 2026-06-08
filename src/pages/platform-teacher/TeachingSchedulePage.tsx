import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PlatformTeacherLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Calendar, List, BookOpen } from 'lucide-react';
import { useTeachingSchedule, useGenerateTeachingSchedule, useSaveTeachingSchedule, useUpdateTeachingSchedule, useDeleteTeachingSchedule, useDeleteTeachingScheduleForSubject } from '@/hooks/useTeachingSchedule';
import { useAcademicYear, useAcademicYearsByBoardGrade } from '@/hooks/useAcademicCalendarManagement';
import { usePlatformTeacher } from '@/hooks/usePlatformTeacher';
import { useAuth } from '@/hooks/useAuth';
import { TeachingScheduleCalendar } from '@/components/platform-teacher/TeachingScheduleCalendar';
import { TeachingScheduleList } from '@/components/platform-teacher/TeachingScheduleList';
import { GenerateTeachingScheduleDialog } from '@/components/platform-teacher/GenerateTeachingScheduleDialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

export default function TeachingSchedulePage() {
  const { user } = useAuth();
  const platformTeacherId = user?.id || '';
  
  const [searchParams] = useSearchParams();
  const urlSubjectId = searchParams.get('subjectId') || undefined;
  const autoOpen = searchParams.get('autoOpen') === 'true';
  
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | undefined>(urlSubjectId);
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<string | undefined>(undefined);
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);

  // Get published subjects for the platform teacher
  const { assignedSubjects, isLoadingSubjects } = usePlatformTeacher(platformTeacherId);
  
  // Filter to only published subjects
  const publishedSubjects = (assignedSubjects || []).filter(subject => subject.status === 'published');
  
  // Get the selected subject to find its board_grade_id
  const selectedSubject = publishedSubjects.find(s => s.id === selectedSubjectId);
  const boardGradeId = selectedSubject?.boardGradeId || undefined;
  
  // Get academic years for the selected subject's board-grade
  const { academicYears, isLoading: isLoadingAcademicYears } = useAcademicYearsByBoardGrade(boardGradeId);

  // Pre-select subject from URL params and auto-open dialog if requested
  useEffect(() => {
    if (urlSubjectId && !selectedSubjectId) {
      setSelectedSubjectId(urlSubjectId);
    }
    if (autoOpen && urlSubjectId && boardGradeId) {
      // Open dialog after subject and boardGradeId are available
      setIsGenerateDialogOpen(true);
    }
  }, [urlSubjectId, selectedSubjectId, autoOpen, boardGradeId]);

  const { 
    schedule, 
    isLoading: isLoadingSchedule,
    error: scheduleError,
  } = useTeachingSchedule(selectedSubjectId, selectedAcademicYearId);

  const generateMutation = useGenerateTeachingSchedule();
  const saveMutation = useSaveTeachingSchedule();
  const updateMutation = useUpdateTeachingSchedule();
  const deleteMutation = useDeleteTeachingSchedule();
  const deleteForSubjectMutation = useDeleteTeachingScheduleForSubject();
  
  const [isRegenerateDialogOpen, setIsRegenerateDialogOpen] = useState(false);

  // Get academic year for calendar date range
  const { academicYear } = useAcademicYear(selectedAcademicYearId);

  return (
    <PlatformTeacherLayout>
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">Teaching Schedule</h1>
            <p className="mt-2 text-muted-foreground">
              Generate and manage teaching schedules for your published subjects
            </p>
          </div>
          {selectedSubjectId && (
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setViewMode(viewMode === 'calendar' ? 'list' : 'calendar')}>
                {viewMode === 'calendar' ? (
                  <>
                    <List className="h-4 w-4 mr-2" />
                    List View
                  </>
                ) : (
                  <>
                    <Calendar className="h-4 w-4 mr-2" />
                    Calendar View
                  </>
                )}
              </Button>
              {schedule ? (
                <>
                  <Button variant="outline" onClick={() => setIsRegenerateDialogOpen(true)}>
                Regenerate Schedule
              </Button>
                  <Button onClick={() => setIsGenerateDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Generate Schedule
                  </Button>
                </>
              ) : (
                <Button onClick={() => setIsGenerateDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Generate Schedule
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Subject Selection */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Select Subject</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Subject</label>
              {isLoadingSubjects ? (
                <Skeleton className="h-10 w-full" />
              ) : (
                <Select
                  value={selectedSubjectId || ''}
                  onValueChange={(value) => {
                    setSelectedSubjectId(value || undefined);
                    setSelectedAcademicYearId(undefined); // Reset academic year when subject changes
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {publishedSubjects.length === 0 ? (
                      <SelectItem value="__no_subjects__" disabled>No published subjects available</SelectItem>
                    ) : (
                      publishedSubjects.map((subject) => (
                        <SelectItem key={subject.id} value={subject.id}>
                          {subject.title}
                          {subject.boardTitle && subject.grade && ` (${subject.boardTitle} - Grade ${subject.grade})`}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              )}
            </div>
            {selectedSubjectId && (
              <div>
                <label className="text-sm font-medium mb-2 block">Academic Year</label>
                {isLoadingAcademicYears ? (
                  <Skeleton className="h-10 w-full" />
                ) : (
                  <Select
                    value={selectedAcademicYearId || ''}
                    onValueChange={(value) => {
                      setSelectedAcademicYearId(value || undefined);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select academic year" />
                    </SelectTrigger>
                    <SelectContent>
                      {academicYears.length === 0 ? (
                        <SelectItem value="__no_years__" disabled>No academic years available for this board-grade</SelectItem>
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
            )}
          </div>
        </CardContent>
      </Card>

      {/* Teaching Schedule View */}
      {selectedSubjectId && selectedAcademicYearId ? (
        isLoadingSchedule ? (
          <Card>
            <CardContent className="p-12">
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
        ) : scheduleError ? (
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <p className="text-red-600 mb-4">Error loading schedule: {scheduleError.message}</p>
                <Button onClick={() => window.location.reload()}>Retry</Button>
              </div>
            </CardContent>
          </Card>
        ) : !schedule ? (
          <Card>
            <CardContent className="p-12 text-center">
              <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No teaching schedule generated</h3>
              <p className="text-muted-foreground mb-4">
                Generate a teaching schedule to distribute topics across the academic year
              </p>
              <Button onClick={() => setIsGenerateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Generate Teaching Schedule
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {/* Schedule Metadata */}
            <Card>
              <CardHeader>
                <CardTitle>Schedule Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Topics</p>
                    <p className="text-2xl font-bold">{schedule.metadata.totalTopics}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Scheduled Topics</p>
                    <p className="text-2xl font-bold">{schedule.metadata.scheduledTopics}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Coverage</p>
                    <p className="text-2xl font-bold">{schedule.metadata.coveragePercentage.toFixed(1)}%</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Teaching Days</p>
                    <p className="text-2xl font-bold">{schedule.metadata.usedTeachingDays}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Calendar or List View */}
            {viewMode === 'calendar' ? (
              academicYear ? (
                <TeachingScheduleCalendar
                  schedule={schedule}
                  academicYearStartDate={academicYear.startDate}
                  academicYearEndDate={academicYear.endDate}
                  onUpdateTopic={async (topicId, startDate, endDate) => {
                    if (selectedSubjectId && selectedAcademicYearId) {
                      try {
                        await updateMutation.mutateAsync({
                          topicId,
                          subjectId: selectedSubjectId,
                          academicYearId: selectedAcademicYearId,
                          scheduledStartDate: startDate,
                          scheduledEndDate: endDate,
                          updatedBy: platformTeacherId,
                        });
                      } catch (error) {
                        console.error('Error updating topic:', error);
                      }
                    }
                  }}
                  onDeleteTopic={async (topicId) => {
                    if (selectedSubjectId && selectedAcademicYearId) {
                      try {
                        await deleteMutation.mutateAsync({
                          topicId,
                          subjectId: selectedSubjectId,
                          academicYearId: selectedAcademicYearId,
                        });
                      } catch (error) {
                        console.error('Error deleting topic:', error);
                      }
                    }
                  }}
                />
              ) : (
                <Card>
                  <CardContent className="p-12">
                    <Skeleton className="h-64 w-full" />
                  </CardContent>
                </Card>
              )
            ) : (
                <TeachingScheduleList
                  schedule={schedule}
                  onUpdateTopic={async (topicId, startDate, endDate) => {
                    if (selectedSubjectId && selectedAcademicYearId) {
                      try {
                        await updateMutation.mutateAsync({
                          topicId,
                          subjectId: selectedSubjectId,
                          academicYearId: selectedAcademicYearId,
                          scheduledStartDate: startDate,
                          scheduledEndDate: endDate,
                          updatedBy: platformTeacherId,
                        });
                      } catch (error) {
                        console.error('Error updating topic:', error);
                      }
                    }
                  }}
                  onDeleteTopic={async (topicId) => {
                    if (selectedSubjectId && selectedAcademicYearId) {
                      try {
                        await deleteMutation.mutateAsync({
                          topicId,
                          subjectId: selectedSubjectId,
                          academicYearId: selectedAcademicYearId,
                        });
                      } catch (error) {
                        console.error('Error deleting topic:', error);
                      }
                    }
                  }}
                />
            )}

            {/* Validation Warnings/Errors - Moved to bottom */}
            {(!schedule.validation.isValid || schedule.validation.warnings.length > 0) && (
              <Card className={schedule.validation.errors.length > 0 ? 'border-red-500' : 'border-yellow-500'}>
                <CardHeader>
                  <CardTitle className="text-sm">
                    {schedule.validation.errors.length > 0 ? 'Validation Errors' : 'Validation Warnings'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1 text-sm">
                    {schedule.validation.errors.map((error, idx) => (
                      <li key={idx} className="text-red-600">• {error}</li>
                    ))}
                    {schedule.validation.warnings.map((warning, idx) => (
                      <li key={idx} className="text-yellow-600">• {warning}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        )
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Select Subject and Academic Year</h3>
            <p className="text-muted-foreground mb-4">
              Please select a subject and academic year to view or create teaching schedules
            </p>
          </CardContent>
        </Card>
      )}

      {/* Generate Teaching Schedule Dialog */}
      {selectedSubjectId && (
        <GenerateTeachingScheduleDialog
          open={isGenerateDialogOpen}
          onOpenChange={setIsGenerateDialogOpen}
          boardGradeSubjectId={selectedSubjectId}
          boardGradeId={boardGradeId || ''}
          onSuccess={(academicYearId) => {
            // Set the academic year so the schedule is displayed
            setSelectedAcademicYearId(academicYearId);
            // Schedule will be automatically refetched via React Query invalidation
          }}
        />
      )}

      {/* Regenerate Schedule Confirmation Dialog */}
      <AlertDialog open={isRegenerateDialogOpen} onOpenChange={setIsRegenerateDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Regenerate Teaching Schedule</AlertDialogTitle>
            <AlertDialogDescription>
              This will delete the existing teaching schedule and generate a new one. All current topic schedules will be lost.
              <br /><br />
              <strong>This action cannot be undone.</strong>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={async () => {
                if (selectedSubjectId && selectedAcademicYearId) {
                  try {
                    // Delete existing schedule
                    await deleteForSubjectMutation.mutateAsync({
                      subjectId: selectedSubjectId,
                      academicYearId: selectedAcademicYearId,
                    });
                    // Open generate dialog
                    setIsRegenerateDialogOpen(false);
                    setIsGenerateDialogOpen(true);
                  } catch (error) {
                    console.error('Error regenerating schedule:', error);
                  }
                }
              }}
              className="bg-red-600 hover:bg-red-700"
            >
              Regenerate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PlatformTeacherLayout>
  );
}
