import React, { useEffect, useState } from 'react';
import { PlatformAdminLayout } from '@/components/layout/RoleBasedLayouts';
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
  Calendar,
  Award,
  GraduationCap
} from 'lucide-react';
import { usePlatformTeacherManagement } from '@/hooks/usePlatformTeacherManagement';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate, useParams } from 'react-router-dom';

export default function PlatformTeacherDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const {
    selectedTeacher,
    teacherAvailableSubjects,
    isLoadingTeacherDetails,
    isLoadingTeacherAvailableSubjects,
    teacherDetailsError,
    setSelectedTeacherId,
    setTeacherIdForSubjects,
    assignSubjectMutation,
    unassignSubjectMutation,
    deleteTeacherMutation
  } = usePlatformTeacherManagement();

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isUnassignDialogOpen, setIsUnassignDialogOpen] = useState(false);
  const [subjectToUnassign, setSubjectToUnassign] = useState<{ id: string; title: string } | null>(null);

  useEffect(() => {
    if (id) {
      // Set selected teacher ID to trigger React Query fetch
      setSelectedTeacherId(id);
      setTeacherIdForSubjects(id);
    }
  }, [id, setSelectedTeacherId, setTeacherIdForSubjects]);

  const handleAssignSubject = async () => {
    if (selectedSubjectId && id && user?.id) {
      try {
        await assignSubjectMutation.mutateAsync({ teacherId: id, subjectId: selectedSubjectId });
        setIsAssignDialogOpen(false);
        setSelectedSubjectId('');
      } catch (error) {
        // Error toast handled by mutation
      }
    }
  };

  const handleUnassignSubject = (subjectId: string, subjectTitle: string) => {
    setSubjectToUnassign({ id: subjectId, title: subjectTitle });
    setIsUnassignDialogOpen(true);
  };

  const handleUnassignConfirm = async () => {
    if (subjectToUnassign && id && user?.id) {
      try {
        await unassignSubjectMutation.mutateAsync({ teacherId: id, subjectId: subjectToUnassign.id });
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
        await deleteTeacherMutation.mutateAsync(id);
        navigate('/platform-admin/platform-teachers');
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

  if (teacherDetailsError) {
    return (
      <PlatformAdminLayout>
        <div className="flex items-center justify-center h-64">
          <Card className="w-full max-w-md">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-red-600 mb-4">Error loading teacher details</p>
                <Button onClick={() => id && setSelectedTeacherId(id)} variant="outline">
                  Try Again
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </PlatformAdminLayout>
    );
  }

  if (isLoadingTeacherDetails) {
    return (
      <PlatformAdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Loading teacher details...</div>
        </div>
      </PlatformAdminLayout>
    );
  }

  if (!selectedTeacher) {
    return (
      <PlatformAdminLayout>
        <div className="flex items-center justify-center h-64">
          <Card className="w-full max-w-md">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-muted-foreground mb-4">Teacher not found</p>
                <Button onClick={() => navigate('/platform-admin/platform-teachers')} variant="outline">
                  Back to Teachers
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </PlatformAdminLayout>
    );
  }

  return (
    <PlatformAdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/platform-admin/platform-teachers')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold">{selectedTeacher.full_name}</h1>
              <p className="text-muted-foreground">
                Platform Teacher Details
              </p>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              onClick={() => navigate(`/platform-admin/platform-teachers/${selectedTeacher.id}/edit`)}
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
                  <DialogTitle>Delete Platform Teacher</DialogTitle>
                  <DialogDescription>
                    Are you sure you want to delete {selectedTeacher.full_name}? 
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
                    {selectedTeacher.avatar_url ? (
                      <img 
                        src={selectedTeacher.avatar_url} 
                        alt={selectedTeacher.full_name}
                        className="h-16 w-16 rounded-full object-cover"
                      />
                    ) : (
                      <User className="h-8 w-8 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold">{selectedTeacher.full_name}</h3>
                    <Badge variant={getStatusBadgeVariant(selectedTeacher.status)}>
                      {selectedTeacher.status}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-mono">{selectedTeacher.username}</span>
                  </div>

                  {selectedTeacher.contact_email && (
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{selectedTeacher.contact_email}</span>
                    </div>
                  )}

                  {selectedTeacher.contact_phone && (
                    <div className="flex items-center space-x-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{selectedTeacher.contact_phone}</span>
                    </div>
                  )}

                  {selectedTeacher.experience_years && (
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{selectedTeacher.experience_years} years experience</span>
                    </div>
                  )}
                </div>

                {selectedTeacher.qualifications && (
                  <div>
                    <div className="flex items-center space-x-2 mb-2">
                      <Award className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Qualifications</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{selectedTeacher.qualifications}</p>
                  </div>
                )}

                {selectedTeacher.specializations && selectedTeacher.specializations.length > 0 && (
                  <div>
                    <div className="flex items-center space-x-2 mb-2">
                      <GraduationCap className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Specializations</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {selectedTeacher.specializations.map((spec, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {spec}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {selectedTeacher.bio && (
                  <div>
                    <div className="text-sm font-medium mb-2">Bio</div>
                    <p className="text-sm text-muted-foreground">{selectedTeacher.bio}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Subject Assignments */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Subject Assignments ({selectedTeacher.assignedBoardSubjects.length})</CardTitle>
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
                          Select a subject to assign to {selectedTeacher.full_name}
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
                              {isLoadingTeacherAvailableSubjects ? (
                                <SelectItem value="__loading__" disabled>Loading subjects...</SelectItem>
                              ) : teacherAvailableSubjects.length === 0 ? (
                                <SelectItem value="__no_subjects__" disabled>No available subjects</SelectItem>
                              ) : (
                                teacherAvailableSubjects.map((subject) => (
                                  <SelectItem key={subject.id} value={subject.id}>
                                    {subject.title} ({subject.boardTitle} - Grade {subject.grade})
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
                            disabled={!selectedSubjectId}
                          >
                            Assign
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {selectedTeacher.assignedBoardSubjects.length === 0 ? (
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
                        <TableHead>Board</TableHead>
                        <TableHead>Grade</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Assigned Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedTeacher.assignedBoardSubjects.map((assignment) => (
                        <TableRow key={assignment.id}>
                          <TableCell className="font-medium">{assignment.title}</TableCell>
                          <TableCell>{assignment.board}</TableCell>
                          <TableCell>Grade {assignment.grade}</TableCell>
                          <TableCell>
                            <Badge variant={getStatusBadgeVariant(assignment.status)}>
                              {assignment.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {new Date(assignment.assigned_date).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleUnassignSubject(assignment.subjectId, assignment.title)}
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
      </div>

      {/* Unassign Subject Confirmation Dialog */}
      <AlertDialog open={isUnassignDialogOpen} onOpenChange={setIsUnassignDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unassign Subject</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to unassign <strong>{subjectToUnassign?.title}</strong> from {selectedTeacher?.full_name}? 
              The teacher will no longer be able to manage this subject. This action can be reversed by reassigning the subject.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setSubjectToUnassign(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleUnassignConfirm}
              className="bg-red-600 hover:bg-red-700"
            >
              Unassign
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PlatformAdminLayout>
  );
}
