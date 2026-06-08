import { useNavigate, useParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen } from "lucide-react";
import { useLessonsPageData } from '@/hooks/useLessonsPageData';
import { useAuth } from '@/hooks/useAuth';
import { Skeleton } from "@/components/ui/skeleton";

// Function to get CSS text color based on completion status
const getStatusColor = (current: number, total: number, isDue: boolean) => {
  if (current === total) return "text-green-600 font-medium";
  if (isDue) return "text-red-600 font-medium";
  return "";
};

export const DesktopLessonsView: React.FC = () => {
  const navigate = useNavigate();
  const { subjectId } = useParams<{ subjectId: string }>();
  const { user } = useAuth();

  // Use the new hook with proper UI models
  const { data: lessonsPageData, isLoading, error } = useLessonsPageData(subjectId);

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
          {[1, 2, 3].map((i) => (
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

  if (error || !lessonsPageData) {
    return (
      <div className="text-center p-8">
        <p className="text-lg text-red-600">Failed to load subject data</p>
        <Button onClick={() => window.location.reload()} className="mt-4">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center mb-8">
        <Button variant="outline" size="icon" className="mr-2" onClick={() => navigate('/subjects', { replace: true })}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">
            {lessonsPageData.subjectName} Lessons
          </h1>
          <p className="text-muted-foreground">
            Select a lesson to view its topics
          </p>
        </div>
      </div>
      
      {lessonsPageData.lessons.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {lessonsPageData.lessons.map((lesson) => (
            <Card key={lesson.id} className="overflow-hidden">
              <div className="p-6">
                <h3 className="text-xl font-semibold mb-2">{lesson.title}</h3>
                <p className="text-sm text-muted-foreground mb-4">{lesson.description}</p>
                
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between">
                    <span className="text-sm">Taught Topics</span>
                    <span className={`text-sm ${getStatusColor(lesson.taughtTopics, lesson.totalTopics, false)}`}>
                      {lesson.taughtTopics}/{lesson.totalTopics}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Revised Topics</span>
                    <span className={`text-sm ${getStatusColor(lesson.revisedTopics, lesson.taughtTopics, lesson.dueForRevision)}`}>
                      {lesson.revisedTopics}/{lesson.taughtTopics}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Practiced Topics</span>
                    <span className={`text-sm ${getStatusColor(lesson.practicedTopics, lesson.revisedTopics, lesson.dueForRevision)}`}>
                      {lesson.practicedTopics}/{lesson.revisedTopics}
                    </span>
                  </div>
                </div>
                
                <Button 
                  className="w-full gap-2"
                  onClick={() => navigate(`/subjects/${subjectId}/lessons/${lesson.id}/topics`)}
                >
                  <BookOpen className="h-4 w-4" />
                  View Topics
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center p-8 bg-muted rounded-lg">
          <p className="text-lg">No lessons available for this subject yet.</p>
        </div>
      )}
    </div>
  );
};
