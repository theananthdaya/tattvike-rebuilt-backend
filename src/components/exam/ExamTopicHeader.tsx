
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

interface ExamTopicHeaderProps {
  title: string;
  status: "revised" | "not-revised";
  examTitle: string;
  examDate: string;
  onBackClick: () => void;
}

export const ExamTopicHeader = ({ 
  title, 
  status, 
  examTitle, 
  examDate,
  onBackClick 
}: ExamTopicHeaderProps) => {
  return (
    <div className="flex items-center gap-2 mb-2">
      <Button variant="outline" size="icon" onClick={onBackClick}>
        <ArrowLeft className="h-4 w-4" />
      </Button>
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          {title}
          <Badge 
            variant={status === "revised" ? "outline" : "destructive"}
            className={status === "revised" ? "bg-green-50 text-green-600" : ""}
          >
            {status === "revised" ? "Revised" : "Not Revised"}
          </Badge>
        </h1>
        <p className="text-muted-foreground">{examTitle} - {examDate}</p>
      </div>
    </div>
  );
};
