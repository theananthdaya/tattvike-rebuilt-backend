import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { KeyConceptsSection } from './KeyConceptsSection';
import { RevisionProgress } from './RevisionProgress';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { LanguageDropdown } from './LanguageDropdown';
import { useRevisionChat } from '@/hooks/revision/useRevisionChat';
import { useWebSocketAudioRecording } from '@/hooks/useWebSocketAudioRecording';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import type { RevisionResponseImage } from '@/types/revisionApi';
import { generateConceptExplanation } from '@/services/revision/aiResponse';
import { ConceptSelectionModal } from './ConceptSelectionModal';
import { ConceptSwitchModal } from './ConceptSwitchModal';
import type { TopicStatusType } from '@/lib/types/dataModels';

export interface Message {
  sender: 'ai' | 'user';
  content: string;
  timestamp: Date;
  isHighlighted?: boolean;
  suggestedQuestions?: string[];
  messageType?: 'response' | 'buttons' | 'followup' | 'concept_section' | 'transition' | 'mastery_feedback' | 'mastery_buttons';
  section?: string;
  buttons?: Array<{ text: string; action: string }>;
  images?: RevisionResponseImage[];
}

interface AIRevisionChatProps {
  topicTitle: string;
  topicContent: string;
  topicId: string;
  examId?: string;
  /** When provided, action buttons (Mark as Taught / Mark as Revised) are shown next to revision progress. */
  topicStatus?: TopicStatusType;
  updateTopicStatus?: (status: TopicStatusType) => void;
}

export const AIRevisionChat = ({
  topicTitle,
  topicContent,
  topicId,
  examId,
  topicStatus,
  updateTopicStatus,
}: AIRevisionChatProps) => {
  const [inputMessage, setInputMessage] = useState('');
  const [switchingToConcept, setSwitchingToConcept] = useState<string | null>(null);
  const sessionStartedRef = useRef<boolean>(false);

  console.log(`[AIRevisionChat] Initializing for topic ${topicId}, examId: ${examId || 'none'}`);

  // Use the unified hook
  const {
    concepts,
    progress,
    messages,
    isLoadingConcepts,
    isThinking,
    isLoadingConceptSwitch,
    isMarkingConcept,
    startSession,
    sendMessage,
    handleButtonClick,
    handleConceptClick,
    websocket,
    setAudioMessageHandler,
    addLocalUserMessage,
    currentConcept,
    isSessionComplete,
    setIsSessionComplete,
    sessionId,
    selectedLanguage,
    sessionLanguage,
    changeLanguage,
  } = useRevisionChat({
    topicId,
    topicTitle,
    examId
  });

  // Function to handle next concept from completion modal
  const handleNextConcept = () => {
    // Find next unreviewed concept
    const currentIdx = concepts.findIndex(c => c.title === currentConcept);
    let nextConcept = null;

    // Check subsequent concepts
    if (currentIdx !== -1 && currentIdx < concepts.length - 1) {
      nextConcept = concepts[currentIdx + 1];
    } else {
      // Fallback to first unreviewed
      nextConcept = concepts.find(c => !c.isReviewed && c.title !== currentConcept);
    }

    if (nextConcept) {
      // Reset completion flag to prevent auto-marking incomplete concepts
      setIsSessionComplete(false);
      setSwitchingToConcept(nextConcept.title);
      startSession(nextConcept.title, nextConcept.id);
    } else {
      // All done?
      // Maybe go back to topic or just close modal
      // For now, reload to reset state or use startSession to show selection
      // Actually, we can show selection modal
      setShowConceptModal(true);
    }
  };

  // Initialize audio recording hook
  const audioRecording = useWebSocketAudioRecording({
    websocket,
    onTranscriptReceived: (transcript) => {
      console.log('[AIRevisionChat] Transcript confirmed, adding local message:', transcript);
      // We use addLocalUserMessage because the audio recording hook ALREADY sent 
      // the 'transcription_confirmed' message to the backend via WebSocket.
      // We just need to update the UI and save to DB history.
      addLocalUserMessage(transcript);
    }
  });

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

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch concepts using the API from revisionApiService directly to populate the selection logic
  // However, useRevisionChat hook already fetches concepts using getConceptsWithProgress
  // We can use those if they are populated, or fetch separately if needed for the backend ID match
  // The 'concepts' from useRevisionChat are UiConceptWithProgress.
  // We'll rely on those for progress check.

  const [showConceptModal, setShowConceptModal] = useState(false);
  const [hasCheckedInitialLogic, setHasCheckedInitialLogic] = useState(false);

  // Clear switching state when concept switch completes
  useEffect(() => {
    if (!isLoadingConceptSwitch && switchingToConcept) {
      setSwitchingToConcept(null);
    }
  }, [isLoadingConceptSwitch, switchingToConcept]);

  // Auto-start logic
  useEffect(() => {
    if (sessionStartedRef.current || isLoadingConcepts || hasCheckedInitialLogic || !topicId) {
      return;
    }

    console.log('[AIRevisionChat] Checking initial start logic. Concepts loaded:', concepts.length);

    if (concepts.length > 0) {
      // Always auto-start with the next logical concept (first unreviewed or first if all done)
      // This bypasses the selection modal to provide a seamless "start" experience
      const targetConcept = concepts.find(c => !c.isReviewed) || concepts[0];

      console.log('[AIRevisionChat] Auto-starting session with:', targetConcept.title);
      sessionStartedRef.current = true;
      startSession(targetConcept.title, targetConcept.id);
      setHasCheckedInitialLogic(true);
    } else if (!isLoadingConcepts && concepts.length === 0) {
      // Only start generic if no concepts found (fallback)
      console.log('[AIRevisionChat] No concepts found, starting generic session');
      sessionStartedRef.current = true;
      startSession();
      setHasCheckedInitialLogic(true);
    }
  }, [concepts, isLoadingConcepts, hasCheckedInitialLogic, topicId, startSession]);

  // Track if we've already auto-marked this concept to avoid duplicate marking
  const markedConceptsRef = useRef<Set<string>>(new Set());

  // Capture the concept title at the EXACT moment the session completes.
  // This ref is the source of truth for which concept to mark — it is set
  // when isSessionComplete flips to true and cleared after marking.
  // Using a ref (not state) means it is immune to React re-render timing
  // and cannot be accidentally overwritten by a concurrent concept switch.
  const completedConceptTitleRef = useRef<string | null>(null);

  // When the session completes, snapshot the current concept into the ref.
  useEffect(() => {
    if (isSessionComplete && currentConcept) {
      // Only snapshot if we haven't already captured one (avoid overwrite on re-renders)
      if (!completedConceptTitleRef.current) {
        console.log('[AIRevisionChat] 📸 Snapshotting completed concept:', currentConcept);
        completedConceptTitleRef.current = currentConcept;
      }
    } else if (!isSessionComplete) {
      // Session was reset (concept switch) — clear the snapshot
      completedConceptTitleRef.current = null;
    }
  }, [isSessionComplete, currentConcept]);

  // Mark concept as reviewed when session completes (only once per concept).
  // Uses the snapshotted ref title — NOT the live currentConcept — so a
  // concept switch cannot cause the wrong concept to be marked.
  useEffect(() => {
    if (!isSessionComplete) return;

    const titleToMark = completedConceptTitleRef.current;
    console.log('[AIRevisionChat] Completion check:', {
      isSessionComplete,
      titleToMark,
      currentConcept,
      conceptsCount: concepts.length
    });

    if (!titleToMark) return;

    const concept = concepts.find(c => c.title === titleToMark);
    console.log('[AIRevisionChat] Found concept for completion:', {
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
      console.log('[AIRevisionChat] 🎯 Marking as reviewed:', titleToMark);
      markedConceptsRef.current.add(concept.id);
      handleConceptClick(concept.id);
    } else {
      console.log('[AIRevisionChat] ⏭️ Skipping auto-mark (already reviewed or marked):', titleToMark);
    }
  }, [isSessionComplete, concepts, handleConceptClick]);

  const handleConceptSelect = (concept: any) => {
    console.log('[AIRevisionChat] Selected concept from modal:', concept.title);
    setShowConceptModal(false);
    // Reset completion flag to prevent auto-marking incomplete concepts
    setIsSessionComplete(false);
    sessionStartedRef.current = true;
    startSession(concept.title, concept.id);
  };

  // Scroll to bottom of messages whenever they change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle concept click
  const handleConceptClickWithAI = async (conceptId: string) => {
    const concept = concepts.find(c => c.id === conceptId);
    if (!concept) return;

    // Switch session to this concept
    console.log('[AIRevisionChat] Switching to concept:', concept.title);

    // Reset completion flag to prevent auto-marking incomplete concepts
    setIsSessionComplete(false);
    setSwitchingToConcept(concept.title);

    // Hack: Set ref to false before calling.
    sessionStartedRef.current = false;
    startSession(concept.title, concept.id, true);
  };

  // Handle sending user message
  const handleSendUserMessage = async (message?: string) => {
    const messageToSend = message || inputMessage;
    if (!messageToSend || !messageToSend.trim()) return;

    setInputMessage('');
    await sendMessage(messageToSend);
  };

  // Handle button click from messages
  const handleButtonClickLocal = (buttonText: string, buttonAction: string) => {
    // Handle next concept action locally
    if (buttonAction === 'next_concept') {
      handleNextConcept();
      return;
    }

    // For 'more_questions' and all other buttons, send to backend
    handleButtonClick(buttonText, buttonAction);
  };

  const handleRestartSession = () => {
    console.log('[AIRevisionChat] Restarting session for:', currentConcept);
    if (currentConcept) {
      const concept = concepts.find(c => c.title === currentConcept);
      // Force restart with restarting=true
      startSession(currentConcept, concept?.id, true, true);
      // Reset completion state so UI updates immediately (optional, but good for UX)
      setIsSessionComplete(false);
    }
  };

  // Convert messages to expected format
  const convertedMessages: Message[] = messages.map((msg: any) => ({
    sender: msg.sender,
    content: msg.content,
    timestamp: msg.timestamp,
    messageType: msg.messageType,
    section: msg.section,
    buttons: msg.buttons,
    suggestedQuestions: msg.suggestedQuestions,
    isHighlighted: msg.isHighlighted ?? false,
    images: msg.images,
  }));

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Key Concepts heading and language on one row; then badges; then revision progress and action buttons */}
      <div className="flex-shrink-0 mb-3 space-y-0">
        {isLoadingConcepts ? (
          <>
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-12 w-full" />
          </>
        ) : (
          <>
            <div className="flex justify-between items-center gap-4">
              <h3 className="text-sm font-medium">Key Concepts:</h3>
              <div className="flex items-center gap-2">
                <Button
                  onClick={handleRestartSession}
                  variant="outline"
                  size="sm"
                  disabled={isThinking || isLoadingConceptSwitch || !currentConcept}
                  className="flex items-center gap-1.5"
                  title="Restart current session with same language"
                >
                  <RotateCcw className="w-4 h-4" />
                  Restart Session
                </Button>
                <LanguageDropdown
                  selectedLanguage={selectedLanguage}
                  onLanguageChange={changeLanguage}
                  disabled={isThinking || isLoadingConceptSwitch}
                />
              </div>
            </div>
            <KeyConceptsSection
              hideTitle
              compactBottom
              concepts={concepts}
              onConceptClick={handleConceptClickWithAI}
              isLoading={isLoadingConcepts || isMarkingConcept}
              currentConceptTitle={currentConcept}
            />
            <div className="flex gap-3 items-stretch w-full -mt-2">
              <div className={topicStatus != null && updateTopicStatus ? 'w-[80%] min-w-0' : 'flex-1 min-w-0'}>
                <RevisionProgress
                  progress={progress * 100}
                  conceptsReviewed={concepts.filter(c => c.isReviewed).length}
                  totalConcepts={concepts.length}
                />
              </div>
              {topicStatus != null && updateTopicStatus && (
                <div className="w-[20%] flex items-center justify-end gap-2 flex-wrap">
                  {topicStatus === 'Not Started' && (
                    <Button onClick={() => updateTopicStatus('Taught')}>
                      Mark as Taught
                    </Button>
                  )}
                  {(topicStatus === 'Not Started' || topicStatus === 'Taught') && (
                    <Button onClick={() => updateTopicStatus('Revised')}>
                      Mark as Revised
                    </Button>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Chat messages - takes all remaining space */}
      <div className="flex-1 min-h-0 overflow-y-auto border rounded-md mb-4 bg-muted/10 flex flex-col">

        <div className="p-4 space-y-4 flex-1">
          {convertedMessages.map((message, index) => (
            <div key={index}>
              {(message.messageType === 'buttons' || message.messageType === 'mastery_buttons') && message.buttons ? (
                <div className="flex flex-col gap-2">
                  {message.content && (
                    <p className={`text-sm font-medium mb-2 ${message.messageType === 'mastery_buttons'
                      ? 'text-green-700'
                      : 'text-gray-700'
                      }`}>
                      {message.content}
                    </p>
                  )}
                  {message.buttons.map((button, btnIndex) => (
                    <Button
                      key={btnIndex}
                      variant="outline"
                      onClick={() => handleButtonClickLocal(button.text, button.action)}
                      disabled={isThinking || isLoadingConceptSwitch}
                      className={`w-full text-left justify-start ${message.messageType === 'mastery_buttons'
                        ? 'bg-green-50 hover:bg-green-100 text-green-700 border-green-300 font-medium'
                        : ''
                        }`}
                    >
                      {button.text}
                    </Button>
                  ))}
                </div>
              ) : (
                <ChatMessage
                  message={message}
                  setInputMessage={setInputMessage}
                  onSendQuestion={(question) => {
                    setInputMessage(question);
                    handleSendUserMessage(question);
                  }}
                  onButtonClick={handleButtonClickLocal}
                  currentConcept={currentConcept}
                  sessionId={sessionId}
                  originalLanguage={sessionLanguage}
                />
              )}
            </div>
          ))}

          {isThinking && (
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
      </div>

      {/* Input area */}
      {isSessionComplete ? (
        <div className="p-4 border-t bg-background">
          <Button
            onClick={handleRestartSession}
            className="w-full flex items-center justify-center gap-2 py-6 text-lg" // Larger button for emphasis
            variant="secondary"
          >
            <RotateCcw className="w-5 h-5" />
            Restart Session
          </Button>
          <p className="text-sm text-center text-muted-foreground mt-2">
            You have completed this concept. Restart to practice again from the beginning.
          </p>
        </div>
      ) : (
        <ChatInput
          inputMessage={inputMessage}
          setInputMessage={setInputMessage}
          handleSendMessage={handleSendUserMessage}
          isThinking={isThinking || isLoadingConceptSwitch}
          audioRecording={audioRecording}
        />
      )}

      <ConceptSelectionModal
        isOpen={showConceptModal}
        onOpenChange={(open) => {
          if (!open && !sessionStartedRef.current) {
            setShowConceptModal(open);
          } else {
            setShowConceptModal(open);
          }
        }}
        concepts={concepts}
        onSelectConcept={handleConceptSelect}
        currentConceptTitle={currentConcept}
      />

      <ConceptSwitchModal
        isOpen={isLoadingConceptSwitch}
        conceptTitle={switchingToConcept || undefined}
      />

    </div>
  );
};