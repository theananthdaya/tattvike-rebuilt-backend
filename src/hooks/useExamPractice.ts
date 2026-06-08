import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getExamPracticeAttempts,
  getExamPracticeConfiguration,
  generateExamPracticeQuestions,
  calculateTotalMarks,
  gradeExamPractice,
  recordExamPractice,
  recordExamPracticeAnswers,
  getNextPracticeAttemptNumber
} from '@/services/examPracticeService';
import { getExamWithSubjectDetails } from '@/services/examService';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import {
  UiExamPracticeQuestion,
  UiExamPracticeAnswer,
  UiExamPracticeAttempt
} from '@/lib/types/uiModels';
import { evaluateAnswer, EvaluateAnswerResponse } from '@/services/revisionApiService';

interface UseExamPracticeProps {
  examId: string | undefined;
}

export function useExamPractice({ examId }: UseExamPracticeProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // State management
  const [answers, setAnswers] = useState<Record<string, UiExamPracticeAnswer>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [isExamStarted, setIsExamStarted] = useState(false);
  const [isExamSubmitted, setIsExamSubmitted] = useState(false);
  const [currentAttempt, setCurrentAttempt] = useState<number | null>(null);
  const [currentPracticeId, setCurrentPracticeId] = useState<string | null>(null);

  // AI Evaluation state
  const [evaluations, setEvaluations] = useState<{ [key: string]: EvaluateAnswerResponse }>({});
  const [isEvaluating, setIsEvaluating] = useState(false);

  // Get exam details with subject name
  const { data: examData } = useQuery({
    queryKey: ['exam-with-subject', examId],
    queryFn: () => getExamWithSubjectDetails(examId || ''),
    enabled: !!examId,
  });

  // Get existing practice attempts
  const { data: existingAttempts = [] } = useQuery({
    queryKey: ['exam-practice-attempts', user?.id, examId],
    queryFn: () => getExamPracticeAttempts(user?.id || '', examId || ''),
    enabled: !!user?.id && !!examId,
  });

  // Get practice configuration (for total questions, total marks, time limit)
  const { data: examPracticeConfigResult } = useQuery({
    queryKey: ['exam-practice-config', examId],
    queryFn: () => getExamPracticeConfiguration(examId || ''),
    enabled: !!examId,
  });
  const examPracticeConfig = examPracticeConfigResult?.config ?? null;
  const noSlotsConfigured = examPracticeConfigResult?.noSlots === true;
  const noConfigAssigned =
    examPracticeConfigResult != null && !examPracticeConfigResult.noSlots && !examPracticeConfigResult.config;

  // Generate questions only when config is available (uses config for distribution)
  const { data: questions = [], isLoading: isQuestionsLoading } = useQuery({
    queryKey: ['exam-practice-questions', examId, examPracticeConfig?.id],
    queryFn: () => generateExamPracticeQuestions(examId || '', examPracticeConfig ?? undefined),
    enabled: !!examId && !!examPracticeConfig,
  });

  // Total marks and question count from config when available; else from generated questions
  const totalMarksFromConfig = examPracticeConfig ? examPracticeConfig.total_marks : 0;
  const totalQuestionCountFromConfig = examPracticeConfig
    ? (examPracticeConfig.no_of_1mark_questions ?? 0) +
      (examPracticeConfig.no_of_2mark_questions ?? 0) +
      (examPracticeConfig.no_of_5mark_questions ?? 0) +
      (examPracticeConfig.no_of_10mark_questions ?? 0) +
      (examPracticeConfig.no_of_15mark_questions ?? 0)
    : 0;
  const totalMarks = examPracticeConfig ? totalMarksFromConfig : calculateTotalMarks(questions);
  const timeLimitMinutes = examPracticeConfig?.total_time ?? 60;

  // Start the exam with timer (duration from practice configuration)
  const startExam = async () => {
    if (!user?.id || !examId) {
      toast.error("Unable to start exam. Please try again.");
      return;
    }
    if (noConfigAssigned) {
      toast.error("Practice configuration not set for this exam.", {
        description: "Please ask your teacher to assign a practice configuration to this exam.",
      });
      return;
    }
    if (noSlotsConfigured) {
      toast.error("No practice is configured for this exam.", {
        description: "Please ask your teacher to add at least one practice slot for this exam.",
      });
      return;
    }

    try {
      const { nextAttempt, practiceId, noSlotsConfigured: noSlots } = await getNextPracticeAttemptNumber(user.id, examId);
      if (noSlots) {
        toast.error("No practice is configured for this exam.", {
          description: "Please ask your teacher to add at least one practice slot for this exam.",
        });
        return;
      }
      if (!practiceId) {
        toast.error("You have completed all practice attempts for this exam.");
        return;
      }
      setCurrentAttempt(nextAttempt);

      const durationMinutes = timeLimitMinutes;
      setIsExamStarted(true);
      setTimeRemaining(durationMinutes * 60); // Convert to seconds
      setCurrentQuestionIndex(0);
      setAnswers({});
      setIsExamSubmitted(false);

      toast.success("Exam started", {
        description: `You have ${durationMinutes} minutes to complete this exam.`,
      });
    } catch (error) {
      console.error("Error starting exam:", error);
      toast.error("Failed to start exam. Please try again.");
    }
  };

  // Answer a question
  const answerQuestion = (questionId: string, answer: Partial<UiExamPracticeAnswer>) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: {
        questionId,
        isCorrect: "Wrong",
        marks: 0,
        ...(prev[questionId] || {}),
        ...answer
      } as UiExamPracticeAnswer
    }));
  };

  // Navigate to the next or previous question
  const goToQuestion = (index: number) => {
    if (index >= 0 && index < questions.length) {
      setCurrentQuestionIndex(index);
    }
  };

  // Submit the exam
  const submitExamMutation = useMutation({
    mutationFn: async () => {
      if (!user?.id || !examId || !currentAttempt) {
        throw new Error("Missing required data for exam submission");
      }

      setIsEvaluating(true);

      // Call AI evaluation for all text questions
      const newEvaluations: { [key: string]: EvaluateAnswerResponse } = {};

      try {
        const evaluationPromises = questions.map(async (question) => {
          if (question.type === 'text') {
            const answer = answers[question.id]?.textAnswer;
            if (answer && answer.trim() !== '') {
              try {
                const result = await evaluateAnswer({
                  question_id: question.id,
                  student_answer: answer
                });
                newEvaluations[question.id] = result;
              } catch (error) {
                console.error(`Failed to evaluate question ${question.id}:`, error);
              }
            }
          }
        });

        await Promise.all(evaluationPromises);
        setEvaluations(newEvaluations);
      } catch (error) {
        console.error("Error during bulk evaluation:", error);
      }

      setIsEvaluating(false);

      // Grade the exam with AI evaluations
      const { correctAnswers, marksObtained, gradedAnswers } = gradeExamPractice(questions, answers, newEvaluations);

      // Record the exam practice attempt
      const examPractice = await recordExamPractice(
        user.id,
        examId,
        currentAttempt,
        questions.length,
        totalMarks,
        correctAnswers,
        marksObtained
      );

      // Record the answers
      await recordExamPracticeAnswers(examPractice.id, gradedAnswers);

      return {
        examPractice,
        correctAnswers,
        marksObtained,
        gradedAnswers
      };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['exam-practice-attempts', user?.id, examId] });
      setCurrentPracticeId(data.examPractice.id);
      setIsExamSubmitted(true);

      const scorePercentage = Math.round((data.marksObtained / totalMarks) * 100);
      const isPassed = scorePercentage >= 60;

      if (isPassed) {
        toast.success("Exam completed successfully!", {
          description: `You scored ${data.marksObtained}/${totalMarks} (${scorePercentage}%). Great job!`,
        });
      } else {
        toast.warning("Exam completed", {
          description: `You scored ${data.marksObtained}/${totalMarks} (${scorePercentage}%). Consider reviewing the topics and trying again.`,
        });
      }
    },
    onError: (error) => {
      toast.error("Failed to submit exam", {
        description: error instanceof Error ? error.message : "Unknown error occurred",
      });
    },
  });

  // Timer effect
  useEffect(() => {
    if (!isExamStarted || timeRemaining === null) return;

    if (timeRemaining <= 0) {
      submitExamMutation.mutate();
      toast.warning("Time's up!", {
        description: "Your exam has been automatically submitted.",
      });
      return;
    }

    const interval = setInterval(() => {
      setTimeRemaining(prev => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => clearInterval(interval);
  }, [isExamStarted, timeRemaining, submitExamMutation]);

  // Format time remaining
  const formatTimeRemaining = () => {
    if (timeRemaining === null) return "--:--";
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Get current question
  const currentQuestion = questions[currentQuestionIndex] || null;

  // Check if the student has answered all questions
  const allQuestionsAnswered = questions.length > 0 &&
    questions.every(q => answers[q.id] &&
      ((q.type === 'mcq' && answers[q.id].optionAnswer !== undefined) ||
        (q.type === 'text' && answers[q.id].textAnswer && answers[q.id].textAnswer.length > 0))
    );

  // Calculate progress percentage
  const answeredQuestionCount = Object.keys(answers).filter(id => {
    const question = questions.find(q => q.id === id);
    const answer = answers[id];
    return question &&
      ((question.type === 'mcq' && answer.optionAnswer !== undefined) ||
        (question.type === 'text' && answer.textAnswer && answer.textAnswer.length > 0));
  }).length;

  const progressPercentage = questions.length > 0
    ? Math.round((answeredQuestionCount / questions.length) * 100)
    : 0;

  // Reset exam state
  const resetExam = () => {
    setIsExamStarted(false);
    setIsExamSubmitted(false);
    setTimeRemaining(null);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setCurrentAttempt(null);
    setCurrentPracticeId(null);
    setEvaluations({});
    setIsEvaluating(false);
  };

  return {
    // Data
    examData,
    questions,
    existingAttempts,
    currentQuestion,
    currentQuestionIndex,
    answers,
    totalMarks,
    currentPracticeId,
    examPracticeConfig,
    noSlotsConfigured,
    noConfigAssigned,
    timeLimitMinutes,

    // State
    isLoading: isQuestionsLoading,
    timeRemaining,
    formatTimeRemaining,
    isExamStarted,
    isExamSubmitted,
    currentAttempt,

    // AI Evaluation
    evaluations,
    isEvaluating,

    // Actions
    startExam,
    answerQuestion,
    goToQuestion,
    submitExam: submitExamMutation.mutate,
    resetExam,

    // Computed values
    isSubmitting: submitExamMutation.isPending,
    allQuestionsAnswered,
    progressPercentage,
    answeredQuestionCount,
    totalQuestionCount: examPracticeConfig ? totalQuestionCountFromConfig : questions.length,
  };
}