import React, { useState } from 'react';
import { TeacherLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar, Clock, BookOpen, CheckCircle2, Settings2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useSchoolTeacherExamSchedule } from '@/hooks/useSchoolTeacherExamSchedule';
import { useSchoolTeacherExamPracticeConfig } from '@/hooks/useSchoolTeacherExamPracticeConfig';
import { toast } from 'sonner';
import type { UISchoolTeacherSubjectExam } from '@/services/schoolTeacherExamScheduleService';

export default function SchoolTeacherExamSchedulePage() {
  const { user } = useAuth();
  const { examSchedules, isLoading, error, refetch } = useSchoolTeacherExamSchedule(user?.id);
  const { examConfigs, isLoadingConfigs, assignConfig, isAssigning } = useSchoolTeacherExamPracticeConfig();
  const [assigningExamId, setAssigningExamId] = useState<string | null>(null);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'upcoming':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Upcoming</Badge>;
      case 'completed':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Completed</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Cancelled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateRange = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (start.getTime() === end.getTime()) {
      return formatDate(startDate);
    }
    
    return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
  };

  const handleAssignPracticeConfig = async (exam: UISchoolTeacherSubjectExam, configId: string) => {
    if (!configId) return;
    setAssigningExamId(exam.id);
    try {
      await assignConfig({ schoolGradeExamId: exam.id, practiceConfigurationId: configId });
      toast.success('Practice configuration assigned', {
        description: `Students can now take practice exams for ${exam.subjectName} using this configuration.`,
      });
      refetch();
    } catch (err) {
      toast.error('Failed to assign practice configuration', {
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setAssigningExamId(null);
    }
  };

  // Calculate stats
  const totalExams = examSchedules.reduce((sum, schedule) => sum + schedule.subjectExams.length, 0);
  const upcomingExams = examSchedules.reduce(
    (sum, schedule) => sum + schedule.subjectExams.filter(exam => exam.status === 'upcoming').length,
    0
  );
  const completedExams = examSchedules.reduce(
    (sum, schedule) => sum + schedule.subjectExams.filter(exam => exam.status === 'completed').length,
    0
  );

  if (isLoading) {
    return (
      <TeacherLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <Skeleton className="h-9 w-64 mb-2" />
              <Skeleton className="h-5 w-96" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
          <Skeleton className="h-96" />
        </div>
      </TeacherLayout>
    );
  }

  if (error) {
    return (
      <TeacherLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Exam Schedule</h1>
            <p className="text-gray-600 mt-2">View exam schedules for your assigned subjects</p>
          </div>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center text-red-600">
                Error loading exam schedules. Please try again.
              </div>
            </CardContent>
          </Card>
        </div>
      </TeacherLayout>
    );
  }

  return (
    <TeacherLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Exam Schedule</h1>
            <p className="text-gray-600 mt-2">View exam schedules for your assigned subjects</p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Exams</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalExams}</div>
              <p className="text-xs text-muted-foreground">
                Across all schedules
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Upcoming</CardTitle>
              <Clock className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{upcomingExams}</div>
              <p className="text-xs text-muted-foreground">
                Scheduled exams
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{completedExams}</div>
              <p className="text-xs text-muted-foreground">
                Finished exams
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Exam Periods</CardTitle>
              <Calendar className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{examSchedules.length}</div>
              <p className="text-xs text-muted-foreground">
                Exam schedules
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Exam Schedules */}
        {examSchedules.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Exam Schedules</h3>
                <p className="text-gray-600">
                  No exam schedules have been created for your assigned subjects yet.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {examSchedules.map((schedule) => (
              <Card key={schedule.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl">{schedule.examName}</CardTitle>
                      <CardDescription className="mt-1 flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDateRange(schedule.startDate, schedule.endDate)}</span>
                      </CardDescription>
                    </div>
                    <Badge variant="outline" className="text-sm">
                      {schedule.subjectExams.length} {schedule.subjectExams.length === 1 ? 'Exam' : 'Exams'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {schedule.subjectExams.map((exam) => (
                      <div key={exam.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="text-lg font-semibold">{exam.subjectName}</h3>
                              {getStatusBadge(exam.status)}
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                  <BookOpen className="h-4 w-4" />
                                  <span>{exam.subjectName}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                  <Calendar className="h-4 w-4" />
                                  <span>{formatDate(exam.date)}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                  <Settings2 className="h-4 w-4" />
                                  <span>
                                    Practice config:{' '}
                                    {exam.practiceConfigurationSummary ?? 'Not set'}
                                  </span>
                                </div>
                              </div>
                              
                              {exam.topics.length > 0 && (
                                <div>
                                  <p className="text-sm font-medium text-gray-700 mb-1">Topics Covered:</p>
                                  <div className="flex flex-wrap gap-1">
                                    {exam.topics.map((topic) => (
                                      <Badge key={topic.id} variant="outline" className="text-xs">
                                        {topic.topicTitle}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="ml-4 flex flex-col items-end gap-2">
                            <label className="text-xs font-medium text-muted-foreground">
                              Assign practice config
                            </label>
                            <Select
                              value={exam.practiceConfigurationId ?? ''}
                              onValueChange={(value) => value && handleAssignPracticeConfig(exam, value)}
                              disabled={isLoadingConfigs || assigningExamId === exam.id}
                            >
                              <SelectTrigger className="w-[220px]">
                                <SelectValue placeholder="Select configuration" />
                              </SelectTrigger>
                              <SelectContent>
                                {examConfigs.map((config) => (
                                  <SelectItem key={config.id} value={config.id}>
                                    {config.totalMarks} marks, {config.totalTime ?? 0} min
                                  </SelectItem>
                                ))}
                                {examConfigs.length === 0 && !isLoadingConfigs && (
                                  <div className="px-2 py-4 text-sm text-muted-foreground text-center">
                                    No Exam configurations available. Ask platform admin to create one.
                                  </div>
                                )}
                              </SelectContent>
                            </Select>
                            {assigningExamId === exam.id && (
                              <span className="text-xs text-muted-foreground">Assigning...</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </TeacherLayout>
  );
}
