
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { CheckCircle, Circle, HelpCircle } from 'lucide-react';
import { UiExamPracticeQuestion } from '@/lib/types/uiModels';

interface ExamQuestionNavProps {
  questions: UiExamPracticeQuestion[];
  currentQuestionIndex: number;
  answers: Record<string, any>;
  onGoToQuestion: (index: number) => void;
}

export function ExamQuestionNav({
  questions,
  currentQuestionIndex,
  answers,
  onGoToQuestion
}: ExamQuestionNavProps) {
  // Group questions by type for better organization
  const questionGroups = questions.reduce<Record<string, typeof questions>>((acc, question, index) => {
    const type = question.type === 'mcq' ? 'Multiple Choice' : 'Written Answer';
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push({ ...question });
    return acc;
  }, {});
  
  // Get the answer status for a question
  const getAnswerStatus = (questionId: string, type: string) => {
    const answer = answers[questionId];
    if (!answer) return 'not-answered';
    
    if (type === 'mcq') {
      return answer.optionAnswer !== undefined ? 'answered' : 'not-answered';
    } else {
      return answer.textAnswer && answer.textAnswer.length > 0 ? 'answered' : 'not-answered';
    }
  };
  
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg">Questions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {Object.entries(questionGroups).map(([groupName, groupQuestions]) => (
            <div key={groupName} className="space-y-2">
              <h4 className="text-sm font-medium text-muted-foreground">{groupName}</h4>
              <div className="grid grid-cols-5 gap-2">
                {groupQuestions.map((question) => {
                  const index = questions.findIndex(q => q.id === question.id);
                  const answerStatus = getAnswerStatus(question.id, question.type);
                  
                  return (
                    <Button
                      key={question.id}
                      variant={index === currentQuestionIndex ? "default" : "outline"}
                      size="sm"
                      className={cn(
                        "h-8 w-8 p-0",
                        answerStatus === 'answered' && index !== currentQuestionIndex && "border-green-500 text-green-700"
                      )}
                      onClick={() => onGoToQuestion(index)}
                    >
                      <span className="sr-only">Question {index + 1}</span>
                      {index + 1}
                    </Button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <Circle className="h-3 w-3" />
              <span>Not answered</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="h-3 w-3 text-green-500" />
              <span>Answered</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
