import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { TopicStatusType } from "@/lib/types/dataModels";

interface TopicStatusProps {
  status: TopicStatusType;
  className?: string;
}

const statusConfig = {
  "Taught": { label: "Taught", color: "bg-status-taught" },
  "Revision": { label: "Revision", color: "bg-status-revision" },
  "Revised": { label: "Revised", color: "bg-status-revision" },
  "Practice 1": { label: "Practice 1", color: "bg-status-practice" },
  "Practiced": { label: "Practiced", color: "bg-status-practice" },
};

export const TopicStatus = ({ status, className }: TopicStatusProps) => {
  const config = statusConfig[status] || { label: "Planned", color: "bg-status-planned" };
  
  return (
    <Badge 
      className={cn(
        "animate-fade-in transition-all",
        config.color,
        className
      )}
    >
      {config.label}
    </Badge>
  );
};
