import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, List, Check, BookOpen } from "lucide-react";
import { TopicStatus } from "@/components/layout/TopicStatus";
import { useLessonsPageData } from '@/hooks/useLessonsPageData';
import { Skeleton } from "@/components/ui/skeleton";
import { markTopicAsTaught } from '@/services/topicService';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { usePageEnterScrollTop } from '@/hooks/usePageEnterScrollTop';

export const DesktopTopicsListView: React.FC = () => {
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

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center mb-8">
          <Skeleton className="h-10 w-10 mr-2" />
          <div>
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="overflow-hidden">
              <div className="p-6">
                <Skeleton className="h-6 w-32 mb-2" />
                <Skeleton className="h-4 w-48 mb-4" />
                <div className="space-y-3 mb-4">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                </div>
                <Skeleton className="h-10 w-full" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error || !lessonsPageData || !lessonData) {
    return (
      <div className="text-center p-8">
        <p className="text-lg text-red-600">Failed to load topics data</p>
        <Button onClick={() => window.location.reload()} className="mt-4">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-8">
        <Button variant="outline" size="icon" onClick={() => navigate(`/subjects/${subjectId}`, { replace: true })}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">
            {lessonData.title} Topics
          </h1>
          <p className="text-muted-foreground">
            Select a topic to start learning
          </p>
        </div>
      </div>
      
      {lessonData.topics.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {lessonData.topics.map((topic) => (
            <Card key={topic.id} className="overflow-hidden flex flex-col h-full">
              <div className="p-6 flex flex-col h-full">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xl font-semibold">{topic.title}</h3>
                  <TopicStatus status={topic.status} />
                </div>
                <p className="text-sm text-muted-foreground mb-4">{topic.description}</p>
                
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between">
                    <span className="text-sm">Status</span>
                    <span className="text-sm font-medium">{topic.status}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Practice Attempts</span>
                    <span className="text-sm font-medium">{topic.practiceAttempts}</span>
                  </div>
                </div>
                
                <div className="mt-auto">
                  {topic.status === 'Not Started' ? (
                    <Button 
                      className="w-full gap-2 bg-green-600 hover:bg-green-700"
                      onClick={() => handleMarkAsTaught(topic.id)}
                    >
                      <Check className="h-4 w-4" />
                      Mark as Taught
                    </Button>
                  ) : (
                    <Button 
                      className="w-full gap-2"
                      onClick={() => handleTopicClick(topic.id)}
                    >
                      <BookOpen className="h-4 w-4" />
                      Continue Learning
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center p-8 bg-muted rounded-lg">
          <p className="text-lg">No topics available for this lesson yet.</p>
        </div>
      )}
    </div>
  );
};
