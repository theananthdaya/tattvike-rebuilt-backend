import { Button } from '@/components/ui/button';
import { Bot, User } from 'lucide-react';
import { Message } from './AIRevisionChat';
import { formatChatTimestamp } from '@/lib/utils/dateUtils';
import { renderMarkdown } from '@/lib/utils/markdownUtils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Languages, Loader2, Globe, Check, Maximize2, Volume2, PauseCircle, StopCircle } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { translateText } from '@/services/revisionApiService';
import { ImageZoomModal } from './ImageZoomModal';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';


interface ChatMessageProps {
  message: Message;
  setInputMessage: (message: string) => void;
  onSendQuestion: (question: string) => void;
  onButtonClick?: (buttonText: string, buttonAction: string) => void;
  currentConcept?: string | null;
  sessionId?: string | null;
  originalLanguage?: string;
}

const LANGUAGE_LABELS: Record<string, string> = {
  English: 'English',
  Tamil: 'Tamil (தமிழ்)',
  Hindi: 'Hindi (हिंदी)',
  Malayalam: 'Malayalam (മലയാളം)',
};

const SUPPORTED_LANGUAGES = ['English', 'Tamil', 'Hindi', 'Malayalam'];

export const ChatMessage = ({
  message,
  setInputMessage,
  onSendQuestion,
  onButtonClick,
  currentConcept,
  sessionId,
  originalLanguage = 'English'
}: ChatMessageProps) => {
  const [translatedContent, setTranslatedContent] = useState<string | null>(null);
  const [currentLanguage, setCurrentLanguage] = useState<string>(originalLanguage);
  const [isTranslating, setIsTranslating] = useState(false);
  const [zoomImageIndex, setZoomImageIndex] = useState<number | null>(null);
  const { status: ttsStatus, speak, pause, resume, stop } = useTextToSpeech();

  const handleAudio = () => {
    const textToRead = translatedContent || message.content;
    // ✅ Use currentLanguage for TTS (tracks both session language and translations)
    const languageToUse = currentLanguage;
    
    if (ttsStatus === 'playing') {
      pause();
    } else if (ttsStatus === 'paused') {
      resume();
    } else {
      speak(textToRead, languageToUse);
    }
  };

  // Reset translation when message content changes (important for reusing components in lists)
  useEffect(() => {
    setTranslatedContent(null);
    setCurrentLanguage(originalLanguage);
    setIsTranslating(false);
  }, [message.content, originalLanguage]);

  // Track current concept to prevent stale updates if context changes during translation
  const currentConceptRef = useRef(currentConcept);
  useEffect(() => {
    currentConceptRef.current = currentConcept;
  }, [currentConcept]);

  const handleTranslate = async (language: string) => {
    if (language === currentLanguage && translatedContent) return; // Already on this language

    try {
      setIsTranslating(true);
      const response = await translateText(
        message.content,
        language,
        currentConcept || undefined, // Send current concept context
        sessionId || undefined       // Send current session context
      );

      // Verify that the response allows strictly targeting this update
      // If the concept has changed since we requested (e.g. user navigation), ignore the result
      if (response.concept && currentConceptRef.current && response.concept !== currentConceptRef.current) {
        console.warn(`[ChatMessage] Translation validation failed: response concept '${response.concept}' !== current concept '${currentConceptRef.current}'. Ignoring update.`);
        return;
      }

      // ✅ Session Validation: Ensure the response belongs to the active session
      if (response.session_id && sessionId && response.session_id !== sessionId) {
        console.warn(`[ChatMessage] Translation session mismatch: '${response.session_id}' !== '${sessionId}'. Ignoring.`);
        return;
      }

      setTranslatedContent(response.translated_text);
      setCurrentLanguage(language);
    } catch (error) {
      console.error('Translation failed:', error);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleResetToOriginal = () => {
    setTranslatedContent(null);
    setCurrentLanguage(originalLanguage);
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
          className={`rounded-lg p-3 max-w-[90%] ${message.sender === 'ai'
            ? message.messageType === 'transition'
              ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-400 text-center'
              : message.messageType === 'concept_section'
                ? 'bg-gradient-to-r from-purple-50 to-blue-50 border-l-4 border-purple-400'
                : message.messageType === 'mastery_feedback'
                  ? 'bg-gradient-to-r from-yellow-50 to-amber-50 border-l-4 border-yellow-400'
                  : 'bg-primary/10 text-foreground'
            : message.isHighlighted
              ? 'bg-blue-100 text-blue-900 border border-blue-200'
              : 'bg-muted text-foreground'
            } relative group pr-20`}
        >
          {/* Action buttons - Translate + Audio */}
          {message.content && (
            <div className="absolute top-2 right-2 flex items-center gap-1">
              {/* Audio Button */}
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

              {/* Stop button - only when active */}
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

              {/* Translate Button */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary rounded-full bg-background/50 backdrop-blur-sm shadow-sm">
                    {isTranslating ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Globe className="h-4 w-4" />
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Translate message</DropdownMenuLabel>
                  <DropdownMenuSeparator />

                  {/* Original Language Option */}
                  <DropdownMenuItem onClick={handleResetToOriginal}>
                    <div className="flex items-center justify-between w-full">
                      <span className="flex items-center gap-2">
                        <Languages className="h-4 w-4" />
                        {LANGUAGE_LABELS[originalLanguage] || originalLanguage} (Original)
                      </span>
                      {currentLanguage === originalLanguage && <Check className="h-4 w-4" />}
                    </div>
                  </DropdownMenuItem>

                  {/* Other Translation Options */}
                  {SUPPORTED_LANGUAGES.filter(lang => lang !== originalLanguage).map(lang => (
                    <DropdownMenuItem key={lang} onClick={() => handleTranslate(lang)}>
                      <div className="flex items-center justify-between w-full">
                        <span>{LANGUAGE_LABELS[lang] || lang}</span>
                        {currentLanguage === lang && <Check className="h-4 w-4" />}
                      </div>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}

          {/* Transition Message */}
          {message.messageType === 'transition' && (
            <p className="text-sm font-medium text-green-700 flex items-center justify-center gap-2">
              <span>🎯</span>
              {translatedContent || message.content}
            </p>
          )}

          {/* Concept Section */}
          {message.messageType === 'concept_section' && message.section && (
            <div className="text-sm text-gray-800">
              {renderMarkdown(translatedContent || message.content)}
            </div>
          )}

          {/* Mastery Feedback */}
          {message.messageType === 'mastery_feedback' && (
            <div className="text-sm font-medium text-yellow-900 flex items-center gap-2">
              <span>🎉</span>
              <div>{renderMarkdown(translatedContent || message.content)}</div>
            </div>
          )}

          {/* Regular Messages */}
          {message.messageType !== 'concept_section' && message.messageType !== 'transition' && message.messageType !== 'mastery_feedback' && (
            <div className="whitespace-pre-wrap text-sm">
              {renderMarkdown(translatedContent || message.content)}
            </div>
          )}
          {/* Image attachments */}
          {message.images && message.images.length > 0 && (
            <div className={`mt-3 grid gap-2 ${message.images.length === 1
              ? 'grid-cols-1'
              : message.images.length === 2
                ? 'grid-cols-1 sm:grid-cols-2'
                : message.images.length <= 4
                  ? 'grid-cols-2 md:grid-cols-2'
                  : 'grid-cols-2 md:grid-cols-3'
              }`}>
              {message.images.map((img, idx) => (
                <div key={idx} className="flex flex-col items-center gap-1.5 h-full">
                  <div
                    className="w-full bg-muted/20 rounded-lg overflow-hidden flex items-center justify-center border border-border/50 relative group cursor-pointer transition-all hover:shadow-lg hover:border-primary/50"
                    onClick={() => setZoomImageIndex(idx)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setZoomImageIndex(idx);
                      }
                    }}
                  >
                    <img
                      src={`data:${img.mime_type};base64,${img.image_data}`}
                      alt={img.alt_text || 'Educational image'}
                      className="w-full h-auto max-h-[120px] sm:max-h-[180px] md:max-h-[200px] object-contain transition-transform group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                      <Maximize2 className="h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
                    </div>
                  </div>
                  {img.caption && (
                    <p className="text-xs text-muted-foreground italic text-center text-balance">
                      {img.caption}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Image Zoom Modal */}
          {zoomImageIndex !== null && message.images && message.images[zoomImageIndex] && (
            <ImageZoomModal
              isOpen={zoomImageIndex !== null}
              onClose={() => setZoomImageIndex(null)}
              imageSrc={`data:${message.images[zoomImageIndex].mime_type};base64,${message.images[zoomImageIndex].image_data}`}
              altText={message.images[zoomImageIndex].alt_text}
              caption={message.images[zoomImageIndex].caption}
            />
          )}
        </div>

        {message.sender === 'user' && (
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
            <User className="h-4 w-4" />
          </div>
        )}
      </div>

      {/* Message Timestamp */}
      <div className={`text-xs text-muted-foreground ${message.sender === 'user' ? 'text-right' : 'ml-11'}`}>
        {formatChatTimestamp(message.timestamp)}
      </div>

      {/* Action Buttons (from backend) */}
      {message.buttons && message.buttons.length > 0 && (
        <div className="ml-11 flex flex-wrap gap-2">
          {message.buttons.map((button, btnIndex) => (
            <Button
              key={btnIndex}
              variant="outline"
              size="sm"
              className={`text-xs ${message.messageType === 'mastery_buttons'
                ? 'bg-green-50 hover:bg-green-100 text-green-700 border-green-300 font-medium'
                : 'bg-blue-50 hover:bg-blue-100 text-blue-700'
                }`}
              onClick={() => {
                if (onButtonClick && button.action) {
                  // Use button click handler if available (passes action to backend)
                  onButtonClick(button.text, button.action);
                } else {
                  // Fallback to sending as regular question
                  onSendQuestion(button.text);
                }
              }}
            >
              {button.text}
            </Button>
          ))}
        </div>
      )}

      {/* Suggested questions after AI responses */}
      {message.sender === 'ai' && message.suggestedQuestions && message.suggestedQuestions.length > 0 && (
        <div className="ml-11 flex flex-wrap gap-2">
          {message.suggestedQuestions.map((question, qIndex) => (
            <Button
              key={qIndex}
              variant="outline"
              size="sm"
              className="text-xs bg-muted/50"
              onClick={() => onSendQuestion(question)}
            >
              {question}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
};