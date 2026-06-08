import React, { useState } from 'react';
import { PlatformAdminLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Edit, Trash2, Building2, Users, GraduationCap } from 'lucide-react';
import { useGroupManagement } from '@/hooks/useGroupManagement';
import { CreateGroupDialog } from '@/components/platform-admin/CreateGroupDialog';
import { EditGroupDialog } from '@/components/platform-admin/EditGroupDialog';
import { UIGroupSummary } from '@/lib/types/uiModels';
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

export default function GroupManagementPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<UIGroupSummary | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState<UIGroupSummary | null>(null);
  
  const {
    groupSummaries,
    isLoadingGroupSummaries,
    groupSummariesError,
    deleteGroupMutation
  } = useGroupManagement();

  const handleEditGroup = (group: UIGroupSummary) => {
    setEditingGroup(group);
  };

  const handleDeleteGroup = (group: UIGroupSummary) => {
    setGroupToDelete(group);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (groupToDelete) {
      try {
        await deleteGroupMutation.mutateAsync(groupToDelete.id);
        setIsDeleteDialogOpen(false);
        setGroupToDelete(null);
      } catch (error) {
        console.error('Error deleting group:', error);
      }
    }
  };

  const handleCloseEditDialog = () => {
    setEditingGroup(null);
  };

  if (isLoadingGroupSummaries) {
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

  if (groupSummariesError) {
    return (
      <PlatformAdminLayout>
        <div className="mb-8">
          <h1 className="text-4xl font-bold">Group Management</h1>
          <p className="mt-2 text-muted-foreground">
            Manage groups and organizations that own schools
          </p>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-red-600 mb-4">Error loading groups: {groupSummariesError.message}</p>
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
            <h1 className="text-4xl font-bold">Group Management</h1>
            <p className="mt-2 text-muted-foreground">
              Manage groups and organizations that own schools
            </p>
          </div>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Group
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
                <p className="text-sm text-muted-foreground">Total Groups</p>
                <p className="text-2xl font-bold">{groupSummaries.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Schools</p>
                <p className="text-2xl font-bold">
                  {groupSummaries.reduce((total, group) => total + group.schoolCount, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Students</p>
                <p className="text-2xl font-bold">
                  {groupSummaries.reduce((total, group) => total + group.totalStudents, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <div className="h-5 w-5 text-orange-600">👥</div>
              <div>
                <p className="text-sm text-muted-foreground">Total Teachers</p>
                <p className="text-2xl font-bold">
                  {groupSummaries.reduce((total, group) => total + group.totalTeachers, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Groups List */}
      {groupSummaries.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Building2 className="h-16 w-16 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No groups created yet</h3>
            <p className="text-gray-600 mb-4">
              Get started by creating your first group to organize schools.
            </p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create First Group
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {groupSummaries.map((group) => (
            <Card key={group.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      <Building2 className="h-5 w-5 text-primary" />
                      {group.title}
                    </CardTitle>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEditGroup(group)}
                      className="h-8 w-8"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteGroup(group)}
                      disabled={deleteGroupMutation.isPending || group.schoolCount > 0}
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      title={group.schoolCount > 0 ? 'Cannot delete group with associated schools' : 'Delete group'}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>{group.schoolCount} {group.schoolCount === 1 ? 'School' : 'Schools'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <GraduationCap className="h-4 w-4" />
                    <span>{group.totalStudents} Students, {group.totalTeachers} Teachers</span>
                  </div>
                  <div className="text-xs text-muted-foreground pt-2 border-t">
                    Created: {new Date(group.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Group Dialog */}
      <CreateGroupDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
      />

      {/* Edit Group Dialog */}
      {editingGroup && (
        <EditGroupDialog
          open={!!editingGroup}
          onOpenChange={handleCloseEditDialog}
          group={editingGroup}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Group</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the group <strong>{groupToDelete?.title}</strong>? 
              {groupToDelete && groupToDelete.schoolCount > 0 && (
                <span className="block mt-2 text-red-600">
                  This group has {groupToDelete.schoolCount} {groupToDelete.schoolCount === 1 ? 'school' : 'schools'} associated with it. 
                  You must remove all schools before deleting this group.
                </span>
              )}
              {groupToDelete && groupToDelete.schoolCount === 0 && (
                <span className="block mt-2">This action cannot be undone.</span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setGroupToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700"
              disabled={groupToDelete ? groupToDelete.schoolCount > 0 : false}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PlatformAdminLayout>
  );
}

