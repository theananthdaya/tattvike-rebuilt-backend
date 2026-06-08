import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PlatformTeacherLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { usePlatformTeacher } from '@/hooks/usePlatformTeacher';
import { useAuth } from '@/hooks/useAuth';
import { BookOpen, ArrowLeft } from 'lucide-react';

/**
 * Board Subject List Page Component
 * Displays list of assigned subjects
 */
export function BoardSubjectListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const platformTeacherId = user?.id || '';
  const {
    assignedSubjects,
    isLoading,
    isLoadingSubjects,
    subjectsError
  } = usePlatformTeacher(platformTeacherId);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'incomplete':
        return <Badge variant="secondary" className="bg-orange-100 text-orange-800">InComplete</Badge>;
      case 'complete':
        return <Badge variant="secondary" className="bg-green-100 text-green-800">Complete</Badge>;
      case 'published':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800">Published</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  if (isLoading || isLoadingSubjects) {
    return (
      <PlatformTeacherLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-gray-600">Loading subjects...</div>
        </div>
      </PlatformTeacherLayout>
    );
  }

  if (subjectsError) {
    return (
      <PlatformTeacherLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-600">
            Error: {subjectsError?.message || 'Failed to load subjects'}
          </div>
        </div>
      </PlatformTeacherLayout>
    );
  }

  return (
    <PlatformTeacherLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => {
            navigate('/platform-teacher');
          }}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Board Subject Management</h1>
            <p className="text-sm text-gray-600">Manage content, validation, and publishing</p>
          </div>
        </div>

        {/* Subjects List */}
        <Card>
          <CardHeader>
            <CardTitle>
              <span>Assigned Subjects</span>
            </CardTitle>
            <CardDescription>
              {assignedSubjects.length} subjects assigned
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-2">
              {assignedSubjects.map((subject) => (
                <div
                  key={subject.id}
                  className="p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => navigate(`/platform-teacher/subjects/${subject.id}`)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-900">{subject.title}</h3>
                    {getStatusBadge(subject.status)}
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{subject.description}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span>{subject.totalLessons} lessons</span>
                    <span>{subject.totalTopics} topics</span>
                    <span>{subject.totalConcepts} concepts</span>
                  </div>
                </div>
              ))}
              {assignedSubjects.length === 0 && (
                <div className="p-8 text-center text-gray-500">
                  <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No subjects assigned yet</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </PlatformTeacherLayout>
  );
}


