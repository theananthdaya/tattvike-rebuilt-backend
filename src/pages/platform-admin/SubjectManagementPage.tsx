import React, { useState } from 'react';
import { PlatformAdminLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Edit, Trash2, BookOpen, Building2, GraduationCap } from 'lucide-react';
import { useBoardManagement } from '@/hooks/useBoardManagement';
import { useSubjectManagement } from '@/hooks/useSubjectManagement';
import { CreateSubjectDialog } from '@/components/platform-admin/CreateSubjectDialog';
import { EditSubjectDialog } from '@/components/platform-admin/EditSubjectDialog';
import { BoardsWithGradesAndSubjects } from '@/lib/types/uiModels';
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

export default function SubjectManagementPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<any>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [subjectToDelete, setSubjectToDelete] = useState<any>(null);
  
  const { 
    boards, 
    isLoadingBoards, 
    boardsError
  } = useBoardManagement();

  const { deleteSubject } = useSubjectManagement();

  const handleEditSubject = (subject: any) => {
    setEditingSubject(subject);
  };

  const handleDeleteSubject = (subject: any) => {
    setSubjectToDelete(subject);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (subjectToDelete) {
      try {
        await deleteSubject(subjectToDelete.id);
        setIsDeleteDialogOpen(false);
        setSubjectToDelete(null);
      } catch (error) {
        console.error('Error deleting subject:', error);
      }
    }
  };

  const handleCloseEditDialog = () => {
    setEditingSubject(null);
  };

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
          <h1 className="text-4xl font-bold">Subject Management</h1>
          <p className="mt-2 text-muted-foreground">
            Manage subjects for each board and grade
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

  // Flatten subjects from all boards for display
  const allSubjects = boards.flatMap(board => 
    board.board_grades?.flatMap(grade => 
      grade.board_grade_subjects?.map(subject => ({
        ...subject,
        boardTitle: board.title,
        grade: grade.grade,
        boardId: board.id,
        gradeId: grade.id
      })) || []
    ) || []
  );

  return (
    <PlatformAdminLayout>
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">Subject Management</h1>
            <p className="mt-2 text-muted-foreground">
              Manage subjects for each board and grade
            </p>
          </div>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Subject
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-4 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Boards</p>
                <p className="text-2xl font-bold">{boards.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Grades</p>
                <p className="text-2xl font-bold">
                  {boards.reduce((total, board) => total + (board.board_grades?.length || 0), 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Subjects</p>
                <p className="text-2xl font-bold">{allSubjects.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <div className="h-5 w-5 text-orange-600">📚</div>
              <div>
                <p className="text-sm text-muted-foreground">Total Lessons</p>
                <p className="text-2xl font-bold">
                  {allSubjects.reduce((total, subject) => total + (subject.total_lessons || 0), 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Subjects List */}
      <div className="space-y-6">
        {boards.map((board) => (
          <Card key={board.id}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Building2 className="h-6 w-6 text-blue-600" />
                <CardTitle className="text-xl">{board.title}</CardTitle>
                <span className="text-sm text-muted-foreground">
                  {board.description}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              {board.board_grades?.map((grade) => (
                <div key={grade.id} className="mb-6 last:mb-0">
                  <div className="flex items-center gap-2 mb-4">
                    <GraduationCap className="h-5 w-5 text-green-600" />
                    <h3 className="text-lg font-semibold">Grade {grade.grade}</h3>
                    <span className="text-sm text-muted-foreground">
                      {grade.board_grade_subjects?.length || 0} subjects
                    </span>
                  </div>
                  
                  {grade.board_grade_subjects && grade.board_grade_subjects.length > 0 ? (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {grade.board_grade_subjects.map((subject) => (
                        <Card key={subject.id} className="hover:shadow-md transition-shadow">
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <BookOpen className="h-4 w-4 text-purple-600" />
                                <CardTitle className="text-base">{subject.title}</CardTitle>
                              </div>
                              <div className="flex gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEditSubject(subject)}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteSubject(subject)}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="pt-0">
                            <p className="text-sm text-muted-foreground mb-3">
                              {subject.description || 'No description available'}
                            </p>
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">
                                {subject.total_lessons || 0} lessons
                              </span>
                              {subject.image_url && (
                                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                                  📷
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>No subjects configured for this grade</p>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="mt-2"
                        onClick={() => setIsCreateDialogOpen(true)}
                      >
                        Add First Subject
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create Subject Dialog */}
      {isCreateDialogOpen && (
        <CreateSubjectDialog
          open={isCreateDialogOpen}
          onOpenChange={setIsCreateDialogOpen}
          boards={boards}
        />
      )}

      {/* Edit Subject Dialog */}
      {editingSubject && (
        <EditSubjectDialog
          open={!!editingSubject}
          onOpenChange={handleCloseEditDialog}
          subject={editingSubject}
          boards={boards}
        />
      )}

      {/* Delete Subject Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Subject</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{subjectToDelete?.title}</strong>? 
              This will also delete all associated lessons, topics, and concepts. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setSubjectToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteConfirm}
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
