import React, { useState, useEffect } from 'react';
import { SchoolAdminLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Calendar, RotateCcw, Plus, Edit, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { 
  useAcademicCalendarForSchool, 
  useOverrideAcademicCalendarForSchool, 
  useRevertToBoardAcademicCalendar,
  useUpdateSchoolAcademicYear,
  useSchoolExamSchedules,
  useCreateSchoolExamSchedule,
  useUpdateSchoolExamSchedule,
  useDeleteSchoolExamSchedule,
  useSchoolHolidays,
  useCreateSchoolHoliday,
  useUpdateSchoolHoliday,
  useDeleteSchoolHoliday,
} from '@/hooks/useSchoolAcademicCalendar';
import { useAuth } from '@/hooks/useAuth';
import { schoolRepository } from '@/repositories/implementations/SchoolRepositoryImpl';
import { UIAcademicYear, UIAcademicCalendarSchedule, UIHoliday } from '@/lib/types/uiModels';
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
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { EditSchoolAcademicYearDialog } from '@/components/school-admin/EditSchoolAcademicYearDialog';
import { SchoolExamScheduleDialog } from '@/components/school-admin/SchoolExamScheduleDialog';
import { SchoolHolidayDialog } from '@/components/school-admin/SchoolHolidayDialog';
import { SubjectExamDialog } from '@/components/school-admin/SubjectExamDialog';
import { getAcademicCalendarForSchool } from '@/services/academicCalendarService';
import { useSubjectExamsForSchedule, useDeleteSubjectExam } from '@/hooks/useSubjectExam';
import { UISubjectExam } from '@/lib/types/uiModels';

// Component for displaying exam schedule with its subject exams
function ExamScheduleWithSubjects({
  schedule,
  isOverridden,
  schoolGradeId,
  onEditSchedule,
  onDeleteSchedule,
  onAddSubjectExam,
  onEditSubjectExam,
  onDeleteSubjectExam,
}: {
  schedule: UIAcademicCalendarSchedule;
  isOverridden: boolean;
  schoolGradeId: string;
  onEditSchedule: () => void;
  onDeleteSchedule: () => void;
  onAddSubjectExam: () => void;
  onEditSubjectExam: (exam: UISubjectExam) => void;
  onDeleteSubjectExam: (exam: UISubjectExam) => void;
}) {
  const { subjectExams, isLoading } = useSubjectExamsForSchedule(schedule.id);
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="border rounded-lg p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex-1">
          <p className="text-sm font-medium">{schedule.examName}</p>
          <p className="text-xs text-muted-foreground">
            {new Date(schedule.startDate).toLocaleDateString()} - {new Date(schedule.endDate).toLocaleDateString()}
          </p>
        </div>
        {isOverridden && schedule.source === 'school' && (
          <div className="flex gap-1">
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-6 w-6"
              onClick={onEditSchedule}
            >
              <Edit className="h-3 w-3" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-6 w-6 text-destructive"
              onClick={onDeleteSchedule}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        )}
      </div>
      
      {/* Subject Exams Section */}
      <div className="mt-3 border-t pt-3">
        <div className="flex items-center justify-between mb-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="h-auto p-0"
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 mr-1" />
            ) : (
              <ChevronRight className="h-4 w-4 mr-1" />
            )}
            <span className="text-xs font-medium">
              Subject Exams ({subjectExams.length})
            </span>
          </Button>
          {isOverridden && schedule.source === 'school' && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={onAddSubjectExam}
            >
              <Plus className="h-3 w-3 mr-1" />
              Add Subject
            </Button>
          )}
        </div>
        
        {isExpanded && (
          <div className="mt-2 space-y-2">
            {isLoading ? (
              <Skeleton className="h-12 w-full" />
            ) : subjectExams.length === 0 ? (
              <p className="text-xs text-muted-foreground py-2">
                No subject exams added yet.
              </p>
            ) : (
              subjectExams.map((exam) => (
                <div key={exam.id} className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                  <div>
                    <p className="font-medium">{exam.subjectName}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(exam.date).toLocaleDateString()}
                    </p>
                  </div>
                  {isOverridden && schedule.source === 'school' && (
                    <div className="flex gap-1">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-5 w-5"
                        onClick={() => onEditSubjectExam(exam)}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-5 w-5 text-destructive"
                        onClick={() => onDeleteSubjectExam(exam)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SchoolAcademicCalendarPage() {
  const { profile } = useAuth();
  const [selectedGrade, setSelectedGrade] = useState<number | undefined>(undefined);
  const [schoolGrades, setSchoolGrades] = useState<Array<{ id: string; grade: number; boardGradeId: string | null }>>([]);
  const [schoolGradeId, setSchoolGradeId] = useState<string | undefined>(undefined);
  const [isLoadingGrades, setIsLoadingGrades] = useState(true);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['exams', 'holidays']));
  
  const [isOverrideDialogOpen, setIsOverrideDialogOpen] = useState(false);
  const [isRevertDialogOpen, setIsRevertDialogOpen] = useState(false);
  const [editingAcademicYear, setEditingAcademicYear] = useState<UIAcademicYear | null>(null);
  const [boardAcademicYearId, setBoardAcademicYearId] = useState<string | null>(null);
  
  // Exam Schedule dialog state
  const [isExamScheduleDialogOpen, setIsExamScheduleDialogOpen] = useState(false);
  const [editingExamSchedule, setEditingExamSchedule] = useState<UIAcademicCalendarSchedule | null>(null);
  const [examScheduleToDelete, setExamScheduleToDelete] = useState<UIAcademicCalendarSchedule | null>(null);
  const [isDeleteExamScheduleDialogOpen, setIsDeleteExamScheduleDialogOpen] = useState(false);
  
  // Holiday dialog state
  const [isHolidayDialogOpen, setIsHolidayDialogOpen] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<UIHoliday | null>(null);
  const [holidayToDelete, setHolidayToDelete] = useState<UIHoliday | null>(null);
  const [isDeleteHolidayDialogOpen, setIsDeleteHolidayDialogOpen] = useState(false);
  
  // Subject Exam dialog state
  const [isSubjectExamDialogOpen, setIsSubjectExamDialogOpen] = useState(false);
  const [editingSubjectExam, setEditingSubjectExam] = useState<UISubjectExam | null>(null);
  const [selectedExamScheduleForSubjectExam, setSelectedExamScheduleForSubjectExam] = useState<UIAcademicCalendarSchedule | null>(null);
  const [subjectExamToDelete, setSubjectExamToDelete] = useState<UISubjectExam | null>(null);
  const [isDeleteSubjectExamDialogOpen, setIsDeleteSubjectExamDialogOpen] = useState(false);

  // Get all school grades for the school
  useEffect(() => {
    const fetchSchoolGrades = async () => {
      if (profile?.school_id) {
        setIsLoadingGrades(true);
        try {
          const grades = await schoolRepository.getSchoolGrades(profile.school_id);
          const gradesList = grades
            .filter(g => g.status === 'active')
            .map(g => ({ id: g.id, grade: g.grade, boardGradeId: g.board_grade_id }));
          setSchoolGrades(gradesList);
          
          // If only one grade, auto-select it
          if (gradesList.length === 1) {
            setSelectedGrade(gradesList[0].grade);
            setSchoolGradeId(gradesList[0].id);
          }
        } catch (error) {
          console.error('Error fetching school grades:', error);
        } finally {
          setIsLoadingGrades(false);
        }
      }
    };
    fetchSchoolGrades();
  }, [profile?.school_id]);

  // Update schoolGradeId when grade selection changes
  useEffect(() => {
    if (selectedGrade !== undefined) {
      const schoolGrade = schoolGrades.find(g => g.grade === selectedGrade);
      if (schoolGrade) {
        setSchoolGradeId(schoolGrade.id);
      } else {
        setSchoolGradeId(undefined);
      }
    } else {
      setSchoolGradeId(undefined);
    }
  }, [selectedGrade, schoolGrades]);

  const { 
    academicYear, 
    isLoading, 
    error,
    refetch
  } = useAcademicCalendarForSchool(schoolGradeId);

  const overrideMutation = useOverrideAcademicCalendarForSchool();
  const revertMutation = useRevertToBoardAcademicCalendar();
  const deleteExamMutation = useDeleteSchoolExamSchedule();
  const deleteHolidayMutation = useDeleteSchoolHoliday();

  // Get exam schedules and holidays
  const { 
    examSchedules, 
    isLoading: isLoadingExams 
  } = useSchoolExamSchedules(schoolGradeId, academicYear?.id);
  
  const { 
    holidays, 
    isLoading: isLoadingHolidays 
  } = useSchoolHolidays(schoolGradeId, academicYear?.id);

  // Get board academic year ID for override
  useEffect(() => {
    const fetchBoardAcademicYearId = async () => {
      if (schoolGradeId) {
        try {
          const schoolGrade = schoolGrades.find(g => g.id === schoolGradeId);
          if (!schoolGrade?.boardGradeId) {
            setBoardAcademicYearId(null);
            return;
          }

          // Get board academic years for this board-grade
          const { getAcademicYearsByBoardGrade } = await import('@/services/academicCalendarService');
          const boardYears = await getAcademicYearsByBoardGrade(schoolGrade.boardGradeId);
          
          if (boardYears.length > 0) {
            // If we have a school override, get the board year ID from the override record
            if (academicYear?.source === 'school') {
              // Get the school academic year to find the board reference
              const { schoolAcademicCalendarRepository } = await import('@/repositories/implementations/SchoolAcademicCalendarRepositoryImpl');
              const schoolYear = await schoolAcademicCalendarRepository.getAcademicYearById(academicYear.id);
              if (schoolYear && 'board_grade_academic_year_id' in schoolYear && schoolYear.board_grade_academic_year_id) {
                setBoardAcademicYearId(schoolYear.board_grade_academic_year_id);
              } else {
                // Fallback to first board year
                setBoardAcademicYearId(boardYears[0].id);
              }
            } else {
              // If showing board template, use its ID for override
              setBoardAcademicYearId(academicYear?.id || boardYears[0].id);
            }
          } else {
            setBoardAcademicYearId(null);
          }
        } catch (error) {
          console.error('Error fetching board academic year:', error);
          setBoardAcademicYearId(null);
        }
      } else {
        setBoardAcademicYearId(null);
      }
    };
    fetchBoardAcademicYearId();
  }, [schoolGradeId, academicYear, schoolGrades]);

  const handleOverride = () => {
    setIsOverrideDialogOpen(true);
  };

  const handleRevert = () => {
    if (academicYear && academicYear.source === 'school') {
      setIsRevertDialogOpen(true);
    }
  };

  const handleRevertConfirm = async () => {
    if (academicYear && schoolGradeId) {
      try {
        await revertMutation.mutateAsync({
          schoolGradeId,
          academicYearId: academicYear.id,
        });
        setIsRevertDialogOpen(false);
      } catch (error) {
        console.error('Error reverting to board calendar:', error);
      }
    }
  };

  const handleOverrideConfirm = async () => {
    if (boardAcademicYearId && schoolGradeId) {
      try {
        await overrideMutation.mutateAsync({
          boardAcademicYearId,
          schoolGradeId,
        });
        setIsOverrideDialogOpen(false);
        // Refetch the academic calendar to show the school override
        refetch();
      } catch (error) {
        console.error('Error overriding academic calendar:', error);
      }
    }
  };

  // Exam Schedule handlers
  const handleAddExamSchedule = () => {
    setEditingExamSchedule(null);
    setIsExamScheduleDialogOpen(true);
  };

  const handleEditExamSchedule = (schedule: UIAcademicCalendarSchedule) => {
    setEditingExamSchedule(schedule);
    setIsExamScheduleDialogOpen(true);
  };

  const handleDeleteExamSchedule = (schedule: UIAcademicCalendarSchedule) => {
    setExamScheduleToDelete(schedule);
    setIsDeleteExamScheduleDialogOpen(true);
  };

  const handleDeleteExamScheduleConfirm = async () => {
    if (examScheduleToDelete) {
      try {
        await deleteExamMutation.mutateAsync(examScheduleToDelete.id);
        setIsDeleteExamScheduleDialogOpen(false);
        setExamScheduleToDelete(null);
      } catch (error) {
        console.error('Error deleting exam schedule:', error);
      }
    }
  };

  // Holiday handlers
  const handleAddHoliday = () => {
    setEditingHoliday(null);
    setIsHolidayDialogOpen(true);
  };

  const handleEditHoliday = (holiday: UIHoliday) => {
    setEditingHoliday(holiday);
    setIsHolidayDialogOpen(true);
  };

  const handleDeleteHoliday = (holiday: UIHoliday) => {
    setHolidayToDelete(holiday);
    setIsDeleteHolidayDialogOpen(true);
  };

  const handleDeleteHolidayConfirm = async () => {
    if (holidayToDelete) {
      try {
        await deleteHolidayMutation.mutateAsync(holidayToDelete.id);
        setIsDeleteHolidayDialogOpen(false);
        setHolidayToDelete(null);
      } catch (error) {
        console.error('Error deleting holiday:', error);
      }
    }
  };

  // Subject Exam handlers
  const deleteSubjectExamMutation = useDeleteSubjectExam();
  
  const handleDeleteSubjectExamConfirm = async () => {
    if (subjectExamToDelete) {
      try {
        await deleteSubjectExamMutation.mutateAsync(subjectExamToDelete.id);
        setIsDeleteSubjectExamDialogOpen(false);
        setSubjectExamToDelete(null);
      } catch (error) {
        console.error('Error deleting subject exam:', error);
      }
    }
  };

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const isOverridden = academicYear?.source === 'school';

  return (
    <SchoolAdminLayout>
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">Academic Calendar</h1>
            <p className="mt-2 text-muted-foreground">
              Select a grade to view and manage the academic calendar
            </p>
          </div>
        </div>
      </div>

      {/* Grade Selection */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Select Grade</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoadingGrades ? (
            <Skeleton className="h-10 w-full" />
          ) : schoolGrades.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No active grades found for your school. Please contact platform admin.
            </p>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="grade-select">Grade</Label>
              <Select
                value={selectedGrade?.toString() || ''}
                onValueChange={(value) => setSelectedGrade(value ? parseInt(value) : undefined)}
              >
                <SelectTrigger id="grade-select">
                  <SelectValue placeholder="Select a grade" />
                </SelectTrigger>
                <SelectContent>
                  {schoolGrades.map((schoolGrade) => (
                    <SelectItem key={schoolGrade.id} value={schoolGrade.grade.toString()}>
                      Grade {schoolGrade.grade}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Academic Calendar Content - Only show when grade is selected */}
      {selectedGrade && schoolGradeId ? (
        <>
          {isLoading ? (
            <Card>
              <CardContent className="p-12">
                <Skeleton className="h-64 w-full" />
              </CardContent>
            </Card>
          ) : error ? (
            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  <p className="text-red-600 mb-4">Error loading calendar: {error.message}</p>
                  <Button onClick={() => refetch()}>Retry</Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="mb-8">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-2xl font-semibold">Grade {selectedGrade} Academic Calendar</h2>
                      {isOverridden && (
                        <Badge variant="default" className="bg-green-600">
                          School Override
                        </Badge>
                      )}
                      {!isOverridden && academicYear && (
                        <Badge variant="outline">
                          Board Template
                        </Badge>
                      )}
                    </div>
                    <p className="mt-2 text-muted-foreground">
                      {isOverridden 
                        ? 'Manage your school-specific academic calendar' 
                        : 'View board template calendar. Override to customize for your school.'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {isOverridden ? (
                      <>
                        <Button variant="outline" onClick={handleRevert}>
                          <RotateCcw className="h-4 w-4 mr-2" />
                          Revert to Board Template
                        </Button>
                        <Button onClick={() => setEditingAcademicYear(academicYear)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit Calendar
                        </Button>
                      </>
                    ) : (
                      <Button onClick={handleOverride} disabled={!boardAcademicYearId}>
                        <Plus className="h-4 w-4 mr-2" />
                        Override Calendar
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              {academicYear ? (
                <div className="space-y-4">
                  {/* Academic Year Details */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Academic Year: {academicYear.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Start Date</p>
                          <p className="text-lg font-medium">{new Date(academicYear.startDate).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">End Date</p>
                          <p className="text-lg font-medium">{new Date(academicYear.endDate).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Exam Schedules */}
                  <Card>
                    <Collapsible open={expandedSections.has('exams')} onOpenChange={() => toggleSection('exams')}>
                      <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {expandedSections.has('exams') ? (
                                <ChevronDown className="h-5 w-5 text-muted-foreground" />
                              ) : (
                                <ChevronRight className="h-5 w-5 text-muted-foreground" />
                              )}
                              <CardTitle>Exam Schedules</CardTitle>
                            </div>
                            {isOverridden && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAddExamSchedule();
                                }}
                              >
                                <Plus className="h-3 w-3 mr-1" />
                                Add Exam
                              </Button>
                            )}
                          </div>
                        </CardHeader>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <CardContent className="pt-0">
                          {isLoadingExams ? (
                            <Skeleton className="h-16 w-full" />
                          ) : examSchedules.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                              {isOverridden 
                                ? 'No exam schedules. Add one to get started.' 
                                : 'No exam schedules from board template.'}
                            </p>
                          ) : (
                            <div className="space-y-4">
                              {examSchedules.map((schedule) => (
                                <ExamScheduleWithSubjects
                                  key={schedule.id}
                                  schedule={schedule}
                                  isOverridden={isOverridden}
                                  schoolGradeId={schoolGradeId || ''}
                                  onEditSchedule={() => handleEditExamSchedule(schedule)}
                                  onDeleteSchedule={() => handleDeleteExamSchedule(schedule)}
                                  onAddSubjectExam={() => {
                                    setSelectedExamScheduleForSubjectExam(schedule);
                                    setEditingSubjectExam(null);
                                    setIsSubjectExamDialogOpen(true);
                                  }}
                                  onEditSubjectExam={(exam) => {
                                    setSelectedExamScheduleForSubjectExam(schedule);
                                    setEditingSubjectExam(exam);
                                    setIsSubjectExamDialogOpen(true);
                                  }}
                                  onDeleteSubjectExam={(exam) => {
                                    setSubjectExamToDelete(exam);
                                    setIsDeleteSubjectExamDialogOpen(true);
                                  }}
                                />
                              ))}
                            </div>
                          )}
                        </CardContent>
                      </CollapsibleContent>
                    </Collapsible>
                  </Card>

                  {/* Holidays */}
                  <Card>
                    <Collapsible open={expandedSections.has('holidays')} onOpenChange={() => toggleSection('holidays')}>
                      <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {expandedSections.has('holidays') ? (
                                <ChevronDown className="h-5 w-5 text-muted-foreground" />
                              ) : (
                                <ChevronRight className="h-5 w-5 text-muted-foreground" />
                              )}
                              <CardTitle>Holidays</CardTitle>
                            </div>
                            {isOverridden && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAddHoliday();
                                }}
                              >
                                <Plus className="h-3 w-3 mr-1" />
                                Add Holiday
                              </Button>
                            )}
                          </div>
                        </CardHeader>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <CardContent className="pt-0">
                          {isLoadingHolidays ? (
                            <Skeleton className="h-16 w-full" />
                          ) : holidays.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                              {isOverridden 
                                ? 'No holidays. Add one to get started.' 
                                : 'No holidays from board template.'}
                            </p>
                          ) : (
                            <div className="space-y-2">
                              {holidays.map((holiday) => (
                                <div key={holiday.id} className="flex items-center justify-between p-2 border rounded">
                                  <div>
                                    <p className="text-sm font-medium">{holiday.name}</p>
                                    <p className="text-xs text-muted-foreground">
                                      {new Date(holiday.startDate).toLocaleDateString()} - {new Date(holiday.endDate).toLocaleDateString()}
                                    </p>
                                  </div>
                                  {isOverridden && holiday.source === 'school' && (
                                    <div className="flex gap-1">
                                      <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        className="h-6 w-6"
                                        onClick={() => handleEditHoliday(holiday)}
                                      >
                                        <Edit className="h-3 w-3" />
                                      </Button>
                                      <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        className="h-6 w-6 text-destructive"
                                        onClick={() => handleDeleteHoliday(holiday)}
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </CardContent>
                      </CollapsibleContent>
                    </Collapsible>
                  </Card>
                </div>
              ) : (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">No academic calendar available</h3>
                    <p className="text-muted-foreground mb-4">
                      Please contact platform admin to set up academic calendar for this board-grade
                    </p>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Select a Grade</h3>
            <p className="text-muted-foreground mb-4">
              Please select a grade above to view and manage the academic calendar
            </p>
          </CardContent>
        </Card>
      )}

      {/* Override Confirmation Dialog */}
      <AlertDialog open={isOverrideDialogOpen} onOpenChange={setIsOverrideDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Override Academic Calendar</AlertDialogTitle>
            <AlertDialogDescription>
              This will create a copy of the board calendar in your school tables. You can then customize it for your school's specific needs.
              <br /><br />
              What will be copied:
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Academic year details</li>
                <li>All exam schedules</li>
                <li>All holidays</li>
              </ul>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleOverrideConfirm}
              disabled={!boardAcademicYearId || !schoolGradeId}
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

      {/* Edit Academic Year Dialog */}
      {editingAcademicYear && schoolGradeId && (
        <EditSchoolAcademicYearDialog
          open={!!editingAcademicYear}
          onOpenChange={(open) => {
            if (!open) setEditingAcademicYear(null);
          }}
          academicYear={editingAcademicYear}
          schoolGradeId={schoolGradeId}
        />
      )}

      {/* Exam Schedule Dialog */}
      {academicYear && schoolGradeId && (
        <SchoolExamScheduleDialog
          open={isExamScheduleDialogOpen}
          onOpenChange={(open) => {
            if (!open) {
              setIsExamScheduleDialogOpen(false);
              setEditingExamSchedule(null);
            }
          }}
          academicYearId={academicYear.id}
          schoolGradeId={schoolGradeId}
          examSchedule={editingExamSchedule || undefined}
        />
      )}

      {/* Delete Exam Schedule Confirmation Dialog */}
      <AlertDialog open={isDeleteExamScheduleDialogOpen} onOpenChange={setIsDeleteExamScheduleDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Exam Schedule</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the exam schedule <strong>{examScheduleToDelete?.examName}</strong>? 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setExamScheduleToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteExamScheduleConfirm}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Holiday Dialog */}
      {academicYear && schoolGradeId && (
        <SchoolHolidayDialog
          open={isHolidayDialogOpen}
          onOpenChange={(open) => {
            if (!open) {
              setIsHolidayDialogOpen(false);
              setEditingHoliday(null);
            }
          }}
          academicYearId={academicYear.id}
          schoolGradeId={schoolGradeId}
          holiday={editingHoliday || undefined}
        />
      )}

      {/* Delete Holiday Confirmation Dialog */}
      <AlertDialog open={isDeleteHolidayDialogOpen} onOpenChange={setIsDeleteHolidayDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Holiday</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the holiday <strong>{holidayToDelete?.name}</strong>? 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setHolidayToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteHolidayConfirm}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Subject Exam Dialog */}
      {selectedExamScheduleForSubjectExam && schoolGradeId && (
        <SubjectExamDialog
          open={isSubjectExamDialogOpen}
          onOpenChange={(open) => {
            if (!open) {
              setIsSubjectExamDialogOpen(false);
              setEditingSubjectExam(null);
              setSelectedExamScheduleForSubjectExam(null);
            }
          }}
          examScheduleId={selectedExamScheduleForSubjectExam.id}
          examScheduleStartDate={selectedExamScheduleForSubjectExam.startDate}
          examScheduleEndDate={selectedExamScheduleForSubjectExam.endDate}
          schoolGradeId={schoolGradeId}
          subjectExam={editingSubjectExam || undefined}
        />
      )}

      {/* Delete Subject Exam Confirmation Dialog */}
      <AlertDialog open={isDeleteSubjectExamDialogOpen} onOpenChange={setIsDeleteSubjectExamDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Subject Exam</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the exam for <strong>{subjectExamToDelete?.subjectName}</strong> on{' '}
              <strong>{subjectExamToDelete ? new Date(subjectExamToDelete.date).toLocaleDateString() : ''}</strong>? 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setSubjectExamToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteSubjectExamConfirm}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SchoolAdminLayout>
  );
}
