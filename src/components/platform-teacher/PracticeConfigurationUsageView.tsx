import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { usePracticeConfiguration } from '@/hooks/usePracticeConfiguration';
import { UIPracticeConfiguration, UILessonTopicMapping } from '@/lib/types/uiModels';
import { AlertCircle, ExternalLink, Settings, BookOpen, FileText, Layers } from 'lucide-react';

interface PracticeConfigurationUsageViewProps {
  configuration: UIPracticeConfiguration | null;
  platformTeacherId: string;
  onBulkMap?: () => void;
}

export function PracticeConfigurationUsageView({
  configuration,
  platformTeacherId,
  onBulkMap
}: PracticeConfigurationUsageViewProps) {
  const navigate = useNavigate();
  const {
    useConfigurationUsage
  } = usePracticeConfiguration(platformTeacherId);

  const {
    data: usageData,
    isLoading,
    error
  } = useConfigurationUsage(configuration?.id || null);

  if (!configuration) {
    return (
      <Card>
        <CardContent className="pt-6">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Please select a configuration to view its usage.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64 mt-2" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Failed to load usage information. Please try again.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  if (!usageData || !usageData.subjects || usageData.subjects.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Configuration Usage</CardTitle>
          <CardDescription>
            {configuration.type} - {configuration.totalMarks} marks
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              This configuration is not currently assigned to any subjects.
            </AlertDescription>
          </Alert>
          {configuration.type === 'Daily' && onBulkMap && (
            <div className="mt-4">
              <Button onClick={onBulkMap} variant="outline">
                <Settings className="w-4 h-4 mr-2" />
                Map to Subjects
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  // Calculate statistics
  const totalSubjects = usageData.subjects.length;
  const totalLessons = usageData.subjects.reduce(
    (sum, subject) => sum + (subject.lessons?.length || 0),
    0
  );
  const totalTopics = usageData.subjects.reduce(
    (sum, subject) => sum + (subject.lessons?.reduce(
      (lessonSum, lesson) => lessonSum + (lesson.topics?.length || 0),
      0
    ) || 0),
    0
  );

  const handleSubjectClick = (subjectId: string) => {
    navigate(`/platform-teacher/subjects/${subjectId}`);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>Configuration Usage</CardTitle>
            <CardDescription className="mt-1">
              {usageData.configurationName || `${configuration.type} - ${configuration.totalMarks} marks`}
            </CardDescription>
          </div>
          {configuration.type === 'Daily' && onBulkMap && (
            <Button onClick={onBulkMap} variant="outline" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Bulk Change
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Statistics */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-700">{totalSubjects}</div>
            <div className="text-sm text-blue-600 mt-1">Subjects</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-700">{totalLessons}</div>
            <div className="text-sm text-green-600 mt-1">Lessons</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-700">{totalTopics}</div>
            <div className="text-sm text-purple-600 mt-1">Topics</div>
          </div>
        </div>

        {/* Info Alert */}
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-sm">
            {configuration.type === 'Daily' ? (
              <>
                This configuration is applied at the subject level. All topics within these subjects automatically inherit this configuration during daily practice.
              </>
            ) : (
              <>
                Exam practice configurations are assigned to school grade exams separately.
              </>
            )}
          </AlertDescription>
        </Alert>

        {/* Subjects List */}
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Subjects Using This Configuration
          </h3>
          <Accordion type="multiple" className="space-y-2">
            {usageData.subjects.map((subject) => {
              const lessonCount = subject.lessons?.length || 0;
              const topicCount = subject.lessons?.reduce(
                (sum, lesson) => sum + (lesson.topics?.length || 0),
                0
              ) || 0;

              return (
                <AccordionItem key={subject.id} value={subject.id} className="border rounded-lg px-4">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center justify-between w-full pr-4">
                      <div className="flex items-center gap-3">
                        <div>
                          <div className="font-medium text-left">{subject.title}</div>
                          {subject.boardTitle && subject.grade && (
                            <div className="text-sm text-gray-500 text-left mt-1">
                              {subject.boardTitle} - Grade {subject.grade}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <Badge variant="secondary">
                          {lessonCount} {lessonCount === 1 ? 'Lesson' : 'Lessons'}
                        </Badge>
                        <Badge variant="secondary">
                          {topicCount} {topicCount === 1 ? 'Topic' : 'Topics'}
                        </Badge>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-4 pt-2 pb-4">
                      {/* Subject Actions */}
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleSubjectClick(subject.id)}
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          View Subject Details
                        </Button>
                      </div>

                      {/* Lessons and Topics */}
                      {subject.lessons && subject.lessons.length > 0 ? (
                        <div className="space-y-3">
                          <div className="text-sm font-medium text-gray-700 flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            Lessons & Topics
                          </div>
                          <div className="space-y-2 pl-4 border-l-2 border-gray-200">
                            {subject.lessons.map((lesson) => (
                              <div key={lesson.id} className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <Layers className="w-4 h-4 text-gray-400" />
                                  <span className="font-medium text-sm">{lesson.title}</span>
                                  {lesson.topics && lesson.topics.length > 0 && (
                                    <Badge variant="outline" className="text-xs">
                                      {lesson.topics.length} {lesson.topics.length === 1 ? 'topic' : 'topics'}
                                    </Badge>
                                  )}
                                </div>
                                {lesson.topics && lesson.topics.length > 0 && (
                                  <div className="pl-6 space-y-1">
                                    {lesson.topics.map((topic) => (
                                      <div
                                        key={topic.id}
                                        className="text-sm text-gray-600 flex items-center gap-2"
                                      >
                                        <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                                        {topic.title}
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="text-sm text-gray-500 italic">
                          No lessons available for this subject.
                        </div>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        </div>
      </CardContent>
    </Card>
  );
}

