
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bot } from "lucide-react";

interface ExamTopicContentProps {
  content: string;
  onUpdateStatus: (status: "revised" | "not-revised") => void;
  onStartRevision: () => void;
}

export const ExamTopicContent = ({ 
  content, 
  onUpdateStatus, 
  onStartRevision 
}: ExamTopicContentProps) => {
  return (
    <Card className="p-6">
      <div dangerouslySetInnerHTML={{ __html: content }} className="prose max-w-none" />
      <div className="flex justify-between mt-8 pt-4 border-t">
        <div className="space-y-2">
          <p className="font-medium">Mark your exam progress:</p>
          <div className="flex flex-wrap gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => onUpdateStatus("revised")}
              className="text-green-600 border-green-200 bg-green-50 hover:bg-green-100"
            >
              Mark as Revised
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => onUpdateStatus("not-revised")}
              className="text-red-600 border-red-200 bg-red-50 hover:bg-red-100"
            >
              Mark as Not Revised
            </Button>
          </div>
        </div>
        <Button onClick={onStartRevision} className="gap-2">
          <Bot className="h-4 w-4" />
          Start Revision
        </Button>
      </div>
    </Card>
  );
};
