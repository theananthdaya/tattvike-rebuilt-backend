import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Users, GraduationCap, Edit, Trash2, UserPlus, Check, X } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useSchoolUserManagement } from '@/hooks/useSchoolUserManagement';
import { useStudentRegistrationRequests } from '@/hooks/useStudentRegistrationRequests';
import { toast } from 'sonner';
import { UISchoolTeacherSummary, UiProfile } from '@/lib/types/uiModels';
import { CreateSchoolTeacherDialog } from '@/components/school-admin/CreateSchoolTeacherDialog';
import { CreateStudentDialog } from '@/components/school-admin/CreateStudentDialog';
import { EditUserDialog } from '@/components/school-admin/EditUserDialog';
import { SchoolAdminLayout } from '@/components/layout/RoleBasedLayouts';

export default function UserManagementPage() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const schoolId = profile?.school_id;
  const [activeTab, setActiveTab] = useState<'teachers' | 'students' | 'requests'>('teachers');
  const [isCreateTeacherOpen, setIsCreateTeacherOpen] = useState(false);
  const [isCreateStudentOpen, setIsCreateStudentOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<UISchoolTeacherSummary | null>(null);
  const [editingStudent, setEditingStudent] = useState<UiProfile | null>(null);

  const {
    requests: pendingRequests,
    isLoading: isLoadingRequests,
    approveRequest: approveRegistrationRequest,
    rejectRequest: rejectRegistrationRequest,
    isApproving,
    isRejecting
  } = useStudentRegistrationRequests(schoolId, profile?.id);

  // Use hook for school user management (React Query pattern)
  const {
    teachers,
    students,
    isLoading: isLoadingUsers,
    isLoadingTeachers,
    isLoadingStudents,
    deleteUser
  } = useSchoolUserManagement(schoolId);

  if (!profile) {
    return (
      <SchoolAdminLayout>
        <div className="min-h-screen flex items-center justify-center">
          <Card>
            <CardContent className="pt-6">
              <p className="text-muted-foreground">Loading profile...</p>
            </CardContent>
          </Card>
        </div>
      </SchoolAdminLayout>
    );
  }

  if (!schoolId) {
    return (
      <SchoolAdminLayout>
        <div className="min-h-screen flex items-center justify-center">
          <Card>
            <CardContent className="pt-6">
              <p className="text-muted-foreground">
                School information not found. Please contact support.
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Profile ID: {profile.id}, Role: {profile.role}, School ID: {schoolId || 'null'}
              </p>
            </CardContent>
          </Card>
        </div>
      </SchoolAdminLayout>
    );
  }

  const handleDelete = async (userId: string) => {
    if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      await deleteUser(userId);
    }
  };

  return (
    <SchoolAdminLayout>
      <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">User Management</h1>
          <p className="text-muted-foreground mt-2">
            Manage school teachers and students
          </p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'teachers' | 'students' | 'requests')}>
        <TabsList>
          <TabsTrigger value="teachers">
            <Users className="h-4 w-4 mr-2" />
            Teachers ({teachers.length})
          </TabsTrigger>
          <TabsTrigger value="students">
            <GraduationCap className="h-4 w-4 mr-2" />
            Students ({students.length})
          </TabsTrigger>
          <TabsTrigger value="requests">
            <UserPlus className="h-4 w-4 mr-2" />
            Requests ({pendingRequests.length})
          </TabsTrigger>
        </TabsList>

        {/* Teachers Tab */}
        <TabsContent value="teachers" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => setIsCreateTeacherOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Teacher
            </Button>
          </div>

          {isLoadingTeachers && activeTab === 'teachers' ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground">Loading teachers...</p>
              </CardContent>
            </Card>
          ) : teachers.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground text-center">No teachers found. Add your first teacher to get started.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {teachers.map((teacher) => (
                <Card key={teacher.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        {teacher.full_name || `${teacher.first_name} ${teacher.last_name}`}
                      </CardTitle>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/school-admin/teachers/${teacher.id}`)}
                        >
                          View
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingTeacher(teacher)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(teacher.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <p className="text-muted-foreground">
                        <strong>Email:</strong> {teacher.contact_email}
                      </p>
                      {teacher.contact_phone && (
                        <p className="text-muted-foreground">
                          <strong>Phone:</strong> {teacher.contact_phone}
                        </p>
                      )}
                      <p className="text-muted-foreground">
                        <strong>Subjects:</strong> {teacher.assignedSubjects || 0} assigned
                      </p>
                      {teacher.qualifications && (
                        <p className="text-muted-foreground">
                          <strong>Qualifications:</strong> {teacher.qualifications}
                        </p>
                      )}
                      {teacher.experience_years !== null && teacher.experience_years !== undefined && (
                        <p className="text-muted-foreground">
                          <strong>Experience:</strong> {teacher.experience_years} years
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Status: {teacher.status || 'active'}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Students Tab */}
        <TabsContent value="students" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => setIsCreateStudentOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Student
            </Button>
          </div>

          {isLoadingStudents && activeTab === 'students' ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground">Loading students...</p>
              </CardContent>
            </Card>
          ) : students.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground text-center">No students found. Add your first student to get started.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {students.map((student) => (
                <Card key={student.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        {student.full_name || `${student.first_name} ${student.last_name}`}
                      </CardTitle>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingStudent(student)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(student.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <p className="text-muted-foreground">
                        <strong>Email:</strong> {student.contact_email || student.username}
                      </p>
                      {student.grade && (
                        <p className="text-muted-foreground">
                          <strong>Grade:</strong> {student.grade}
                        </p>
                      )}
                      {student.contact_phone && (
                        <p className="text-muted-foreground">
                          <strong>Phone:</strong> {student.contact_phone}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Status: {student.status || 'active'}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Pending student registration requests (B2B2C self-registration) */}
        <TabsContent value="requests" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Student registration requests</CardTitle>
              <CardDescription>
                Students who signed up with a personal email. Approve to link them to your school.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingRequests && activeTab === 'requests' ? (
                <p className="text-muted-foreground">Loading requests...</p>
              ) : pendingRequests.length === 0 ? (
                <p className="text-muted-foreground">No pending requests.</p>
              ) : (
                <div className="space-y-3">
                  {pendingRequests.map((req) => (
                    <div
                      key={req.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3"
                    >
                      <div className="space-y-1">
                        <p className="font-medium">
                          {req.first_name} {req.last_name}
                        </p>
                        <p className="text-sm text-muted-foreground">{req.email}</p>
                        <p className="text-sm text-muted-foreground">Grade {req.requested_grade}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          disabled={isApproving || isRejecting}
                          onClick={async () => {
                            try {
                              await approveRegistrationRequest(req.id);
                              toast.success('Request approved');
                            } catch (e) {
                              toast.error((e as Error).message);
                            }
                          }}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={isApproving || isRejecting}
                          onClick={async () => {
                            if (!confirm('Reject this request? The student account will be removed.')) return;
                            try {
                              await rejectRegistrationRequest(req.id);
                              toast.success('Request rejected');
                            } catch (e) {
                              toast.error((e as Error).message);
                            }
                          }}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create Teacher Dialog */}
      {isCreateTeacherOpen && schoolId && (
        <CreateSchoolTeacherDialog
          open={isCreateTeacherOpen}
          onOpenChange={setIsCreateTeacherOpen}
          schoolId={schoolId}
          onSuccess={() => {
            // Query invalidation handled by hook
            setIsCreateTeacherOpen(false);
          }}
        />
      )}

      {/* Create Student Dialog */}
      {isCreateStudentOpen && schoolId && (
        <CreateStudentDialog
          open={isCreateStudentOpen}
          onOpenChange={setIsCreateStudentOpen}
          schoolId={schoolId}
          onSuccess={() => {
            // Query invalidation handled by hook
            setIsCreateStudentOpen(false);
          }}
        />
      )}

      {/* Edit Teacher Dialog */}
      {editingTeacher && (
        <EditUserDialog
          open={!!editingTeacher}
          onOpenChange={(open) => !open && setEditingTeacher(null)}
          teacher={editingTeacher}
          onSuccess={() => {
            // Query invalidation handled by hook
            setEditingTeacher(null);
          }}
        />
      )}

      {/* Edit Student Dialog */}
      {editingStudent && (
        <EditUserDialog
          open={!!editingStudent}
          onOpenChange={(open) => !open && setEditingStudent(null)}
          student={editingStudent}
          onSuccess={() => {
            // Query invalidation handled by hook
            setEditingStudent(null);
          }}
        />
      )}
      </div>
    </SchoolAdminLayout>
  );
}

