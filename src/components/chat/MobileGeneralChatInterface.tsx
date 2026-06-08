import { useEffect, useRef, useState, useLayoutEffect } from 'react';
import { Bot } from 'lucide-react';
import { useGeneralChat } from '@/hooks/useGeneralChat';
import { MobileGeneralChatMessage } from './MobileGeneralChatMessage';
import { MobileGeneralChatInput } from './MobileGeneralChatInput';
import { Skeleton } from '@/components/ui/skeleton';

interface MobileGeneralChatInterfaceProps {
  threadId: string;
}

/**
 * Mobile chat interface: scrollable messages + fixed input.
 * Header is rendered by parent (MobileGeneralChatPage).
 */
export const MobileGeneralChatInterface = ({ threadId }: MobileGeneralChatInterfaceProps) => {
  const [inputMessage, setInputMessage] = useState('');
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const [isNearBottom, setIsNearBottom] = useState(true);
  const initialScrollDoneRef = useRef(false);

  const {
    messages,
    isLoadingMessages,
    isSending,
    sendMessage,
    isInputLocked,
  } = useGeneralChat(threadId);

  // Track if user is near the bottom
  useEffect(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const handleScroll = () => {
      const distanceFromBottom = el.scrollHeight - (el.scrollTop + el.clientHeight);
      setIsNearBottom(distanceFromBottom < 120);
    };
    handleScroll();
    el.addEventListener('scroll', handleScroll, { passive: true } as AddEventListenerOptions);
    return () => el.removeEventListener('scroll', handleScroll as EventListener);
  }, []);

  // Initial snap to bottom
  useLayoutEffect(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    if (!initialScrollDoneRef.current) {
      el.scrollTop = el.scrollHeight;
      initialScrollDoneRef.current = true;
    }
  }, []);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    if (isNearBottom) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isNearBottom]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const messageToSend = inputMessage.trim();
    setInputMessage('');

    try {
      await sendMessage(messageToSend);
    } catch (error) {
      console.error('Failed to send message:', error);
      setInputMessage(messageToSend);
    }
  };

  const getLockReason = (): string | undefined => {
    if (isInputLocked) {
      const lastAIMessage = [...messages].reverse().find((m) => m.sender === 'ai');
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
    <>
      {/* Messages Area - fixed positioning like MobileAIRevisionChat: top-16 (below header), bottom-20 (above input) */}
      <div
        ref={messagesContainerRef}
        className="fixed inset-x-0 top-16 bottom-20 overflow-y-auto px-4 pt-2 pb-4 bg-gray-50"
      >
        {isLoadingMessages ? (
          <div className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-8">
            <Bot className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-700 mb-2">Starting conversation...</h3>
            <p className="text-sm text-gray-500">Please wait while we prepare your chat</p>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <MobileGeneralChatMessage key={message.id} message={message} />
            ))}
            {isSending && (
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <Bot className="w-4 h-4 text-blue-600" />
                  </div>
                  <span className="text-xs text-gray-500">AI Assistant</span>
                </div>
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                  <div className="flex items-center gap-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                    <span className="text-sm text-gray-500">AI is thinking...</span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Input Area - fixed at bottom like MobileAIRevisionChat */}
      <MobileGeneralChatInput
        inputMessage={inputMessage}
        setInputMessage={setInputMessage}
        handleSendMessage={handleSendMessage}
        isSending={isSending}
        isLocked={isInputLocked}
        lockReason={getLockReason()}
      />
    </>
  );
};
