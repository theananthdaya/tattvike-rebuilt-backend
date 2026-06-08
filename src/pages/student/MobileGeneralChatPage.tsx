import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { useGeneralChat } from '@/hooks/useGeneralChat';
import { useChatOverlay } from '@/contexts/ChatOverlayContext';
import { MobileGeneralChatInterface } from '@/components/chat/MobileGeneralChatInterface';
import { Button } from '@/components/ui/button';
import { MessageSquare, X, ArrowLeft, Bot, ChevronRight, ArchiveRestore } from 'lucide-react';
import { toast } from 'sonner';
import { getThreads } from '@/services/generalChatService';
import { formatChatTimestamp } from '@/lib/utils/dateUtils';
import { AuthenticityScoreBadge } from '@/components/chat/AuthenticityScoreBadge';
import { Skeleton } from '@/components/ui/skeleton';
import { UIGeneralChatThread } from '@/lib/types/uiModels';

/**
 * Mobile General Chat page with distinct UI: thread list view and chat view.
 * Matches MobileAIRevisionChat styling (brand-gradient, rounded-2xl, etc.).
 */
export const MobileGeneralChatPage = () => {
  const [selectedThreadId, setSelectedThreadId] = useState<string | undefined>();
  const { user } = useAuth();
  const userId = user?.id;
  const queryClient = useQueryClient();
  const { closeChat } = useChatOverlay();

  const { threads, isLoadingThreads, createThread, archiveThread, unarchiveThread, refetchThreads } =
    useGeneralChat();

  const { data: allThreads = [] } = useQuery({
    queryKey: ['general-chat-threads-all', userId],
    queryFn: () => {
      if (!userId) throw new Error('User not authenticated');
      return getThreads(userId);
    },
    enabled: !!userId,
    staleTime: 1 * 60 * 1000,
  });

  const activeThreads = allThreads.filter((t) => t.currentStatus === 'active');
  const archivedThreads = allThreads.filter((t) => t.currentStatus === 'archived');

  // Do NOT auto-select on mobile: show thread list first (per mockup). User taps a thread to open chat.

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
        const remainingThreads = activeThreads.filter((t) => t.id !== threadId);
        setSelectedThreadId(remainingThreads.length > 0 ? remainingThreads[0].id : undefined);
      }
      refetchThreads();
      queryClient.invalidateQueries({ queryKey: ['general-chat-threads-all', userId] });
    } catch (error) {
      console.error('Failed to archive thread:', error);
    }
  };

  const handleUnarchiveThread = async (threadId: string) => {
    try {
      await unarchiveThread(threadId);
      refetchThreads();
      queryClient.invalidateQueries({ queryKey: ['general-chat-threads-all', userId] });
    } catch (error) {
      console.error('Failed to unarchive thread:', error);
    }
  };

  const selectedThread = selectedThreadId
    ? allThreads.find((t) => t.id === selectedThreadId)
    : undefined;

  // Thread List View
  if (!selectedThreadId) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Fixed Header */}
        <div className="fixed top-0 left-0 right-0 z-20 brand-gradient p-4 shadow">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="w-9 h-9 bg-white/20 rounded-full hover:bg-white/30"
                onClick={closeChat}
                aria-label="Close chat"
              >
                <X className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-base font-bold leading-tight">Research & Tutor Companion</h1>
                <p className="text-blue-100 text-xs leading-tight">Get help with homework and research</p>
              </div>
            </div>
            <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Thread List Content */}
        <div className="pt-20 px-4 pb-24 flex-1">
          <Button
            onClick={handleCreateThread}
            className="w-full gap-2 py-3 mb-6"
          >
            <MessageSquare className="w-4 h-4" />
            New Chat
          </Button>

          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Recent Chats
          </h3>

          {isLoadingThreads ? (
            <div className="space-y-2">
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>
          ) : activeThreads.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="text-sm text-gray-500">No chats yet</p>
              <p className="text-xs mt-1 text-gray-400">Start a new conversation to get help</p>
            </div>
          ) : (
            <div className="space-y-2">
              {activeThreads.map((thread) => (
                <ThreadCard
                  key={thread.id}
                  thread={thread}
                  onSelect={() => setSelectedThreadId(thread.id)}
                  onArchive={() => handleArchiveThread(thread.id)}
                />
              ))}
            </div>
          )}

          {archivedThreads.length > 0 && (
            <>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mt-6 mb-3">
                Archived
              </h3>
              <div className="space-y-2 opacity-60">
                {archivedThreads.map((thread) => (
                  <ThreadCard
                    key={thread.id}
                    thread={thread}
                    onSelect={() => setSelectedThreadId(thread.id)}
                    onUnarchive={() => handleUnarchiveThread(thread.id)}
                    isArchived
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // Chat View
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Fixed Header */}
      <div className="fixed top-0 left-0 right-0 z-20 brand-gradient p-3 shadow flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="w-9 h-9 bg-white/20 rounded-full hover:bg-white/30"
              onClick={() => setSelectedThreadId(undefined)}
              aria-label="Back to chats"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-base font-bold leading-tight truncate max-w-[180px]">
                {selectedThread?.title || 'New Chat'}
              </h1>
              <p className="text-blue-100 text-xs leading-tight">Research & Tutor Companion</p>
            </div>
          </div>
          <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center">
            <Bot className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Chat Interface - fills remaining space below header */}
      <div className="flex-1 flex flex-col pt-16 min-h-0">
        <MobileGeneralChatInterface threadId={selectedThreadId} />
      </div>
    </div>
  );
};

interface ThreadCardProps {
  thread: UIGeneralChatThread;
  onSelect: () => void;
  onArchive?: () => void;
  onUnarchive?: () => void;
  isArchived?: boolean;
}

const ThreadCard = ({
  thread,
  onSelect,
  onArchive,
  onUnarchive,
  isArchived = false,
}: ThreadCardProps) => (
  <div
    className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm cursor-pointer hover:bg-gray-50 active:bg-gray-100 transition-colors"
    onClick={onSelect}
  >
    <div className="flex items-center justify-between">
      <div className="flex-1 min-w-0">
        <h3 className={`font-medium truncate ${isArchived ? 'text-gray-700' : 'text-gray-900'}`}>
          {thread.title || 'Untitled Chat'}
        </h3>
        <p className="text-xs text-gray-500 mt-0.5">
          {formatChatTimestamp(new Date(thread.updatedAt))}
        </p>
      </div>
      <div className="flex items-center gap-2 ml-2">
        {thread.authenticityScore != null && (
          <AuthenticityScoreBadge score={thread.authenticityScore} size="sm" />
        )}
        {isArchived && onUnarchive && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={(e) => {
              e.stopPropagation();
              onUnarchive();
            }}
            aria-label="Unarchive"
          >
            <ArchiveRestore className="w-4 h-4 text-gray-500" />
          </Button>
        )}
        {!isArchived && <ChevronRight className="w-4 h-4 text-gray-400" />}
      </div>
    </div>
  </div>
);
