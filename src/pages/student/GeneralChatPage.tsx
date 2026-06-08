import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { useGeneralChat } from '@/hooks/useGeneralChat';
import { GeneralChatInterface } from '@/components/chat/GeneralChatInterface';
import { ThreadList } from '@/components/chat/ThreadList';
import { Button } from '@/components/ui/button';
import { MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { getThreads } from '@/services/generalChatService';

interface GeneralChatPageProps {
  onClose?: () => void;
}

export const GeneralChatPage = ({ onClose }: GeneralChatPageProps) => {
  const [selectedThreadId, setSelectedThreadId] = useState<string | undefined>();
  const [threadSidebarCollapsed, setThreadSidebarCollapsed] = useState(false);
  const { user } = useAuth();
  const userId = user?.id;
  const queryClient = useQueryClient();
  
  // Get threads and chat functionality
  const { threads, isLoadingThreads, createThread, archiveThread, unarchiveThread, refetchThreads } = useGeneralChat();
  
  // Get all threads (both active and archived) for filtering
  const { data: allThreads = [] } = useQuery({
    queryKey: ['general-chat-threads-all', userId],
    queryFn: () => {
      if (!userId) throw new Error('User not authenticated');
      return getThreads(userId); // No status filter = get all
    },
    enabled: !!userId,
    staleTime: 1 * 60 * 1000,
  });
  
  const activeThreads = allThreads.filter(t => t.currentStatus === 'active');
  const archivedThreads = allThreads.filter(t => t.currentStatus === 'archived');

  // Select first thread if available and none selected
  useEffect(() => {
    if (!selectedThreadId && threads.length > 0) {
      setSelectedThreadId(threads[0].id);
    }
  }, [threads, selectedThreadId]);

  const handleCreateThread = async () => {
    try {
      const newThread = await createThread(undefined);
      setSelectedThreadId(newThread.id);
      toast.success('New chat started');
    } catch (error) {
      console.error('Failed to create thread:', error);
    }
  };

  const handleArchiveThread = async (threadId: string) => {
    try {
      await archiveThread(threadId);
      if (selectedThreadId === threadId) {
        // Select another thread or clear selection
        const remainingThreads = activeThreads.filter(t => t.id !== threadId);
        setSelectedThreadId(remainingThreads.length > 0 ? remainingThreads[0].id : undefined);
      }
      // Invalidate both queries to refresh the lists
      refetchThreads();
      queryClient.invalidateQueries({ queryKey: ['general-chat-threads-all', userId] });
    } catch (error) {
      console.error('Failed to archive thread:', error);
    }
  };

  const handleUnarchiveThread = async (threadId: string) => {
    try {
      await unarchiveThread(threadId);
      // Invalidate both queries to refresh the lists
      refetchThreads();
      queryClient.invalidateQueries({ queryKey: ['general-chat-threads-all', userId] });
    } catch (error) {
      console.error('Failed to unarchive thread:', error);
    }
  };

  return (
    <div className="flex h-screen">
      {/* Thread List Sidebar */}
      <ThreadList
        threads={activeThreads}
        archivedThreads={archivedThreads}
        currentThreadId={selectedThreadId}
        isLoading={isLoadingThreads}
        onCreateThread={handleCreateThread}
        onSelectThread={setSelectedThreadId}
        onArchiveThread={handleArchiveThread}
        onUnarchiveThread={handleUnarchiveThread}
        isCollapsed={threadSidebarCollapsed}
        onToggle={() => setThreadSidebarCollapsed(!threadSidebarCollapsed)}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Chat Interface */}
        {selectedThreadId ? (
          <GeneralChatInterface threadId={selectedThreadId} />
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageSquare className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h2 className="text-lg font-semibold mb-2">No chat selected</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Start a new conversation to get help
              </p>
              <Button onClick={handleCreateThread}>
                <MessageSquare className="h-4 w-4 mr-2" />
                New Chat
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

