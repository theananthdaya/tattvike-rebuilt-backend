import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Trash2, User, AlertTriangle, Lock } from 'lucide-react';
import { useTeacherExamTopicManagement } from '@/hooks/useTeacherExamTopicManagement';
import { TeacherExamTopic } from '@/lib/types/uiModels';
import { useAuth } from '@/hooks/useAuth';

interface TeacherExamTopicListProps {
  subjectExamId: string;
  boardSubjectId: string;
  isReadOnly?: boolean;
}

export function TeacherExamTopicList({ subjectExamId, boardSubjectId, isReadOnly = false }: TeacherExamTopicListProps) {
  const { user } = useAuth();
  const {
    examTopics,
    isLoading: topicsLoading,
    topicsError,
    removeTopic,
    isRemovingTopic
  } = useTeacherExamTopicManagement(subjectExamId, boardSubjectId);

  const handleRemoveTopic = (topicId: string) => {
    if (isReadOnly) return;
    
    if (confirm('Are you sure you want to remove this topic from the exam?')) {
      removeTopic(topicId);
    }
  };

  if (topicsLoading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="text-lg">Loading exam topics...</div>
      </div>
    );
  }

  if (topicsError) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="text-lg text-red-600">Error loading exam topics. Please try again.</div>
      </div>
    );
  }

  if (!examTopics || examTopics.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-500 mb-4">
          {isReadOnly ? (
            <>
              <Lock className="h-12 w-12 mx-auto mb-2" />
              <p>No topics were mapped to this exam.</p>
            </>
          ) : (
            <>
              <AlertTriangle className="h-12 w-12 mx-auto mb-2" />
              <p>No topics have been mapped to this exam yet.</p>
            </>
          )}
        </div>
        {!isReadOnly && (
          <p className="text-sm text-gray-400">Click "Add Topic" to start mapping topics to this exam.</p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
        <div className="flex items-center space-x-2">
          <span>{examTopics.length} topic{examTopics.length !== 1 ? 's' : ''} mapped</span>
          {isReadOnly && (
            <Badge variant="outline" className="text-xs text-gray-600">
              <Lock className="h-3 w-3 mr-1" />
              Read-only
            </Badge>
          )}
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span>You mapped</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
            <span>Other teacher mapped</span>
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        {examTopics.map((topic, index) => {
          const isOwnedByCurrentUser = topic.mappedByUserId === user?.id;
          
          return (
            <Card key={topic.id} className={`${isOwnedByCurrentUser ? 'border-blue-200 bg-blue-50' : 'border-gray-200'}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="font-medium text-gray-900">{topic.topicTitle}</h3>
                      {isOwnedByCurrentUser && (
                        <Badge variant="secondary" className="text-xs">
                          You mapped
                        </Badge>
                      )}
                    </div>
                    
                    <div className="text-sm text-gray-600 space-y-1">
                      <div className="flex items-center space-x-2">
                        <User className="h-3 w-3" />
                        <span>Mapped by: {topic.mappedByName}</span>
                      </div>
                      
                      {topic.topicDescription && (
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">Description:</span>
                          <span>{topic.topicDescription}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {isOwnedByCurrentUser && !isReadOnly && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveTopic(topic.id)}
                      disabled={isRemovingTopic}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {isRemovingTopic && (
        <div className="text-center py-2">
          <div className="text-sm text-gray-600">Removing topic...</div>
        </div>
      )}
    </div>
  );
} 