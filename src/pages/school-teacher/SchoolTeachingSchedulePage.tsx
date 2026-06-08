import React, { useState, useEffect } from 'react';
import { TeacherLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Calendar, List, BookOpen, RotateCcw, Plus, Trash2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  useTeachingScheduleForSchoolSubject, 
  useOverrideTeachingScheduleForSchool, 
  useRevertToBoardTeachingSchedule,
  useUpdateSchoolTeachingSchedule,
  useDeleteSchoolTeachingSchedule,
} from '@/hooks/useTeachingSchedule';
import { useSchoolTeacherSubjects } from '@/hooks/useSchoolTeacher';
import { useAcademicCalendarForSchool } from '@/hooks/useSchoolAcademicCalendar';
import { useAuth } from '@/hooks/useAuth';
import { schoolRepository } from '@/repositories/implementations/SchoolRepositoryImpl';
import { UITeachingSchedule } from '@/lib/types/uiModels';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { SchoolTeachingScheduleCalendar } from '@/components/school-teacher/SchoolTeachingScheduleCalendar';
import { SchoolTeachingScheduleList } from '@/components/school-teacher/SchoolTeachingScheduleList';
import { AddTopicToSchoolScheduleDialog } from '@/components/school-teacher/AddTopicToSchoolScheduleDialog';

export default function SchoolTeachingSchedulePage() {
  const { profile, user } = useAuth();
  const teacherId = user?.id;
  
  const [selectedSchoolSubjectId, setSelectedSchoolSubjectId] = useState<string | undefined>(undefined);
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<string | undefined>(undefined);
  const [schoolGradeId, setSchoolGradeId] = useState<string | undefined>(undefined);
  const [boardSubjectId, setBoardSubjectId] = useState<string | undefined>(undefined);
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [isOverrideDialogOpen, setIsOverrideDialogOpen] = useState(false);
  const [isRevertDialogOpen, setIsRevertDialogOpen] = useState(false);
  const [isAddTopicDialogOpen, setIsAddTopicDialogOpen] = useState(false);
  const [topicToDelete, setTopicToDelete] = useState<{ topicId: string; topicTitle: string } | null>(null);
  const [isDeleteTopicDialogOpen, setIsDeleteTopicDialogOpen] = useState(false);

  // Get assigned subjects for school teacher
  const { subjects, isLoading: isLoadingSubjects } = useSchoolTeacherSubjects(teacherId);

  // Get school grade ID and board subject ID from selected subject
  useEffect(() => {
    const fetchSubjectDetails = async () => {
      if (selectedSchoolSubjectId) {
        try {
          const schoolSubject = await schoolRepository.getSchoolGradeSubjectById(selectedSchoolSubjectId);
          if (schoolSubject) {
            setSchoolGradeId(schoolSubject.school_grade_id || undefined);
            setBoardSubjectId(schoolSubject.board_grade_subject_id || undefined);
          }
        } catch (error) {
          console.error('Error fetching subject details:', error);
        }
      } else {
        setSchoolGradeId(undefined);
        setBoardSubjectId(undefined);
        setSelectedAcademicYearId(undefined);
      }
    };
    fetchSubjectDetails();
  }, [selectedSchoolSubjectId]);

  // Get academic calendar for school (with fallback)
  const { academicYear } = useAcademicCalendarForSchool(schoolGradeId);
  
  // Set academic year ID when available
  useEffect(() => {
    if (academicYear && !selectedAcademicYearId) {
      setSelectedAcademicYearId(academicYear.id);
    }
  }, [academicYear, selectedAcademicYearId]);

  const { 
    schedule, 
    isLoading: isLoadingSchedule,
    error: scheduleError,
  } = useTeachingScheduleForSchoolSubject(selectedSchoolSubjectId, selectedAcademicYearId);

  const overrideMutation = useOverrideTeachingScheduleForSchool();
  const revertMutation = useRevertToBoardTeachingSchedule();
  const updateMutation = useUpdateSchoolTeachingSchedule();
  const deleteMutation = useDeleteSchoolTeachingSchedule();

  const handleOverride = () => {
    setIsOverrideDialogOpen(true);
  };

  const handleOverrideConfirm = async () => {
    if (boardSubjectId && selectedSchoolSubjectId && selectedAcademicYearId && user?.id) {
      try {
        await overrideMutation.mutateAsync({
          boardSubjectId,
          schoolSubjectId: selectedSchoolSubjectId,
          academicYearId: selectedAcademicYearId,
          userId: user.id,
        });
        setIsOverrideDialogOpen(false);
      } catch (error) {
        console.error('Error overriding teaching schedule:', error);
      }
    }
  };

  const handleRevert = () => {
    if (schedule?.source === 'school') {
      setIsRevertDialogOpen(true);
    }
  };

  const handleRevertConfirm = async () => {
    if (selectedSchoolSubjectId && selectedAcademicYearId) {
      try {
        await revertMutation.mutateAsync({
          schoolSubjectId: selectedSchoolSubjectId,
          academicYearId: selectedAcademicYearId,
        });
        setIsRevertDialogOpen(false);
      } catch (error) {
        console.error('Error reverting to board schedule:', error);
      }
    }
  };

  const handleUpdateTopic = async (
    topicId: string,
    startDate: string,
    endDate: string,
    options?: { isTaught?: boolean; taughtDate?: string | null }
  ) => {
    if (selectedSchoolSubjectId && selectedAcademicYearId) {
      try {
        await updateMutation.mutateAsync({
          topicId,
          schoolSubjectId: selectedSchoolSubjectId,
          academicYearId: selectedAcademicYearId,
          scheduledStartDate: startDate,
          scheduledEndDate: endDate,
          updatedBy: user?.id || '',
          ...(options?.isTaught !== undefined && { isTaught: options.isTaught }),
          ...(options?.taughtDate !== undefined && { taughtDate: options.taughtDate }),
        });
      } catch (error) {
        console.error('Error updating topic:', error);
      }
    }
  };

  const handleDeleteTopic = (topicId: string) => {
    const topic = schedule?.schedule.find(t => t.topicId === topicId);
    if (topic) {
      setTopicToDelete({ topicId, topicTitle: topic.topicTitle });
      setIsDeleteTopicDialogOpen(true);
    }
  };

  const handleDeleteTopicConfirm = async () => {
    if (topicToDelete && selectedSchoolSubjectId && selectedAcademicYearId) {
      try {
        await deleteMutation.mutateAsync({
          topicId: topicToDelete.topicId,
          schoolSubjectId: selectedSchoolSubjectId,
          academicYearId: selectedAcademicYearId,
        });
        setIsDeleteTopicDialogOpen(false);
        setTopicToDelete(null);
      } catch (error) {
        console.error('Error deleting topic:', error);
      }
    }
  };

  const isOverridden = schedule?.source === 'school';

  return (
    <TeacherLayout>
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-4xl font-bold">Teaching Schedule</h1>
              {isOverridden && (
                <Badge variant="default" className="bg-green-600">
                  School Override
                </Badge>
              )}
              {!isOverridden && schedule && (
                <Badge variant="outline">
                  Board Template
                </Badge>
              )}
            </div>
            <p className="mt-2 text-muted-foreground">
              {isOverridden 
                ? 'Manage your school-specific teaching schedule' 
                : 'View board template schedule. Override to customize for your school.'}
            </p>
          </div>
          {selectedSchoolSubjectId && selectedAcademicYearId && (
            <div className="flex gap-2">
              {isOverridden ? (
                <>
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
                  <Button variant="outline" onClick={handleRevert}>
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Revert to Board Template
                  </Button>
                </>
              ) : (
                <Button onClick={handleOverride}>
                  <Plus className="h-4 w-4 mr-2" />
                  Override Schedule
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
                  value={selectedSchoolSubjectId || ''}
                  onValueChange={(value) => {
                    setSelectedSchoolSubjectId(value || undefined);
                    setSelectedAcademicYearId(undefined); // Reset academic year when subject changes
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.length === 0 ? (
                      <SelectItem value="__no_subjects__" disabled>
                        {isLoadingSubjects ? 'Loading subjects...' : 'No subjects assigned to you'}
                      </SelectItem>
                    ) : (
                      subjects.map((subject) => (
                        <SelectItem key={subject.id} value={subject.id}>
                          {subject.subjectName}
                          {subject.grade && ` (Grade ${subject.grade})`}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              )}
            </div>
            {selectedSchoolSubjectId && academicYear && (
              <div>
                <label className="text-sm font-medium mb-2 block">Academic Year</label>
                <div className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm items-center">
                  {academicYear.name} ({new Date(academicYear.startDate).toLocaleDateString()} - {new Date(academicYear.endDate).toLocaleDateString()})
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Academic year is automatically selected based on your school's calendar
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Teaching Schedule View */}
      {selectedSchoolSubjectId && selectedAcademicYearId ? (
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
              <h3 className="text-lg font-semibold mb-2">No teaching schedule available</h3>
              <p className="text-muted-foreground mb-4">
                {isOverridden 
                  ? 'No school override exists. The board template will be used.' 
                  : 'No board template schedule exists. Please contact platform teacher.'}
              </p>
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
                <SchoolTeachingScheduleCalendar
                  schedule={schedule}
                  academicYearStartDate={academicYear.startDate}
                  academicYearEndDate={academicYear.endDate}
                  onUpdateTopic={isOverridden ? handleUpdateTopic : undefined}
                />
              ) : (
                <Card>
                  <CardContent className="p-12">
                    <Skeleton className="h-64 w-full" />
                  </CardContent>
                </Card>
              )
            ) : (
              <SchoolTeachingScheduleList
                schedule={schedule}
                onUpdateTopic={isOverridden ? handleUpdateTopic : undefined}
                onAddTopic={isOverridden ? () => setIsAddTopicDialogOpen(true) : undefined}
                onDeleteTopic={isOverridden ? handleDeleteTopic : undefined}
              />
            )}

            {/* Validation Warnings/Errors */}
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
              Please select a subject and academic year to view or override teaching schedules
            </p>
          </CardContent>
        </Card>
      )}

      {/* Override Confirmation Dialog */}
      <AlertDialog open={isOverrideDialogOpen} onOpenChange={setIsOverrideDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Override Teaching Schedule</AlertDialogTitle>
            <AlertDialogDescription>
              This will create a copy of the board teaching schedule in your school tables. You can then customize it for your school's specific needs.
              <br /><br />
              What will be copied:
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>All topic schedules</li>
                <li>All scheduled dates</li>
              </ul>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleOverrideConfirm}
              disabled={!boardSubjectId || !selectedSchoolSubjectId || !selectedAcademicYearId || !user?.id}
            >
              Override
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Revert Confirmation Dialog */}
      <AlertDialog open={isRevertDialogOpen} onOpenChange={setIsRevertDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revert to Board Template</AlertDialogTitle>
            <AlertDialogDescription>
              This will delete your school override and revert to using the board template. All your customizations will be lost.
              <br /><br />
              <strong>This action cannot be undone.</strong>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleRevertConfirm}
              className="bg-red-600 hover:bg-red-700"
            >
              Revert
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Add Topic Dialog */}
      {selectedSchoolSubjectId && selectedAcademicYearId && schedule && (
        <AddTopicToSchoolScheduleDialog
          open={isAddTopicDialogOpen}
          onOpenChange={setIsAddTopicDialogOpen}
          schoolSubjectId={selectedSchoolSubjectId}
          academicYearId={selectedAcademicYearId}
          existingSchedule={schedule}
          onSuccess={() => {
            // Schedule will be automatically refetched via React Query invalidation
          }}
        />
      )}

      {/* Delete Topic Confirmation Dialog */}
      <AlertDialog open={isDeleteTopicDialogOpen} onOpenChange={setIsDeleteTopicDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Topic from Schedule</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove <strong>{topicToDelete?.topicTitle}</strong> from the teaching schedule? 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setTopicToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteTopicConfirm}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </TeacherLayout>
  );
}
