import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BarChart3, Globe, Lightbulb, FileText, Clock, CheckCircle, XCircle, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useTopicWithProgress } from '@/hooks/useTopicWithProgress';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { generateTopicPracticeQuestions, getTopicPracticeConfiguration, recordTopicPractice, recordTopicPracticeAnswers } from '@/services/quizService';
import { UiQuestionWithCategory } from '@/lib/types/uiModels';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { usePageEnterScrollTop } from '@/hooks/usePageEnterScrollTop';
import { evaluateAnswer, EvaluateAnswerResponse } from '@/services/revisionApiService';
import { Loader2 } from 'lucide-react';

interface MobileTopicPracticeProps {
  onNavigateToRevision: () => void;
}

interface PracticeAnswer {
  questionId: string;
  textAnswer?: string;
  optionAnswer?: number;
  isCorrect: "Correct" | "Partial" | "Wrong";
  explanation?: string;
  suggestedTopicId?: string;
  marks: number;
}

interface QuizState {
  currentQuestionIndex: number;
  answers: Record<string, string>;
  timeRemaining: number;
  isComplete: boolean;
  submitted: boolean;
  showExplanation: boolean;
  selectedCategories: string[];
}

export const MobileTopicPractice: React.FC<MobileTopicPracticeProps> = ({
  onNavigateToRevision
}) => {
  const navigate = useNavigate();
  const { topicId } = useParams<{ topicId: string }>();
  const { user } = useAuth();

  const {
    topicData,
    handlePracticeComplete,
    isLoading
  } = useTopicWithProgress(topicId);

  // Scroll to top when component mounts
  usePageEnterScrollTop();

  // Quiz state
  const [quizState, setQuizState] = useState<QuizState>({
    currentQuestionIndex: 0,
    answers: {},
    timeRemaining: 300, // 5 minutes
    isComplete: false,
    submitted: false,
    showExplanation: false,
    selectedCategories: []
  });

  // Attempt key to force new question generation on each attempt
  const [attemptKey, setAttemptKey] = useState(0);

  // Fetch practice configuration
  const { data: practiceConfig, isLoading: isConfigLoading } = useQuery({
    queryKey: ['topic-practice-config', topicId],
    queryFn: () => getTopicPracticeConfiguration(topicId || ''),
    enabled: !!topicId,
  });

  // Fetch practice questions based on configuration
  // Include attemptKey in query key to force new question generation on each attempt
  const { data: questions, isLoading: questionsLoading, error: questionsError } = useQuery({
    queryKey: ['topic-practice-questions', topicId, quizState.selectedCategories, attemptKey],
    queryFn: () => generateTopicPracticeQuestions(
      topicId || '',
      undefined, // previouslyUsedQuestionIds - can be enhanced later
      quizState.selectedCategories.length > 0, // enableCategoryFilter
      quizState.selectedCategories.length > 0 ? quizState.selectedCategories : undefined
    ),
    enabled: !!topicId && !!practiceConfig, // Only fetch if config exists
  });

  // UI state
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [showTypesInfo, setShowTypesInfo] = useState(false);
  const [resultMarksObtained, setResultMarksObtained] = useState<number | null>(null);
  const [resultTotalMarks, setResultTotalMarks] = useState<number | null>(null);

  // New state for AI evaluations
  const [evaluations, setEvaluations] = useState<{ [key: string]: EvaluateAnswerResponse }>({});
  const [isEvaluating, setIsEvaluating] = useState(false);

  // Compute which categories have at least one question for this topic
  const availableCategories = useMemo(() => {
    if (!questions) return [];
    const counts: Record<string, number> = {};
    questions.forEach(q => {
      counts[q.category.value] = (counts[q.category.value] || 0) + 1;
    });
    return Object.keys(counts).filter(cat => counts[cat] > 0);
  }, [questions]);

  // Questions are already filtered by category in generateTopicPracticeQuestions if categories are selected
  const filteredQuestions = questions || [];

  const currentQuestion = filteredQuestions[quizState.currentQuestionIndex];
  const totalQuestions = filteredQuestions.length;
  // Calculate total marks dynamically from the questions displayed
  const totalMarksForPractice = filteredQuestions.reduce((sum, q) => sum + q.markCategory, 0);
  const progressPercentage = totalQuestions > 0 ? ((quizState.currentQuestionIndex + 1) / totalQuestions) * 100 : 0;
  const timeMinutes = Math.floor(quizState.timeRemaining / 60);
  const timeSeconds = quizState.timeRemaining % 60;

  // Scroll to top when question changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [quizState.currentQuestionIndex]);

  const handleBackClick = () => {
    if (quizState.submitted) {
      onNavigateToRevision();
    } else {
      setShowLeaveConfirm(true);
    }
  };

  const handleAnswerSelect = (answer: string) => {
    if (quizState.submitted) return; // prevent edits after submission
    if (!currentQuestion) return;

    setQuizState(prev => ({
      ...prev,
      answers: {
        ...prev.answers,
        [currentQuestion.id]: answer
      }
    }));
  };

  const handleNextQuestion = () => {
    if (quizState.currentQuestionIndex < totalQuestions - 1) {
      setQuizState(prev => ({
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex + 1,
        showExplanation: prev.submitted ? true : false
      }));
    }
  };

  const handlePreviousQuestion = () => {
    if (quizState.currentQuestionIndex > 0) {
      setQuizState(prev => ({
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex - 1,
        showExplanation: prev.submitted ? true : false
      }));
    }
  };

  const handleCategoryFilter = (category: string) => {
    setQuizState(prev => ({
      ...prev,
      selectedCategories: prev.selectedCategories.includes(category)
        ? prev.selectedCategories.filter(c => c !== category)
        : [...prev.selectedCategories, category],
      currentQuestionIndex: 0,
      showExplanation: false
    }));
  };

  const handleQuizComplete = async () => {
    if (!user || !topicId) return;

    setIsEvaluating(true);
    const newEvaluations: { [key: string]: EvaluateAnswerResponse } = {};

    try {
      // Evaluate all answers in parallel
      const evaluationPromises = filteredQuestions.map(async (question) => {
        const answer = quizState.answers[question.id];
        if (answer) {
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
      });

      await Promise.all(evaluationPromises);
      setEvaluations(newEvaluations);
    } catch (error) {
      console.error("Error during bulk evaluation:", error);
    }

    setQuizState(prev => ({
      ...prev,
      submitted: true,
      showExplanation: true,
      isComplete: true
    }));
    setIsEvaluating(false);

    // Calculate score and prepare practice answers
    const totalMarks = totalMarksForPractice;
    let totalMarksObtained = 0;
    const practiceAnswers: PracticeAnswer[] = filteredQuestions.map(question => {
      const answer = quizState.answers[question.id];
      const evaluation = newEvaluations[question.id];

      let isCorrect: "Correct" | "Partial" | "Wrong" = "Wrong";
      let marks = 0;
      let explanation = question.explanation;

      if (evaluation) {
        // Use AI evaluation if available
        isCorrect = evaluation.is_correct ? "Correct" : (evaluation.is_partially_correct ? "Partial" : "Wrong");
        marks = evaluation.marks_awarded;
        explanation = evaluation.feedback; // Use AI feedback
        totalMarksObtained += marks;
      } else {
        // Fallback local grading
        if (question.type === 'mcq' && answer === question.correctAnswer) {
          isCorrect = "Correct";
          marks = question.markCategory;
          totalMarksObtained += marks;
        } else if (question.type === 'text') {
          // For text questions, we'd need AI grading in a real app
          // For demo, we'll give a partial score if they've answered
          if (answer && answer.length > 10) {
            isCorrect = "Partial";
            marks = question.markCategory;
            totalMarksObtained += marks;
          }
        }
      }

      return {
        questionId: question.id,
        textAnswer: answer,
        isCorrect,
        explanation: explanation,
        marks
      };
    });

    try {
      // Record practice attempt
      const practiceAttempt = await recordTopicPractice(
        user.id,
        topicId,
        1, // attempt number
        totalQuestions,
        totalMarks,
        Math.round(totalMarksObtained / totalMarks * totalQuestions), // correct answers count
        totalMarksObtained
      );

      // Record practice answers
      await recordTopicPracticeAnswers(practiceAttempt.id, practiceAnswers);

      // Call the completion handler
      handlePracticeComplete(totalMarksObtained, totalMarks, practiceAnswers);
      setResultMarksObtained(totalMarksObtained);
      setResultTotalMarks(totalMarks);
      toast.success(`Quiz completed! Score: ${totalMarksObtained}/${totalMarks}`);
    } catch (error) {
      console.error('Failed to record practice attempt:', error);
      toast.error('Failed to save quiz results');
    }
  };

  // Reset quiz state to start another attempt
  const handleTryAgain = () => {
    // Increment attempt key to force new question generation
    setAttemptKey(prev => prev + 1);
    setQuizState({
      currentQuestionIndex: 0,
      answers: {},
      timeRemaining: 300,
      isComplete: false,
      submitted: false,
      showExplanation: false,
      selectedCategories: []
    });
    setEvaluations({});
    setIsEvaluating(false);
    setResultMarksObtained(null);
    setResultTotalMarks(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getQuestionTypeIcon = (type: string) => {
    switch (type) {
      case 'Analytical': return <BarChart3 className="w-4 h-4" />;
      case 'Application': return <Globe className="w-4 h-4" />;
      case 'Conceptual': return <Lightbulb className="w-4 h-4" />;
      case 'Factual': return <FileText className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getQuestionTypeColor = (type: string) => {
    switch (type) {
      case 'Analytical': return 'bg-purple-100 text-purple-800';
      case 'Application': return 'bg-blue-100 text-blue-800';
      case 'Conceptual': return 'bg-green-100 text-green-800';
      case 'Factual': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Show error if practice configuration is missing
  if (topicId && !isConfigLoading && !isLoading && !practiceConfig && !questionsLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="brand-gradient p-6 rounded-b-3xl mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20"
              onClick={onNavigateToRevision}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-bold">Topic Practice</h1>
          </div>
        </div>
        <div className="px-4 py-8">
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center">
            <Info className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
            <h2 className="text-lg font-semibold text-yellow-900 mb-2">
              Practice Configuration Not Found
            </h2>
            <p className="text-yellow-800 mb-4">
              Practice configuration not found. Please ask your teacher to set up practice questions for this topic.
            </p>
            <Button onClick={onNavigateToRevision} variant="outline">
              Go Back
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Show error if questions failed to load
  if (questionsError) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="brand-gradient p-6 rounded-b-3xl mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20"
              onClick={onNavigateToRevision}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-bold">Topic Practice</h1>
          </div>
        </div>
        <div className="px-4 py-8">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <XCircle className="h-12 w-12 text-red-600 mx-auto mb-4" />
            <h2 className="text-lg font-semibold text-red-900 mb-2">
              Error Loading Questions
            </h2>
            <p className="text-red-800 mb-4">
              {questionsError instanceof Error ? questionsError.message : 'Failed to load practice questions. Please try again.'}
            </p>
            <Button onClick={onNavigateToRevision} variant="outline">
              Go Back
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading || questionsLoading || isConfigLoading) {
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
        </div>
        <div className="p-4 space-y-4">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-48" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!topicData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="brand-gradient p-6 rounded-b-3xl mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Button
              variant="ghost"
              size="icon"
              className="w-10 h-10 bg-white/20 rounded-full hover:bg-white/30"
              onClick={handleBackClick}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">Topic Not Found</h1>
              <p className="text-blue-100 text-sm">Unable to load topic data</p>
            </div>
          </div>
        </div>
        <div className="px-4 pb-32">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-600">
              The requested topic could not be found. Please try again.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (filteredQuestions.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="brand-gradient p-6 rounded-b-3xl mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Button
              variant="ghost"
              size="icon"
              className="w-10 h-10 bg-white/20 rounded-full hover:bg-white/30"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">No Practice Questions</h1>
              <p className="text-sm opacity-90">This topic doesn't have any practice questions yet.</p>
            </div>
          </div>
        </div>
        <div className="p-4 text-center">
          <p className="text-gray-600">Practice questions will be added soon.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="brand-gradient p-6 rounded-b-3xl mb-6">
        <div className="flex items-center gap-3 mb-4">
          <Button
            variant="ghost"
            size="icon"
            className="w-10 h-10 bg-white/20 rounded-full hover:bg-white/30"
            onClick={handleBackClick}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">Practice Quiz</h1>
            <p className="text-blue-100 text-sm">{topicData.title}</p>
          </div>
        </div>

        {/* Progress and Timer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-sm">
              <span className="font-medium">Question {quizState.currentQuestionIndex + 1}</span>
              <span className="text-blue-200"> of {totalQuestions}</span>
            </div>
            <div className="w-24 bg-white/20 rounded-full h-2">
              <div
                className="bg-white h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4" />
            <span>{timeMinutes}:{timeSeconds.toString().padStart(2, '0')}</span>
          </div>
        </div>
      </div>

      <div className="px-4 pb-32">
        {/* Current Question (Q&A) */}
        {currentQuestion && (
          <div key={currentQuestion.id} className="bg-white rounded-xl p-4 mb-6 shadow-sm">
            {/* Question Header (compact - removed marks/info to save space) */}
            <div className="mb-2" />

            {/* Question Text */}
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {currentQuestion.text}
              </h3>

              {/* Question Image */}
              {currentQuestion.image && (
                <div className="mb-4">
                  <img
                    src={currentQuestion.image}
                    alt="Question"
                    className="w-full rounded-lg"
                  />
                </div>
              )}
            </div>

            {/* Answer Options */}
            {currentQuestion.type === 'mcq' && currentQuestion.options && (
              <RadioGroup
                value={quizState.answers[currentQuestion.id] || ''}
                onValueChange={handleAnswerSelect}
                className="space-y-3"
              >
                {currentQuestion.options.map((option, index) => {
                  const isUserChoice = quizState.answers[currentQuestion.id] === option;
                  const evaluation = evaluations[currentQuestion.id];

                  let isCorrectOption = false;
                  let isWrongSelected = false;

                  if (evaluation) {
                    if (isUserChoice && evaluation.is_correct) {
                      isCorrectOption = true;
                    } else if (option === evaluation.correct_answer) {
                      isCorrectOption = true;
                    } else if (isUserChoice && !evaluation.is_correct) {
                      isWrongSelected = true;
                    }
                  } else {
                    if (option === currentQuestion.correctAnswer) {
                      isCorrectOption = true;
                    } else if (isUserChoice && option !== currentQuestion.correctAnswer) {
                      isWrongSelected = true;
                    }
                  }

                  const highlightClass = quizState.submitted
                    ? isCorrectOption
                      ? 'bg-green-50 border border-green-200'
                      : isWrongSelected
                        ? 'bg-red-50 border border-red-200'
                        : ''
                    : '';

                  const optionId = `option-${currentQuestion.id}-${index}`;

                  return (
                    <div key={index} className={`flex items-center space-x-3 p-2 rounded ${highlightClass}`}>
                      <RadioGroupItem value={option} id={optionId} disabled={quizState.submitted} />
                      <Label htmlFor={optionId} className="text-sm cursor-pointer flex-1">
                        {option}
                      </Label>
                      {quizState.submitted && isCorrectOption && (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      )}
                      {quizState.submitted && isWrongSelected && (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                    </div>
                  );
                })}
              </RadioGroup>
            )}

            {currentQuestion.type === 'text' && (
              <Textarea
                placeholder="Type your answer here..."
                value={quizState.answers[currentQuestion.id] || ''}
                onChange={(e) => handleAnswerSelect(e.target.value)}
                className="min-h-[200px]"
                disabled={quizState.submitted}
              />
            )}

            {/* Explanation / Feedback (shown after submission) */}
            {quizState.showExplanation && (
              <div className="mt-6 space-y-4">
                {/* 1. AI Feedback (if available) */}
                {evaluations[currentQuestion.id] && (
                  <div className={`p-4 rounded-lg border ${evaluations[currentQuestion.id].is_correct
                    ? 'bg-green-50 border-green-200'
                    : evaluations[currentQuestion.id].is_partially_correct
                      ? 'bg-yellow-50 border-yellow-200'
                      : 'bg-red-50 border-red-200'
                    }`}>
                    <div className="flex justify-between items-start mb-2">
                      <span className={`font-semibold ${evaluations[currentQuestion.id].is_correct
                        ? 'text-green-700'
                        : evaluations[currentQuestion.id].is_partially_correct
                          ? 'text-yellow-700'
                          : 'text-red-700'
                        }`}>
                        {evaluations[currentQuestion.id].is_correct
                          ? 'Correct'
                          : evaluations[currentQuestion.id].is_partially_correct
                            ? 'Partially Correct'
                            : 'Incorrect'}
                      </span>
                      <span className="text-sm font-medium">
                        Marks: {evaluations[currentQuestion.id].marks_awarded} / {evaluations[currentQuestion.id].max_marks}
                      </span>
                    </div>
                    <div className="text-sm">
                      <span className="font-semibold block mb-1">Feedback:</span>
                      {evaluations[currentQuestion.id].feedback}
                    </div>
                  </div>
                )}

                {/* 2. Static Explanation */}
                {currentQuestion.explanation && (
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-900 mb-2">Explanation:</h4>
                    <p className="text-sm text-blue-800 mb-2">{currentQuestion.explanation}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex gap-3 mb-6">
          <Button
            variant="outline"
            className="flex-1"
            onClick={handlePreviousQuestion}
            disabled={quizState.currentQuestionIndex === 0}
          >
            Previous
          </Button>
          {quizState.currentQuestionIndex < totalQuestions - 1 ? (
            <Button
              className="flex-1"
              onClick={handleNextQuestion}
            >
              Next
            </Button>
          ) : (
            <Button
              className="flex-1"
              onClick={handleQuizComplete}
              disabled={Object.keys(quizState.answers).length < totalQuestions || isEvaluating}
            >
              {isEvaluating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Quiz"
              )}
            </Button>
          )}
        </div>

        {/* Filter by Type - below buttons, above question navigation */}
        {availableCategories.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-700 mb-3">Filter by Type:</h3>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {availableCategories.map((category) => (
                <button
                  key={category}
                  onClick={() => handleCategoryFilter(category)}
                  className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${quizState.selectedCategories.includes(category)
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Question Navigation */}
        <div className="bg-white rounded-xl p-4 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-700">Question Navigation</h3>
            {currentQuestion && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">{currentQuestion.markCategory} marks</span>
                <Button variant="ghost" size="icon" onClick={() => setShowTypesInfo(true)} className="h-6 w-6">
                  <Info className="w-4 h-4 text-gray-500" />
                </Button>
              </div>
            )}
          </div>
          <div className="grid grid-cols-5 gap-2">
            {filteredQuestions.map((_, index) => (
              <button
                key={index}
                onClick={() => setQuizState(prev => ({ ...prev, currentQuestionIndex: index }))}
                className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${index === quizState.currentQuestionIndex
                  ? 'bg-blue-600 text-white'
                  : quizState.answers[filteredQuestions[index]?.id]
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Result banner (sticky) */}
        {quizState.submitted && resultMarksObtained !== null && resultTotalMarks !== null && (
          <div className="sticky bottom-0 mt-4 bg-white border rounded-xl p-4 shadow-sm flex items-center justify-between">
            <div className="text-sm">
              <span className="font-medium">Score:</span> {resultMarksObtained}/{resultTotalMarks}
              <span className="ml-2 text-red-600 font-medium">{Math.round((resultMarksObtained / resultTotalMarks) * 100) >= 60 ? 'Passed' : 'Not Passed'}</span>
            </div>
            <Button variant="outline" size="sm" onClick={handleTryAgain}>
              Start Another Practice Test
            </Button>
          </div>
        )}
      </div>

      {/* Leave confirmation (mobile-styled) */}
      <AlertDialog open={showLeaveConfirm} onOpenChange={setShowLeaveConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Leave practice?</AlertDialogTitle>
            <AlertDialogDescription>
              Your quiz progress will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Stay</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setShowLeaveConfirm(false); onNavigateToRevision(); }}>Leave</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Question types info */}
      <Dialog open={showTypesInfo} onOpenChange={setShowTypesInfo}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Question Types</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm text-gray-700">
            <div>
              <span className="font-medium">Analytical:</span> Requires analysis and reasoning, often multi-step.
            </div>
            <div>
              <span className="font-medium">Application:</span> Apply concepts to real-world or novel scenarios.
            </div>
            <div>
              <span className="font-medium">Conceptual:</span> Tests understanding of underlying ideas and relationships.
            </div>
            <div>
              <span className="font-medium">Factual:</span> Recall of definitions, facts, and information.
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

