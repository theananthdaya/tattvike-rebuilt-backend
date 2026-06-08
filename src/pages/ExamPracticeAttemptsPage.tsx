import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { StudentLayout } from "@/components/layout/RoleBasedLayouts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ArrowLeft, FileCheck, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getExamPracticeAttempts, getExamPracticeResult } from "@/services/examPracticeService";
import { getExamWithSubjectDetails } from "@/services/examService";
import { useAuth } from "@/hooks/useAuth";
import { ExamPracticeResults } from "@/components/exam/ExamPracticeResults";
import { UiExamPracticeResult } from "@/lib/types/uiModels";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Lists past exam practice attempts for a subject exam and allows viewing result details in a modal.
 */
const ExamPracticeAttemptsPage = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedAttemptId, setSelectedAttemptId] = useState<string | null>(null);

  const { data: examData } = useQuery({
    queryKey: ["exam-with-subject", examId],
    queryFn: () => getExamWithSubjectDetails(examId || ""),
    enabled: !!examId,
  });

  const { data: attempts = [], isLoading, error } = useQuery({
    queryKey: ["exam-practice-attempts", user?.id, examId],
    queryFn: () => getExamPracticeAttempts(user?.id || "", examId || ""),
    enabled: !!user?.id && !!examId,
  });

  const { data: selectedResult, isLoading: isLoadingResult } = useQuery({
    queryKey: ["exam-practice-result", selectedAttemptId],
    queryFn: () => getExamPracticeResult(selectedAttemptId!),
    enabled: !!selectedAttemptId,
  });

  const handleBack = () => {
    navigate(`/exam-practice/${examId}`);
  };

  const handleViewAttempts = () => {
    setSelectedAttemptId(null);
  };

  const handleTryAgain = () => {
    setSelectedAttemptId(null);
    navigate(`/exam-practice/${examId}`);
  };

  const examTitle = examData
    ? `${examData.subjectName} – Practice attempts`
    : "Practice attempts";

  return (
    <StudentLayout>
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <Button variant="outline" size="icon" onClick={handleBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{examTitle}</h1>
            <p className="text-muted-foreground text-sm">
              View scores and open a result to see question-level feedback.
            </p>
          </div>
        </div>

        {isLoading ? (
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span className="text-muted-foreground">Loading attempts...</span>
              </div>
              <div className="mt-4 space-y-3">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            </CardContent>
          </Card>
        ) : error ? (
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-destructive">Failed to load attempts.</p>
              <Button variant="outline" className="mt-2" onClick={() => window.location.reload()}>
                Retry
              </Button>
            </CardContent>
          </Card>
        ) : attempts.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <FileCheck className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No practice attempts yet.</p>
              <Button className="mt-4" onClick={() => navigate(`/exam-practice/${examId}`)}>
                Start practice exam
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileCheck className="h-5 w-5" />
                Attempts ({attempts.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {attempts.map((attempt) => (
                  <button
                    key={attempt.id}
                    type="button"
                    className="flex w-full items-center justify-between p-3 border rounded-lg hover:bg-muted/50 text-left transition-colors"
                    onClick={() => setSelectedAttemptId(attempt.id)}
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant={attempt.isPassed ? "default" : "destructive"}>
                        Attempt {attempt.attempt}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {new Date(attempt.completedAt).toLocaleDateString(undefined, {
                          dateStyle: "medium",
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{attempt.scorePercentage}%</span>
                      <span className="text-sm text-muted-foreground">
                        ({attempt.marksObtained}/{attempt.totalMarks})
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={!!selectedAttemptId} onOpenChange={(open) => !open && setSelectedAttemptId(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Attempt result</DialogTitle>
          </DialogHeader>
          {selectedAttemptId && (
            <>
              {isLoadingResult ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : selectedResult ? (
                <ExamPracticeResults
                  result={selectedResult as UiExamPracticeResult}
                  onReviewQuestions={() => setSelectedAttemptId(null)}
                  onTryAgain={handleTryAgain}
                  onViewAttempts={handleViewAttempts}
                />
              ) : (
                <p className="text-muted-foreground py-4">Could not load result details.</p>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </StudentLayout>
  );
};

export default ExamPracticeAttemptsPage;
