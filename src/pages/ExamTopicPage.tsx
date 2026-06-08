import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { StudentLayout } from "@/components/layout/RoleBasedLayouts";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, Bot } from "lucide-react";
import { ExamTopicStatus } from "@/components/layout/ExamTopicStatus";
import { toast } from "sonner";
import { useExamDetailsWithSubject } from "@/hooks/useExamDetails";
import { useExamTopics } from "@/hooks/useExamTopics";
import { useExamTopicWithProgress } from "@/hooks/useExamTopicWithProgress";
import { AIRevisionChat } from "@/components/revision/AIRevisionChat";
import { Skeleton } from "@/components/ui/skeleton";

const ExamTopicPage = () => {
  const navigate = useNavigate();
  const { examId: examScheduleId, subjectId: subjectExamId, topicId } = useParams();
  const [currentTab, setCurrentTab] = useState<'content' | 'revision'>('content');
  
  if (!examScheduleId || !subjectExamId || !topicId) {
    return <div>Exam schedule, subject exam, or topic not found</div>;
  }

  // Get subject exam details with subject name - subjectExamId is the school_grade_exams.id
  const { data: exam, isLoading: isExamLoading } = useExamDetailsWithSubject(subjectExamId);
  
  // Get exam topics with progress for this subject exam
  const { examTopics, loading: isTopicsLoading, error, refetch } = useExamTopics(subjectExamId);

  // Find the current topic
  const currentTopic = examTopics.find(topic => topic.id === topicId);

  // Hook for managing exam topic progress
  const { updateExamTopicStatus, isUpdating } = useExamTopicWithProgress(currentTopic?.examTopicId, refetch);

  const handleMarkAsRevised = () => {
    updateExamTopicStatus('Revised');
  };

  return (
    <StudentLayout>
      {isExamLoading || isTopicsLoading ? (
        <div>
          <div className="mb-8">
            <Skeleton className="h-8 w-32 mb-4" />
            <Skeleton className="h-6 w-48" />
          </div>
          <div className="grid gap-8">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      ) : error ? (
        <div className="text-center p-8">
          <p className="text-lg text-red-600">Error loading exam topic: {error}</p>
        </div>
      ) : !exam || !currentTopic ? (
        <div>Exam or topic not found</div>
      ) : (
        <div>
        <div className="flex items-center gap-2 mb-2">
          <Button variant="outline" size="icon" onClick={() => navigate(`/exam-topics/${examScheduleId}/${subjectExamId}`, { replace: true })}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl font-bold">{currentTopic.title}</h1>
          <ExamTopicStatus status={currentTopic.status} />
        </div>
        <p className="text-muted-foreground mb-6">{currentTopic.description}</p>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6">
          <Button 
            variant={currentTab === 'content' ? 'default' : 'outline'} 
            onClick={() => setCurrentTab('content')}
            className="gap-2"
          >
            <BookOpen className="h-4 w-4" />
            Content
          </Button>
          <Button 
            variant={currentTab === 'revision' ? 'default' : 'outline'} 
            onClick={() => setCurrentTab('revision')}
            className="gap-2"
          >
            <Bot className="h-4 w-4" />
            AI Revision
          </Button>
        </div>

        {currentTab === 'content' && (
          <Card className="p-6">
            <div dangerouslySetInnerHTML={{ __html: currentTopic.content }} className="prose max-w-none" />
            <div className="flex justify-between mt-8 pt-4 border-t">
              <div className="space-y-2">
                <p className="font-medium">Mark your progress:</p>
              </div>
              <div className="flex space-x-2">
                {currentTopic.status === "Not Revised" && (
                  <Button 
                    onClick={handleMarkAsRevised}
                    disabled={isUpdating}
                  >
                    {isUpdating ? "Updating..." : "Mark as Revised"}
                  </Button>
                )}
              </div>
            </div>
          </Card>
        )}

        {currentTab === 'revision' && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">AI-Guided Revision: {currentTopic.title}</h2>
            <p className="text-muted-foreground mb-4">
              Click on the key concepts below to explore them with the AI tutor. Mark all concepts as complete to finish your revision.
            </p>
            
            <div className="h-[600px]">
              <AIRevisionChat 
                topicTitle={currentTopic.title} 
                topicContent={currentTopic.content || ''} 
                topicId={topicId}
                examId={subjectExamId}
              />
            </div>
            
            <div className="mt-6 pt-4 border-t flex justify-between">
              <Button variant="outline" onClick={() => setCurrentTab('content')}>
                Back to Content
              </Button>
              <div className="flex space-x-2">
                {currentTopic.status === "Not Revised" && (
                  <Button 
                    onClick={handleMarkAsRevised}
                    disabled={isUpdating}
                  >
                    {isUpdating ? "Updating..." : "Mark as Revised"}
                  </Button>
                )}
              </div>
            </div>
          </Card>
        )}
        </div>
      )}
    </StudentLayout>
  );
};

export default ExamTopicPage;
