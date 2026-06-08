import { Bot, User, Lock, Volume2, PauseCircle, StopCircle } from 'lucide-react';
import { UIGeneralChatMessage } from '@/lib/types/uiModels';
import { renderMarkdown } from '@/lib/utils/markdownUtils';
import { formatChatTimestamp } from '@/lib/utils/dateUtils';
import { Button } from '@/components/ui/button';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';

interface MobileGeneralChatMessageProps {
  message: UIGeneralChatMessage;
}

/**
 * Mobile-styled message bubble for General Chat.
 * Matches MobileAIRevisionChat styling: rounded-2xl, blue-600 for user, etc.
 */
export const MobileGeneralChatMessage = ({ message }: MobileGeneralChatMessageProps) => {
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
    <div className="mb-4">
      {/* Message Header */}
      <div className={`flex items-center gap-2 mb-2 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
        {message.sender === 'ai' ? (
          <>
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <Bot className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-xs text-gray-500">AI Assistant</span>
          </>
        ) : (
          <>
            <span className="text-xs text-gray-500">You</span>
            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-gray-600" />
            </div>
          </>
        )}
      </div>

      {/* Message Bubble */}
      <div
        className={`relative group ${message.sender === 'user'
            ? 'bg-blue-600 text-white rounded-2xl p-4 ml-8 pr-20'
            : isCheckpoint || isIntentDiscovery
              ? 'bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-4 shadow-sm border-l-4 border-blue-400 pr-20'
              : 'bg-white rounded-2xl p-4 shadow-sm border border-gray-100 pr-20'
          }`}
      >
        {/* Audio Button */}
        {message.content && (
          <div className="absolute top-2 right-2 flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              title={ttsStatus === 'playing' ? 'Pause audio' : ttsStatus === 'paused' ? 'Resume audio' : 'Listen to message'}
              className={`h-8 w-8 rounded-full bg-background/50 backdrop-blur-sm shadow-sm ${message.sender === 'user' ? 'text-white hover:text-white hover:bg-white/20' : 'text-muted-foreground hover:text-primary'
                }`}
              onClick={handleAudio}
            >
              {ttsStatus === 'playing' ? (
                <PauseCircle className={`h-4 w-4 animate-pulse ${message.sender === 'user' ? 'text-white' : 'text-primary'}`} />
              ) : ttsStatus === 'paused' ? (
                <Volume2 className={`h-4 w-4 ${message.sender === 'user' ? 'text-white' : 'text-primary'}`} />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </Button>
            {(ttsStatus === 'playing' || ttsStatus === 'paused') && (
              <Button
                variant="ghost"
                size="icon"
                title="Stop audio"
                className={`h-8 w-8 rounded-full bg-background/50 backdrop-blur-sm shadow-sm ${message.sender === 'user' ? 'text-white hover:text-white hover:bg-white/20' : 'text-muted-foreground hover:text-destructive'
                  }`}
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
          {message.content ? (
            renderMarkdown(message.content)
          ) : (
            <span className={message.sender === 'user' ? 'opacity-80' : 'text-muted-foreground italic'}>
              No content
            </span>
          )}
        </div>
      </div>

      {/* Message Timestamp */}
      <div className={`text-xs text-gray-500 mt-2 ${message.sender === 'user' ? 'text-right mr-8' : ''}`}>
        {formatChatTimestamp(new Date(message.createdAt))}
      </div>
    </div>
  );
};
