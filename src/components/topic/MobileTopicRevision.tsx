import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Trophy, Check, Play, HelpCircle, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { useTopicWithProgress } from '@/hooks/useTopicWithProgress';
import { TopicStatusType } from '@/lib/types/dataModels';
import { Badge } from '@/components/ui/badge';
import { useRevisionChat } from '@/hooks/revision/useRevisionChat';
import { usePageEnterScrollTop } from '@/hooks/usePageEnterScrollTop';

interface MobileTopicRevisionProps {
  onNavigateToPractice: () => void;
}

export const MobileTopicRevision: React.FC<MobileTopicRevisionProps> = ({ onNavigateToPractice }) => {
  const navigate = useNavigate();
  const { topicId } = useParams<{ topicId: string }>();
  const { topicData, isLoading, updateTopicStatus } = useTopicWithProgress(topicId);
  
  // Format topic title with chapter number if available
  const formattedTopicTitle = topicData?.lessonOrderNumber
    ? `Chapter ${topicData.lessonOrderNumber} - ${topicData.title}`
    : (topicData?.title || 'Topic Revision');
  
  const { concepts, progress, isLoading: isLoadingConcepts, currentConcept } = useRevisionChat({ 
    topicId: topicId || '',
    topicTitle: formattedTopicTitle,
    // No examId for regular topic revision
  });
  
  // Scroll to top when component mounts
  usePageEnterScrollTop();
  
  const handleBackClick = () => { navigate(-1); };
  const handleMarkAsRevised = () => { if (topicData) { updateTopicStatus('Revised'); } };
  
  // Navigate to AI chat screen for concept
  const handleConceptClick = (conceptId: string) => {
    // Navigate to AI chat - concept will be auto-marked as reviewed when session completes
    navigate(`/topic/${topicId}/revision/chat`, { 
      state: { 
        returnTo: `/topic/${topicId}`,
        conceptId,
        topicTitle: formattedTopicTitle
      } 
    });
  };
  
  // Navigate to AI chat screen for general questions
  const handleAskAIQuestion = () => {
    navigate(`/topic/${topicId}/revision/chat`, { 
      state: { 
        returnTo: `/topic/${topicId}`,
        topicTitle: formattedTopicTitle
      } 
    });
  };

  const reviewedCount = concepts.filter(c => c.isReviewed).length;
  const totalConcepts = concepts.length;
  const progressPercentage = totalConcepts > 0 ? (reviewedCount / totalConcepts) * 100 : 0;
  // Match desktop: Practice only available when topic status is Revised or beyond
  const canNavigateToPractice = topicData?.status === 'Revised' || topicData?.status === 'Practice 1' || topicData?.status === 'Practiced';
  const showMarkAsRevised = topicData?.status === 'Not Started' || topicData?.status === 'Taught';

  if (isLoading || isLoadingConcepts) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="brand-gradient p-6 rounded-b-3xl mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Button 
              variant="ghost" 
              size="icon" 
              className="w-10 h-10 bg-white/20 rounded-full hover:bg-white/30"
              onClick={handleBackClick}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <Skeleton className="h-6 w-32 bg-white/20 mb-2" />
              <Skeleton className="h-4 w-48 bg-white/20" />
            </div>
          </div>
        </div>
        <div className="px-4 pb-32">
          <Skeleton className="h-8 w-full mb-4" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-3/4 mb-6" />
          <Skeleton className="h-32 w-full mb-4" />
          <Skeleton className="h-12 w-full mb-2" />
          <Skeleton className="h-12 w-full mb-2" />
          <Skeleton className="h-12 w-full mb-6" />
          <div className="flex gap-3">
            <Skeleton className="h-12 flex-1" />
            <Skeleton className="h-12 flex-1" />
          </div>
        </div>
      </div>
    );
  }

  if (!topicData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="brand-gradient p-6 rounded-b-3xl mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Button 
              variant="ghost" 
              size="icon" 
              className="w-10 h-10 bg-white/20 rounded-full hover:bg-white/30"
              onClick={handleBackClick}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">Topic Not Found</h1>
              <p className="text-blue-100 text-sm">Unable to load topic data</p>
            </div>
          </div>
        </div>
        <div className="px-4 pb-32">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-600">
              The requested topic could not be found. Please try again.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="brand-gradient p-6 rounded-b-3xl mb-6">
        <div className="flex items-center gap-3 mb-4">
          <Button 
            variant="ghost" 
            size="icon" 
            className="w-10 h-10 bg-white/20 rounded-full hover:bg-white/30"
            onClick={handleBackClick}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">{topicData.title}</h1>
            <p className="text-blue-100 text-sm">AI-Guided Revision</p>
          </div>
        </div>
        
        {/* Status Badge */}
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
            {topicData.status}
          </Badge>
        </div>
      </div>

      <div className="px-4 pb-32">
        {/* AI Revision Section */}
        <div className="bg-white rounded-xl p-4 mb-6 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Trophy className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-semibold">AI Revision Progress</h2>
          </div>
          
          {/* Progress Bar */}
          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Progress</span>
              <span>{reviewedCount}/{totalConcepts} concepts reviewed</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>

          {/* Key Concepts */}
          <div className="space-y-2">
            <h3 className="font-medium text-gray-700 mb-3">Key Concepts</h3>
            {concepts.length > 0 ? (
              concepts.map((concept) => {
                const isCurrent = concept.title === currentConcept;
                const isReviewed = concept.isReviewed;
                
                // Styling priority: Current (blue) > Reviewed (green) > Default (gray)
                let containerClass, iconClass, textClass, statusClass;
                
                if (isCurrent) {
                  // Current concept - blue highlighting
                  containerClass = 'bg-blue-50 border-blue-200 hover:bg-blue-100 hover:border-blue-300';
                  iconClass = 'bg-blue-500 text-white';
                  textClass = 'text-blue-700';
                  statusClass = 'text-blue-600';
                } else if (isReviewed) {
                  // Reviewed concept - green highlighting  
                  containerClass = 'bg-green-50 border-green-200';
                  iconClass = 'bg-green-500 text-white';
                  textClass = 'text-green-700';
                  statusClass = 'text-green-600';
                } else {
                  // Unreviewed concept - gray with blue hover
                  containerClass = 'bg-gray-50 border-gray-200 hover:bg-blue-50 hover:border-blue-200';
                  iconClass = 'bg-gray-300 text-gray-600';
                  textClass = 'text-gray-700';
                  statusClass = 'text-gray-500';
                }

                return (
                  <div
                    key={concept.id}
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${containerClass}`}
                    onClick={() => handleConceptClick(concept.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${iconClass}`}>
                        {isReviewed ? (
                          <Check className="w-4 h-4" />
                        ) : isCurrent ? (
                          <Play className="w-3 h-3" />
                        ) : (
                          <span className="text-xs font-medium">{concept.orderNumber}</span>
                        )}
                      </div>
                      <span className={`text-sm ${textClass}`}>
                        {concept.title}
                      </span>
                      {isCurrent && (
                        <Badge variant="secondary" className="ml-2 text-xs bg-blue-100 text-blue-700 border-blue-200">
                          Current
                        </Badge>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </div>
                );
              })
            ) : (
              <div className="text-center py-4 text-gray-500">
                <HelpCircle className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">No concepts available for this topic</p>
              </div>
            )}
          </div>

          {/* Ask AI Question Button */}
          <Button 
            variant="outline" 
            className="w-full mt-4 gap-2"
            onClick={handleAskAIQuestion}
          >
            <HelpCircle className="w-4 h-4" />
            Ask AI Question
          </Button>
        </div>

        {/* Bottom Action Buttons - same behaviour as desktop: Mark as Revised always enabled when shown; Practice only when status is Revised+ */}
        <div className="flex gap-3">
          {showMarkAsRevised && (
            <Button
              className="flex-1 gap-2"
              variant="outline"
              onClick={handleMarkAsRevised}
            >
              <Check className="w-4 h-4" />
              Mark As Revised
            </Button>
          )}
          <Button
            className="flex-1 gap-2"
            onClick={onNavigateToPractice}
            disabled={!canNavigateToPractice}
          >
            <Play className="w-4 h-4" />
            Practice
          </Button>
        </div>
      </div>
    </div>
  );
};
