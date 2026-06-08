import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, XCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { generateTopicPracticeQuestions, getTopicPracticeConfiguration } from '@/services/quizService';
import { UiQuestionWithCategory } from '@/lib/types/uiModels';
import { Skeleton } from '@/components/ui/skeleton';
import { QuestionCategoryBadge } from '@/components/ui/question-category-badge';
import { evaluateAnswer, EvaluateAnswerResponse } from '@/services/revisionApiService';
import { Loader2 } from 'lucide-react';


interface PracticeAnswer {
  questionId: string;
  textAnswer?: string;
  optionAnswer?: number;
  isCorrect: "Correct" | "Partial" | "Wrong";
  explanation?: string;
  suggestedTopicId?: string;
  marks: number;
}

interface TopicPracticeQuizProps {
  topicId: string;
  topicTitle: string;
  onComplete: (score: number, total: number, practiceAnswers: PracticeAnswer[]) => void;
  showResults?: boolean;
  attemptKey?: number; // Key to force new question generation on each attempt
}

export const TopicPracticeQuiz = ({ topicId, topicTitle, onComplete, showResults, attemptKey = 0 }: TopicPracticeQuizProps) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});
  const [submitted, setSubmitted] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  // New state for AI evaluations
  const [evaluations, setEvaluations] = useState<{ [key: string]: EvaluateAnswerResponse }>({});
  const [isEvaluating, setIsEvaluating] = useState(false);


  // Fetch practice configuration
  const { data: practiceConfig, isLoading: isConfigLoading } = useQuery({
    queryKey: ['topic-practice-config', topicId],
    queryFn: () => getTopicPracticeConfiguration(topicId),
    enabled: !!topicId,
  });

  // Fetch practice questions based on configuration (all questions, no category filter)
  const { data: allQuestions = [], isLoading, error: questionsError } = useQuery({
    queryKey: ['topic-practice-questions', topicId, attemptKey],
    queryFn: () => generateTopicPracticeQuestions(
      topicId,
      undefined, // previouslyUsedQuestionIds
      false,     // enableCategoryFilter - practice screen shows all questions
      undefined
    ),
    enabled: !!topicId && !!practiceConfig,
  });

  const filteredQuestions = allQuestions;

  // Calculate total marks dynamically from the questions displayed
  const totalMarksForPractice = filteredQuestions.reduce((sum, q) => sum + q.markCategory, 0);

  const currentQuestion = filteredQuestions[currentQuestionIndex];

  const handleAnswer = (answer: string) => {
    if (!currentQuestion) return;

    setAnswers({
      ...answers,
      [currentQuestion.id]: answer
    });

    // Clear evaluation if answer changes to allow re-checking
    if (evaluations[currentQuestion.id]) {
      const newEvaluations = { ...evaluations };
      delete newEvaluations[currentQuestion.id];
      setEvaluations(newEvaluations);
    }
  };





  const handleNext = () => {
    if (currentQuestionIndex < filteredQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setShowExplanation(false);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      setShowExplanation(false);
    }
  };

  const handleSubmit = async () => {
    setIsEvaluating(true);

    // Evaluate all answers in parallel
    const newEvaluations: { [key: string]: EvaluateAnswerResponse } = { ...evaluations };

    try {
      const evaluationPromises = filteredQuestions.map(async (question) => {
        const answer = answers[question.id];
        // Only evaluate if there is an answer provided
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

    setSubmitted(true);
    setShowExplanation(true);
    setIsEvaluating(false);

    // Calculate score and prepare practice answers
    const totalMarks = totalMarksForPractice;
    let totalMarksObtained = 0;

    const practiceAnswers = filteredQuestions.map(question => {
      const answer = answers[question.id];
      const evaluation = newEvaluations[question.id];

      let isCorrect: "Correct" | "Partial" | "Wrong" = "Wrong";
      let marks = 0;
      let explanation = question.explanation; // Default to static explanation

      if (evaluation) {
        // Use AI evaluation if available
        isCorrect = evaluation.is_correct ? "Correct" : (evaluation.is_partially_correct ? "Partial" : "Wrong");
        marks = evaluation.marks_awarded;
        explanation = evaluation.feedback; // Use AI feedback
        totalMarksObtained += marks;
      } else {
        // Fallback local grading if evaluation failed
        if (question.type === 'mcq' && answer === question.correctAnswer) {
          isCorrect = "Correct";
          marks = question.markCategory;
          totalMarksObtained += marks;
        } else if (question.type === 'text') {
          // Basic length check fallback
          if (answer && answer.length > 10) {
            // We don't partial grade locally heavily to avoid fake points, 
            // but keeping existing logic for consistency if not checked.
            isCorrect = "Partial";
            marks = question.markCategory; // Original logic
            totalMarksObtained += marks;
          }
        }
      }

      return {
        questionId: question.id,
        textAnswer: answer,
        isCorrect,
        explanation,
        marks
      };
    });

    // Only call onComplete if all questions have been answered
    if (Object.keys(answers).length === filteredQuestions.length) {
      onComplete(totalMarksObtained, totalMarks, practiceAnswers);
    }
  };


  // Show error if practice configuration is missing
  if (topicId && !isConfigLoading && !isLoading && !practiceConfig && !questionsError) {
    return (
      <div className="space-y-6">
        <Card className="p-6 bg-yellow-50 border-yellow-200">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-yellow-900 mb-2">
              Practice Configuration Not Found
            </h3>
            <p className="text-yellow-800">
              Practice configuration not found. Please ask your teacher to set up practice questions for this topic.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  // Show error if questions failed to load
  if (questionsError) {
    return (
      <div className="space-y-6">
        <Card className="p-6 bg-red-50 border-red-200">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-red-900 mb-2">
              Error Loading Questions
            </h3>
            <p className="text-red-800">
              {questionsError instanceof Error ? questionsError.message : 'Failed to load practice questions. Please try again.'}
            </p>
          </div>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Card className="p-6">
          <div className="space-y-6">
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="text-center p-6">
        <p className="text-muted-foreground">No questions available for this topic.</p>
      </div>
    );
  }

  const isAnswered = currentQuestion.id in answers;
  const isLastQuestion = currentQuestionIndex === filteredQuestions.length - 1;
  const allAnswered = filteredQuestions.every(q => q.id in answers);

  // Always show the filter UI, even if there are no questions for the selected category
  const showNoQuestions = filteredQuestions.length === 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">{topicTitle} - Practice Quiz</h3>
        <div className="text-sm text-muted-foreground">
          {showNoQuestions
            ? null
            : `Question ${currentQuestionIndex + 1} of ${filteredQuestions.length}`}
        </div>
      </div>

      {showNoQuestions ? (
        <div className="text-center p-6">
          <p className="text-muted-foreground">No questions available for this topic.</p>
        </div>
      ) : (
        <Card className="p-6">
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Question {currentQuestionIndex + 1}</h4>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    {currentQuestion.markCategory} mark{currentQuestion.markCategory > 1 ? 's' : ''}
                  </span>
                  <QuestionCategoryBadge
                    category={currentQuestion.category}
                    size="sm"
                    variant="outline"
                  />
                </div>
              </div>
              <p>{currentQuestion.text}</p>
            </div>

            {currentQuestion.type === 'mcq' && currentQuestion.options && Array.isArray(currentQuestion.options) && currentQuestion.options.length > 0 && (
              <RadioGroup
                value={answers[currentQuestion.id] || ""}
                onValueChange={handleAnswer}
                disabled={submitted}
              >
                {currentQuestion.options.map((option) => {
                  const isSelected = answers[currentQuestion.id] === option;
                  const evaluation = evaluations[currentQuestion.id];

                  let isCorrectOption = false;
                  let isWrongSelected = false;

                  if (evaluation) {
                    // Use AI evaluation if available
                    // If user selected this and it's marked correct, show green
                    if (isSelected && evaluation.is_correct) {
                      isCorrectOption = true;
                    }
                    // Or if this matches the explicit correct answer from AI
                    else if (option === evaluation.correct_answer) {
                      isCorrectOption = true;
                    }
                    // If user selected this and it's NOT correct, show red
                    else if (isSelected && !evaluation.is_correct) {
                      isWrongSelected = true;
                    }
                  } else {
                    // Fallback to local check
                    if (option === currentQuestion.correctAnswer) {
                      isCorrectOption = true;
                    } else if (isSelected && option !== currentQuestion.correctAnswer) {
                      isWrongSelected = true;
                    }
                  }

                  return (
                    <div
                      key={option}
                      className={`flex items-center space-x-2 p-2 rounded ${submitted && isCorrectOption
                        ? 'bg-green-50 border border-green-200'
                        : submitted && isWrongSelected
                          ? 'bg-red-50 border border-red-200'
                          : ''
                        }`}
                    >
                      <RadioGroupItem value={option} id={option} />
                      <Label htmlFor={option} className="flex-grow">
                        {option}
                      </Label>
                      {submitted && isCorrectOption && (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      )}
                      {submitted && isWrongSelected && (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                    </div>
                  )
                })}
              </RadioGroup>
            )}

            {currentQuestion.type === 'text' && (
              <div className="space-y-4">
                <Textarea
                  placeholder="Type your answer here..."
                  value={answers[currentQuestion.id] || ""}
                  onChange={(e) => handleAnswer(e.target.value)}
                  rows={8}
                  disabled={submitted || !!evaluations[currentQuestion.id]}
                  className={`min-h-[200px] ${submitted ? 'bg-muted' : ''
                    }`}
                />




              </div>
            )}


            {submitted && evaluations[currentQuestion.id] && (
              <div className={`p-4 result-box rounded-md border mb-4 ${evaluations[currentQuestion.id].is_correct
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
                  <span className="font-semibold">Feedback: </span>
                  {evaluations[currentQuestion.id].feedback}
                </div>
              </div>
            )}

            {showResults && submitted && (
              <div className="p-3 bg-muted/50 rounded-md mb-4">
                <h5 className="font-medium text-sm">Explanation:</h5>
                <p className="text-sm mt-1">{currentQuestion.explanation}</p>
              </div>
            )}

            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentQuestionIndex === 0}
              >
                Previous
              </Button>

              <div className="space-x-2">
                {!isLastQuestion ? (
                  <Button onClick={handleNext} disabled={!isAnswered}>
                    Next
                  </Button>
                ) : (
                  <Button
                    onClick={handleSubmit}
                    disabled={submitted || !allAnswered || isEvaluating}
                    variant="default"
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
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
