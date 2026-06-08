import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, List, Equal, ChevronRight, FileText, Grid3X3, Check, Play, Lock, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useLessonsPageData } from '@/hooks/useLessonsPageData';
import { markTopicAsTaught } from '@/services/topicService';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { TopicWithProgress } from '@/lib/types/uiModels';
import { usePageEnterScrollTop } from '@/hooks/usePageEnterScrollTop';

export const MobileTopicsListView: React.FC = () => {
  const navigate = useNavigate();
  const { subjectId, lessonId } = useParams<{ subjectId: string; lessonId: string }>();
  const { data: lessonsPageData, isLoading, error } = useLessonsPageData(subjectId);
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Scroll to top when component mounts
  usePageEnterScrollTop();

  // Find the specific lesson
  const lessonData = lessonId ? lessonsPageData?.lessons.find(lesson => lesson.id === lessonId) : null;

  const handleTopicClick = (topicId: string) => {
    navigate(`/topic/${topicId}`, { 
      state: { 
        returnTo: `/subjects/${subjectId}/lessons/${lessonId}/topics` 
      } 
    });
  };

  const handleMarkAsTaught = async (topicId: string) => {
    if (!user) return;
    
    try {
      await markTopicAsTaught(user.id, topicId);
      
      // Invalidate the lessons page data to refresh the status
      await queryClient.invalidateQueries({
        queryKey: ['lessons-page-data', user.id, subjectId]
      });
      
      toast({
        title: "Success",
        description: "Topic marked as taught successfully!",
      });
      // After marking as taught, navigate to topic
      navigate(`/topic/${topicId}`, { 
        state: { 
          returnTo: `/subjects/${subjectId}/lessons/${lessonId}/topics` 
        } 
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to mark topic as taught. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getTopicIcon = (title: string) => {
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes('equation') || lowerTitle.includes('linear')) return Equal;
    if (lowerTitle.includes('inequality') || lowerTitle.includes('greater')) return ChevronRight;
    if (lowerTitle.includes('word') || lowerTitle.includes('problem')) return FileText;
    if (lowerTitle.includes('system') || lowerTitle.includes('multiple')) return Grid3X3;
    return List;
  };

  const getStepStatus = (topic: TopicWithProgress, step: 'learn' | 'revise' | 'practice') => {
    switch (step) {
      case 'learn':
        return topic.status !== 'Not Started';
      case 'revise':
        return ['Revised', 'Practice 1', 'Practiced'].includes(topic.status);
      case 'practice':
        return ['Practice 1', 'Practiced'].includes(topic.status);
      default:
        return false;
    }
  };

  const getStepIcon = (isCompleted: boolean, isNext: boolean) => {
    if (isCompleted) return Check;
    if (isNext) return Play;
    return Lock;
  };

  const getStepColor = (isCompleted: boolean, isNext: boolean) => {
    if (isCompleted) return 'bg-green-50 border-green-200';
    if (isNext) return 'bg-orange-50 border-orange-200';
    return 'bg-gray-50 border-gray-200';
  };

  const getStepTextColor = (isCompleted: boolean, isNext: boolean) => {
    if (isCompleted) return 'text-green-600';
    if (isNext) return 'text-orange-600';
    return 'text-gray-400';
  };

  const getStepStatusText = (isCompleted: boolean, isNext: boolean) => {
    if (isCompleted) return 'Completed';
    if (isNext) return 'Next';
    return 'Locked';
  };

  const getActionButtons = (topic: TopicWithProgress) => {
    if (topic.status === 'Not Started') {
      return (
        <div className="flex gap-2">
          <Button 
            className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-xl font-semibold text-sm gap-2"
            onClick={() => handleMarkAsTaught(topic.id)}
          >
            <Check className="h-4 w-4" />
            Mark as Taught
          </Button>
        </div>
      );
    }

    return (
      <div className="flex gap-2">
        <Button 
          className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-xl font-semibold text-sm gap-2"
          onClick={() => handleTopicClick(topic.id)}
        >
          <BookOpen className="h-4 w-4" />
          Continue Learning
        </Button>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="brand-gradient p-6 rounded-b-3xl mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Skeleton className="w-10 h-10 rounded-full" />
            <div>
              <Skeleton className="h-6 w-32 mb-2" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
          <div className="flex gap-4">
            <Skeleton className="flex-1 h-20" />
            <Skeleton className="flex-1 h-20" />
          </div>
        </div>
        <div className="p-4 space-y-4">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-48" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !lessonsPageData || !lessonData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="brand-gradient p-6 rounded-b-3xl mb-6">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="icon" 
              className="w-10 h-10 bg-white/20 rounded-full hover:bg-white/30"
              onClick={() => navigate(`/subjects/${subjectId}`, { replace: true })}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">Lesson</h1>
              <p className="text-blue-100 text-sm">Loading...</p>
            </div>
          </div>
        </div>
        <div className="p-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-600">
              Unable to load topics data. Please try again later.
            </p>
            <Button 
              variant="outline" 
              size="sm" 
              className="mt-2"
              onClick={() => window.location.reload()}
            >
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Calculate lesson progress
  const completedTopics = lessonData.topics.filter(topic => topic.status === 'Practiced').length;
  const totalTopics = lessonData.topics.length;
  const lessonProgress = totalTopics > 0 ? (completedTopics / totalTopics) * 100 : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <div className="brand-gradient p-6 rounded-b-3xl mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="icon" 
              className="w-10 h-10 bg-white/20 rounded-full hover:bg-white/30"
              onClick={() => navigate(`/subjects/${subjectId}`, { replace: true })}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">{lessonData.title}</h1>
              <p className="text-blue-100 text-sm">{lessonsPageData.subjectName} - Class {lessonsPageData.grade}</p>
            </div>
          </div>
        </div>
        
        {/* Lesson Progress Summary */}
        <div className="flex gap-4 mt-4">
          <div className="flex-1 bg-white/20 rounded-lg p-3">
            <div className="text-xs text-blue-100 mb-1">Lesson Progress</div>
            <div className="text-xl font-bold">{Math.round(lessonProgress)}%</div>
          </div>
          <div className="flex-1 bg-white/20 rounded-lg p-3">
            <div className="text-xs text-blue-100 mb-1">Topics</div>
            <div className="text-xl font-bold">{completedTopics}/{totalTopics}</div>
          </div>
        </div>
      </div>
      
      <div className="px-4 pb-24">
        {/* Section Header */}
        <div className="flex items-center gap-2 mb-4">
          <List className="w-5 h-5 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Topics</h2>
        </div>

        {/* Topics List */}
        {lessonData.topics.length > 0 ? (
          <div className="space-y-4">
            {lessonData.topics.map((topic) => {
              const TopicIcon = getTopicIcon(topic.title);
              const learnCompleted = getStepStatus(topic, 'learn');
              const reviseCompleted = getStepStatus(topic, 'revise');
              const practiceCompleted = getStepStatus(topic, 'practice');
              
              const reviseNext = learnCompleted && !reviseCompleted;
              const practiceNext = reviseCompleted && !practiceCompleted;
              
              const topicProgress = practiceCompleted ? 100 : reviseCompleted ? 67 : learnCompleted ? 33 : 0;
              const completedSteps = [learnCompleted, reviseCompleted, practiceCompleted].filter(Boolean).length;

              return (
                <div key={topic.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 transition-all duration-200 active:scale-98">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                        <TopicIcon className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">{topic.title}</h3>
                        <p className="text-sm text-gray-500">{topic.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600">{topicProgress}%</div>
                      <div className="text-xs text-gray-500">Complete</div>
                    </div>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600">Learning Progress</span>
                      <span className="text-gray-900 font-medium">{completedSteps}/3 steps</span>
                    </div>
                    <Progress value={topicProgress} className="h-3" />
                  </div>
                  
                  {/* Learning Steps */}
                  <div className="space-y-3 mb-4">
                    {/* Learn Step */}
                    <div className={`flex items-center justify-between p-3 rounded-lg border ${getStepColor(learnCompleted, false)}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          learnCompleted ? 'bg-green-100' : 'bg-gray-100'
                        }`}>
                          {React.createElement(getStepIcon(learnCompleted, false), {
                            className: `w-4 h-4 ${getStepTextColor(learnCompleted, false)}`
                          })}
                        </div>
                        <span className={`text-sm font-medium ${
                          learnCompleted ? 'text-gray-900' : 'text-gray-400'
                        }`}>Learn</span>
                      </div>
                      <span className={`text-xs font-medium ${getStepTextColor(learnCompleted, false)}`}>
                        {getStepStatusText(learnCompleted, false)}
                      </span>
                    </div>

                    {/* Revise Step */}
                    <div className={`flex items-center justify-between p-3 rounded-lg border ${getStepColor(reviseCompleted, reviseNext)}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          reviseCompleted ? 'bg-green-100' : reviseNext ? 'bg-orange-100' : 'bg-gray-100'
                        }`}>
                          {React.createElement(getStepIcon(reviseCompleted, reviseNext), {
                            className: `w-4 h-4 ${getStepTextColor(reviseCompleted, reviseNext)}`
                          })}
                        </div>
                        <span className={`text-sm font-medium ${
                          reviseCompleted || reviseNext ? 'text-gray-900' : 'text-gray-400'
                        }`}>Revise</span>
                      </div>
                      <span className={`text-xs font-medium ${getStepTextColor(reviseCompleted, reviseNext)}`}>
                        {getStepStatusText(reviseCompleted, reviseNext)}
                      </span>
                    </div>

                    {/* Practice Step */}
                    <div className={`flex items-center justify-between p-3 rounded-lg border ${getStepColor(practiceCompleted, practiceNext)}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          practiceCompleted ? 'bg-green-100' : practiceNext ? 'bg-orange-100' : 'bg-gray-100'
                        }`}>
                          {React.createElement(getStepIcon(practiceCompleted, practiceNext), {
                            className: `w-4 h-4 ${getStepTextColor(practiceCompleted, practiceNext)}`
                          })}
                        </div>
                        <span className={`text-sm font-medium ${
                          practiceCompleted || practiceNext ? 'text-gray-900' : 'text-gray-400'
                        }`}>Practice</span>
                      </div>
                      <span className={`text-xs font-medium ${getStepTextColor(practiceCompleted, practiceNext)}`}>
                        {getStepStatusText(practiceCompleted, practiceNext)}
                      </span>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  {getActionButtons(topic)}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center p-8 bg-muted rounded-lg">
            <p className="text-lg">No topics available for this lesson yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};
