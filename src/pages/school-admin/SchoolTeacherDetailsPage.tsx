import React, { useEffect, useState } from 'react';
import { SchoolAdminLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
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
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Plus, 
  BookOpen, 
  User,
  Mail,
  Phone,
  Award
} from 'lucide-react';
import { useSchoolTeacherDetails, useSchoolUserManagement } from '@/hooks/useSchoolUserManagement';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate, useParams } from 'react-router-dom';

export default function SchoolTeacherDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const schoolId = profile?.school_id;
  
  const {
    teacher,
    availableSubjects,
    isLoading,
    isLoadingAvailableSubjects,
    error: teacherError
  } = useSchoolTeacherDetails(id, schoolId);

  const {
    assignSubject,
    unassignSubject,
    deleteUser,
    isAssigningSubject,
    isUnassigningSubject,
    isDeletingUser
  } = useSchoolUserManagement(schoolId);

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isUnassignDialogOpen, setIsUnassignDialogOpen] = useState(false);
  const [subjectToUnassign, setSubjectToUnassign] = useState<{ id: string; name: string } | null>(null);

  const handleAssignSubject = async () => {
    if (selectedSubjectId && id) {
      try {
        await assignSubject({ teacherId: id, schoolGradeSubjectId: selectedSubjectId });
        setIsAssignDialogOpen(false);
        setSelectedSubjectId('');
      } catch (error) {
        // Error toast handled by mutation
      }
    }
  };

  const handleUnassignSubject = (subjectId: string, subjectName: string) => {
    setSubjectToUnassign({ id: subjectId, name: subjectName });
    setIsUnassignDialogOpen(true);
  };

  const handleUnassignConfirm = async () => {
    if (subjectToUnassign && id) {
      try {
        await unassignSubject({ teacherId: id, schoolGradeSubjectId: subjectToUnassign.id });
        setIsUnassignDialogOpen(false);
        setSubjectToUnassign(null);
      } catch (error) {
        // Error toast handled by mutation
      }
    }
  };

  const handleDeleteTeacher = async () => {
    if (id) {
      try {
        await deleteUser(id);
        navigate('/school-admin/users');
      } catch (error) {
        // Error toast handled by mutation
      }
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'active':
        return 'default';
      case 'inactive':
        return 'secondary';
      case 'suspended':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  if (teacherError) {
    return (
      <SchoolAdminLayout>
        <div className="flex items-center justify-center h-64">
          <Card className="w-full max-w-md">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-red-600 mb-4">Error loading teacher details</p>
                <Button onClick={() => id && navigate(`/school-admin/users`)} variant="outline">
                  Back to Teachers
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </SchoolAdminLayout>
    );
  }

  if (isLoading) {
    return (
      <SchoolAdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Loading teacher details...</div>
        </div>
      </SchoolAdminLayout>
    );
  }

  if (!teacher) {
    return (
      <SchoolAdminLayout>
        <div className="flex items-center justify-center h-64">
          <Card className="w-full max-w-md">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-muted-foreground mb-4">Teacher not found</p>
                <Button onClick={() => navigate('/school-admin/users')} variant="outline">
                  Back to Teachers
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </SchoolAdminLayout>
    );
  }

  return (
    <SchoolAdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/school-admin/users')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold">{teacher.full_name}</h1>
              <p className="text-muted-foreground">
                School Teacher Details
              </p>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              onClick={() => navigate(`/school-admin/teachers/${teacher.id}/edit`)}
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
            <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Delete School Teacher</DialogTitle>
                  <DialogDescription>
                    Are you sure you want to delete {teacher.full_name}? 
                    This action cannot be undone. Make sure they have no active subject assignments.
                  </DialogDescription>
                </DialogHeader>
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsDeleteDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleDeleteTeacher}
                    disabled={isDeletingUser}
                  >
                    Delete
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Teacher Information */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Teacher Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                    {teacher.avatar_url ? (
                      <img 
                        src={teacher.avatar_url} 
                        alt={teacher.full_name}
                        className="h-16 w-16 rounded-full object-cover"
                      />
                    ) : (
                      <User className="h-8 w-8 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold">{teacher.full_name}</h3>
                    <Badge variant={getStatusBadgeVariant(teacher.status || 'active')}>
                      {teacher.status || 'active'}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  {teacher.username && (
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-mono">{teacher.username}</span>
                    </div>
                  )}

                  {teacher.contact_email && (
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{teacher.contact_email}</span>
                    </div>
                  )}

                  {teacher.contact_phone && (
                    <div className="flex items-center space-x-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{teacher.contact_phone}</span>
                    </div>
                  )}

                  {teacher.experience_years && (
                    <div className="flex items-center space-x-2">
                      <Award className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{teacher.experience_years} years of experience</span>
                    </div>
                  )}

                  {teacher.qualifications && (
                    <div>
                      <div className="text-sm font-medium mb-2">Qualifications</div>
                      <p className="text-sm text-muted-foreground">{teacher.qualifications}</p>
                    </div>
                  )}

                  {teacher.specializations && teacher.specializations.length > 0 && (
                    <div>
                      <div className="text-sm font-medium mb-2">Specializations</div>
                      <div className="flex flex-wrap gap-1">
                        {teacher.specializations.map((spec, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {spec}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {teacher.bio && (
                    <div>
                      <div className="text-sm font-medium mb-2">Bio</div>
                      <p className="text-sm text-muted-foreground">{teacher.bio}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Subject Assignments */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Subject Assignments ({teacher.assignedSchoolSubjects?.length || 0})</CardTitle>
                  <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm">
                        <Plus className="h-4 w-4 mr-2" />
                        Assign Subject
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Assign Subject</DialogTitle>
                        <DialogDescription>
                          Select a subject to assign to {teacher.full_name}
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium">Available Subjects</label>
                          <Select value={selectedSubjectId} onValueChange={setSelectedSubjectId}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a subject" />
                            </SelectTrigger>
                            <SelectContent>
                              {isLoadingAvailableSubjects ? (
                                <SelectItem value="__loading__" disabled>Loading subjects...</SelectItem>
                              ) : availableSubjects.length === 0 ? (
                                <SelectItem value="__no_subjects__" disabled>No available subjects</SelectItem>
                              ) : (
                                availableSubjects.map((subject) => (
                                  <SelectItem key={subject.schoolGradeSubjectId} value={subject.schoolGradeSubjectId}>
                                    {subject.subjectName} (Grade {subject.grade})
                                  </SelectItem>
                                ))
                              )}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex justify-end space-x-2">
                          <Button
                            variant="outline"
                            onClick={() => {
                              setIsAssignDialogOpen(false);
                              setSelectedSubjectId('');
                            }}
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={handleAssignSubject}
                            disabled={!selectedSubjectId || isAssigningSubject}
                          >
                            {isAssigningSubject ? 'Assigning...' : 'Assign'}
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {!teacher.assignedSchoolSubjects || teacher.assignedSchoolSubjects.length === 0 ? (
                  <div className="text-center py-8">
                    <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No subjects assigned</h3>
                    <p className="text-muted-foreground mb-4">
                      This teacher doesn't have any subject assignments yet.
                    </p>
                    <Button onClick={() => setIsAssignDialogOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Assign First Subject
                    </Button>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Subject</TableHead>
                        <TableHead>Grade</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {teacher.assignedSchoolSubjects.map((subject) => (
                        <TableRow key={subject.schoolGradeSubjectId}>
                          <TableCell className="font-medium">{subject.subjectName}</TableCell>
                          <TableCell>Grade {subject.grade}</TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleUnassignSubject(subject.schoolGradeSubjectId, subject.subjectName)}
                              disabled={isUnassigningSubject}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Unassign Confirmation Dialog */}
        <AlertDialog open={isUnassignDialogOpen} onOpenChange={setIsUnassignDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Unassign Subject</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to unassign {subjectToUnassign?.name} from {teacher.full_name}? 
                This action can be undone by reassigning the subject.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleUnassignConfirm} disabled={isUnassigningSubject}>
                {isUnassigningSubject ? 'Unassigning...' : 'Unassign'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </SchoolAdminLayout>
  );
}
