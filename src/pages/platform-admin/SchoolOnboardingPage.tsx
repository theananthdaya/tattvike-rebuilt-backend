import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { PlatformAdminLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Building2, Users, GraduationCap, BookOpen, Globe } from 'lucide-react';
import { useBoardManagement } from '@/hooks/useBoardManagement';
import { useSchoolManagement } from '@/hooks/useSchoolManagement';
import { CreateSubjectDialog } from '@/components/platform-admin/CreateSubjectDialog';
import { EditSubjectDialog } from '@/components/platform-admin/EditSubjectDialog';
import { CreateSchoolDialog } from '@/components/platform-admin/CreateSchoolDialog';
import { EditSchoolDialog } from '@/components/platform-admin/EditSchoolDialog';
import { CreateSchoolAdminDialog } from '@/components/platform-admin/CreateSchoolAdminDialog';
import { ManageSchoolAdminsDialog } from '@/components/platform-admin/ManageSchoolAdminsDialog';
import { BoardsWithGradesAndSubjects, UISchoolSummary } from '@/lib/types/uiModels';

export default function SchoolOnboardingPage() {
  const queryClient = useQueryClient();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingSchool, setEditingSchool] = useState<UISchoolSummary | null>(null);
  const [creatingAdminForSchool, setCreatingAdminForSchool] = useState<{ id: string; name: string } | null>(null);
  const [managingAdminsForSchool, setManagingAdminsForSchool] = useState<{ id: string; name: string } | null>(null);

  const { 
    boards, 
    isLoadingBoards, 
    boardsError
  } = useBoardManagement();

  const {
    schools,
    schoolSummaries,
    isLoadingSchools,
    isLoadingSchoolSummaries,
    schoolsError,
    schoolSummariesError,
    deleteSchool
  } = useSchoolManagement();

  const handleEditSchool = (school: UISchoolSummary) => {
    setEditingSchool(school); // Pass the whole school object
  };

  const handleDeleteSchool = async (schoolId: string) => {
    if (confirm('Are you sure you want to delete this school? This will also delete all associated data.')) {
      try {
        await deleteSchool(schoolId);
      } catch (error) {
        console.error('Error deleting school:', error);
      }
    }
  };

  const handleCloseEditDialog = () => {
    setEditingSchool(null);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Active</span>;
      case 'pending':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Pending</span>;
      case 'inactive':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Inactive</span>;
      default:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">Unknown</span>;
    }
  };

  if (isLoadingBoards || isLoadingSchools || isLoadingSchoolSummaries) {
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

  if (boardsError || schoolsError || schoolSummariesError) {
    return (
      <PlatformAdminLayout>
        <div className="mb-8">
          <h1 className="text-4xl font-bold">School Onboarding</h1>
          <p className="mt-2 text-muted-foreground">
            Enroll new schools and configure their settings
          </p>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-red-600 mb-4">
                Error loading data: {schoolsError?.message || schoolSummariesError?.message || boardsError?.message}
              </p>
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
            <h1 className="text-4xl font-bold">School Onboarding</h1>
            <p className="mt-2 text-muted-foreground">
              Enroll new schools and configure their settings
            </p>
          </div>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Onboard School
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
                <p className="text-sm text-muted-foreground">Total Schools</p>
                <p className="text-2xl font-bold">{schoolSummaries.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Students</p>
                <p className="text-2xl font-bold">
                  {schoolSummaries.reduce((total, school) => total + school.studentCount, 0)}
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
                <p className="text-sm text-muted-foreground">Total Teachers</p>
                <p className="text-2xl font-bold">
                  {schoolSummaries.reduce((total, school) => total + school.teacherCount, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <div className="h-5 w-5 text-orange-600">📊</div>
              <div>
                <p className="text-sm text-muted-foreground">Active Schools</p>
                <p className="text-2xl font-bold">
                  {schoolSummaries.filter(school => school.status === 'active').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Schools List */}
      <div className="space-y-6">
        {schoolSummaries.length === 0 ? (
          <Card>
            <CardContent className="p-12">
              <div className="text-center">
                <Building2 className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No schools onboarded yet</h3>
                <p className="text-gray-600 mb-4">
                  Get started by onboarding your first school to the platform.
                </p>
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Onboard First School
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          schoolSummaries.map((school) => (
            <Card key={school.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Building2 className="h-8 w-8 text-blue-600" />
                    <div>
                      <CardTitle className="text-xl">{school.title}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {school.groupName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {getStatusBadge(school.status)}
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setManagingAdminsForSchool({ id: school.id, name: school.title })}
                        title="View and manage school admins"
                      >
                        <Users className="h-4 w-4 mr-1" />
                        Manage admins
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setCreatingAdminForSchool({ id: school.id, name: school.title })}
                        title="Create School Admin"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add Admin
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditSchool(school)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteSchool(school.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-gray-600" />
                      <span className="text-sm font-medium">Board</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {school.boardName}
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="h-4 w-4 text-gray-600" />
                      <span className="text-sm font-medium">Grades</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {school.gradeCount} grades configured
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-gray-600" />
                      <span className="text-sm font-medium">Subjects</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {school.subjectCount} subjects configured
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-gray-600" />
                      <span className="text-sm font-medium">Capacity</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {school.studentCount} students, {school.teacherCount} teachers
                    </p>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t">
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>School ID: {school.id}</span>
                    <span>Created: {new Date(school.onboardedDate).toLocaleDateString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Create School Dialog */}
      {isCreateDialogOpen && (
        <CreateSchoolDialog
          open={isCreateDialogOpen}
          onOpenChange={setIsCreateDialogOpen}
          boards={boards}
        />
      )}

      {/* Edit School Dialog */}
      {editingSchool && (
        <EditSchoolDialog
          open={!!editingSchool}
          onOpenChange={handleCloseEditDialog}
          school={editingSchool}
          boards={boards}
        />
      )}

      {/* Create School Admin Dialog (quick add from card) */}
      {creatingAdminForSchool && (
        <CreateSchoolAdminDialog
          open={!!creatingAdminForSchool}
          onOpenChange={(open) => !open && setCreatingAdminForSchool(null)}
          schoolId={creatingAdminForSchool.id}
          schoolName={creatingAdminForSchool.name}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['school-summaries'] });
            queryClient.invalidateQueries({ queryKey: ['school-admins', creatingAdminForSchool.id] });
          }}
        />
      )}

      {/* Manage School Admins Dialog (view, add, edit, delete) */}
      {managingAdminsForSchool && (
        <ManageSchoolAdminsDialog
          open={!!managingAdminsForSchool}
          onOpenChange={(open) => !open && setManagingAdminsForSchool(null)}
          schoolId={managingAdminsForSchool.id}
          schoolName={managingAdminsForSchool.name}
        />
      )}
    </PlatformAdminLayout>
  );
}
