import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TopicStatusType } from "@/lib/types/dataModels";
import { TopicWithProgress } from "@/lib/types/uiModels";

interface TopicContentProps {
  topicData: TopicWithProgress;
  updateTopicStatus: (status: TopicStatusType) => void;
  renderActionButtons: () => React.ReactNode;
}

export const TopicContent = ({
  topicData,
  updateTopicStatus,
  renderActionButtons,
}: TopicContentProps) => {
  return (
    <Card className="p-6">
      <div dangerouslySetInnerHTML={{ __html: topicData.content }} className="prose max-w-none" />
      {/* <div className="flex justify-between mt-8 pt-4 border-t">
        <div className="space-y-2">
          <p className="font-medium">Mark your progress:</p>
          
        </div>
        {renderActionButtons()}
      </div> */}
    </Card>
  );
};
