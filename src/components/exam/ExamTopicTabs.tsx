
import { Button } from "@/components/ui/button";
import { BookOpen, Bot } from "lucide-react";

interface ExamTopicTabsProps {
  currentTab: 'content' | 'revision';
  onTabChange: (tab: 'content' | 'revision') => void;
}

export const ExamTopicTabs = ({ 
  currentTab, 
  onTabChange 
}: ExamTopicTabsProps) => {
  return (
    <div className="flex gap-2 mb-6 mt-4">
      <Button 
        variant={currentTab === 'content' ? 'default' : 'outline'} 
        onClick={() => onTabChange('content')}
        className="gap-2"
      >
        <BookOpen className="h-4 w-4" />
        Content
      </Button>
      <Button 
        variant={currentTab === 'revision' ? 'default' : 'outline'} 
        onClick={() => onTabChange('revision')}
        className="gap-2"
      >
        <Bot className="h-4 w-4" />
        AI Revision
      </Button>
    </div>
  );
};
