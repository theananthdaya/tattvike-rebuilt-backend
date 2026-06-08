import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Bot, BookCheck } from "lucide-react";
import { toast } from "sonner";
import { TopicWithProgress } from "@/lib/types/uiModels";

/** Default tab by status: taught/not started → revision, revised (or beyond) → practice. */
export function getDefaultTabForStatus(status: TopicWithProgress['status']): 'content' | 'revision' | 'practice' {
  if (status === 'Revised' || status === 'Practice 1' || status === 'Practiced') return 'practice';
  return 'revision';
}

export const useTopicActions = (topicData: TopicWithProgress | null) => {
  const [currentTab, setCurrentTab] = useState<'content' | 'revision' | 'practice'>('content');

  const handleStartRevision = () => {
    setCurrentTab('revision');
    toast.success("Revision session started", {
      description: "AI tutor is ready to help you with this topic",
    });
  };

  const handleContinueRevision = () => {
    setCurrentTab('revision');
    toast.success("Continuing your revision session", {
      description: "AI tutor is ready to help you with this topic",
    });
  };

  const handleStartPractice = () => {
    setCurrentTab('practice');
    toast.success("Practice assessment started", {
      description: "Complete this assessment to track your understanding",
    });
  };

  const renderActionButtons = () => {
    if (!topicData) return null;
    
    switch (topicData.status) {
      case "Taught":
        return (
          <Button onClick={handleStartRevision} className="gap-2">
            <Bot className="h-4 w-4" />
            Start Revision
          </Button>
        );
      case "Revised":
        return (
          <Button onClick={handleStartPractice} className="gap-2">
            <BookCheck className="h-4 w-4" />
            Practice
          </Button>
        );
      case "Practice 1":
        return (
          <Button onClick={handleStartPractice} className="gap-2">
            <BookCheck className="h-4 w-4" />
            Complete Practice 2
          </Button>
        );
      case "Practiced":
        return (
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleStartRevision} className="gap-2">
              <Bot className="h-4 w-4" />
              Revise
            </Button>
            <Button onClick={handleStartPractice} className="gap-2">
              <BookCheck className="h-4 w-4" />
              Practice
            </Button>
          </div>
        );
      default:
        return null;
    }
  };

  return {
    currentTab,
    setCurrentTab,
    handleStartRevision,
    handleContinueRevision,
    handleStartPractice,
    renderActionButtons
  };
};
