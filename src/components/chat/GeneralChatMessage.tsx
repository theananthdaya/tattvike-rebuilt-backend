import { Bot, User, Lock, Volume2, PauseCircle, StopCircle } from 'lucide-react';
import { UIGeneralChatMessage, ChatMetadata } from '@/lib/types/uiModels';
import { renderMarkdown } from '@/lib/utils/markdownUtils';
import { formatChatTimestamp } from '@/lib/utils/dateUtils';
import { Button } from '@/components/ui/button';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';

interface GeneralChatMessageProps {
  message: UIGeneralChatMessage;
}

export const GeneralChatMessage = ({ message }: GeneralChatMessageProps) => {
  const metadata = message.metadata;
  const isCheckpoint = metadata?.checkpoint_active === true || metadata?.next_step_type === 'checkpoint';
  const isIntentDiscovery = metadata?.intent_discovery_phase && metadata.intent_discovery_phase !== 'complete';
  const { status: ttsStatus, speak, pause, resume, stop } = useTextToSpeech();

  const handleAudio = () => {
    if (ttsStatus === 'playing') {
      pause();
    } else if (ttsStatus === 'paused') {
      resume();
    } else {
      speak(message.content || '');
    }
  };

  return (
    <div className="space-y-2">
      <div className={`flex gap-3 ${message.sender === 'user' ? 'justify-end' : ''}`}>
        {message.sender === 'ai' && (
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground flex-shrink-0">
            <Bot className="h-4 w-4" />
          </div>
        )}

        <div
          className={`rounded-lg p-3 max-w-[90%] relative group pr-20 ${message.sender === 'ai'
              ? isCheckpoint || isIntentDiscovery
                ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-400'
                : 'bg-primary/10 text-foreground'
              : 'bg-muted text-foreground'
            }`}
        >
          {/* Audio Button */}
          {message.content && (
            <div className="absolute top-2 right-2 flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                title={ttsStatus === 'playing' ? 'Pause audio' : ttsStatus === 'paused' ? 'Resume audio' : 'Listen to message'}
                className="h-8 w-8 text-muted-foreground hover:text-primary rounded-full bg-background/50 backdrop-blur-sm shadow-sm"
                onClick={handleAudio}
              >
                {ttsStatus === 'playing' ? (
                  <PauseCircle className="h-4 w-4 text-primary animate-pulse" />
                ) : ttsStatus === 'paused' ? (
                  <Volume2 className="h-4 w-4 text-primary" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </Button>
              {(ttsStatus === 'playing' || ttsStatus === 'paused') && (
                <Button
                  variant="ghost"
                  size="icon"
                  title="Stop audio"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive rounded-full bg-background/50 backdrop-blur-sm shadow-sm"
                  onClick={stop}
                >
                  <StopCircle className="h-4 w-4" />
                </Button>
              )}
            </div>
          )}
          {/* Checkpoint Indicator */}
          {message.sender === 'ai' && isCheckpoint && (
            <div className="flex items-center gap-2 mb-2 text-xs font-medium text-blue-700">
              <Lock className="h-3 w-3" />
              <span>Your Turn</span>
            </div>
          )}

          {/* Intent Discovery Indicator */}
          {message.sender === 'ai' && isIntentDiscovery && (
            <div className="flex items-center gap-2 mb-2 text-xs font-medium text-indigo-700">
              <span>💬</span>
              <span>Let's get started...</span>
            </div>
          )}

          {/* Message Content */}
          <div className="whitespace-pre-wrap text-sm break-words">
            {message.content ? renderMarkdown(message.content) : <span className="text-muted-foreground italic">No content</span>}
          </div>
        </div>

        {message.sender === 'user' && (
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
            <User className="h-4 w-4" />
          </div>
        )}
      </div>

      {/* Message Timestamp */}
      <div className={`text-xs text-muted-foreground ${message.sender === 'user' ? 'text-right' : 'ml-11'}`}>
        {formatChatTimestamp(new Date(message.createdAt))}
      </div>
    </div>
  );
};

