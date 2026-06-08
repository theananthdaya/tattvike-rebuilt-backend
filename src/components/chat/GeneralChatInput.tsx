import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Send, Lock } from 'lucide-react';
import { VoiceInputButton } from '@/components/ui/voice-input-button';
import { cn } from '@/lib/utils';

interface GeneralChatInputProps {
  inputMessage: string;
  setInputMessage: (message: string) => void;
  handleSendMessage: () => void;
  isSending: boolean;
  isLocked: boolean;
  lockReason?: string;
}

export const GeneralChatInput = ({
  inputMessage,
  setInputMessage,
  handleSendMessage,
  isSending,
  isLocked,
  lockReason,
}: GeneralChatInputProps) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Allow Enter to send if there's content, even during intent discovery
    // The lock is visual only - backend will handle validation
    if (e.key === 'Enter' && !e.shiftKey && inputMessage.trim() && !isSending) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="border-t bg-background p-4">
      {/* Lock Indicator */}
      {isLocked && (
        <div className="mb-2 flex items-center gap-2 text-sm text-amber-600 bg-amber-50 p-2 rounded-md">
          <Lock className="h-4 w-4" />
          <span>{lockReason || 'Please answer the question above before continuing'}</span>
        </div>
      )}

      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Textarea
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder={isLocked ? "Answer the question above..." : "Type your message..."}
            className={cn(
              "resize-none min-h-[60px] pr-12",
              isLocked && "border-amber-300 focus:border-amber-400 focus:ring-amber-400"
            )}
            onKeyDown={handleKeyDown}
            disabled={isSending}
            readOnly={false}
          />
          {/* Voice Input Button */}
          <div className="absolute right-2 top-2">
            <VoiceInputButton
              onTranscript={(text) => {
                setInputMessage(text);
              }}
              size="sm"
              variant="ghost"
              disabled={isSending}
              className="w-8 h-8 bg-transparent hover:bg-gray-200 rounded-full"
              integrated={true}
            />
          </div>
        </div>
        <Button
          size="icon"
          className="h-auto"
          onClick={handleSendMessage}
          disabled={inputMessage.trim() === '' || isSending}
          title={
            inputMessage.trim() === '' 
              ? 'Type a message to send' 
              : isLocked 
                ? 'Click to send your answer' 
                : 'Send message'
          }
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};


