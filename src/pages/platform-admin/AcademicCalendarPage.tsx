import React, { useState } from 'react';
import { PlatformAdminLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Edit, Trash2, Copy, Calendar, Building2, GraduationCap, ChevronDown, ChevronRight } from 'lucide-react';
import { useBoardManagement } from '@/hooks/useBoardManagement';
import { useAcademicCalendarManagement, useAcademicYearsByBoardGrade, useAcademicYearManagement, useCopyAcademicYear, useHolidaysByAcademicYear, useExamSchedulesByAcademicYear } from '@/hooks/useAcademicCalendarManagement';
import { deleteHoliday } from '@/services/academicCalendarService';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { BoardsWithGradesAndSubjects } from '@/lib/types/uiModels';
import { UIAcademicYear, UIHoliday, UIAcademicCalendarSchedule } from '@/lib/types/uiModels';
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
import { CreateAcademicYearDialog } from '@/components/platform-admin/CreateAcademicYearDialog';
import { CopyAcademicYearDialog } from '@/components/platform-admin/CopyAcademicYearDialog';
import { EditAcademicYearDialog } from '@/components/platform-admin/EditAcademicYearDialog';
import { ExamScheduleDialog } from '@/components/platform-admin/ExamScheduleDialog';
import { HolidayDialog } from '@/components/platform-admin/HolidayDialog';

export default function AcademicCalendarPage() {
  const [selectedBoardGradeId, setSelectedBoardGradeId] = useState<string | undefined>(undefined);
  const [expandedAcademicYears, setExpandedAcademicYears] = useState<Set<string>>(new Set());
  const [isCreateAcademicYearDialogOpen, setIsCreateAcademicYearDialogOpen] = useState(false);
  const [isCopyAcademicYearDialogOpen, setIsCopyAcademicYearDialogOpen] = useState(false);
  const [sourceAcademicYearForCopy, setSourceAcademicYearForCopy] = useState<UIAcademicYear | null>(null);
  const [editingAcademicYear, setEditingAcademicYear] = useState<UIAcademicYear | null>(null);
  const [academicYearToDelete, setAcademicYearToDelete] = useState<UIAcademicYear | null>(null);
  const [isDeleteAcademicYearDialogOpen, setIsDeleteAcademicYearDialogOpen] = useState(false);
  
  // Exam Schedule dialog state
  const [isExamScheduleDialogOpen, setIsExamScheduleDialogOpen] = useState(false);
  const [editingExamSchedule, setEditingExamSchedule] = useState<UIAcademicCalendarSchedule | null>(null);
  const [examScheduleAcademicYear, setExamScheduleAcademicYear] = useState<UIAcademicYear | null>(null);
  const [examScheduleToDelete, setExamScheduleToDelete] = useState<UIAcademicCalendarSchedule | null>(null);
  const [examScheduleAcademicYearId, setExamScheduleAcademicYearId] = useState<string | null>(null);
  const [isDeleteExamScheduleDialogOpen, setIsDeleteExamScheduleDialogOpen] = useState(false);
  
  // Holiday dialog state
  const [isHolidayDialogOpen, setIsHolidayDialogOpen] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<UIHoliday | null>(null);
  const [holidayAcademicYear, setHolidayAcademicYear] = useState<UIAcademicYear | null>(null);
  const [holidayToDelete, setHolidayToDelete] = useState<UIHoliday | null>(null);
  const [isDeleteHolidayDialogOpen, setIsDeleteHolidayDialogOpen] = useState(false);
  
  const { 
    boards, 
    isLoadingBoards, 
    boardsError
  } = useBoardManagement();

  const { 
    academicYears, 
    isLoading: isLoadingAcademicYears,
    error: academicYearsError,
    refetch: refetchAcademicYears
  } = useAcademicYearsByBoardGrade(selectedBoardGradeId);

  const {
    createMutation: createAcademicYearMutation,
    updateMutation: updateAcademicYearMutation,
    deleteMutation: deleteAcademicYearMutation,
  } = useAcademicYearManagement();

  const copyAcademicYearMutation = useCopyAcademicYear();
  const { deleteScheduleMutation } = useAcademicCalendarManagement();
  const queryClient = useQueryClient();

  const toggleAcademicYear = (yearId: string) => {
    const newExpanded = new Set(expandedAcademicYears);
    if (newExpanded.has(yearId)) {
      newExpanded.delete(yearId);
    } else {
      newExpanded.add(yearId);
    }
    setExpandedAcademicYears(newExpanded);
  };

  const handleDeleteAcademicYear = (year: UIAcademicYear) => {
    setAcademicYearToDelete(year);
    setIsDeleteAcademicYearDialogOpen(true);
  };

  const handleDeleteAcademicYearConfirm = async () => {
    if (academicYearToDelete) {
      try {
        await deleteAcademicYearMutation.mutateAsync(academicYearToDelete.id);
        setIsDeleteAcademicYearDialogOpen(false);
        setAcademicYearToDelete(null);
      } catch (error) {
        console.error('Error deleting academic year:', error);
      }
    }
  };

  // Exam Schedule handlers
  const handleAddExamSchedule = (academicYear: UIAcademicYear) => {
    setExamScheduleAcademicYear(academicYear);
    setEditingExamSchedule(null);
    setIsExamScheduleDialogOpen(true);
  };

  const handleEditExamSchedule = (schedule: UIAcademicCalendarSchedule, academicYear: UIAcademicYear) => {
    setExamScheduleAcademicYear(academicYear);
    setEditingExamSchedule(schedule);
    setIsExamScheduleDialogOpen(true);
  };

  const handleDeleteExamSchedule = (schedule: UIAcademicCalendarSchedule, academicYearId: string) => {
    setExamScheduleToDelete(schedule);
    setExamScheduleAcademicYearId(academicYearId);
    setIsDeleteExamScheduleDialogOpen(true);
  };

  const handleDeleteExamScheduleConfirm = async () => {
    if (examScheduleToDelete) {
      try {
        await deleteScheduleMutation.mutateAsync(examScheduleToDelete.id);
        // Invalidate the specific academic year query
        if (examScheduleAcademicYearId) {
          queryClient.invalidateQueries({ queryKey: ['exam-schedules-by-academic-year', examScheduleAcademicYearId] });
        }
        setIsDeleteExamScheduleDialogOpen(false);
        setExamScheduleToDelete(null);
        setExamScheduleAcademicYearId(null);
      } catch (error) {
        console.error('Error deleting exam schedule:', error);
      }
    }
  };

  // Holiday handlers
  const handleAddHoliday = (academicYear: UIAcademicYear) => {
    setHolidayAcademicYear(academicYear);
    setEditingHoliday(null);
    setIsHolidayDialogOpen(true);
  };

  const handleEditHoliday = (holiday: UIHoliday, academicYear: UIAcademicYear) => {
    setHolidayAcademicYear(academicYear);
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
        await deleteHoliday(holidayToDelete.id);
        queryClient.invalidateQueries({ queryKey: ['holidays', holidayToDelete.academicYearId] });
        toast.success('Holiday deleted successfully');
        setIsDeleteHolidayDialogOpen(false);
        setHolidayToDelete(null);
      } catch (error: any) {
        console.error('Error deleting holiday:', error);
        toast.error(`Failed to delete holiday: ${error.message}`);
      }
    }
  };

  // Flatten all board grades for selection
  const allBoardGrades = boards.flatMap(board => 
    board.board_grades?.map(grade => ({
      id: grade.id,
      label: `${board.title} - Grade ${grade.grade}`,
      boardTitle: board.title,
      grade: grade.grade
    })) || []
  );

  if (isLoadingBoards) {
    return (
      <PlatformAdminLayout>
        <div className="mb-8">
          <Skeleton className="h-8 w-64 mb-4" />
          <Skeleton className="h-6 w-96" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-32 mb-2" />
                <Skeleton className="h-4 w-48" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-4 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
      </PlatformAdminLayout>
    );
  }

  if (boardsError) {
    return (
      <PlatformAdminLayout>
        <div className="mb-8">
          <h1 className="text-4xl font-bold">Academic Calendar</h1>
          <p className="mt-2 text-muted-foreground">
            Manage academic calendar templates for boards and grades
          </p>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-red-600 mb-4">Error loading boards: {boardsError.message}</p>
              <Button onClick={() => window.location.reload()}>Retry</Button>
            </div>
          </CardContent>
        </Card>
      </PlatformAdminLayout>
    );
  }

  return (
    <PlatformAdminLayout>
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">Academic Calendar</h1>
            <p className="mt-2 text-muted-foreground">
              Manage academic calendar templates for boards and grades
            </p>
          </div>
          {selectedBoardGradeId && (
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsCopyAcademicYearDialogOpen(true)}>
                <Copy className="h-4 w-4 mr-2" />
                Copy Academic Year
              </Button>
              <Button onClick={() => setIsCreateAcademicYearDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Academic Year
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Board Grade Filter */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Filter by Board and Grade</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              value={selectedBoardGradeId || ''}
              onChange={(e) => setSelectedBoardGradeId(e.target.value || undefined)}
            >
              <option value="">Select Board and Grade</option>
              {allBoardGrades.map((boardGrade) => (
                <option key={boardGrade.id} value={boardGrade.id}>
                  {boardGrade.label}
                </option>
              ))}
            </select>
            {selectedBoardGradeId && (
              <Button variant="outline" onClick={() => setSelectedBoardGradeId(undefined)}>
                Clear Filter
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Academic Years List */}
      {selectedBoardGradeId ? (
        isLoadingAcademicYears ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-48 mb-2" />
                  <Skeleton className="h-4 w-64" />
                </CardHeader>
              </Card>
            ))}
          </div>
        ) : academicYearsError ? (
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <p className="text-red-600 mb-4">Error loading academic years: {academicYearsError.message}</p>
                <Button onClick={() => refetchAcademicYears()}>Retry</Button>
              </div>
            </CardContent>
          </Card>
        ) : academicYears.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No academic years configured</h3>
              <p className="text-muted-foreground mb-4">
                Get started by creating your first academic year
              </p>
              <Button onClick={() => setIsCreateAcademicYearDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Academic Year
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {academicYears.map((year) => (
              <AcademicYearCard
                key={year.id}
                academicYear={year}
                isExpanded={expandedAcademicYears.has(year.id)}
                onToggle={() => toggleAcademicYear(year.id)}
                onEdit={() => setEditingAcademicYear(year)}
                onDelete={() => handleDeleteAcademicYear(year)}
                onCopy={() => {
                  setSourceAcademicYearForCopy(year);
                  setIsCopyAcademicYearDialogOpen(true);
                }}
                onAddExamSchedule={() => handleAddExamSchedule(year)}
                onEditExamSchedule={(schedule) => handleEditExamSchedule(schedule, year)}
                onDeleteExamSchedule={(schedule) => handleDeleteExamSchedule(schedule, year.id)}
                onAddHoliday={() => handleAddHoliday(year)}
                onEditHoliday={(holiday) => handleEditHoliday(holiday, year)}
                onDeleteHoliday={handleDeleteHoliday}
              />
            ))}
          </div>
        )
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Select a Board and Grade</h3>
            <p className="text-muted-foreground mb-4">
              Please select a board and grade from the filter above to view or create academic calendars
            </p>
          </CardContent>
        </Card>
      )}

      {/* Delete Academic Year Confirmation Dialog */}
      <AlertDialog open={isDeleteAcademicYearDialogOpen} onOpenChange={setIsDeleteAcademicYearDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Academic Year</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the academic year <strong>{academicYearToDelete?.name}</strong>? 
              This will also delete all associated exam schedules and holidays. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setAcademicYearToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteAcademicYearConfirm}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Create Academic Year Dialog */}
      <CreateAcademicYearDialog
        open={isCreateAcademicYearDialogOpen}
        onOpenChange={setIsCreateAcademicYearDialogOpen}
        boards={boards}
      />

      {/* Copy Academic Year Dialog */}
      <CopyAcademicYearDialog
        open={isCopyAcademicYearDialogOpen}
        onOpenChange={setIsCopyAcademicYearDialogOpen}
        sourceAcademicYear={sourceAcademicYearForCopy || undefined}
        boards={boards}
      />

      {/* Edit Academic Year Dialog */}
      {editingAcademicYear && (
        <EditAcademicYearDialog
          open={!!editingAcademicYear}
          onOpenChange={(open) => {
            if (!open) setEditingAcademicYear(null);
          }}
          academicYear={editingAcademicYear}
        />
      )}

      {/* Exam Schedule Dialog */}
      {examScheduleAcademicYear && (
        <ExamScheduleDialog
          open={isExamScheduleDialogOpen}
          onOpenChange={(open) => {
            if (!open) {
              setIsExamScheduleDialogOpen(false);
              setExamScheduleAcademicYear(null);
              setEditingExamSchedule(null);
            }
          }}
          academicYearId={examScheduleAcademicYear.id}
          boardGradeId={examScheduleAcademicYear.boardGradeId}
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
            <AlertDialogCancel onClick={() => {
              setExamScheduleToDelete(null);
              setExamScheduleAcademicYearId(null);
            }}>Cancel</AlertDialogCancel>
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
      {holidayAcademicYear && (
        <HolidayDialog
          open={isHolidayDialogOpen}
          onOpenChange={(open) => {
            if (!open) {
              setIsHolidayDialogOpen(false);
              setHolidayAcademicYear(null);
              setEditingHoliday(null);
            }
          }}
          academicYearId={holidayAcademicYear.id}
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
    </PlatformAdminLayout>
  );
}

// Academic Year Card Component
interface AcademicYearCardProps {
  academicYear: UIAcademicYear;
  isExpanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onCopy: () => void;
  onAddExamSchedule: () => void;
  onEditExamSchedule: (schedule: UIAcademicCalendarSchedule) => void;
  onDeleteExamSchedule: (schedule: UIAcademicCalendarSchedule, academicYearId: string) => void;
  onAddHoliday: () => void;
  onEditHoliday: (holiday: UIHoliday) => void;
  onDeleteHoliday: (holiday: UIHoliday) => void;
}

function AcademicYearCard({ 
  academicYear, 
  isExpanded, 
  onToggle, 
  onEdit, 
  onDelete, 
  onCopy,
  onAddExamSchedule,
  onEditExamSchedule,
  onDeleteExamSchedule,
  onAddHoliday,
  onEditHoliday,
  onDeleteHoliday
}: AcademicYearCardProps) {
  // Get exam schedules for this academic year
  const { 
    schedules: yearSchedules, 
    isLoading: isLoadingSchedules,
  } = useExamSchedulesByAcademicYear(isExpanded ? academicYear.id : undefined);

  const { 
    holidays, 
    isLoading: isLoadingHolidays,
  } = useHolidaysByAcademicYear(isExpanded ? academicYear.id : undefined);

  return (
    <Card className="hover:shadow-md transition-shadow">
      <Collapsible open={isExpanded} onOpenChange={onToggle}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2 flex-1">
                {isExpanded ? (
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                )}
                <div className="flex-1">
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    {academicYear.name}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    {academicYear.boardTitle} - Grade {academicYear.grade}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(academicYear.startDate).toLocaleDateString()} - {new Date(academicYear.endDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCopy();
                  }}
                  className="h-8 w-8"
                  title="Copy Academic Year"
                >
                  <Copy className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit();
                  }}
                  className="h-8 w-8"
                  title="Edit Academic Year"
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete();
                  }}
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  title="Delete Academic Year"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-0">
            <div className="space-y-4">
              {/* Exam Schedules Section */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-semibold">Exam Schedules</h4>
                  <Button variant="outline" size="sm" onClick={onAddExamSchedule}>
                    <Plus className="h-3 w-3 mr-1" />
                    Add Exam
                  </Button>
                </div>
                {isLoadingSchedules ? (
                  <Skeleton className="h-16 w-full" />
                ) : yearSchedules.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No exam schedules</p>
                ) : (
                  <div className="space-y-2">
                    {yearSchedules.map((schedule) => (
                      <div key={schedule.id} className="flex items-center justify-between p-2 border rounded">
                        <div>
                          <p className="text-sm font-medium">{schedule.examName}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(schedule.startDate).toLocaleDateString()} - {new Date(schedule.endDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6"
                            onClick={() => onEditExamSchedule(schedule)}
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6 text-destructive"
                            onClick={() => onDeleteExamSchedule(schedule, academicYear.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Holidays Section */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-semibold">Holidays</h4>
                  <Button variant="outline" size="sm" onClick={onAddHoliday}>
                    <Plus className="h-3 w-3 mr-1" />
                    Add Holiday
                  </Button>
                </div>
                {isLoadingHolidays ? (
                  <Skeleton className="h-16 w-full" />
                ) : holidays.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No holidays</p>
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
                        <div className="flex gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6"
                            onClick={() => onEditHoliday(holiday)}
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6 text-destructive"
                            onClick={() => onDeleteHoliday(holiday)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
