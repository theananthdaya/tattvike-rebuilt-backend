
import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ExamTimerProps {
  timeRemaining: number | null;
  formatTimeRemaining: () => string;
}

export function ExamTimer({ timeRemaining, formatTimeRemaining }: ExamTimerProps) {
  const [isWarning, setIsWarning] = useState(false);
  const [isUrgent, setIsUrgent] = useState(false);
  
  useEffect(() => {
    if (timeRemaining === null) return;
    
    // Warning when less than 10 minutes remain
    setIsWarning(timeRemaining < 600);
    
    // Urgent when less than 2 minutes remain
    setIsUrgent(timeRemaining < 120);
  }, [timeRemaining]);
  
  return (
    <div className={cn(
      "flex items-center gap-2 rounded-lg px-3 py-1 text-sm font-semibold",
      isUrgent 
        ? "bg-red-100 text-red-800 animate-pulse" 
        : isWarning 
          ? "bg-amber-100 text-amber-800" 
          : "bg-blue-100 text-blue-800"
    )}>
      <Clock className="h-4 w-4" />
      <span>{formatTimeRemaining()}</span>
    </div>
  );
}
