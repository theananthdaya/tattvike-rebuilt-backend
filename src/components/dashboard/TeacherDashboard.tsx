import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, Calendar, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TeacherSidebar } from '@/components/layout/TeacherSidebar';
import { ErrorBoundary } from 'react-error-boundary';
import { NavigationGuard } from '@/components/auth/NavigationGuard';

const ErrorFallback = ({ error, resetErrorBoundary }: { error: Error; resetErrorBoundary: () => void }) => {
  return (
    <Card className="mx-auto max-w-xl mt-8">
      <CardContent className="pt-6 flex flex-col items-center">
        <div className="h-12 w-12 text-red-500 mb-4">⚠️</div>
        <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
        <p className="text-muted-foreground mb-4">
          {error.message || "An unexpected error occurred while loading the dashboard."}
        </p>
        <Button onClick={resetErrorBoundary}>Try again</Button>
      </CardContent>
    </Card>
  );
};

export function TeacherDashboard() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen w-full bg-background">
      <TeacherSidebar
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <main className="flex-1 overflow-auto p-6">
        <div className="mx-auto max-w-7xl">
          <ErrorBoundary FallbackComponent={ErrorFallback}>
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Teacher Dashboard</h1>
                  <p className="text-gray-600 mt-2">Manage your subjects, exams, and student progress</p>
                </div>
              </div>

              {/* Main Content Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Exam Topic Management */}
                <Card className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center space-x-2">
                      <BookOpen className="h-5 w-5 text-blue-600" />
                      <CardTitle>Exam Topic Management</CardTitle>
                    </div>
                    <CardDescription>
                      Add and manage topics for your subject exams
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      Map topics to exams, track ownership, and manage exam content
                    </p>
                    <Button asChild className="w-full">
                      <Link to="/teacher/exam-topics">
                        Manage Exam Topics
                      </Link>
                    </Button>
                  </CardContent>
                </Card>

                {/* Exam Schedule */}
                <Card className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-5 w-5 text-purple-600" />
                      <CardTitle>Exam Schedule</CardTitle>
                    </div>
                    <CardDescription>
                      View and manage exam schedules
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      Check upcoming exams and manage exam timings
                    </p>
                    <Button asChild className="w-full" variant="outline">
                      <Link to="/teacher/exam-schedule">
                        View Schedule
                      </Link>
                    </Button>
                  </CardContent>
                </Card>

                {/* Settings */}
                <Card className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center space-x-2">
                      <Settings className="h-5 w-5 text-gray-600" />
                      <CardTitle>Settings</CardTitle>
                    </div>
                    <CardDescription>
                      Manage your account and preferences
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      Update profile, change password, and configure notifications
                    </p>
                    <Button asChild className="w-full" variant="outline">
                      <Link to="/teacher/settings">
                        Manage Settings
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-blue-600">5</div>
                    <div className="text-sm text-gray-600">Subjects Teaching</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-green-600">12</div>
                    <div className="text-sm text-gray-600">Upcoming Exams</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-purple-600">150</div>
                    <div className="text-sm text-gray-600">Total Students</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-orange-600">85%</div>
                    <div className="text-sm text-gray-600">Avg. Performance</div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
} 