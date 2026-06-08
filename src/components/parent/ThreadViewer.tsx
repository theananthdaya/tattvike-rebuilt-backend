import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { getThreadMessages } from '@/services/generalChatService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AuthenticityScoreBadge } from '@/components/chat/AuthenticityScoreBadge';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, MessageSquare, User, Bot } from 'lucide-react';
import { formatChatTimestamp } from '@/lib/utils/dateUtils';
import { cn } from '@/lib/utils';
import { UIGeneralChatMessage } from '@/lib/types/uiModels';

interface ThreadViewerProps {
  threadId: string;
}

export const ThreadViewer: React.FC<ThreadViewerProps> = ({ threadId }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const studentId = searchParams.get('studentId');

  const { data: messages, isLoading } = useQuery({
    queryKey: ['threadMessages', threadId],
    queryFn: () => getThreadMessages(threadId),
    enabled: !!threadId,
  });

  // Get thread info from first message or separate query
  const threadTitle = messages && messages.length > 0 
    ? `Chat Thread` 
    : 'Loading...';

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b bg-background px-4 py-3 flex-shrink-0">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(studentId ? `/parent/chat-monitoring?studentId=${studentId}` : '/parent/chat-monitoring')}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <h2 className="text-lg font-semibold">{threadTitle}</h2>
            <p className="text-xs text-muted-foreground">Read-only view</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4 max-w-4xl mx-auto">
          {messages && messages.length > 0 ? (
            messages.map((message: UIGeneralChatMessage) => (
              <div
                key={message.id}
                className={cn(
                  "flex gap-3",
                  message.sender === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                {message.sender === 'ai' && (
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground flex-shrink-0">
                    <Bot className="h-4 w-4" />
                  </div>
                )}
                <div
                  className={cn(
                    "rounded-lg p-3 max-w-[80%]",
                    message.sender === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  )}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium opacity-70">
                      {message.sender === 'user' ? 'Student' : 'AI Assistant'}
                    </span>
                    <span className="text-xs opacity-50">
                      {formatChatTimestamp(new Date(message.createdAt))}
                    </span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap break-words">
                    {message.content}
                  </p>
                  {message.metadata?.authenticity_flag && (
                    <div className="mt-2 pt-2 border-t border-border/50">
                      <p className="text-xs opacity-70">
                        Flag: {message.metadata.authenticity_flag}
                      </p>
                    </div>
                  )}
                </div>
                {message.sender === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center text-muted-foreground py-8">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No messages in this thread</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};


