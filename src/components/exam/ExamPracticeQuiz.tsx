
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, XCircle, AlertCircle, ArrowLeftCircle, ArrowRightCircle, Loader2 } from 'lucide-react';
import { UiExamPracticeQuestion } from '@/lib/types/uiModels';
import { ExamTimer } from './ExamTimer';
import { cn } from '@/lib/utils';
import { EvaluateAnswerResponse } from '@/services/revisionApiService';

interface ExamPracticeQuizProps {
  examTitle: string;
  questions: UiExamPracticeQuestion[];
  currentQuestionIndex: number;
  answers: Record<string, any>;
  timeRemaining: number | null;
  formatTimeRemaining: () => string;
  isExamSubmitted: boolean;
  progressPercentage: number;
  onAnswerQuestion: (questionId: string, answer: any) => void;
  onGoToQuestion: (index: number) => void;
  onSubmitExam: () => void;
  allQuestionsAnswered: boolean;
  isSubmitting: boolean;
  evaluations?: Record<string, EvaluateAnswerResponse>;
  isEvaluating?: boolean;
}

export function ExamPracticeQuiz({
  examTitle,
  questions,
  currentQuestionIndex,
  answers,
  timeRemaining,
  formatTimeRemaining,
  isExamSubmitted,
  progressPercentage,
  onAnswerQuestion,
  onGoToQuestion,
  onSubmitExam,
  allQuestionsAnswered,
  isSubmitting,
  evaluations = {},
  isEvaluating = false
}: ExamPracticeQuizProps) {
  const [tempTextAnswer, setTempTextAnswer] = useState('');
  const currentQuestion = questions[currentQuestionIndex];
  
  // When the question changes, update the temp text answer
  useEffect(() => {
    if (currentQuestion && answers[currentQuestion.id]?.textAnswer) {
      setTempTextAnswer(answers[currentQuestion.id].textAnswer);
    } else {
      setTempTextAnswer('');
    }
  }, [currentQuestion, answers]);
  
  // If there are no questions, show a placeholder
  if (!questions.length) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>{examTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <p>No questions available for this exam practice.</p>
        </CardContent>
      </Card>
    );
  }
  
  // Render the current question
  const handleTextAnswerBlur = () => {
    if (currentQuestion) {
      onAnswerQuestion(currentQuestion.id, { textAnswer: tempTextAnswer });
    }
  };
  
  // Determine if we should show the explanation
  const showExplanation = isExamSubmitted && currentQuestion && answers[currentQuestion.id];
  const evaluation = evaluations[currentQuestion?.id || ''];
  
  // Get correctness status from AI evaluation if available, otherwise use graded answer
  let isCorrect: "Correct" | "Partial" | "Wrong" | undefined;
  if (showExplanation) {
    if (evaluation) {
      isCorrect = evaluation.is_correct ? "Correct" : (evaluation.is_partially_correct ? "Partial" : "Wrong");
    } else {
      isCorrect = answers[currentQuestion.id]?.isCorrect;
    }
  }
  
  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>{examTitle}</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Question {currentQuestionIndex + 1} of {questions.length}
          </p>
        </div>
        <ExamTimer 
          timeRemaining={timeRemaining} 
          formatTimeRemaining={formatTimeRemaining} 
        />
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Progress bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Progress</span>
            <span>{progressPercentage}%</span>
          </div>
          <Progress value={progressPercentage} />
        </div>
        
        {/* Question */}
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">
                Question {currentQuestionIndex + 1}
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {currentQuestion.markCategory} mark{currentQuestion.markCategory > 1 ? 's' : ''}
                </span>
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                  {currentQuestion.topicName}
                </span>
              </div>
            </div>
            <p className="text-base">{currentQuestion.text}</p>
            
            {/* Display image if available */}
            {currentQuestion.image && (
              <div className="py-2">
                <img 
                  src={currentQuestion.image} 
                  alt={`Question ${currentQuestionIndex + 1}`}
                  className="max-w-full rounded-md" 
                />
              </div>
            )}
          </div>
          
          {/* Answer options */}
          {currentQuestion.type === 'mcq' && currentQuestion.options && (
            <RadioGroup 
              value={answers[currentQuestion.id]?.optionAnswer?.toString() || ""}
              onValueChange={(value) => onAnswerQuestion(currentQuestion.id, { optionAnswer: parseInt(value) })}
              disabled={isExamSubmitted}
              className="space-y-2"
            >
              {currentQuestion.options.map((option, index) => (
                <div 
                  key={index} 
                  className={cn(
                    "flex items-center space-x-2 p-3 rounded-md border",
                    isExamSubmitted && answers[currentQuestion.id]?.optionAnswer === index && isCorrect === "Correct"
                      ? "bg-green-50 border-green-200"
                      : isExamSubmitted && answers[currentQuestion.id]?.optionAnswer === index && isCorrect === "Wrong"
                        ? "bg-red-50 border-red-200"
                        : isExamSubmitted && answers[currentQuestion.id]?.optionAnswer === index && isCorrect === "Partial"
                          ? "bg-amber-50 border-amber-200"
                          : "border-gray-200 hover:bg-slate-50"
                  )}
                >
                  <RadioGroupItem value={index.toString()} id={`option-${currentQuestion.id}-${index}`} />
                  <Label 
                    htmlFor={`option-${currentQuestion.id}-${index}`} 
                    className="flex-grow"
                  >
                    {option}
                  </Label>
                  {isExamSubmitted && answers[currentQuestion.id]?.optionAnswer === index && isCorrect === "Correct" && (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  )}
                  {isExamSubmitted && answers[currentQuestion.id]?.optionAnswer === index && isCorrect === "Wrong" && (
                    <XCircle className="h-4 w-4 text-red-500" />
                  )}
                  {isExamSubmitted && answers[currentQuestion.id]?.optionAnswer === index && isCorrect === "Partial" && (
                    <AlertCircle className="h-4 w-4 text-amber-500" />
                  )}
                  {isExamSubmitted && currentQuestion.correctOption === index && answers[currentQuestion.id]?.optionAnswer !== index && (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  )}
                </div>
              ))}
            </RadioGroup>
          )}
          
          {/* Text answer */}
          {currentQuestion.type === 'text' && (
            <div>
              <Textarea
                placeholder="Type your answer here..."
                value={tempTextAnswer}
                onChange={(e) => setTempTextAnswer(e.target.value)}
                onBlur={handleTextAnswerBlur}
                rows={6}
                disabled={isExamSubmitted}
                className={cn(
                  isExamSubmitted && isCorrect === "Correct"
                    ? "bg-green-50 border-green-200"
                    : isExamSubmitted && isCorrect === "Wrong"
                      ? "bg-red-50 border-red-200"
                      : isExamSubmitted && isCorrect === "Partial"
                        ? "bg-amber-50 border-amber-200"
                        : ""
                )}
              />
            </div>
          )}
          
          {/* Explanation (shown after submission) */}
          {showExplanation && (
            <>
              {/* AI Evaluation Feedback */}
              {evaluation && currentQuestion.type === 'text' && (
                <div className={cn(
                  "p-4 rounded-lg border",
                  evaluation.is_correct
                    ? 'bg-green-50 border-green-200'
                    : evaluation.is_partially_correct
                      ? 'bg-yellow-50 border-yellow-200'
                      : 'bg-red-50 border-red-200'
                )}>
                  <div className="flex justify-between items-start mb-2">
                    <span className={cn(
                      "font-semibold",
                      evaluation.is_correct
                        ? 'text-green-700'
                        : evaluation.is_partially_correct
                          ? 'text-yellow-700'
                          : 'text-red-700'
                    )}>
                      {evaluation.is_correct
                        ? 'Correct'
                        : evaluation.is_partially_correct
                          ? 'Partially Correct'
                          : 'Incorrect'}
                    </span>
                    <span className="text-sm font-medium">
                      Marks: {evaluation.marks_awarded} / {evaluation.max_marks}
                    </span>
                  </div>
                  <div className="text-sm">
                    <span className="font-semibold block mb-1">Feedback:</span>
                    {evaluation.feedback}
                  </div>
                </div>
              )}
              
              {/* Static Explanation (for MCQ or when AI evaluation not available) */}
              {(!evaluation || currentQuestion.type === 'mcq') && (
                <div className={cn(
                  "p-4 rounded-md",
                  isCorrect === "Correct" 
                    ? "bg-green-50 border border-green-200" 
                    : isCorrect === "Partial" 
                      ? "bg-amber-50 border border-amber-200"
                      : "bg-red-50 border border-red-200"
                )}>
                  <div className="flex items-center gap-2 mb-1">
                    {isCorrect === "Correct" ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : isCorrect === "Partial" ? (
                      <AlertCircle className="h-5 w-5 text-amber-500" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                    <h4 className="font-medium">
                      {isCorrect === "Correct" 
                        ? "Correct answer" 
                        : isCorrect === "Partial" 
                          ? "Partially correct" 
                          : "Incorrect answer"}
                    </h4>
                  </div>
                  <p className="text-sm mt-1">{answers[currentQuestion.id].explanation}</p>
                </div>
              )}
            </>
          )}
          
          {/* Show evaluation loader */}
          {isEvaluating && (
            <div className="flex items-center gap-2 p-4 bg-blue-50 rounded-lg">
              <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
              <span className="text-sm text-blue-700">Evaluating your answers with AI...</span>
            </div>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="flex justify-between border-t pt-4">
        <Button
          variant="outline"
          onClick={() => onGoToQuestion(currentQuestionIndex - 1)}
          disabled={currentQuestionIndex === 0}
          className="gap-1"
        >
          <ArrowLeftCircle className="h-4 w-4" />
          Previous
        </Button>
        
        <div className="flex gap-2">
          {currentQuestionIndex < questions.length - 1 ? (
            <Button
              onClick={() => onGoToQuestion(currentQuestionIndex + 1)}
              className="gap-1"
            >
              Next
              <ArrowRightCircle className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={onSubmitExam}
              disabled={isExamSubmitted || isSubmitting || !allQuestionsAnswered}
              className="bg-green-600 hover:bg-green-700"
            >
              {isSubmitting ? "Submitting..." : "Submit Exam"}
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
