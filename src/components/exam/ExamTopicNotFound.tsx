
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

interface ExamTopicNotFoundProps {
  onBackClick: () => void;
}

export const ExamTopicNotFound = ({ onBackClick }: ExamTopicNotFoundProps) => {
  return (
    <div>
      <div className="flex items-center gap-2 mb-8">
        <Button variant="outline" size="icon" onClick={onBackClick}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold">Topic not found</h1>
      </div>
      <p>The requested exam topic could not be found.</p>
    </div>
  );
};
