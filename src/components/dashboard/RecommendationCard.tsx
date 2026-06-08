import { LearningRecommendation } from '@/services/recommendationService';
import { cn } from "@/lib/utils";

interface RecommendationCardProps {
  recommendation: LearningRecommendation;
  onClick: () => void;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({ 
  recommendation, 
  onClick 
}) => {
  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case 'exam-prep': return '🎯';
      case 'catch-up': return '📚';
      case 'practice': return '⚡';
      case 'revision': return '🔄';
      default: return '📖';
    }
  };

  const getPriorityStyles = (priority: number) => {
    switch (priority) {
      case 1:
        return {
          card: 'border-l-red-500 bg-gradient-to-r from-red-50 to-red-100',
          icon: 'bg-red-100 text-red-600',
          priority: 'bg-red-100 text-red-800',
          hover: 'hover:from-red-100 hover:to-red-200'
        };
      case 2:
        return {
          card: 'border-l-orange-500 bg-gradient-to-r from-orange-50 to-orange-100',
          icon: 'bg-orange-100 text-orange-600',
          priority: 'bg-orange-100 text-orange-800',
          hover: 'hover:from-orange-100 hover:to-orange-200'
        };
      case 3:
        return {
          card: 'border-l-green-500 bg-gradient-to-r from-green-50 to-green-100',
          icon: 'bg-green-100 text-green-600',
          priority: 'bg-green-100 text-green-800',
          hover: 'hover:from-green-100 hover:to-green-200'
        };
      default:
        return {
          card: 'border-l-blue-500 bg-gradient-to-r from-blue-50 to-blue-100',
          icon: 'bg-blue-100 text-blue-600',
          priority: 'bg-blue-100 text-blue-800',
          hover: 'hover:from-blue-100 hover:to-blue-200'
        };
    }
  };

  const styles = getPriorityStyles(recommendation.priority);

  return (
    <div 
      className={cn(
        "bg-white border rounded-xl p-4 shadow-sm cursor-pointer transition-all duration-200 border-l-4",
        styles.card,
        styles.hover,
        "hover:shadow-md hover:-translate-y-0.5"
      )}
      onClick={onClick}
    >
      <div className="flex items-center gap-3 mb-3">
        <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center text-sm", styles.icon)}>
          {getRecommendationIcon(recommendation.type)}
        </div>
        <div className="flex-1">
          <div className="font-semibold text-gray-900 text-sm leading-tight">
            {recommendation.title}
          </div>
        </div>
        <div className={cn("text-xs px-2 py-1 rounded-full font-medium", styles.priority)}>
          Priority {recommendation.priority}
        </div>
      </div>
      
      <div className="flex items-center gap-3 mb-2">
        <span className="text-xs text-gray-600 font-medium">{recommendation.subject}</span>
        <span className="text-xs text-gray-500">{recommendation.timeEstimate} min</span>
      </div>
      
      <div className="text-xs text-blue-600 italic">{recommendation.reason}</div>
    </div>
  );
}; 