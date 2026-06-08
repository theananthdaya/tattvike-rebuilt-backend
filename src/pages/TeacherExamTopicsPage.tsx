import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Trash2, 
  User, 
  Calendar, 
  BookOpen, 
  Clock,
  CheckCircle,
  AlertCircle,
  ChevronRight
} from 'lucide-react';
import { useTeacherExamSelection } from '@/hooks/useTeacherExamTopicManagement';
import { TeacherExamTopicList } from '@/components/teacher/TeacherExamTopicList';
import { AddTopicDialog } from '@/components/teacher/AddTopicDialog';
import { TeacherLayout } from '@/components/layout/RoleBasedLayouts';
import { ErrorBoundary } from 'react-error-boundary';

const ErrorFallback = ({ error, resetErrorBoundary }: { error: Error; resetErrorBoundary: () => void }) => {
  return (
    <div className="mx-auto max-w-xl mt-8">
      <div className="pt-6 flex flex-col items-center">
        <div className="h-12 w-12 text-red-500 mb-4">⚠️</div>
        <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
        <p className="text-muted-foreground mb-4">
          {error.message || "An unexpected error occurred while loading the exam topics."}
        </p>
        <button onClick={resetErrorBoundary} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          Try again
        </button>
      </div>
    </div>
  );
};

export function TeacherExamTopicsPage() {
  const [isAddTopicDialogOpen, setIsAddTopicDialogOpen] = useState(false);
  
  const {
    subjectsByExamSchedule,
    selectedExamSchedule,
    selectedSubject,
    selectedExamId,
    selectedBoardSubjectId,
    setSelectedExamScheduleId,
    setSelectedSubjectId,
    isLoading,
    error,
    isExamPast
  } = useTeacherExamSelection();

  if (isLoading) {
    return (
      <TeacherLayout>
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center justify-center h-64">
            <div className="text-lg">Loading your exam schedules...</div>
          </div>
        </div>
      </TeacherLayout>
    );
  }

  if (error) {
    return (
      <TeacherLayout>
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center justify-center h-64">
            <div className="text-lg text-red-600">Error loading exam schedules. Please try again.</div>
          </div>
        </div>
      </TeacherLayout>
    );
  }

  return (
    <TeacherLayout>
      <div className="mx-auto max-w-7xl">
        <ErrorBoundary FallbackComponent={ErrorFallback}>
          <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Exam Topic Management</h1>
                  <p className="text-gray-600 mt-2">Add and manage topics for your subject exams</p>
                </div>
              </div>

              {/* Exam Schedule Selection */}
              {subjectsByExamSchedule.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Calendar className="h-5 w-5" />
                      <span>Select Exam Schedule</span>
                    </CardTitle>
                    <CardDescription>
                      Choose an exam schedule to manage topics for your subjects
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Tabs 
                      value={selectedExamSchedule?.examScheduleId || ''} 
                      onValueChange={setSelectedExamScheduleId}
                      className="w-full"
                    >
                      <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 h-auto p-1 bg-gray-100">
                        {subjectsByExamSchedule.map((schedule) => (
                          <TabsTrigger
                            key={schedule.examScheduleId}
                            value={schedule.examScheduleId}
                            className="flex flex-col items-start space-y-2 p-4 h-auto data-[state=active]:bg-white data-[state=active]:border-blue-500 data-[state=active]:shadow-md data-[state=active]:ring-2 data-[state=active]:ring-blue-200"
                          >
                            <div className="flex items-center space-x-2 w-full">
                              {schedule.isUpcoming ? (
                                <Clock className="h-4 w-4 text-blue-600" />
                              ) : (
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              )}
                              <span className="font-medium text-sm">{schedule.examName}</span>
                              {schedule.isUpcoming && (
                                <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700">Upcoming</Badge>
                              )}
                            </div>
                            <div className="text-xs text-gray-500">
                              {new Date(schedule.examDate).toLocaleDateString('en-US', {
                                weekday: 'short',
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                              })}
                            </div>
                            <div className="text-xs text-gray-400">
                              {schedule.subjects.length} subject{schedule.subjects.length !== 1 ? 's' : ''}
                            </div>
                          </TabsTrigger>
                        ))}
                      </TabsList>
                    </Tabs>
                  </CardContent>
                </Card>
              )}

              {/* Subject Selection */}
              {selectedExamSchedule && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center space-x-2">
                          <BookOpen className="h-5 w-5" />
                          <span>Subjects</span>
                        </CardTitle>
                        <CardDescription>
                          {selectedExamSchedule.isUpcoming 
                            ? 'Select a subject to manage its exam topics' 
                            : 'View topics mapped for past exams (read-only)'
                          }
                        </CardDescription>
                      </div>
                      {selectedExamSchedule.isUpcoming && (
                        <Badge variant="outline" className="text-blue-600 border-blue-200">
                          <Clock className="h-3 w-3 mr-1" />
                          Upcoming
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {selectedExamSchedule.subjects.map((subject) => (
                        <Card
                          key={subject.id}
                          className={`cursor-pointer transition-all duration-200 hover:shadow-md border-2 ${
                            selectedSubject?.id === subject.id
                              ? 'border-blue-500 bg-blue-50 shadow-md'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => setSelectedSubjectId(subject.id)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0">
                                <h3 className="font-medium text-gray-900 truncate">
                                  {subject.title}
                                </h3>
                                <p className="text-sm text-gray-600">
                                  Grade {subject.grade}
                                </p>
                                <div className="flex items-center space-x-2 mt-2">
                                  <Badge 
                                    variant={subject.topicCount > 0 ? "default" : "secondary"}
                                    className="text-xs"
                                  >
                                    {subject.topicCount} topic{subject.topicCount !== 1 ? 's' : ''} mapped
                                  </Badge>
                                  {subject.topicCount === 0 && (
                                    <Badge variant="outline" className="text-xs text-orange-600 border-orange-200">
                                      <AlertCircle className="h-3 w-3 mr-1" />
                                      No topics
                                    </Badge>
                                  )}
                                </div>
                              </div>
                              <ChevronRight className="h-4 w-4 text-gray-400 flex-shrink-0" />
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Exam Topics Management */}
              {selectedSubject && selectedExamId && selectedBoardSubjectId && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center space-x-2">
                          <BookOpen className="h-5 w-5" />
                          <span>{selectedSubject.title}</span>
                        </CardTitle>
                        <CardDescription>
                          {isExamPast 
                            ? 'Topics mapped for this exam (read-only)' 
                            : 'Manage topics for this subject exam'
                          }
                        </CardDescription>
                      </div>
                      {!isExamPast && (
                        <Button onClick={() => setIsAddTopicDialogOpen(true)}>
                          <Plus className="h-4 w-4 mr-2" />
                          Add Topic
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <TeacherExamTopicList 
                      subjectExamId={selectedExamId}
                      boardSubjectId={selectedBoardSubjectId}
                      isReadOnly={isExamPast}
                    />
                  </CardContent>
                </Card>
              )}

              {/* Add Topic Dialog */}
              {selectedSubject && selectedExamId && selectedBoardSubjectId && !isExamPast && (
                <AddTopicDialog
                  open={isAddTopicDialogOpen}
                  onOpenChange={setIsAddTopicDialogOpen}
                  subjectExamId={selectedExamId}
                  boardSubjectId={selectedBoardSubjectId}
                  examName={selectedExamSchedule?.examName || ''}
                  subjectName={selectedSubject.title}
                />
              )}

              {/* No Exam Schedules State */}
              {subjectsByExamSchedule.length === 0 && !isLoading && (
                <Card>
                  <CardContent className="flex items-center justify-center h-32">
                    <div className="text-center text-gray-500">
                      <Calendar className="h-8 w-8 mx-auto mb-2" />
                      <p>No exam schedules found for your subjects</p>
                      <p className="text-sm">Contact your administrator to set up exam schedules</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* No Subject Selected State */}
              {selectedExamSchedule && selectedExamSchedule.subjects.length === 0 && (
                <Card>
                  <CardContent className="flex items-center justify-center h-32">
                    <div className="text-center text-gray-500">
                      <BookOpen className="h-8 w-8 mx-auto mb-2" />
                      <p>No subjects found for {selectedExamSchedule.examName}</p>
                      <p className="text-sm">Contact your administrator to assign subjects to this exam</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* No Subject Selected State */}
              {selectedExamSchedule && selectedExamSchedule.subjects.length > 0 && !selectedSubject && (
                <Card>
                  <CardContent className="flex items-center justify-center h-32">
                    <div className="text-center text-gray-500">
                      <BookOpen className="h-8 w-8 mx-auto mb-2" />
                      <p>Select a subject to view and manage its exam topics</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </ErrorBoundary>
        </div>
      </TeacherLayout>
  );
} 