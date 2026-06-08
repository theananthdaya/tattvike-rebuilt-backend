import React, { useState } from 'react';
import { Mic, Square, Loader2 } from 'lucide-react';
import { Button } from './button';
import { cn } from '@/lib/utils';
import { LanguageSelector } from './language-selector';
import { UseWebSocketAudioRecordingReturn } from '@/hooks/useWebSocketAudioRecording';

interface WebSocketVoiceInputProps {
    audioRecording: UseWebSocketAudioRecordingReturn;
    onTranscriptConfirmed?: (text: string) => void;
    className?: string;
    size?: 'sm' | 'md' | 'lg';
    variant?: 'default' | 'outline' | 'ghost';
    disabled?: boolean;
    showLanguageSelector?: boolean;
    showStatus?: boolean;
}

/**
 * WebSocket-based voice input button
 * Records audio, streams to backend via WebSocket, and displays editable transcription
 */
export const WebSocketVoiceInput: React.FC<WebSocketVoiceInputProps> = ({
    audioRecording,
    onTranscriptConfirmed,
    className,
    size = 'md',
    variant = 'ghost',
    disabled = false,
    showLanguageSelector = true,
    showStatus = true
}) => {
    const [selectedLanguage, setSelectedLanguage] = useState('en-US');
    const { state, startRecording, stopRecording, cancelRecording, clearTranscript } = audioRecording;

    // Automatically send transcript to parent when ready
    React.useEffect(() => {
        if (state.transcript && !state.isRecording && !state.isProcessing) {
            if (onTranscriptConfirmed) {
                onTranscriptConfirmed(state.transcript);
            }
            clearTranscript();
        }
    }, [state.transcript, state.isRecording, state.isProcessing, onTranscriptConfirmed, clearTranscript]);

    const handleVoiceInput = () => {
        if (state.isRecording) {
            stopRecording();
        } else {
            startRecording(selectedLanguage);
        }
    };

    const sizeClasses = {
        sm: 'w-8 h-8',
        md: 'w-10 h-10',
        lg: 'w-12 h-12'
    };

    const iconSizes = {
        sm: 'w-4 h-4',
        md: 'w-5 h-5',
        lg: 'w-6 h-6'
    };

    const isDisabled = disabled || state.isProcessing;

    return (
        <div className="flex flex-col gap-2">
            {/* Language selector - shown when not recording */}
            {showLanguageSelector && !state.isRecording && !state.transcript && (
                <div className="mb-2">
                    <LanguageSelector
                        selectedLanguage={selectedLanguage}
                        onLanguageChange={setSelectedLanguage}
                        className="w-full text-xs"
                        compact
                    />
                </div>
            )}

            {/* Voice input button */}
            <Button
                type="button"
                variant={variant}
                size="icon"
                className={cn(
                    sizeClasses[size],
                    'relative transition-all duration-200',
                    state.isRecording && 'animate-pulse bg-red-500 hover:bg-red-600 shadow-lg scale-110',
                    state.isProcessing && 'bg-blue-100 hover:bg-blue-200 border-blue-300 shadow-inner scale-105',
                    isDisabled && 'opacity-50 cursor-not-allowed',
                    className
                )}
                onClick={handleVoiceInput}
                disabled={isDisabled}
                aria-label={state.isProcessing ? 'Processing speech...' : state.isRecording ? 'Stop recording' : 'Start recording'}
            >
                {state.isProcessing ? (
                    <div className="relative">
                        <Loader2 className={cn(iconSizes[size], 'animate-spin text-blue-600')} />
                        {/* Processing indicator */}
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-400 rounded-full animate-pulse" />
                    </div>
                ) : state.isRecording ? (
                    <div className="relative">
                        <Square className={cn(iconSizes[size], 'text-white fill-white')} />
                        {/* Pulsing indicator */}
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-400 rounded-full animate-ping" />
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full" />
                    </div>
                ) : (
                    <Mic className={cn(iconSizes[size])} />
                )}
            </Button>

            {/* Status indicators - only shown if showStatus is true */}
            {showStatus && (
                <>
                    {/* Recording status */}
                    {state.isRecording && (
                        <div className="flex items-center justify-center gap-2 text-sm text-red-600 font-medium animate-in fade-in">
                            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                            <span>Listening...</span>
                            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                        </div>
                    )}

                    {/* Processing status */}
                    {state.isProcessing && (
                        <div className="flex items-center justify-center gap-2 text-sm text-blue-600 font-medium animate-in fade-in">
                            <Loader2 className="w-3 h-3 animate-spin" />
                            <span>Processing your speech...</span>
                        </div>
                    )}

                    {/* Error message */}
                    {state.error && (
                        <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded px-2 py-1 animate-in fade-in">
                            {state.error}
                        </div>
                    )}

                    {/* Sound wave animation while recording */}
                    {state.isRecording && (
                        <div className="flex items-center justify-center gap-1 h-8 animate-in fade-in">
                            {[...Array(5)].map((_, i) => (
                                <div
                                    key={i}
                                    className="w-1 bg-red-500 rounded-full animate-bounce"
                                    style={{
                                        height: `${Math.random() * 16 + 8}px`,
                                        animationDelay: `${i * 0.1}s`,
                                        animationDuration: '0.6s'
                                    }}
                                />
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};
