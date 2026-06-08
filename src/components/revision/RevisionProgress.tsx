
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Clock, CheckCircle, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';

interface RevisionProgressProps {
  progress: number;
  conceptsReviewed: number;
  totalConcepts: number;
}

export const RevisionProgress = ({ 
  progress,
  conceptsReviewed,
  totalConcepts
}: RevisionProgressProps) => {
  const isComplete = progress === 100;

  return (
    <motion.div 
      className="bg-muted/20 rounded-md p-3"
      initial={{ opacity: 0.8 }}
      animate={{ 
        opacity: 1,
        scale: isComplete ? [1, 1.02, 1] : 1,
        transition: { duration: 0.5 }
      }}
    >
      <div className="flex justify-between items-center mb-1">
        <h3 className="text-sm font-medium flex items-center gap-2">
          {isComplete ? (
            <Trophy className="h-4 w-4 text-yellow-500" />
          ) : (
            <Clock className="h-4 w-4 text-primary" />
          )}
          Revision Progress
        </h3>
        <Badge className={`${isComplete ? "bg-green-100 text-green-800 hover:bg-green-200" : "bg-blue-100 text-blue-800 hover:bg-blue-200"}`}>
          {isComplete ? (
            <div className="flex items-center gap-1">
              <CheckCircle className="h-3 w-3" />
              <span>Complete</span>
            </div>
          ) : (
            <span>{conceptsReviewed}/{totalConcepts} concepts</span>
          )}
        </Badge>
      </div>
      <Progress 
        value={progress} 
        className="h-2" 
      />
    </motion.div>
  );
};
