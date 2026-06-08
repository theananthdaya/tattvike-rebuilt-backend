
import { Button } from "@/components/ui/button";
import { Bot, BookCheck } from "lucide-react";
import { TopicWithProgress } from "@/lib/types/uiModels";

interface TopicNavTabsProps {
  currentTab: 'content' | 'revision' | 'practice';
  setCurrentTab: (tab: 'content' | 'revision' | 'practice') => void;
  topicData: TopicWithProgress;
  className?: string;
}

export const TopicNavTabs = ({
  currentTab,
  setCurrentTab,
  topicData,
  className,
}: TopicNavTabsProps) => {
  return (
    <div className={`flex gap-2 ${className ?? 'mb-6'}`}>
      <Button
        variant={currentTab === 'revision' ? 'default' : 'outline'}
        onClick={() => setCurrentTab('revision')}
        className="gap-2"
      >
        <Bot className="h-4 w-4" />
        AI Revision
      </Button>
      {(topicData.status === "Revised" || topicData.status === "Practice 1" || topicData.status === "Practiced") && (
        <Button
          variant={currentTab === 'practice' ? 'default' : 'outline'}
          onClick={() => setCurrentTab('practice')}
          className="gap-2"
        >
          <BookCheck className="h-4 w-4" />
          Practice
        </Button>
      )}
    </div>
  );
};
