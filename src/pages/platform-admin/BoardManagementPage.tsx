import React, { useState } from 'react';
import { PlatformAdminLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Edit, Trash2, Building2, Globe, GraduationCap } from 'lucide-react';
import { useBoardManagement } from '@/hooks/useBoardManagement';
import { CreateBoardDialog } from '@/components/platform-admin/CreateBoardDialog';
import { EditBoardDialog } from '@/components/platform-admin/EditBoardDialog';
import { BoardsWithGradesAndSubjects } from '@/lib/types/uiModels';

export default function BoardManagementPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingBoard, setEditingBoard] = useState<BoardsWithGradesAndSubjects | null>(null);
  
  const { 
    boards, 
    isLoadingBoards, 
    boardsError,
    isDeletingBoard,
    deleteBoard
  } = useBoardManagement();

  const handleEditBoard = (board: BoardsWithGradesAndSubjects) => {
    setEditingBoard(board);
  };

  const handleDeleteBoard = (boardId: string) => {
    if (confirm('Are you sure you want to delete this board? This will also delete all associated grades and subjects.')) {
      deleteBoard(boardId);
    }
  };

  const handleCloseEditDialog = () => {
    setEditingBoard(null);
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
          <h1 className="text-4xl font-bold">Board Management</h1>
          <p className="mt-2 text-muted-foreground">
            Manage educational boards and their configurations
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
            <h1 className="text-4xl font-bold">Board Management</h1>
            <p className="mt-2 text-muted-foreground">
              Manage educational boards and their configurations
            </p>
          </div>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Board
          </Button>
        </div>
      </div>

      {boards.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Building2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No boards configured</h3>
            <p className="text-muted-foreground mb-4">
              Get started by creating your first educational board
            </p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create First Board
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {boards.map((board) => (
            <Card key={board.id} className="hover:shadow-md transition-shadow flex flex-col h-full">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      <Building2 className="h-5 w-5 text-primary" />
                      {board.title}
                    </CardTitle>
                    {board.description && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {board.description}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEditBoard(board)}
                      className="h-8 w-8"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteBoard(board.id)}
                      disabled={isDeletingBoard}
                      className="h-8 w-8 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Globe className="h-4 w-4" />
                    <span>{board.country?.name || 'Unknown Country'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <GraduationCap className="h-4 w-4" />
                    <span>{board.board_grades.length} Grades</span>
                  </div>
                  {board.board_grades.length > 0 && (
                    <div className="text-xs text-muted-foreground">
                      Grades: {board.board_grades.map(g => g.grade).join(', ')}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Board Dialog */}
      <CreateBoardDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
      />

      {/* Edit Board Dialog */}
      {editingBoard && (
        <EditBoardDialog
          open={!!editingBoard}
          onOpenChange={handleCloseEditDialog}
          board={editingBoard}
        />
      )}
    </PlatformAdminLayout>
  );
}
