import React, { useEffect, useRef, useLayoutEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { ArrowLeft, Send, Bot, Mic, Square, Loader2, List, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useRevisionChat } from '@/hooks/revision/useRevisionChat';
import { useTopicWithProgress } from '@/hooks/useTopicWithProgress';
import { usePageEnterScrollTop } from '@/hooks/usePageEnterScrollTop';
import { useWebSocketAudioRecording } from '@/hooks/useWebSocketAudioRecording';
import { ConceptSelectionModal } from '@/components/revision/ConceptSelectionModal';
import { MobileChatMessage } from './MobileChatMessage';
import { LanguageDropdown } from '@/components/revision/LanguageDropdown';
import { ConceptSwitchModal } from '@/components/revision/ConceptSwitchModal';

export const MobileAIRevisionChat: React.FC = () => {
  const navigate = useNavigate();
  const { topicId } = useParams<{ topicId: string }>();
  const location = useLocation();
  const [inputMessage, setInputMessage] = React.useState('');
  const [switchingToConcept, setSwitchingToConcept] = useState<string | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const [isNearBottom, setIsNearBottom] = React.useState(true);
  const initialScrollDoneRef = useRef<boolean>(false);
  const sessionStartedRef = useRef<boolean>(false);

  const returnTo = location.state?.returnTo || `/topic/${topicId}`;
  const stateTopicTitle = location.state?.topicTitle as string | undefined;
  const stateConceptId = location.state?.conceptId as string | undefined;

  // Fetch topic data to compute a robust, formatted title when needed
  const { topicData } = useTopicWithProgress(topicId);
  const effectiveTopicTitle = React.useMemo(() => {
    if (stateTopicTitle) return stateTopicTitle;
    if (topicData) {
      return topicData.lessonOrderNumber
        ? `Chapter ${topicData.lessonOrderNumber} - ${topicData.title}`
        : topicData.title;
    }
    return 'Topic Revision';
  }, [stateTopicTitle, topicData]);

  const {
    concepts,
    messages,
    isLoadingConcepts,
    isThinking,
    isLoadingConceptSwitch: isConceptSwitching,
    startSession,
    sendMessage,
    handleButtonClick,
    handleConceptClick,
    websocket,
    setAudioMessageHandler,
    currentConcept,
    isSessionComplete,
    setIsSessionComplete,
    sessionId,
    selectedLanguage,
    changeLanguage,
    sessionLanguage,
  } = useRevisionChat({
    topicId: topicId || '',
    topicTitle: effectiveTopicTitle,
  });

  // Modals state
  const [showConceptModal, setShowConceptModal] = useState(false);
  const [hasCheckedInitialLogic, setHasCheckedInitialLogic] = useState(false);

  // Initialize audio recording hook with manual handling
  const audioRecording = useWebSocketAudioRecording({
    websocket,
    onTranscriptReceived: (text) => {
      // handled via effect
    }
  });

  // Effect to auto-accept transcript when it's ready
  useEffect(() => {
    if (audioRecording.state.transcript && !audioRecording.state.isRecording && !audioRecording.state.isProcessing) {
      console.log('Voice transcript received:', audioRecording.state.transcript);
      const newMessage = inputMessage ? `${inputMessage} ${audioRecording.state.transcript}` : audioRecording.state.transcript;
      setInputMessage(newMessage);
      audioRecording.clearTranscript();
    }
  }, [audioRecording.state.transcript, audioRecording.state.isRecording, audioRecording.state.isProcessing, inputMessage, audioRecording]);


  // Connect audio message handler to WebSocket
  useEffect(() => {
    setAudioMessageHandler((data) => {
      if (data.type === 'transcription') {
        audioRecording.handleTranscriptionResult({
          text: data.text || '',
          confidence: data.confidence,
          was_corrected: data.was_corrected
        });
      } else if (data.type === 'audio_status') {
        audioRecording.handleAudioStatus({
          status: data.status || '',
          message: data.message
        });
      } else if (data.type === 'error') {
        audioRecording.handleError(
          typeof data.content === 'string' ? data.content : 'Audio processing error'
        );
      }
    });

    return () => {
      setAudioMessageHandler(null);
    };
  }, [setAudioMessageHandler, audioRecording]);

  // Scroll to top when component mounts
  usePageEnterScrollTop();

  // Auto-start session logic (Synced with Desktop)
  useEffect(() => {
    if (sessionStartedRef.current || isLoadingConcepts || hasCheckedInitialLogic || !topicId) {
      return;
    }

    console.log('[MobileAIRevisionChat] Checking initial start logic. Concepts loaded:', concepts.length);

    if (concepts.length > 0) {
      let targetConcept;

      // 1. Try to use specific concept from navigation state
      if (stateConceptId) {
        targetConcept = concepts.find(c => c.id === stateConceptId);
        if (targetConcept) {
          console.log('[MobileAIRevisionChat] Starting session with requested concept:', targetConcept.title);
        }
      }

      // 2. Fallback to next logical concept (first unreviewed or first)
      if (!targetConcept) {
        targetConcept = concepts.find(c => !c.isReviewed) || concepts[0];
        console.log('[MobileAIRevisionChat] Auto-starting session with next logical concept:', targetConcept.title);
      }

      sessionStartedRef.current = true;
      startSession(targetConcept.title, targetConcept.id);
      setHasCheckedInitialLogic(true);
    } else if (!isLoadingConcepts && concepts.length === 0) {
      // Only start generic if no concepts found (fallback)
      console.log('[MobileAIRevisionChat] No concepts found, starting generic session');
      sessionStartedRef.current = true;
      startSession();
      setHasCheckedInitialLogic(true);
    }
  }, [concepts, isLoadingConcepts, hasCheckedInitialLogic, topicId, startSession, stateConceptId]);

  // Clear switching state when concept switch completes
  useEffect(() => {
    if (!isConceptSwitching && switchingToConcept) {
      setSwitchingToConcept(null);
    }
  }, [isConceptSwitching, switchingToConcept]);

  // Track which concepts have been auto-marked to avoid duplicate marking
  const markedConceptsRef = useRef<Set<string>>(new Set());

  // Auto-mark concept as reviewed when session completes
  useEffect(() => {
    console.log('[MobileAIRevisionChat] Completion check:', {
      isSessionComplete,
      currentConcept,
      conceptsCount: concepts.length
    });

    if (isSessionComplete && currentConcept) {
      const concept = concepts.find(c => c.title === currentConcept);
      console.log('[MobileAIRevisionChat] Found concept for completion:', {
        conceptId: concept?.id,
        title: concept?.title,
        isReviewed: concept?.isReviewed,
        alreadyMarked: concept ? markedConceptsRef.current.has(concept.id) : false
      });

      // Only mark if:
      // 1. Concept exists
      // 2. It's not already marked as reviewed in the database
      // 3. We haven't already auto-marked it in this session
      if (concept && !concept.isReviewed && !markedConceptsRef.current.has(concept.id)) {
        console.log('[MobileAIRevisionChat] 🎯 Session completed for:', currentConcept, 'Marking as reviewed.');
        markedConceptsRef.current.add(concept.id);
        handleConceptClick(concept.id);
      } else {
        console.log('[MobileAIRevisionChat] ⏭️ Skipping auto-mark (already reviewed or marked):', currentConcept);
      }
    }
  }, [isSessionComplete, currentConcept, concepts, handleConceptClick]);

  // Concept Selection Handlers
  const handleConceptSelect = (concept: any) => {
    console.log('[MobileAIRevisionChat] Selected concept from modal:', concept.title);
    setShowConceptModal(false);
    // Reset completion flag to prevent auto-marking incomplete concepts
    setIsSessionComplete(false);
    setSwitchingToConcept(concept.title);
    sessionStartedRef.current = true;
    startSession(concept.title, concept.id, true);
  };

  const handleNextConcept = () => {
    const currentIdx = concepts.findIndex(c => c.title === currentConcept);
    let nextConcept = null;

    if (currentIdx !== -1 && currentIdx < concepts.length - 1) {
      nextConcept = concepts[currentIdx + 1];
    } else {
      nextConcept = concepts.find(c => !c.isReviewed && c.title !== currentConcept);
    }

    if (nextConcept) {
      // Reset completion flag to prevent auto-marking incomplete concepts
      setIsSessionComplete(false);
      setSwitchingToConcept(nextConcept.title);
      startSession(nextConcept.title, nextConcept.id, true);
    } else {
      setShowConceptModal(true);
    }
  };

  // Track if user is near the bottom within the chat container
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

  // On initial mount, snap to bottom without visible scroll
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

  const handleBackClick = () => {
    navigate(returnTo, { replace: true });
  };

  const handleSendUserMessage = async () => {
    if (!inputMessage.trim() || isThinking) return;

    const message = inputMessage.trim();
    setInputMessage('');

    await sendMessage(message);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendUserMessage();
    }
  };

  const handleButtonClickLocal = (buttonText: string, buttonAction: string) => {
    // Handle next concept action locally
    if (buttonAction === 'next_concept') {
      handleNextConcept();
      return;
    }

    // For all other buttons, send to backend
    handleButtonClick(buttonText, buttonAction);
  };

  const handleRestartSession = () => {
    console.log('[MobileAIRevisionChat] Restarting session for:', currentConcept);
    if (currentConcept) {
      const concept = concepts.find(c => c.title === currentConcept);
      startSession(currentConcept, concept?.id, true, true);
      setIsSessionComplete(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Fixed Compact Header */}
      <div className="fixed top-0 left-0 right-0 z-20 brand-gradient p-3 shadow">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <Button
              variant="ghost"
              size="icon"
              className="w-9 h-9 bg-white/20 rounded-full hover:bg-white/30 flex-shrink-0"
              onClick={handleBackClick}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="min-w-0">
              <h1 className="text-base font-bold leading-tight truncate">
                {currentConcept || 'AI Revision'}
              </h1>
              <p className="text-blue-100 text-xs leading-tight truncate">{effectiveTopicTitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRestartSession}
              disabled={isThinking || isConceptSwitching || !currentConcept}
              className="w-9 h-9 bg-white/20 rounded-full hover:bg-white/30"
              title="Restart Session"
            >
              <RotateCcw className="w-4 h-4 text-white" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowConceptModal(true)}
              className="w-9 h-9 bg-white/20 rounded-full hover:bg-white/30"
              title="Concepts"
            >
              <List className="w-4 h-4 text-white" />
            </Button>
            <div className="flex bg-transparent">
              <LanguageDropdown
                selectedLanguage={selectedLanguage}
                onLanguageChange={changeLanguage}
                disabled={isThinking || isConceptSwitching}
                triggerClassName="w-[110px] h-9 bg-white/20 text-white border-0 hover:bg-white/30 truncate"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Chat Messages (scrollable container) */}
      <div ref={messagesContainerRef} className="fixed inset-x-0 top-16 bottom-20 overflow-y-auto px-4 pt-2 pb-4">
        {messages.length === 0 && !isThinking && (
          <div className="text-center py-8">
            <Bot className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-700 mb-2">Starting AI Revision Session...</h3>
            <p className="text-sm text-gray-500 mb-4">
              Please wait while we prepare your personalized learning experience
            </p>
          </div>
        )}

        {messages.map((message, index) => (
          <MobileChatMessage
            key={index}
            message={{
              ...message,
              sender: message.sender as 'ai' | 'user', // Ensure strict type match
              messageType: message.messageType as any // Handle potential string vs literal type mismatch
            }}
            onButtonClick={handleButtonClickLocal}
            isThinking={isThinking}
            currentConcept={currentConcept}
            sessionId={sessionId}
            isConceptSwitching={isConceptSwitching}
            originalLanguage={sessionLanguage}
          />
        ))}

        {/* Thinking indicator */}
        {isThinking && (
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
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
                <span className="text-sm text-gray-500">AI is thinking...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input Area or Restart Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
        {isSessionComplete ? (
          <div className="flex flex-col gap-2">
            <Button
              onClick={handleRestartSession}
              className="w-full flex items-center justify-center gap-2 py-6 text-lg"
              variant="secondary"
            >
              <RotateCcw className="w-5 h-5" />
              Restart Session
            </Button>
            <p className="text-sm text-center text-gray-500">
              You have completed this concept. Restart to practice again.
            </p>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              {/* Status Overlay when Recording/Processing */}
              {(audioRecording.state.isRecording || audioRecording.state.isProcessing) && (
                <div className="absolute inset-0 z-10 flex items-center px-4 bg-gray-100 rounded-2xl border border-blue-200">
                  {audioRecording.state.isRecording && (
                    <div className="flex items-center gap-2 text-red-600 w-full">
                      <div className="flex gap-1 h-3 items-center">
                        <div className="w-1 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDuration: '0.7s' }} />
                        <div className="w-1 h-3 bg-red-500 rounded-full animate-bounce" style={{ animationDuration: '0.9s' }} />
                        <div className="w-1 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDuration: '1.1s' }} />
                      </div>
                      <span className="text-sm font-medium animate-pulse">Listening...</span>
                    </div>
                  )}
                  {audioRecording.state.isProcessing && (
                    <div className="flex items-center gap-2 text-blue-600 w-full">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm font-medium">Processing...</span>
                    </div>
                  )}
                </div>
              )}

              <Input
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask a question..."
                className="w-full bg-gray-100 rounded-2xl px-4 py-3 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                disabled={isThinking || audioRecording.state.isRecording || audioRecording.state.isProcessing}
              />

              {/* Voice Input Button */}
              <div className="absolute right-2 top-1/2 transform -translate-y-1/2 z-20">
                <Button
                  size="icon"
                  variant="ghost"
                  className={`w-9 h-9 rounded-full transition-all duration-200 ${audioRecording.state.isRecording
                    ? 'bg-red-100 text-red-600 hover:bg-red-200 scale-105'
                    : 'hover:bg-gray-200 text-gray-500'
                    }`}
                  onClick={() => {
                    if (audioRecording.state.isRecording) {
                      audioRecording.stopRecording();
                    } else {
                      audioRecording.startRecording();
                    }
                  }}
                  disabled={isThinking || audioRecording.state.isProcessing}
                >
                  {audioRecording.state.isProcessing ? (
                    <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                  ) : audioRecording.state.isRecording ? (
                    <Square className="w-4 h-4 fill-current" />
                  ) : (
                    <Mic className="w-5 h-5" />
                  )}
                </Button>
              </div>
            </div>
            <Button
              onClick={handleSendUserMessage}
              disabled={!inputMessage.trim() || isThinking}
              size="icon"
              className="w-10 h-10 bg-blue-600 rounded-full hover:bg-blue-700 transition-colors"
            >
              <Send className="w-4 h-4 text-white" />
            </Button>
          </div>
        )}
      </div>

      {/* Modals */}
      <ConceptSelectionModal
        isOpen={showConceptModal}
        onOpenChange={setShowConceptModal}
        concepts={concepts}
        onSelectConcept={handleConceptSelect}
        currentConceptTitle={currentConcept}
      />
      <ConceptSwitchModal
        isOpen={isConceptSwitching}
        conceptTitle={switchingToConcept || undefined}
      />
    </div>
  );
};