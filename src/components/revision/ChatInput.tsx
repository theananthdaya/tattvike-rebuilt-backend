
import { Dispatch, SetStateAction } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, Loader2 } from 'lucide-react';
import { WebSocketVoiceInput } from '@/components/ui/websocket-voice-input';
import { UseWebSocketAudioRecordingReturn } from '@/hooks/useWebSocketAudioRecording';

interface ChatInputProps {
  inputMessage: string;
  setInputMessage: Dispatch<SetStateAction<string>>;
  handleSendMessage: (message?: string) => void;
  isThinking: boolean;
  audioRecording?: UseWebSocketAudioRecordingReturn;
}

export const ChatInput = ({
  inputMessage,
  setInputMessage,
  handleSendMessage,
  isThinking,
  audioRecording
}: ChatInputProps) => {
  return (
    <div className="flex gap-2 mt-auto">
      <div className="flex-1 relative">
        <Textarea
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder="Ask a question about this topic..."
          className="resize-none min-h-[60px] pr-12"
          disabled={audioRecording?.state.isRecording} // Only disable during recording, not processing
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSendMessage();
            }
          }}
        />
        {/* WebSocket Voice Input Button */}
        {audioRecording && (
          <div className="absolute right-2 top-2 z-20">
            <WebSocketVoiceInput
              audioRecording={audioRecording}
              onTranscriptConfirmed={(text) => {
                console.log('Voice transcript received:', text);
                setInputMessage((prev) => prev ? `${prev} ${text}` : text);
              }}
              size="sm"
              variant="ghost"
              disabled={isThinking}
              showStatus={false}
              className="w-8 h-8 bg-transparent hover:bg-gray-100/80 rounded-full"
              showLanguageSelector={false}
            />
          </div>
        )}
      </div>
      <Button
        size="icon"
        className="h-auto"
        onClick={() => handleSendMessage()}
        disabled={inputMessage.trim() === '' || isThinking}
      >
        <Send className="h-4 w-4" />
      </Button>
    </div>
  );
};
