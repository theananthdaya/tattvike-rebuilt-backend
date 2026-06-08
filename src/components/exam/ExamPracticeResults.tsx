
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  TrendingUp, 
  TrendingDown,
  BookOpen,
  Target
} from 'lucide-react';
import { UiExamPracticeResult } from '@/lib/types/uiModels';
import { cn } from '@/lib/utils';

interface ExamPracticeResultsProps {
  result: UiExamPracticeResult;
  onReviewQuestions: () => void;
  onTryAgain: () => void;
  onViewAttempts: () => void;
}

export function ExamPracticeResults({
  result,
  onReviewQuestions,
  onTryAgain,
  onViewAttempts
}: ExamPracticeResultsProps) {
  const { attempt, questions, answers, topicPerformance, weakTopics, strongTopics } = result;
  
  const scorePercentage = attempt.scorePercentage;
  const isPassed = attempt.isPassed;
  
  // Calculate average time per question (in a real app, this would be tracked)
  const averageTimePerQuestion = "2 minutes";
  
  return (
    <div className="space-y-6">
      {/* Overall Score Card */}
      <Card className="border-2">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">
            Practice Exam {attempt.attempt} Results
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Score Display */}
          <div className="text-center space-y-2">
            <div className={cn(
              "text-4xl font-bold",
              isPassed ? "text-green-600" : "text-red-600"
            )}>
              {scorePercentage}%
            </div>
            <div className="text-lg text-muted-foreground">
              {attempt.marksObtained} out of {attempt.totalMarks} marks
            </div>
            <Badge 
              variant={isPassed ? "default" : "destructive"}
              className="text-sm"
            >
              {isPassed ? "PASSED" : "NOT PASSED"}
            </Badge>
          </div>
          
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Score</span>
              <span>{scorePercentage}%</span>
            </div>
            <Progress 
              value={scorePercentage} 
              className={cn(
                "h-3",
                isPassed ? "bg-green-100" : "bg-red-100"
              )}
            />
          </div>
          
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{attempt.questionCount}</div>
              <div className="text-sm text-blue-800">Questions</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{attempt.correctAnswers}</div>
              <div className="text-sm text-green-800">Correct</div>
            </div>
            <div className="text-center p-3 bg-amber-50 rounded-lg">
              <div className="text-2xl font-bold text-amber-600">
                {attempt.questionCount - attempt.correctAnswers}
              </div>
              <div className="text-sm text-amber-800">Incorrect</div>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{averageTimePerQuestion}</div>
              <div className="text-sm text-purple-800">Avg Time</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Topic Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Topic Performance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(topicPerformance).map(([topicId, performance]) => (
            <div key={topicId} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-medium">{performance.topicName}</span>
                <span className="text-sm text-muted-foreground">
                  {performance.obtainedMarks}/{performance.totalMarks} marks
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Performance</span>
                  <span>{performance.percentage}%</span>
                </div>
                <Progress 
                  value={performance.percentage} 
                  className={cn(
                    "h-2",
                    performance.percentage >= 80 ? "bg-green-100" :
                    performance.percentage >= 60 ? "bg-amber-100" : "bg-red-100"
                  )}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Weak Topics */}
        {weakTopics.length > 0 && (
          <Card className="border-red-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-700">
                <TrendingDown className="h-5 w-5" />
                Areas for Improvement
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {weakTopics.map(topicId => {
                  const topic = topicPerformance[topicId];
                  return (
                    <div key={topicId} className="flex items-center gap-2 p-2 bg-red-50 rounded">
                      <XCircle className="h-4 w-4 text-red-500" />
                      <span className="text-sm">{topic?.topicName || 'Unknown Topic'}</span>
                      <Badge variant="destructive" className="text-xs">
                        {topic?.percentage}%
                      </Badge>
                    </div>
                  );
                })}
              </div>
              <p className="text-sm text-muted-foreground mt-3">
                Focus on these topics to improve your overall performance.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Strong Topics */}
        {strongTopics.length > 0 && (
          <Card className="border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-700">
                <TrendingUp className="h-5 w-5" />
                Strong Areas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {strongTopics.map(topicId => {
                  const topic = topicPerformance[topicId];
                  return (
                    <div key={topicId} className="flex items-center gap-2 p-2 bg-green-50 rounded">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-sm">{topic?.topicName || 'Unknown Topic'}</span>
                      <Badge variant="default" className="text-xs bg-green-600">
                        {topic?.percentage}%
                      </Badge>
                    </div>
                  );
                })}
              </div>
              <p className="text-sm text-muted-foreground mt-3">
                Great work on these topics! Keep up the good performance.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button 
          onClick={onReviewQuestions}
          variant="outline"
          className="flex items-center gap-2"
        >
          <BookOpen className="h-4 w-4" />
          Review Questions
        </Button>
        
        <Button 
          onClick={onTryAgain}
          className="flex items-center gap-2"
        >
          <Target className="h-4 w-4" />
          Try Again
        </Button>
        
        <Button 
          onClick={onViewAttempts}
          variant="outline"
          className="flex items-center gap-2"
        >
          <TrendingUp className="h-4 w-4" />
          View All Attempts
        </Button>
      </div>
    </div>
  );
}
