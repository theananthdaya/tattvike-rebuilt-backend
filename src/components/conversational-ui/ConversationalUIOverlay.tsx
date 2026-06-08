import React, { useEffect, useState, useRef, useCallback } from 'react';
import { X, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useConversationalUI } from '@/contexts/ConversationalUIContext';
import { useAuth } from '@/hooks/useAuth';
import { useLearningRecommendations } from '@/hooks/useLearningRecommendations';
import { useNavigate } from 'react-router-dom';
import { LearningRecommendation } from '@/services/recommendationService';
import {
  generateGreeting,
  formatRecommendations,
  matchTopicsFromInput,
  generateConfirmation,
  extractTopicIdFromRecommendation,
  MatchResult,
} from '@/services/conversationalUIService';
import { getTopicById } from '@/services/topicService';
import { getProfile } from '@/services/profileService';

interface ConversationalUIOverlayProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type ConversationStage = 'greeting' | 'recommendations' | 'topic_selection' | 'navigating';

/**
 * Sound Wave Animation Component
 */
const SoundWaveAnimation: React.FC = () => {
  return (
    <div className="flex items-center justify-center gap-2 h-16">
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <div
          key={i}
          className="w-1.5 bg-blue-600 rounded-full"
          style={{
            animation: `soundWave 1s ease-in-out infinite`,
            animationDelay: `${i * 0.1}s`,
            height: '8px',
          }}
        />
      ))}
      <style>{`
        @keyframes soundWave {
          0%, 100% {
            height: 8px;
            opacity: 0.4;
          }
          50% {
            height: 32px;
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

/**
 * Speaks the given text aloud using the browser's Web Speech API.
 * @param text - The text to speak
 * @param voiceName - Optional voice name from user profile preferences
 */
const speakAloud = (text: string, voiceName?: string | null) => {
  if (!('speechSynthesis' in window)) return;

  const synth = window.speechSynthesis;
  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-IN';
  utterance.rate = 0.95;
  utterance.pitch = 1.0;

  const voices = synth.getVoices();
  // Use saved preference if available, otherwise fall back to first local English voice
  const voice = (voiceName && voices.find(v => v.name === voiceName))
    || voices.find(v => v.lang.startsWith('en') && v.localService)
    || voices.find(v => v.lang.startsWith('en'));
  if (voice) {
    utterance.voice = voice;
  }

  synth.speak(utterance);
};

/**
 * ConversationalUIOverlay Component
 * 3/4 screen centered overlay for conversational UI
 */
export const ConversationalUIOverlay: React.FC<ConversationalUIOverlayProps> = ({ 
  open, 
  onOpenChange 
}) => {
  const { isMobile } = useResponsiveLayout();
  const { user, profile } = useAuth();
  const { recommendations, isLoading: recommendationsLoading } = useLearningRecommendations();
  const navigate = useNavigate();
  
  const [conversationStage, setConversationStage] = useState<ConversationStage>('greeting');
  const [currentText, setCurrentText] = useState<string>('');
  const [displayedText, setDisplayedText] = useState<string>('');
  const [showSoundWave, setShowSoundWave] = useState(false);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const streamTargetRef = useRef<string | null>(null);
  const streamIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onStreamDoneRef = useRef<null | (() => void)>(null);
  const streamTokenRef = useRef(0);
  const [showMatchedList, setShowMatchedList] = useState(false);
  const [firstName, setFirstName] = useState<string>('');
  const [textInput, setTextInput] = useState('');
  const [hasShownGreeting, setHasShownGreeting] = useState(false);
  const [hasShownRecommendations, setHasShownRecommendations] = useState(false);
  const [matchedTopics, setMatchedTopics] = useState<MatchResult[]>([]);

  // Fetch first name
  useEffect(() => {
    if (user?.id && open) {
      getProfile(user.id).then(profile => {
        setFirstName(profile?.first_name || 'Student');
      });
    }
  }, [user?.id, open]);

  // Handle ESC key to close
  useEffect(() => {
    if (!open) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onOpenChange(false);
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [open, onOpenChange]);

  // Prevent body scroll when overlay is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  // Reset state when overlay opens to start journey from beginning
  useEffect(() => {
    if (open) {
      // Reset all conversation state when overlay opens
      setConversationStage('greeting');
      setCurrentText('');
      setDisplayedText('');
      setShowSoundWave(false);
      setShowRecommendations(false);
      setShowMatchedList(false);
      setTextInput('');
      setHasShownGreeting(false);
      setHasShownRecommendations(false);
      setMatchedTopics([]);
      streamTargetRef.current = null;
      onStreamDoneRef.current = null;
      streamTokenRef.current = 0;
      if (streamIntervalRef.current) {
        clearInterval(streamIntervalRef.current);
        streamIntervalRef.current = null;
      }
      // Stop any in-progress speech
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  }, [open]);

  // Progressive text reveal (typewriter) while wave is shown; hide wave when done
  const CHAR_DELAY_MS = 65;
  const LINE_READ_PAUSE_MS = 2000;
  const LIST_LINE_PREWAVE_MS = 600;
  useEffect(() => {
    if (!currentText) {
      setDisplayedText('');
      return;
    }
    if (!showSoundWave) {
      setDisplayedText(currentText);
      return;
    }
    const myToken = ++streamTokenRef.current;
    streamTargetRef.current = currentText;
    setDisplayedText('');
    let index = 0;
    if (streamIntervalRef.current) clearInterval(streamIntervalRef.current);
    streamIntervalRef.current = setInterval(() => {
      index += 1;
      setDisplayedText((prev) => {
        const target = streamTargetRef.current ?? currentText;
        if (index >= target.length) {
          if (streamIntervalRef.current) {
            clearInterval(streamIntervalRef.current);
            streamIntervalRef.current = null;
          }
          streamTargetRef.current = null;
          // Only complete if this is still the latest stream
          if (myToken === streamTokenRef.current) {
            const done = onStreamDoneRef.current;
            onStreamDoneRef.current = null;
            done?.();
          }
          return target;
        }
        return target.slice(0, index);
      });
    }, CHAR_DELAY_MS);
    return () => {
      if (streamIntervalRef.current) {
        clearInterval(streamIntervalRef.current);
        streamIntervalRef.current = null;
      }
    };
  }, [currentText, showSoundWave]);

  const sleep = useCallback((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)), []);

  /**
   * Speak a single line progressively (typewriter) with the wave visible.
   * Resolves only after the line is fully visible, the wave is hidden, and an optional pause is complete.
   */
  const speakLine = useCallback(
    async (text: string, opts?: { preWaveMs?: number; postPauseMs?: number; hideWaveOnDone?: boolean }) => {
      const preWaveMs = opts?.preWaveMs ?? 0;
      const postPauseMs = opts?.postPauseMs ?? 0;
      const hideWaveOnDone = opts?.hideWaveOnDone ?? true;

      // invalidate any in-flight stream completion handler
      streamTokenRef.current += 1;
      onStreamDoneRef.current = null;

      setShowSoundWave(true);
      // show wave-only for a beat if requested
      if (preWaveMs > 0) {
        setCurrentText('');
        await sleep(preWaveMs);
      }

      // Start speaking aloud as the typewriter begins, using the user's preferred voice
      speakAloud(text, profile?.voice_name);

      return await new Promise<void>((resolve) => {
        onStreamDoneRef.current = () => {
          if (hideWaveOnDone) setShowSoundWave(false);
          if (postPauseMs > 0) {
            setTimeout(resolve, postPauseMs);
          } else {
            resolve();
          }
        };
        setCurrentText(text);
      });
    },
    [sleep]
  );

  // Show recommendations list
  const showRecommendationsList = useCallback(async () => {
    if (hasShownRecommendations) {
      return;
    }

    // Wait for recommendations to finish loading
    if (recommendationsLoading) {
      return;
    }

    setHasShownRecommendations(true); // Set this first to prevent multiple calls
    setConversationStage('recommendations');
    setShowRecommendations(false);
    setShowMatchedList(false);
    setCurrentText('');

    await speakLine("Choose from my below Recommendations or tell me what you want to learn today", {
      preWaveMs: LIST_LINE_PREWAVE_MS,
      postPauseMs: 0,
    });
    setShowRecommendations(true);
  }, [hasShownRecommendations, recommendationsLoading, speakLine, LIST_LINE_PREWAVE_MS]);

  // Show greeting when overlay opens
  useEffect(() => {
    if (open && !hasShownGreeting && firstName) {
      let cancelled = false;
      setConversationStage('greeting');
      setShowRecommendations(false);
      setShowMatchedList(false);
      setMatchedTopics([]);

      (async () => {
        // Initial "thinking" beat
        setShowSoundWave(true);
        await sleep(1500);
        if (cancelled) return;

        try {
          const greeting = await generateGreeting(firstName, profile?.grade);
          if (cancelled) return;
          await speakLine(greeting, { postPauseMs: LINE_READ_PAUSE_MS });
          if (cancelled) return;
          setHasShownGreeting(true);
        } catch (error) {
          console.error('Error generating greeting:', error);
          const fallbackGreeting = `Hi ${firstName}! How are you today? 😊`;
          if (cancelled) return;
          await speakLine(fallbackGreeting, { postPauseMs: LINE_READ_PAUSE_MS });
          if (cancelled) return;
          setHasShownGreeting(true);
        }

        // After greeting + pause, proceed
        if (!recommendationsLoading && recommendations && recommendations.length > 0 && !hasShownRecommendations) {
          showRecommendationsList();
        } else if (!recommendationsLoading && !hasShownRecommendations) {
          await speakLine("What would you like to learn today? You can choose any subject or topic.", {
            postPauseMs: LINE_READ_PAUSE_MS,
          });
          setConversationStage('topic_selection');
        }
      })();

      return () => {
        cancelled = true;
      };
    }
  }, [open, firstName, hasShownGreeting, speakLine, sleep, recommendationsLoading, recommendations, hasShownRecommendations, showRecommendationsList, profile?.grade]);

  // Show recommendations when they're ready (after greeting is shown)
  useEffect(() => {
    // Only show recommendations if greeting has been shown, recommendations are loaded, and not already shown
    if (hasShownGreeting && !hasShownRecommendations && !recommendationsLoading && recommendations && recommendations.length > 0) {
      // Wait a bit after greeting before showing recommendations
      const timer = setTimeout(() => {
        if (!hasShownRecommendations) {
          showRecommendationsList();
        }
      }, LINE_READ_PAUSE_MS);
      return () => clearTimeout(timer);
    }
  }, [hasShownGreeting, hasShownRecommendations, recommendationsLoading, recommendations, showRecommendationsList, LINE_READ_PAUSE_MS]);

  // Handle user input (voice or text)
  const handleUserInput = useCallback(async (input: string) => {
    if (!input.trim()) return;

    // Get current state values to avoid stale closures
    const currentStage = conversationStage;
    const currentHasShownRecs = hasShownRecommendations;

    // If we're still in greeting stage and recommendations haven't been shown, 
    // treat this as a conversational response, not topic selection
    if (currentStage === 'greeting' && !currentHasShownRecs) {
      // Acknowledge the response and show recommendations
      setShowSoundWave(true);
      setTimeout(async () => {
        if (recommendationsLoading) {
          await speakLine("Great! Let me get your recommendations...", { postPauseMs: LINE_READ_PAUSE_MS });
          setTimeout(() => {
            if (recommendations && recommendations.length > 0 && !hasShownRecommendations) {
              showRecommendationsList();
            } else if (!hasShownRecommendations) {
              void speakLine("What would you like to learn today? You can choose any subject or topic.", {
                postPauseMs: LINE_READ_PAUSE_MS,
              });
              setConversationStage('topic_selection');
            }
          }, 1000);
        } else if (recommendations && recommendations.length > 0 && !hasShownRecommendations) {
          showRecommendationsList();
        } else if (!hasShownRecommendations) {
          await speakLine("What would you like to learn today? You can choose any subject or topic.", {
            postPauseMs: LINE_READ_PAUSE_MS,
          });
          setConversationStage('topic_selection');
        }
      }, 1000);
      return;
    }

    // Only process as topic selection if recommendations are shown or we're in topic_selection stage
    if (!currentHasShownRecs && currentStage !== 'topic_selection') {
      // Show recommendations first
      if (recommendations && recommendations.length > 0 && !hasShownRecommendations) {
        showRecommendationsList();
      } else if (!hasShownRecommendations) {
        await speakLine("What would you like to learn today? You can choose any subject or topic.", {
          postPauseMs: LINE_READ_PAUSE_MS,
        });
        setConversationStage('topic_selection');
      }
      return;
    }

    // Show user's input
    setShowRecommendations(false);
    setShowMatchedList(false);
    setMatchedTopics([]);
    setCurrentText(input);
    setConversationStage('topic_selection');

    // Process input with sound wave
    setShowSoundWave(true);
    
    setTimeout(async () => {
      try {
        if (!user?.id) return;

        // Try to match topics
        const matches = await matchTopicsFromInput(input, user.id);
        
        if (matches.length === 0) {
          // Line first (with wave), then show list
          setShowRecommendations(false);
          await speakLine(
            "I couldn't find anything matching that. Please choose from the recommendations below or try typing another subject, lesson, or topic name.",
            { postPauseMs: 0 }
          );
          setShowRecommendations(true);
        } else if (matches.length === 1) {
          const match = matches[0];
          const itemName = match.type === 'subject' 
            ? match.subject.title 
            : match.type === 'lesson' 
            ? match.lesson?.title || ''
            : match.topic?.title || '';
          
          const confirmation = await generateConfirmation(itemName, profile?.grade, match.type);
          await speakLine(confirmation, { postPauseMs: LINE_READ_PAUSE_MS });
          navigateFromMatch(match);
        } else {
          // Line first (with wave), then show list
          setShowMatchedList(false);
          setMatchedTopics(matches);
          await speakLine(`I found ${matches.length} items related to that. Please choose one:`, {
            preWaveMs: LIST_LINE_PREWAVE_MS,
            postPauseMs: 0,
          });
          setShowMatchedList(true);
          setConversationStage('topic_selection');
        }
      } catch (error) {
        console.error('Error processing input:', error);
        setShowRecommendations(false);
        await speakLine("I couldn't process that. Please choose from the recommendations below or try again.", { postPauseMs: 0 });
        setShowRecommendations(true);
      }
    }, 1500);
  }, [conversationStage, hasShownRecommendations, recommendationsLoading, recommendations, user?.id, profile?.grade, showRecommendationsList, speakLine, LINE_READ_PAUSE_MS, LIST_LINE_PREWAVE_MS]);

  // Voice input disabled - text only mode

  // Navigate from match result
  const navigateFromMatch = (match: MatchResult) => {
    onOpenChange(false);
    
    if (match.type === 'subject') {
      navigate(`/subjects/${match.subject.id}`);
    } else if (match.type === 'lesson' && match.lesson) {
      navigate(`/subjects/${match.subject.id}/lessons/${match.lesson.id}/topics`);
    } else if (match.type === 'topic' && match.topic) {
      // Use responsive routing - TopicPage handles both mobile and desktop
      if (isMobile) {
        navigate(`/topic/${match.topic.id}/revision/chat`, {
          state: {
            fromConversation: true,
            conversationContext: 'selected from conversational UI'
          }
        });
      } else {
        // Desktop: navigate to topic page, which will show revision tab
        navigate(`/topic/${match.topic.id}`, {
          state: {
            fromConversation: true,
            conversationContext: 'selected from conversational UI',
            initialTab: 'revision'
          }
        });
      }
    }
  };

  // Handle matched item selection (when user chooses from multiple matches)
  const handleMatchedTopicClick = async (match: MatchResult) => {
    setMatchedTopics([]);
    setShowMatchedList(false);
    const itemName = match.type === 'subject' 
      ? match.subject.title 
      : match.type === 'lesson' 
      ? match.lesson?.title || ''
      : match.topic?.title || '';
    
    setCurrentText(itemName);
    
    setShowSoundWave(true);
    setTimeout(async () => {
      try {
        const confirmation = await generateConfirmation(itemName, profile?.grade, match.type);
        await speakLine(confirmation, { postPauseMs: LINE_READ_PAUSE_MS });
        navigateFromMatch(match);
      } catch (error) {
        console.error('Error generating confirmation:', error);
        navigateFromMatch(match);
      }
    }, 1500);
  };

  // Handle recommendation selection
  const handleRecommendationClick = async (recommendation: LearningRecommendation) => {
    setShowRecommendations(false);
    setMatchedTopics([]);
    setShowMatchedList(false);
    setCurrentText(recommendation.title);
    
    setShowSoundWave(true);
    setTimeout(async () => {
      try {
        const confirmation = await generateConfirmation(recommendation.title, profile?.grade);
        await speakLine(confirmation, { postPauseMs: LINE_READ_PAUSE_MS });
        navigateFromRecommendation(recommendation);
      } catch (error) {
        console.error('Error generating confirmation:', error);
        navigateFromRecommendation(recommendation);
      }
    }, 1500);
  };

  // Navigate from recommendation
  const navigateFromRecommendation = async (recommendation: LearningRecommendation) => {
    onOpenChange(false);
    
    if (recommendation.type === 'revision' && user?.id) {
      try {
        const topicId = await extractTopicIdFromRecommendation(recommendation, user.id);
        if (topicId) {
          navigate(`/topic/${topicId}/revision/chat`, {
            state: {
              fromConversation: true,
              conversationContext: 'selected from conversational UI'
            }
          });
          return;
        }
      } catch (error) {
        console.error('Error extracting topicId from recommendation:', error);
      }
    }
    
    // Navigate to targetPath for other types or if topic extraction failed
    navigate(recommendation.targetPath);
  };

  // Navigate to topic
  const navigateToTopic = (topicId: string) => {
    onOpenChange(false);
    navigate(`/topic/${topicId}/revision/chat`, {
      state: {
        fromConversation: true,
        conversationContext: 'selected from conversational UI'
      }
    });
  };

  // Handle text input submit
  const handleTextSubmit = () => {
    if (textInput.trim()) {
      handleUserInput(textInput);
      setTextInput('');
    }
  };

  // Voice input disabled - text only mode

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100]">
      {/* Backdrop - Half transparent */}
      <div
        className="fixed inset-0 bg-black/30 animate-in fade-in-0 duration-300"
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />

      {/* Overlay Panel - 3/4 screen, centered */}
      <div
        className={cn(
          "fixed bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden",
          "animate-in fade-in-0 duration-300",
          isMobile
            ? "w-[90%] max-w-[400px] h-[75vh] max-h-[600px]"
            : "w-[75%] max-w-[600px] h-[75vh] max-h-[700px]",
          "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onOpenChange(false)}
            aria-label="Close conversation"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex flex-col p-6 overflow-y-auto">
          {/* Text Display with optional wave below (streaming = text + wave together) */}
          {(displayedText || showSoundWave) &&
            !showRecommendations &&
            matchedTopics.length === 0 &&
            conversationStage !== 'recommendations' && (
            <div className="flex-1 flex flex-col items-center justify-center">
              {displayedText && (
                <div className="text-center px-4 animate-in fade-in-0 duration-300">
                  <p className={cn(
                    "text-gray-800 leading-relaxed",
                    isMobile ? "text-lg" : "text-xl"
                  )}>
                    {displayedText}
                  </p>
                </div>
              )}
              {showSoundWave && (
                <div className="mt-4">
                  <SoundWaveAnimation />
                </div>
              )}
            </div>
          )}

          {/* Matched Items List (when user searches for subject/lesson/topic) */}
          {matchedTopics.length > 0 && (
            <div className="w-full animate-in fade-in-0 duration-500">
              {/* Instruction text (may still be streaming) */}
              {(displayedText || showSoundWave) && (
                <div className="text-center px-4 mb-4">
                  {displayedText && (
                    <p className={cn(
                      "text-gray-800 leading-relaxed",
                      isMobile ? "text-base" : "text-lg"
                    )}>
                      {displayedText}
                    </p>
                  )}
                  {showSoundWave && (
                    <div className="mt-2 flex justify-center">
                      <SoundWaveAnimation />
                    </div>
                  )}
                </div>
              )}
              
              {/* Matched items list */}
              {showMatchedList && (
                <div className={cn(
                  "w-full space-y-2",
                  isMobile ? "max-w-md mx-auto" : "max-w-lg mx-auto"
                )}>
                  {matchedTopics.map((match, index) => (
                    <div
                      key={`${match.type}-${match.subject.id}-${match.lesson?.id || ''}-${match.topic?.id || ''}-${index}`}
                      onClick={() => handleMatchedTopicClick(match)}
                      className={cn(
                        "p-3 rounded-lg cursor-pointer transition-all",
                        "border-2 hover:border-blue-400",
                        "bg-white border-gray-200 hover:bg-gray-50"
                      )}
                    >
                      <div className="font-semibold text-blue-700 text-sm">
                        {match.type === 'subject' 
                          ? match.subject.title 
                          : match.type === 'lesson' 
                          ? match.lesson?.title || ''
                          : match.topic?.title || ''}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {match.path}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Recommendations List with instruction text */}
          {(conversationStage === 'recommendations' || showRecommendations) &&
            recommendations &&
            recommendations.length > 0 &&
            matchedTopics.length === 0 && (
            <div className="w-full animate-in fade-in-0 duration-500">
              {/* Instruction text (may still be streaming) */}
              {(displayedText || showSoundWave) && (
                <div className="text-center px-4 mb-4">
                  {displayedText && (
                    <p className={cn(
                      "text-gray-800 leading-relaxed",
                      isMobile ? "text-base" : "text-lg"
                    )}>
                      {displayedText}
                    </p>
                  )}
                  {showSoundWave && (
                    <div className="mt-2 flex justify-center">
                      <SoundWaveAnimation />
                    </div>
                  )}
                </div>
              )}
              
              {/* Compact recommendations list - top 5 only */}
              {showRecommendations && (
                <div className={cn(
                  "w-full space-y-2",
                  isMobile ? "max-w-md mx-auto" : "max-w-lg mx-auto"
                )}>
                  {recommendations.slice(0, 5).map((recommendation) => (
                    <div
                      key={recommendation.id}
                      onClick={() => handleRecommendationClick(recommendation)}
                      className={cn(
                        "p-3 rounded-lg cursor-pointer transition-all",
                        "border-2 hover:border-blue-400",
                        recommendation.priority === 1
                          ? "bg-blue-50 border-blue-300"
                          : "bg-white border-gray-200 hover:bg-gray-50"
                      )}
                    >
                      <div className="font-semibold text-blue-700 text-sm">
                        {recommendation.title}
                      </div>
                      <div className="text-xs text-gray-600 mt-0.5">
                        {recommendation.reason}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Input Area - Text Only */}
        <div className="border-t p-4 bg-white">
          <div className="flex items-center gap-2">
            <Input
              type="text"
              placeholder="Type your message..."
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleTextSubmit();
                }
              }}
              className="flex-1 rounded-2xl"
            />
            <Button
              onClick={handleTextSubmit}
              size="icon"
              className="rounded-full bg-blue-600 hover:bg-blue-700"
              disabled={!textInput.trim()}
            >
              <Send className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
