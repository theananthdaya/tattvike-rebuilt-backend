import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { StudentLayout } from "@/components/layout/RoleBasedLayouts";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, BookOpen } from "lucide-react";
import { ExamTopicStatus } from "@/components/layout/ExamTopicStatus";
import { toast } from "sonner";
import { useExamTopicsPageData } from "@/hooks/useExamTopicsPageData";
import { Skeleton } from "@/components/ui/skeleton";

const ExamTopicsPage = () => {
  const navigate = useNavigate();
  const { examId: examScheduleId, subjectId: subjectExamId } = useParams();
  
  if (!examScheduleId || !subjectExamId) {
    return <div>Exam schedule or subject exam not found</div>;
  }

  // Get complete exam topics page data including exam schedule name and subject exam date
  const { data: examTopicsPageData, isLoading, error } = useExamTopicsPageData(subjectExamId, examScheduleId);

  return (
    <StudentLayout>
      {isLoading ? (
        <div>
          <div className="mb-8">
            <Skeleton className="h-8 w-32 mb-4" />
            <Skeleton className="h-6 w-48" />
          </div>
          <div className="mb-8">
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-2 w-full" />
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="overflow-hidden">
                <div className="p-6">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-full mb-4" />
                  <Skeleton className="h-10 w-full" />
                </div>
              </Card>
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="text-center p-8">
          <p className="text-lg text-red-600">Error loading exam topics: {error.message}</p>
        </div>
      ) : !examTopicsPageData ? (
        <div>Exam topics data not found</div>
      ) : (
        <div>
          <div className="mb-8">
          <Button
            variant="ghost"
            className="mb-4"
            onClick={() => navigate(`/assessments`, { replace: true })}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold">{examTopicsPageData.subjectName}</h1>
              <p className="text-muted-foreground">
                {examTopicsPageData.examScheduleName} - {examTopicsPageData.examDate}
              </p>
            </div>
          </div>
        </div>

        {/* Progress Section */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium">Revision Progress</span>
            <span className="text-sm text-muted-foreground">
              {examTopicsPageData.progress.revised} of {examTopicsPageData.progress.total} topics revised
            </span>
          </div>
          <Progress value={examTopicsPageData.progress.percentage} className="w-full" />
          
          {/* Practice Button */}
          <div className="mt-6 flex justify-end">
            <Button
              size="lg"
              className="gap-2"
              disabled={examTopicsPageData.progress.percentage < 50}
              onClick={() => {
                navigate(`/exam-practice/${subjectExamId}`);
                toast.success("Starting exam practice", {
                  description: "Good luck with your practice session!",
                });
              }}
            >
              <BookOpen className="h-4 w-4" />
              Practice Exam
            </Button>
          </div>
        </div>
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {examTopicsPageData.topics.map((topic) => (
            <Card key={topic.id} className="overflow-hidden flex flex-col h-full">
              <div className="p-6 flex flex-col h-full">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold mb-2 line-clamp-2">
                      {topic.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {topic.description}
                    </p>
                  </div>
                  <ExamTopicStatus status={topic.status} className="ml-2 flex-shrink-0" />
                </div>
                <div className="mt-auto pt-4">
                  <Button 
                    className="w-full gap-2"
                    onClick={() => {
                      navigate(`/exam-topic/${examScheduleId}/${subjectExamId}/${topic.id}`);
                      toast.success("Starting topic revision", {
                        description: "Let's review this topic thoroughly",
                      });
                    }}
                  >
                    <BookOpen className="h-4 w-4" />
                    {topic.status === "Not Revised" ? "Start Topic" : "Continue Topic"}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
        </div>
      )}
    </StudentLayout>
  );
};

export default ExamTopicsPage;
