import React from "react";
import { Badge } from "@/components/ui/badge";
import { ExamTopicStatusType } from "@/lib/types/dataModels";

interface ExamTopicStatusProps {
  status: ExamTopicStatusType;
  className?: string;
}

export const ExamTopicStatus: React.FC<ExamTopicStatusProps> = ({ status, className }) => {
  let label: string;
  let variant: "default" | "outline" | "secondary" | "destructive";
  
  switch (status) {
    case "Revised":
      label = "Revised";
      variant = "outline";
      break;
    case "Not Revised":
      label = "Not Revised";
      variant = "destructive";
      break;
    default:
      label = "Unknown";
      variant = "default";
  }

  return <Badge variant={variant} className={className}>{label}</Badge>;
};
