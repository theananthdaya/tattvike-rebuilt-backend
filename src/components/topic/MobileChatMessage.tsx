
import { useState, useRef, useEffect } from 'react';
import { Bot, User, Languages, Loader2, Globe, Check, Maximize2, Volume2, PauseCircle, StopCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { formatChatTimestamp } from '@/lib/utils/dateUtils';
import { renderMarkdown } from '@/lib/utils/markdownUtils';
import { translateText } from '@/services/revisionApiService';
import type { RevisionResponseImage } from '@/types/revisionApi';
import { ImageZoomModal } from '@/components/revision/ImageZoomModal';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';

// Reusing the Message interface structure locally to avoid circular deps or complex imports
// This matches what AIRevisionChat and useRevisionChat use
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

interface MobileChatMessageProps {
    message: Message;
    onButtonClick: (text: string, action: string) => void;
    isThinking?: boolean;
    currentConcept?: string | null;
    sessionId?: string | null;
    isConceptSwitching?: boolean;
    originalLanguage?: string;
}

export const MobileChatMessage = ({
    message,
    onButtonClick,
    isThinking,
    currentConcept,
    sessionId,
    isConceptSwitching = false,
    originalLanguage = 'English'
}: MobileChatMessageProps) => {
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
        if (language === currentLanguage && translatedContent) return;

        try {
            setIsTranslating(true);
            const response = await translateText(
                message.content,
                language,
                currentConcept || undefined,
                sessionId || undefined
            );

            // Verify that the response allows strictly targeting this update
            if (response.concept && currentConceptRef.current && response.concept !== currentConceptRef.current) {
                console.warn(`[MobileChatMessage] Translation context mismatch: '${response.concept}' !== '${currentConceptRef.current}'. Ignoring.`);
                return;
            }

            // ✅ Session Validation: Ensure the response belongs to the active session
            if (response.session_id && sessionId && response.session_id !== sessionId) {
                console.warn(`[MobileChatMessage] Translation session mismatch: '${response.session_id}' !== '${sessionId}'. Ignoring.`);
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

    const isUser = message.sender === 'user';
    const hasContent = !!message.content;

    // Render logic for different message types
    const renderContent = () => {
        const contentToRender = translatedContent || message.content;

        if (message.messageType === 'transition') {
            return (
                <p className="text-sm font-medium text-green-700 flex items-center justify-center gap-2">
                    <span>🎯</span>
                    {contentToRender}
                </p>
            );
        }

        if (message.messageType === 'mastery_feedback') {
            return (
                <div>
                    <div className="text-sm text-gray-800 font-medium">
                        {renderMarkdown(contentToRender)}
                    </div>
                </div>
            );
        }

        if (message.messageType === 'concept_section' && message.section) {
            return (
                <div className="mb-2">
                    <h3 className="text-sm font-bold text-purple-700 mb-2 flex items-center gap-2">
                        {message.section === 'Concept Name' && '📚'}
                        {message.section === 'Explanation' && '💡'}
                        {message.section === 'Examples' && '✨'}
                        {message.section}
                    </h3>
                    <div className="text-sm text-gray-800">
                        {renderMarkdown(contentToRender)}
                    </div>
                </div>
            );
        }

        if (message.messageType !== 'buttons' && message.messageType !== 'mastery_buttons') {
            return (
                <div className="text-sm">
                    {renderMarkdown(contentToRender)}
                </div>
            );
        }

        return null;
    };

    return (
        <div className="mb-4">
            {/* Message Header */}
            <div className={`flex items-center gap-2 mb-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
                {!isUser ? (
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
                className={`${isUser
                    ? 'bg-blue-600 text-white rounded-2xl p-4 ml-auto w-fit max-w-[85%]'
                    : message.messageType === 'buttons' || message.messageType === 'mastery_buttons'
                        ? 'bg-transparent w-full'
                        : message.messageType === 'transition'
                            ? 'bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-3 shadow-sm border-l-4 border-green-400 text-center w-full'
                            : message.messageType === 'mastery_feedback'
                                ? 'bg-gradient-to-r from-yellow-50 to-amber-50 rounded-2xl p-4 shadow-sm border-l-4 border-yellow-400 w-full'
                                : message.messageType === 'concept_section'
                                    ? 'bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl p-4 shadow-sm border-l-4 border-purple-400 w-full'
                                    : 'bg-white rounded-2xl p-4 shadow-sm border border-gray-100 w-fit max-w-[90%]'
                    } relative group pr-20`}
            >
                {/* Action Buttons - Audio + Translate */}
                {hasContent && (
                    <div className="absolute top-2 right-2 flex items-center gap-1">
                        {/* Audio Button */}
                        <Button
                            variant="ghost"
                            size="icon"
                            title={ttsStatus === 'playing' ? 'Pause audio' : ttsStatus === 'paused' ? 'Resume audio' : 'Listen to message'}
                            className={`h-8 w-8 rounded-full bg-background/50 backdrop-blur-sm shadow-sm ${isUser ? 'text-white hover:text-white hover:bg-white/20' : 'text-muted-foreground hover:text-primary'}`}
                            onClick={handleAudio}
                        >
                            {ttsStatus === 'playing' ? (
                                <PauseCircle className={`h-4 w-4 animate-pulse ${isUser ? 'text-white' : 'text-primary'}`} />
                            ) : ttsStatus === 'paused' ? (
                                <Volume2 className={`h-4 w-4 ${isUser ? 'text-white' : 'text-primary'}`} />
                            ) : (
                                <Volume2 className="h-4 w-4" />
                            )}
                        </Button>

                        {/* Stop button */}
                        {(ttsStatus === 'playing' || ttsStatus === 'paused') && (
                            <Button
                                variant="ghost"
                                size="icon"
                                title="Stop audio"
                                className={`h-8 w-8 rounded-full bg-background/50 backdrop-blur-sm shadow-sm ${isUser ? 'text-white hover:text-white hover:bg-white/20' : 'text-muted-foreground hover:text-destructive'}`}
                                onClick={stop}
                            >
                                <StopCircle className="h-4 w-4" />
                            </Button>
                        )}

                        {/* Translate Button */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className={`h-8 w-8 rounded-full bg-background/50 backdrop-blur-sm shadow-sm ${isUser ? 'text-white hover:text-white hover:bg-white/20' : 'text-muted-foreground hover:text-primary'
                                        }`}
                                >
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
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={handleResetToOriginal}>
                                    <div className="flex items-center justify-between w-full">
                                        <span className="flex items-center gap-2">
                                            <Languages className="h-4 w-4" />
                                            {originalLanguage} (Original)
                                        </span>
                                        {currentLanguage === originalLanguage && <Check className="h-4 w-4" />}
                                    </div>
                                </DropdownMenuItem>
                                {['English', 'Tamil', 'Hindi', 'Malayalam'].filter(lang => lang !== originalLanguage).map(lang => (
                                    <DropdownMenuItem key={lang} onClick={() => handleTranslate(lang)}>
                                        <div className="flex items-center justify-between w-full">
                                            <span>
                                                {lang === 'Tamil' ? 'Tamil (தமிழ்)' :
                                                    lang === 'Hindi' ? 'Hindi (हिंदी)' :
                                                        lang === 'Malayalam' ? 'Malayalam (മലയാളം)' :
                                                            lang}
                                            </span>
                                            {currentLanguage === lang && <Check className="h-4 w-4" />}
                                        </div>
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                )}

                {/* Content Render */}
                {renderContent()}

                {/* Image Attachments */}
                {Array.isArray(message.images) && message.images.length > 0 && (
                    <div className="mt-3 space-y-3">
                        {message.images.map((img: RevisionResponseImage, idx: number) => (
                            <div key={idx} className="flex flex-col items-center gap-2">
                                <div
                                    className="w-full rounded-xl shadow-sm relative group cursor-pointer overflow-hidden"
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
                                        className="w-full transition-transform group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                                        <Maximize2 className="h-8 w-8 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
                                    </div>
                                </div>
                                {img.caption && (
                                    <p className="text-xs text-gray-500 italic text-center">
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

                {/* Action Buttons */}
                {message.buttons && message.buttons.length > 0 && (
                    <div className="space-y-2 mt-2">
                        {message.content && (message.messageType === 'buttons' || message.messageType === 'mastery_buttons') && (
                            <p className="text-sm text-gray-700 mb-3 font-medium">{translatedContent || message.content}</p>
                        )}
                        {message.buttons.map((button, btnIndex) => {
                            const isNextConceptButton = button.action === 'next_concept';
                            const isLoadingThisButton = isConceptSwitching && isNextConceptButton;

                            return (
                                <button
                                    key={btnIndex}
                                    onClick={() => onButtonClick(button.text, button.action)}
                                    disabled={isThinking || isLoadingThisButton}
                                    className={`flex items-center justify-center gap-2 w-full text-sm p-3 rounded-lg transition-colors border disabled:opacity-50 disabled:cursor-not-allowed ${message.messageType === 'mastery_buttons'
                                        ? 'text-green-700 bg-green-50 hover:bg-green-100 border-green-300 font-medium'
                                        : 'text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 border-blue-200'
                                        }`}
                                >
                                    {isLoadingThisButton && (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    )}
                                    {isLoadingThisButton ? 'Loading Next Concept...' : button.text}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Message Timestamp */}
            {message.messageType !== 'buttons' && (
                <div className={`text-xs text-gray-500 mt-2 ${isUser ? 'text-right mr-8' : ''}`}>
                    {formatChatTimestamp(message.timestamp)}
                </div>
            )}
        </div>
    );
};
