import { Card } from "@/components/ui/card";
import { AIRevisionChat } from "@/components/revision/AIRevisionChat";
import { TopicStatusType } from "@/lib/types/dataModels";
import { TopicWithProgress } from "@/lib/types/uiModels";

interface TopicRevisionProps {
  topicData: TopicWithProgress;
  updateTopicStatus: (status: TopicStatusType) => void;
}

export const TopicRevision = ({
  topicData,
  updateTopicStatus,
}: TopicRevisionProps) => {
  console.log(`[TopicRevision] Rendering for topic ${topicData.id}`);

  // Format topic title with chapter number if available
  const formattedTopicTitle = topicData.lessonOrderNumber 
    ? `Chapter ${topicData.lessonOrderNumber} - ${topicData.title}`
    : topicData.title;

  return (
    <Card className="p-6 flex flex-col flex-1 min-h-0">
      <div className="flex-1 min-h-0 flex flex-col">
        <AIRevisionChat 
          topicTitle={formattedTopicTitle} 
          topicContent={topicData.content || ''} 
          topicId={topicData.id}
          topicStatus={topicData.status}
          updateTopicStatus={updateTopicStatus}
          // No examId is passed here, which is intentional since we're in regular topic view
        />
      </div>
    </Card>
  );
};