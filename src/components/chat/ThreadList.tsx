import { Button } from '@/components/ui/button';
import { Plus, MessageSquare, Archive, ArchiveRestore } from 'lucide-react';
import { UIGeneralChatThread } from '@/lib/types/uiModels';
import { formatChatTimestamp } from '@/lib/utils/dateUtils';
import { Skeleton } from '@/components/ui/skeleton';
import { CollapsibleSidebar } from '@/components/ui/CollapsibleSidebar';
import { AuthenticityScoreBadge } from './AuthenticityScoreBadge';
import { cn } from '@/lib/utils';

interface ThreadListProps {
  threads: UIGeneralChatThread[];
  archivedThreads?: UIGeneralChatThread[];
  currentThreadId?: string;
  isLoading: boolean;
  onCreateThread: () => void;
  onSelectThread: (threadId: string) => void;
  onArchiveThread: (threadId: string) => void;
  onUnarchiveThread?: (threadId: string) => void;
  isCollapsed?: boolean;
  onToggle?: () => void;
}

export const ThreadList = ({
  threads,
  archivedThreads = [],
  currentThreadId,
  isLoading,
  onCreateThread,
  onSelectThread,
  onArchiveThread,
  onUnarchiveThread,
  isCollapsed = false,
  onToggle,
}: ThreadListProps) => {
  return (
    <CollapsibleSidebar
      isCollapsed={isCollapsed}
      onToggle={onToggle || (() => {})}
      className="bg-muted/30"
    >
      {/* New Chat Button - Sticky at top of scrollable area */}
      <div className="sticky top-0 z-10 bg-muted/30 backdrop-blur-sm border-b p-2">
        <Button
          onClick={onCreateThread}
          className={cn("w-full", isCollapsed && "w-auto")}
          size={isCollapsed ? "icon" : "sm"}
          title={isCollapsed ? "New Chat" : undefined}
        >
          <Plus className="h-4 w-4" />
          {!isCollapsed && <span className="ml-2">New Chat</span>}
        </Button>
      </div>
      
      <div className="p-2">
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : threads.length === 0 ? (
          <div className="text-center text-muted-foreground py-8 px-4">
            <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No chats yet</p>
            <p className="text-xs mt-1">Start a new conversation to get help</p>
          </div>
        ) : (
          <div className="space-y-1">
            {/* Active Threads */}
            {threads.map((thread) => (
              <div
                key={thread.id}
                className={cn(
                  "group relative rounded-lg cursor-pointer transition-colors",
                  currentThreadId === thread.id
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-muted',
                  isCollapsed ? "p-2 flex justify-center" : "p-2"
                )}
                onClick={() => onSelectThread(thread.id)}
                title={isCollapsed ? (thread.title || 'Untitled Chat') : undefined}
              >
                {isCollapsed ? (
                  <MessageSquare className="h-5 w-5" />
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-medium truncate">
                          {thread.title || 'Untitled Chat'}
                        </h3>
                        {thread.authenticityScore !== null && thread.authenticityScore !== undefined && (
                          <AuthenticityScoreBadge score={thread.authenticityScore} size="sm" />
                        )}
                      </div>
                      <p className="text-xs opacity-70 mt-0.5">
                        {formatChatTimestamp(new Date(thread.updatedAt))}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        onArchiveThread(thread.id);
                      }}
                    >
                      <Archive className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
            ))}
            
            {/* Archived Threads Section */}
            {!isCollapsed && archivedThreads.length > 0 && (
              <>
                <div className="pt-4 mt-4 border-t">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-2 mb-2">
                    Archived
                  </h4>
                </div>
                {archivedThreads.map((thread) => (
                  <div
                    key={thread.id}
                    className={cn(
                      "group relative rounded-lg cursor-pointer transition-colors opacity-60",
                      currentThreadId === thread.id
                        ? 'bg-primary text-primary-foreground opacity-100'
                        : 'hover:bg-muted hover:opacity-80',
                      "p-2"
                    )}
                    onClick={() => onSelectThread(thread.id)}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-medium truncate">
                            {thread.title || 'Untitled Chat'}
                          </h3>
                          {thread.authenticityScore !== null && thread.authenticityScore !== undefined && (
                            <AuthenticityScoreBadge score={thread.authenticityScore} size="sm" />
                          )}
                        </div>
                        <p className="text-xs opacity-70 mt-0.5">
                          {formatChatTimestamp(new Date(thread.updatedAt))}
                        </p>
                      </div>
                      {onUnarchiveThread && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="opacity-0 group-hover:opacity-100 h-6 w-6"
                          onClick={(e) => {
                            e.stopPropagation();
                            onUnarchiveThread(thread.id);
                          }}
                          title="Unarchive"
                        >
                          <ArchiveRestore className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </div>
    </CollapsibleSidebar>
  );
};


