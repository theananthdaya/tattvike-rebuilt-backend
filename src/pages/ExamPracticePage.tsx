
import { useState } from 'react';
import { useParams, useNavigate } from "react-router-dom";
import { StudentLayout } from "@/components/layout/RoleBasedLayouts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Play, Clock, BookOpen, Target } from "lucide-react";
import { useExamPractice } from "@/hooks/useExamPractice";
import { ExamPracticeQuiz } from "@/components/exam/ExamPracticeQuiz";
import { ExamQuestionNav } from "@/components/exam/ExamQuestionNav";
import { ExamPracticeResults } from "@/components/exam/ExamPracticeResults";
import { getExamPracticeResult } from "@/services/examPracticeService";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

const ExamPracticePage = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [showResults, setShowResults] = useState(false);
  const [currentResult, setCurrentResult] = useState<any>(null);

  const {
    examData,
    questions,
    existingAttempts,
    currentQuestion,
    currentQuestionIndex,
    answers,
    totalMarks,
    isLoading,
    timeRemaining,
    formatTimeRemaining,
    isExamStarted,
    isExamSubmitted,
    evaluations,
    isEvaluating,
    startExam,
    answerQuestion,
    goToQuestion,
    submitExam,
    resetExam,
    isSubmitting,
    allQuestionsAnswered,
    progressPercentage,
    answeredQuestionCount,
    totalQuestionCount,
    currentPracticeId,
    examPracticeConfig,
    noSlotsConfigured,
    noConfigAssigned,
    timeLimitMinutes,
  } = useExamPractice({ examId });

  // Get the result using the practice ID stored immediately after submission
  const { data: latestResult } = useQuery({
    queryKey: ['exam-practice-result', currentPracticeId],
    queryFn: () => {
      if (currentPracticeId) {
        return getExamPracticeResult(currentPracticeId);
      }
      return null;
    },
    enabled: isExamSubmitted && !!currentPracticeId,
  });

  const handleBackClick = () => {
    if (isExamStarted && !isExamSubmitted) {
      const confirm = window.confirm("Are you sure you want to leave? Your exam progress will be lost.");
      if (!confirm) return;
    }
    navigate(`/assessments`);
  };

  const handleStartExam = async () => {
    await startExam();
  };

  const handleSubmitExam = async () => {
    await submitExam();
    setShowResults(true);
  };

  const handleReviewQuestions = () => {
    setShowResults(false);
  };

  const handleTryAgain = () => {
    resetExam();
    setShowResults(false);
  };

  const handleViewAttempts = () => {
    navigate(`/exam-practice/${examId}/attempts`);
  };

  const examTitle = examData ? `${examData.subjectName} Practice Exam` : "Practice Exam";

  return (
    <StudentLayout>
      {isLoading ? (
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      ) : (
        <div className="overflow-auto">
          {/* Header */}
          <div className="flex items-center gap-2 mb-6">
            <Button variant="outline" size="icon" onClick={handleBackClick}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{examTitle}</h1>
              <p className="text-muted-foreground">
                Practice exam with questions from all exam topics
              </p>
            </div>
          </div>

        {/* Pre-exam screen */}
        {!isExamStarted && !isExamSubmitted && (
          <div className="max-w-4xl mx-auto space-y-6">
            {/* No practice / no config message */}
            {(noSlotsConfigured || noConfigAssigned) && (
              <Card className="border-amber-200 bg-amber-50">
                <CardContent className="pt-6">
                  <p className="text-amber-800 font-medium">
                    {noSlotsConfigured
                      ? "No practice is configured for this exam."
                      : "Practice configuration not set for this exam."}
                  </p>
                  <p className="text-sm text-amber-700 mt-1">
                    {noSlotsConfigured
                      ? "Please ask your teacher to add at least one practice slot for this exam."
                      : "Please ask your teacher to assign a practice configuration (questions, marks, time limit) to this exam."}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Exam Info Card - shown when config is available */}
            {!noSlotsConfigured && !noConfigAssigned && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Exam Information
                </CardTitle>
                <Button
                  onClick={handleStartExam}
                  size="lg"
                  className="flex items-center gap-2 shrink-0"
                  disabled={!examPracticeConfig || noSlotsConfigured || noConfigAssigned || questions.length === 0}
                >
                  <Play className="h-5 w-5" />
                  Start Practice Exam
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{totalQuestionCount}</div>
                    <div className="text-sm text-blue-800">Total Questions</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{totalMarks}</div>
                    <div className="text-sm text-green-800">Total Marks</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">{timeLimitMinutes} min</div>
                    <div className="text-sm text-purple-800">Time Limit</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium">Instructions:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                    <li>This practice exam contains questions from all topics mapped to this exam</li>
                    <li>You have {timeLimitMinutes} minutes to complete the exam</li>
                    <li>Answer all questions to submit the exam</li>
                    <li>You can navigate between questions using the navigation panel</li>
                    <li>Your progress will be saved automatically</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
            )}

            {/* Previous Attempts */}
            {existingAttempts.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Previous Attempts
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {existingAttempts.map((attempt) => (
                      <div key={attempt.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Badge variant={attempt.isPassed ? "default" : "destructive"}>
                            Attempt {attempt.attempt}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {new Date(attempt.completedAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{attempt.scorePercentage}%</span>
                          <span className="text-sm text-muted-foreground">
                            ({attempt.marksObtained}/{attempt.totalMarks})
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* When no config, show disabled start button and message */}
            {!noSlotsConfigured && !noConfigAssigned && questions.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No questions available for this exam. Please check back later.
              </p>
            )}
          </div>
        )}

        {/* Exam in progress or results */}
        {(isExamStarted || isExamSubmitted) && (
            <>
              {isExamSubmitted && showResults && latestResult ? (
                /* Results screen */
                <div className="max-w-4xl mx-auto">
                  <ExamPracticeResults
                    result={latestResult}
                    onReviewQuestions={handleReviewQuestions}
                    onTryAgain={handleTryAgain}
                    onViewAttempts={handleViewAttempts}
                  />
                </div>
              ) : (
                /* Main exam screen */
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                  <div className="lg:col-span-3">
                    <ExamPracticeQuiz
                      examTitle={examTitle}
                      questions={questions}
                      currentQuestionIndex={currentQuestionIndex}
                      answers={answers}
                      timeRemaining={timeRemaining}
                      formatTimeRemaining={formatTimeRemaining}
                      isExamSubmitted={isExamSubmitted}
                      progressPercentage={progressPercentage}
                      onAnswerQuestion={answerQuestion}
                      onGoToQuestion={goToQuestion}
                      onSubmitExam={handleSubmitExam}
                      allQuestionsAnswered={allQuestionsAnswered}
                      isSubmitting={isSubmitting}
                      evaluations={evaluations}
                      isEvaluating={isEvaluating}
                    />
                  </div>
                  <div className="lg:col-span-1">
                    <ExamQuestionNav
                      questions={questions}
                      currentQuestionIndex={currentQuestionIndex}
                      answers={answers}
                      onGoToQuestion={goToQuestion}
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </StudentLayout>
  );
};

export default ExamPracticePage;
