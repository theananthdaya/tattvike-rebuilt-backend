import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useLessonsPageData } from '@/hooks/useLessonsPageData';
import { usePageEnterScrollTop } from '@/hooks/usePageEnterScrollTop';

export const MobileLessonsView: React.FC = () => {
  const navigate = useNavigate();
  const { subjectId } = useParams<{ subjectId: string }>();
  const { data: lessonsPageData, isLoading, error } = useLessonsPageData(subjectId);
  
  // Scroll to top when component mounts
  usePageEnterScrollTop();

  const handleLessonClick = (lessonId: string) => {
    navigate(`/subjects/${subjectId}/lessons/${lessonId}/topics`);
  };

  const handleBackClick = () => {
    navigate('/subjects', { replace: true });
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
          <div className="flex gap-3">
            <Skeleton className="flex-1 h-24" />
            <Skeleton className="flex-1 h-24" />
          </div>
          <div className="space-y-3">
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !lessonsPageData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="brand-gradient p-6 rounded-b-3xl mb-6">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="icon" 
              className="w-10 h-10 bg-white/20 rounded-full hover:bg-white/30"
              onClick={handleBackClick}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">Subject</h1>
              <p className="text-blue-100 text-sm">Loading...</p>
            </div>
          </div>
        </div>
        <div className="p-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-600">
              Unable to load lessons data. Please try again later.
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
              onClick={handleBackClick}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">{lessonsPageData.subjectName}</h1>
              <p className="text-blue-100 text-sm">Class {lessonsPageData.grade} - {lessonsPageData.board}</p>
            </div>
          </div>
        </div>
        
        {/* Subject Progress Summary */}
        <div className="flex gap-4 mt-4">
          <div className="flex-1 bg-white/20 rounded-lg p-3">
            <div className="text-xs text-blue-100 mb-1">Overall Progress</div>
            <div className="text-xl font-bold">{Math.round(lessonsPageData.overallProgress.percentage)}%</div>
          </div>
          <div className="flex-1 bg-white/20 rounded-lg p-3">
            <div className="text-xs text-blue-100 mb-1">Lessons</div>
            <div className="text-xl font-bold">{lessonsPageData.overallProgress.lessonsCompleted}/{lessonsPageData.overallProgress.totalLessons}</div>
          </div>
        </div>
      </div>
      
      <div className="px-4 pb-24">
        {/* Section Header */}
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-5 h-5 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Lessons</h2>
        </div>

        {/* Lessons List */}
        {lessonsPageData.lessons.length > 0 ? (
          <div>
            {lessonsPageData.lessons.map((lesson) => (
              <div key={lesson.id} className="bg-white rounded-2xl p-6 mb-4 shadow-sm border border-gray-100 transition-all duration-200 active:scale-98">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                      <BookOpen className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{lesson.title}</h3>
                      <p className="text-sm text-gray-500">{lesson.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">{Math.round(lesson.overallPercentage)}%</div>
                    <div className="text-xs text-gray-500">Complete</div>
                  </div>
                </div>
                
                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600">Topics Progress</span>
                    <span className="text-gray-900 font-medium">{lesson.taughtTopics}/{lesson.totalTopics} topics</span>
                  </div>
                  <Progress value={lesson.overallPercentage} className="h-3" />
                </div>
                
                {/* Topic Summary */}
                <div className="flex gap-4 mb-4 text-xs">
                  <div className="flex items-center gap-1">
                    <BookOpen className="w-3 h-3 text-blue-600" />
                    <span className="text-gray-600">Taught</span>
                    <span className="text-blue-600 font-medium">{lesson.taughtTopics}/{lesson.totalTopics}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-gray-600">Revised</span>
                    <span className="text-orange-500 font-medium">{lesson.revisedTopics}/{lesson.taughtTopics || 0}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-gray-600">Done</span>
                    <span className="text-green-600 font-medium">{lesson.practicedTopics}/{lesson.revisedTopics || 0}</span>
                  </div>
                </div>
                
                <Button 
                  className="w-full py-4 px-4 rounded-xl font-semibold text-sm"
                  onClick={() => handleLessonClick(lesson.id)}
                >
                  {lesson.totalTopics === 0 ? 'Not Started' : 
                   lesson.taughtTopics === lesson.totalTopics && lesson.practicedTopics === lesson.revisedTopics ? 'Review & Practice' :
                   lesson.taughtTopics > 0 ? 'Continue Learning' : 'Start Learning'}
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center p-8 bg-muted rounded-lg">
            <p className="text-lg">No lessons available for this subject yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};
