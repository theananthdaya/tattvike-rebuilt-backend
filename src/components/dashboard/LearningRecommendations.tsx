import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useLearningRecommendations } from '@/hooks/useLearningRecommendations';
import { RecommendationCard } from './RecommendationCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';

const RecommendationSkeleton = () => (
  <div className="space-y-3">
    {[1, 2, 3, 4].map((i) => (
      <div key={i} className="bg-white border rounded-xl p-4">
        <div className="flex items-center gap-3 mb-3">
          <Skeleton className="w-8 h-8 rounded-lg" />
          <div className="flex-1">
            <Skeleton className="h-4 w-3/4 mb-1" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="w-16 h-6 rounded-full" />
        </div>
        <Skeleton className="h-3 w-full" />
      </div>
    ))}
  </div>
);

export const LearningRecommendations: React.FC = () => {
  const { 
    recommendations, 
    isLoading, 
    error, 
    regenerate,
    isRegenerating,
    trackRecommendationsShown,
  } = useLearningRecommendations();
  const navigate = useNavigate();
  
  // Track recommendations when they're shown
  useEffect(() => {
    if (recommendations.length > 0) {
      trackRecommendationsShown();
    }
  }, [recommendations, trackRecommendationsShown]);
  
  const handleRecommendationClick = (recommendation: any) => {
    navigate(recommendation.targetPath);
  };
  
  const handleRegenerate = () => {
    regenerate();
  };
  
  if (isLoading) {
    return (
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-lg">🧠</span>
          <h2 className="text-lg font-semibold text-gray-900">Today's Focus</h2>
        </div>
        <div className="text-sm text-gray-600 mb-4 italic">
          Based on your current progress and upcoming exams
        </div>
        <RecommendationSkeleton />
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-lg">🧠</span>
          <h2 className="text-lg font-semibold text-gray-900">Today's Focus</h2>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-600">
            Unable to load recommendations. Please try again later.
          </p>
        </div>
      </div>
    );
  }
  
  if (!recommendations || recommendations.length === 0) {
    return (
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-lg">🧠</span>
          <h2 className="text-lg font-semibold text-gray-900">Today's Focus</h2>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
          <p className="text-sm text-green-600">
            Great job! You're all caught up with your learning goals.
          </p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-lg">🧠</span>
          <h2 className="text-lg font-semibold text-gray-900">Today's Focus</h2>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRegenerate}
          disabled={isRegenerating}
          className="flex items-center gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${isRegenerating ? 'animate-spin' : ''}`} />
          {isRegenerating ? 'Regenerating...' : 'Regenerate'}
        </Button>
      </div>
      <div className="text-sm text-gray-600 mb-4 italic">
        Based on your current progress and upcoming exams
      </div>
      
      <div className="space-y-3">
        {recommendations.slice(0, 5).map((recommendation) => (
          <RecommendationCard
            key={recommendation.id}
            recommendation={recommendation}
            onClick={() => handleRecommendationClick(recommendation)}
          />
        ))}
      </div>
    </div>
  );
}; 