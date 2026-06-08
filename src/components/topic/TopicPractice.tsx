import { Card } from "@/components/ui/card";
import { TopicPracticeQuiz } from "@/components/assessment/TopicPracticeQuiz";
import { TopicWithProgress } from "@/lib/types/uiModels";
import { useState } from "react";

interface TopicPracticeProps {
  topicData: TopicWithProgress;
  onPracticeComplete: (score: number, total: number, practiceAnswers: Array<{
    questionId: string;
    textAnswer?: string;
    optionAnswer?: number;
    isCorrect: "Correct" | "Partial" | "Wrong";
    explanation?: string;
    suggestedTopicId?: string;
    marks: number;
  }>) => void;
}

export const TopicPractice = ({
  topicData,
  onPracticeComplete,
}: TopicPracticeProps) => {
  const [quizKey, setQuizKey] = useState(0);
  const [lastScore, setLastScore] = useState<number | null>(null);
  const [lastTotal, setLastTotal] = useState<number | null>(null);
  const [lastPassed, setLastPassed] = useState<boolean | null>(null);

  const handleComplete = (score: number, total: number, practiceAnswers: Array<{
    questionId: string;
    textAnswer?: string;
    optionAnswer?: number;
    isCorrect: "Correct" | "Partial" | "Wrong";
    explanation?: string;
    suggestedTopicId?: string;
    marks: number;
  }>) => {
    setLastScore(score);
    setLastTotal(total);
    const passed = score / total >= 0.6;
    setLastPassed(passed);
    onPracticeComplete(score, total, practiceAnswers);
  };

  const handleStartNewPractice = () => {
    setQuizKey((k) => k + 1);
    setLastScore(null);
    setLastTotal(null);
    setLastPassed(null);
  };

  return (
    <Card className="p-6">
      <TopicPracticeQuiz
        key={quizKey}
        topicId={topicData.id}
        topicTitle={topicData.title}
        onComplete={handleComplete}
        showResults={lastScore !== null}
        attemptKey={quizKey}
      />
      {lastScore !== null && lastTotal !== null && (
        <div className="flex justify-between items-center mt-6">
          <div>
            {/* Previous button is handled inside the quiz, but can be added here if needed */}
          </div>
          <div className="flex items-center gap-4">
            <span className="font-semibold">Score: {lastScore}/{lastTotal}</span>
            {lastPassed ? (
              <span className="text-green-600 font-semibold">Passed</span>
            ) : (
              <span className="text-red-600 font-semibold">Not Passed</span>
            )}
            <button className="ml-4 btn btn-primary" onClick={handleStartNewPractice}>
              Start Another Practice Test
            </button>
          </div>
        </div>
      )}
    </Card>
  );
};
