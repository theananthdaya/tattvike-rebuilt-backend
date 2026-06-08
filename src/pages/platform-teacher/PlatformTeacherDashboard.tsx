import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PlatformTeacherLayout } from '@/components/layout/RoleBasedLayouts';
import { usePlatformTeacher } from '@/hooks/usePlatformTeacher';
import { useAuth } from '@/hooks/useAuth';
import { BookOpen, HelpCircle, Brain, Layers, Upload, CheckCircle, Settings } from 'lucide-react';

/**
 * Platform Teacher Dashboard Component
 * Displays overview stats and main functionality cards
 */
export function PlatformTeacherDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    dashboardData,
    assignedSubjects,
    isLoading,
    isLoadingDashboard,
    isLoadingSubjects,
    dashboardError,
    subjectsError
  } = usePlatformTeacher(user?.id || '');

  if (isLoading) {
    return (
      <PlatformTeacherLayout>
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading dashboard...</div>
      </div>
      </PlatformTeacherLayout>
    );
  }

  if (dashboardError || subjectsError) {
    return (
      <PlatformTeacherLayout>
      <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-600">
            Error: {dashboardError?.message || subjectsError?.message || 'Failed to load dashboard'}
          </div>
      </div>
      </PlatformTeacherLayout>
    );
  }

  return (
    <PlatformTeacherLayout>
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Platform Teacher Dashboard</h1>
        <p className="text-gray-600 mt-2">Create and manage subject content for platform</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Subjects</p>
                <p className="text-2xl font-bold text-gray-900">
                  {dashboardData?.totalSubjects || 0}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Questions</p>
                <p className="text-2xl font-bold text-gray-900">
                  {dashboardData?.totalQuestions || 0}
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <HelpCircle className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Published Subjects</p>
                <p className="text-2xl font-bold text-gray-900">
                  {dashboardData?.publishedSubjects || 0}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Functionality Cards */}
      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
        {/* Subject Management */}
        <Card className="hover:shadow-lg transition-shadow cursor-pointer flex flex-col h-full">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Layers className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <CardTitle>Subject Management</CardTitle>
                <CardDescription>Content & Publish</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col flex-grow">
            <p className="text-sm text-gray-600 mb-4">
              View, edit, and publish subjects. Upload textbooks, create lesson content, validate, and enable for schools.
            </p>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Ready to Publish:</span>
                <span className="font-medium text-blue-600">
                  {assignedSubjects.filter(s => s.status === 'complete').length}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">In Progress:</span>
                <span className="font-medium text-orange-600">
                  {assignedSubjects.filter(s => s.status === 'incomplete').length}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Published:</span>
                <span className="font-medium text-green-600">
                  {assignedSubjects.filter(s => s.status === 'published').length}
                </span>
              </div>
            </div>
            <Button className="w-full mt-auto" onClick={() => {
              navigate('/platform-teacher/subjects');
            }}>
              Manage Subjects
            </Button>
          </CardContent>
        </Card>

        {/* Question Bank */}
        <Card className="hover:shadow-lg transition-shadow cursor-pointer flex flex-col h-full">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <HelpCircle className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <CardTitle>Question Bank</CardTitle>
                <CardDescription>Practice & Exam</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col flex-grow">
            <p className="text-sm text-gray-600 mb-4">
              Create and manage practice questions and exam questions for each subject. Categorize by marks, difficulty, and topic.
            </p>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total Questions:</span>
                <span className="font-medium">{dashboardData?.totalQuestions || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Needs Review:</span>
                <span className="font-medium text-orange-600">0</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">By Subject:</span>
                <span className="font-medium">{assignedSubjects.length} subjects</span>
              </div>
            </div>
            <Button className="w-full bg-purple-600 hover:bg-purple-700 mt-auto" onClick={() => {
              navigate('/platform-teacher/questions');
            }}>
              Manage Questions
            </Button>
          </CardContent>
        </Card>

        {/* AI Training */}
        <Card className="hover:shadow-lg transition-shadow cursor-pointer flex flex-col h-full">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Brain className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <CardTitle>AI Training</CardTitle>
                <CardDescription>Model Refinement</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col flex-grow">
            <p className="text-sm text-gray-600 mb-4">
              Review AI explanations, assessment feedback, and continuously improve the AI model based on student interactions.
            </p>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">AI Responses:</span>
                <span className="font-medium">0</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Needs Review:</span>
                <span className="font-medium text-orange-600">0</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Training Data:</span>
                <span className="font-medium">Updated daily</span>
              </div>
            </div>
            <Button className="w-full bg-orange-600 hover:bg-orange-700 mt-auto" onClick={() => {
              navigate('/platform-teacher/ai-training');
            }}>
              Review AI
            </Button>
          </CardContent>
        </Card>

        {/* Practice Configuration */}
        <Card className="hover:shadow-lg transition-shadow cursor-pointer flex flex-col h-full">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                <Settings className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <CardTitle>Practice Configuration</CardTitle>
                <CardDescription>Daily & Exam</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col flex-grow">
            <p className="text-sm text-gray-600 mb-4">
              Create and manage practice configurations for daily practice and exams. Configure question distribution and time limits.
            </p>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total Configs:</span>
                <span className="font-medium">-</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Daily Configs:</span>
                <span className="font-medium">-</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Exam Configs:</span>
                <span className="font-medium">-</span>
              </div>
            </div>
            <Button className="w-full bg-indigo-600 hover:bg-indigo-700 mt-auto" onClick={() => {
              navigate('/platform-teacher/practice-configurations');
            }}>
              Manage Configurations
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks to get you started</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => {
              // TODO: Navigate to new subject creation
              console.log('Start New Subject');
            }}>
              <Layers className="w-4 h-4 mr-2" />
              Start New Subject
            </Button>
            <Button variant="outline" onClick={() => {
              // TODO: Navigate to textbook upload
              console.log('Upload Textbook');
            }}>
              <Upload className="w-4 h-4 mr-2" />
              Upload Textbook
            </Button>
            <Button variant="outline" onClick={() => {
              // TODO: Navigate to question creation
              console.log('Add Questions');
            }}>
              <HelpCircle className="w-4 h-4 mr-2" />
              Add Questions
            </Button>
            <Button variant="outline" onClick={() => {
              // TODO: Navigate to AI review
              console.log('Review AI');
            }}>
              <Brain className="w-4 h-4 mr-2" />
              Review AI
            </Button>
            <Button variant="outline" onClick={() => {
              // TODO: Navigate to publishing
              console.log('Publish Subject');
            }}>
              <CheckCircle className="w-4 h-4 mr-2" />
              Publish Subject
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
    </PlatformTeacherLayout>
  );
}
