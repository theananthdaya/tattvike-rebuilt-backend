import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { StudentLayout } from "@/components/layout/RoleBasedLayouts";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, FileCheck, ChevronRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useExamAssessments } from "@/hooks/useExamAssessments";
import { UiExamAssessment, UiExamSubject } from "@/lib/types/uiModels";

const ExamSubjectRow = ({ subject, examScheduleId }: { subject: UiExamSubject, examScheduleId: string }) => {
  const navigate = useNavigate();

  const isTopicsCompleted = subject.topicsRevised.current === subject.topicsRevised.total;
  const requiredPassed = Math.min(2, subject.practiced.total || 2);
  const passed = subject.practiced.passed ?? 0;
  const isPracticeCompleted = passed >= requiredPassed;

  const topicsTextClass = isTopicsCompleted ? "text-green-600 font-medium" : "text-red-600";
  const practiceTextClass = isPracticeCompleted ? "text-green-600 font-medium" : "text-red-600";

  const handleReviseTopics = () => {
    navigate(`/exam-topics/${examScheduleId}/${subject.schoolGradeExamId}`);
    toast.success("Navigating to exam topics", {
      description: `Showing topics for ${subject.name} exam preparation`,
    });
  };

  const handleViewAttempts = () => {
    navigate(`/exam-practice/${subject.schoolGradeExamId}/attempts`);
  };

  return (
    <Card key={subject.schoolGradeSubjectId} className="p-4 mb-4">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="text-lg font-semibold">{subject.name.replace(/ \(.*\)$/, '')}</h3>
          <p className="text-sm text-muted-foreground">{subject.examDate}</p>
        </div>
        {subject.status && (
          <Badge
            variant={
              subject.status === "completed" ? "outline" : 
              subject.status === "overdue" ? "destructive" : 
              subject.status === "in-progress" ? "default" : "secondary"
            }
          >
            {subject.status === "completed" ? "Completed" :
             subject.status === "overdue" ? "Overdue" :
             subject.status === "in-progress" ? "In Progress" : "Not Started"}
          </Badge>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BookOpen className="h-4 w-4 text-blue-500" />
            <div className="text-sm font-medium">Topics Revised</div>
          </div>
          <div className="flex items-center justify-between mb-1">
            <span className={`text-sm ${topicsTextClass}`}>
              {subject.topicsRevised.current}/{subject.topicsRevised.total}
            </span>
          </div>
          <Progress 
            value={subject.topicsRevised.total > 0 ? (subject.topicsRevised.current / subject.topicsRevised.total) * 100 : 0} 
            className="h-2" 
          />
        </div>
        
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FileCheck className="h-4 w-4 text-amber-500" />
            <div className="text-sm font-medium">Practiced (passed)</div>
          </div>
          <div className="flex items-center justify-between mb-1">
            <span className={`text-sm ${practiceTextClass}`}>
              {passed}/{subject.practiced.total} passed
            </span>
          </div>
          <Progress
            value={
              subject.practiced.total > 0
                ? (passed / subject.practiced.total) * 100
                : 0
            }
            className="h-2"
          />
        </div>
      </div>
      
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={handleViewAttempts}>
          View Attempts
        </Button>
        <Button onClick={handleReviseTopics}>
          Revise Topics
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
};

const ExamSection = ({ exams }: { exams: UiExamAssessment[] }) => {
  return (
    <div className="space-y-6">
      {exams.map((exam) => (
        <Card key={exam.id} className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold">{exam.title}</h3>
              <p className="text-sm text-muted-foreground">{exam.dateRange}</p>
            </div>
            {exam.status && (
              <Badge
                variant={
                  exam.status === "completed" ? "outline" : 
                  exam.status === "upcoming" ? "default" : "secondary"
                }
              >
                {exam.status === "completed" ? "Completed" :
                 exam.status === "upcoming" ? "Upcoming" : "Future"}
              </Badge>
            )}
          </div>
          
          <div className="space-y-4">
            {exam.subjects.map((subject) => (
              <ExamSubjectRow key={subject.schoolGradeSubjectId} subject={subject} examScheduleId={exam.id} />
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
};

const LoadingState = () => (
  <div className="flex items-center justify-center p-8">
    <div className="flex items-center gap-2">
      <Loader2 className="h-6 w-6 animate-spin" />
      <span className="text-muted-foreground">Loading exam assessments...</span>
    </div>
  </div>
);

const ErrorState = ({ error }: { error: Error }) => (
  <div className="text-center p-8">
    <div className="text-red-600 mb-2">Failed to load exam assessments</div>
    <div className="text-sm text-muted-foreground">{error.message}</div>
  </div>
);

const AssessmentsPage = () => {
  const { data: examAssessments, isLoading, error } = useExamAssessments();

  // Filter exams by status
  const upcomingExams = examAssessments?.filter((exam) => exam.status === "upcoming") || [];
  const futureExams = examAssessments?.filter((exam) => exam.status === "future") || [];
  const completedExams = examAssessments?.filter((exam) => exam.status === "completed") || [];

  return (
    <StudentLayout>
      <div className="mb-8">
        <h1 className="text-4xl font-bold">Exams</h1>
        <p className="mt-2 text-muted-foreground">
          Track your progress through exams and practice tests
        </p>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState error={error} />
      ) : (
      <Tabs defaultValue="upcoming" className="mb-8">
        <TabsList className="mb-4">
            <TabsTrigger value="upcoming">
              Upcoming ({upcomingExams.length})
            </TabsTrigger>
            <TabsTrigger value="future">
              Future ({futureExams.length})
            </TabsTrigger>
            <TabsTrigger value="completed">
              Completed ({completedExams.length})
            </TabsTrigger>
        </TabsList>
        
        <TabsContent value="upcoming" className="mt-4">
          {upcomingExams.length > 0 ? (
            <ExamSection exams={upcomingExams} />
          ) : (
            <div className="text-center p-8 text-muted-foreground">
              No upcoming exams scheduled.
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="future" className="mt-4">
          {futureExams.length > 0 ? (
            <ExamSection exams={futureExams} />
          ) : (
            <div className="text-center p-8 text-muted-foreground">
              No future exams scheduled.
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="completed" className="mt-4">
          {completedExams.length > 0 ? (
            <ExamSection exams={completedExams} />
          ) : (
            <div className="text-center p-8 text-muted-foreground">
              No completed exams found.
            </div>
          )}
        </TabsContent>
      </Tabs>
      )}
    </StudentLayout>
  );
};

export default AssessmentsPage;
