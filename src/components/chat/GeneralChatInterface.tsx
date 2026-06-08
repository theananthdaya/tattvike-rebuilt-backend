import { useEffect, useRef, useState } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGeneralChat } from '@/hooks/useGeneralChat';
import { GeneralChatMessage } from './GeneralChatMessage';
import { GeneralChatInput } from './GeneralChatInput';
import { AuthenticityScoreBadge } from './AuthenticityScoreBadge';
import { Skeleton } from '@/components/ui/skeleton';

interface GeneralChatInterfaceProps {
  threadId: string;
}

export const GeneralChatInterface = ({ threadId }: GeneralChatInterfaceProps) => {
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const {
    messages,
    isLoadingMessages,
    isSending,
    sendMessage,
    isInputLocked,
    intentDiscoveryPhase,
    currentThread,
  } = useGeneralChat(threadId);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    // Allow sending if there's content, even during intent discovery
    // The "lock" is a visual indicator, not a functional block
    // Backend will validate the response appropriately
    if (!inputMessage.trim()) return;
    
    const messageToSend = inputMessage.trim();
    setInputMessage('');
    
    try {
      await sendMessage(messageToSend);
    } catch (error) {
      console.error('Failed to send message:', error);
      // Restore message on error
      setInputMessage(messageToSend);
    }
  };

  // Determine lock reason
  const getLockReason = (): string | undefined => {
    if (isInputLocked) {
      // Find the last AI message with a checkpoint
      const lastAIMessage = [...messages].reverse().find(m => m.sender === 'ai');
      if (lastAIMessage) {
        const metadata = lastAIMessage.metadata;
        if (metadata?.intent_discovery_phase && metadata.intent_discovery_phase !== 'complete') {
          return 'Please answer the question above to continue';
        }
        if (metadata?.checkpoint_active || metadata?.next_step_type === 'checkpoint') {
          return 'Please answer the question above before continuing';
        }
      }
      return 'Please answer the question above before continuing';
    }
    return undefined;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Title Section */}
      {currentThread && (
        <div className="border-b bg-background px-4 py-3 flex-shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold truncate">
                  {currentThread.title || 'New Chat'}
                </h2>
                {currentThread.authenticityScore !== null && currentThread.authenticityScore !== undefined && (
                  <AuthenticityScoreBadge 
                    score={currentThread.authenticityScore} 
                    size="sm"
                    showLabel={true}
                  />
                )}
              </div>
              {currentThread.title && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  {currentThread.title.includes(':') 
                    ? currentThread.title.split(':')[0] 
                    : 'Research & Tutor Companion'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Messages Area */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4 max-w-4xl mx-auto">
          {isLoadingMessages ? (
            <div className="space-y-4">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <p>Starting conversation...</p>
            </div>
          ) : (
            <div>
              {messages.map((message) => (
                <GeneralChatMessage key={message.id} message={message} />
              ))}
              {isSending && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
                    <div className="h-4 w-4 flex items-center justify-center">
                      <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-primary-foreground"></div>
                    </div>
                  </div>
                  <div className="bg-primary/10 rounded-lg p-3">
                    <div className="flex space-x-2">
                      <div className="w-2 h-2 rounded-full bg-primary/50 animate-pulse"></div>
                      <div className="w-2 h-2 rounded-full bg-primary/50 animate-pulse delay-150"></div>
                      <div className="w-2 h-2 rounded-full bg-primary/50 animate-pulse delay-300"></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <GeneralChatInput
        inputMessage={inputMessage}
        setInputMessage={setInputMessage}
        handleSendMessage={handleSendMessage}
        isSending={isSending}
        isLocked={isInputLocked}
        lockReason={getLockReason()}
      />
    </div>
  );
};


