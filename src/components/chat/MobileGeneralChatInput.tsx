import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send, Lock } from 'lucide-react';
import { VoiceInputButton } from '@/components/ui/voice-input-button';
import { cn } from '@/lib/utils';

interface MobileGeneralChatInputProps {
  inputMessage: string;
  setInputMessage: (message: string) => void;
  handleSendMessage: () => void;
  isSending: boolean;
  isLocked: boolean;
  lockReason?: string;
}

/**
 * Mobile-styled input for General Chat.
 * Single-line Input, fixed at bottom, rounded-2xl, voice button inside, circular send.
 */
export const MobileGeneralChatInput = ({
  inputMessage,
  setInputMessage,
  handleSendMessage,
  isSending,
  isLocked,
  lockReason,
}: MobileGeneralChatInputProps) => {
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
      {/* Lock Indicator */}
      {isLocked && (
        <div className="mb-2 flex items-center gap-2 text-sm text-amber-600 bg-amber-50 p-2 rounded-md">
          <Lock className="h-4 w-4" />
          <span>{lockReason || 'Please answer the question above before continuing'}</span>
        </div>
      )}

      <div className="flex items-center gap-3">
        <div className="flex-1 relative">
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={isLocked ? 'Answer the question above...' : 'Type your message...'}
            className={cn(
              'w-full bg-gray-100 rounded-2xl px-4 py-3 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white',
              isLocked && 'border-amber-300 focus:border-amber-400 focus:ring-amber-400'
            )}
            disabled={isSending}
          />
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <VoiceInputButton
              onTranscript={(text) => setInputMessage(text)}
              size="sm"
              variant="ghost"
              disabled={isSending}
              className="w-8 h-8 bg-transparent hover:bg-gray-200 rounded-full"
              integrated={true}
            />
          </div>
        </div>
        <Button
          onClick={handleSendMessage}
          disabled={inputMessage.trim() === '' || isSending}
          size="icon"
          className="w-10 h-10 bg-blue-600 rounded-full hover:bg-blue-700 transition-colors"
          title={
            inputMessage.trim() === ''
              ? 'Type a message to send'
              : isLocked
                ? 'Click to send your answer'
                : 'Send message'
          }
        >
          <Send className="w-4 h-4 text-white" />
        </Button>
      </div>
    </div>
  );
};
