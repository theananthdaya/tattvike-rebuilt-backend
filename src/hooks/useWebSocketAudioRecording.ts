import { useState, useCallback, useRef } from 'react';
import { toast } from 'sonner';

export interface AudioRecordingState {
    isRecording: boolean;
    isProcessing: boolean;
    transcript: string;
    confidence: number;
    wasCorrected: boolean;
    error: string | null;
}

export interface UseWebSocketAudioRecordingProps {
    websocket: WebSocket | null;
    onTranscriptReceived?: (transcript: string) => void;
}

export interface UseWebSocketAudioRecordingReturn {
    state: AudioRecordingState;
    startRecording: (language?: string) => Promise<void>;
    stopRecording: () => void;
    cancelRecording: () => void;
    confirmTranscript: (editedText: string) => void;
    clearTranscript: () => void;
    handleTranscriptionResult: (data: { text: string; confidence?: number; was_corrected?: boolean }) => void;
    handleAudioStatus: (data: { status: string; message?: string }) => void;
    handleError: (message: string) => void;
}

/**
 * Hook for managing WebSocket-based audio recording and transcription
 * Handles the complete flow: recording → streaming → transcription → editing → confirmation
 */
export function useWebSocketAudioRecording({
    websocket,
    onTranscriptReceived
}: UseWebSocketAudioRecordingProps): UseWebSocketAudioRecordingReturn {
    const [state, setState] = useState<AudioRecordingState>({
        isRecording: false,
        isProcessing: false,
        transcript: '',
        confidence: 0,
        wasCorrected: false,
        error: null
    });

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    /**
     * Start recording audio and streaming to WebSocket
     */
    const startRecording = useCallback(async (language: string = 'en-US') => {
        console.log('[AudioRecording] startRecording called', {
            hasWebSocket: !!websocket,
            readyState: websocket?.readyState,
            readyStateText: websocket ? ['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED'][websocket.readyState] : 'NO_WEBSOCKET'
        });

        if (!websocket) {
            console.error('[AudioRecording] No WebSocket available');
            toast.error('Please send a text message first to establish connection');
            return;
        }

        if (websocket.readyState !== WebSocket.OPEN) {
            console.error('[AudioRecording] WebSocket not open, state:', websocket.readyState);
            toast.error('Connection not ready. Please wait a moment and try again.');
            return;
        }

        try {
            // Request microphone access
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    sampleRate: 48000,
                    channelCount: 1,
                    echoCancellation: true,
                    noiseSuppression: true
                }
            });

            streamRef.current = stream;

            // Create MediaRecorder with WebM Opus format
            const mimeType = 'audio/webm;codecs=opus';
            if (!MediaRecorder.isTypeSupported(mimeType)) {
                throw new Error('WebM Opus format not supported');
            }

            const mediaRecorder = new MediaRecorder(stream, {
                mimeType,
                audioBitsPerSecond: 128000
            });

            mediaRecorderRef.current = mediaRecorder;

            // Handle audio data chunks
            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0 && websocket.readyState === WebSocket.OPEN) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        const base64 = (reader.result as string).split(',')[1];

                        // Send audio chunk to server
                        websocket.send(JSON.stringify({
                            type: 'audio_chunk',
                            data: base64
                        }));
                    };
                    reader.readAsDataURL(event.data);
                }
            };

            mediaRecorder.onerror = (event) => {
                console.error('[AudioRecording] MediaRecorder error:', event);
                setState(prev => ({
                    ...prev,
                    isRecording: false,
                    error: 'Recording error occurred'
                }));
                toast.error('Recording error occurred');
            };

            // Notify server that recording is starting
            websocket.send(JSON.stringify({
                type: 'audio_start',
                language
            }));

            // Start recording with 250ms chunks
            mediaRecorder.start(250);

            setState(prev => ({
                ...prev,
                isRecording: true,
                isProcessing: false,
                transcript: '',
                error: null
            }));

            console.log('[AudioRecording] Started recording with language:', language);
        } catch (error) {
            console.error('[AudioRecording] Failed to start recording:', error);

            if (error instanceof Error) {
                if (error.name === 'NotAllowedError') {
                    toast.error('Microphone access denied. Please allow microphone permissions.');
                } else if (error.name === 'NotFoundError') {
                    toast.error('No microphone found. Please connect a microphone.');
                } else {
                    toast.error(error.message);
                }
            }

            setState(prev => ({
                ...prev,
                error: error instanceof Error ? error.message : 'Failed to start recording'
            }));
        }
    }, [websocket]);

    /**
     * Stop recording and request transcription
     */
    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }

        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }

        if (websocket && websocket.readyState === WebSocket.OPEN) {
            websocket.send(JSON.stringify({
                type: 'audio_end'
            }));
        }

        setState(prev => ({
            ...prev,
            isRecording: false,
            isProcessing: true
        }));

        console.log('[AudioRecording] Stopped recording, waiting for transcription...');
    }, [websocket]);

    /**
     * Cancel recording without requesting transcription
     */
    const cancelRecording = useCallback(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }

        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }

        if (websocket && websocket.readyState === WebSocket.OPEN) {
            websocket.send(JSON.stringify({
                type: 'audio_cancel'
            }));
        }

        setState({
            isRecording: false,
            isProcessing: false,
            transcript: '',
            confidence: 0,
            wasCorrected: false,
            error: null
        });

        console.log('[AudioRecording] Cancelled recording');
    }, [websocket]);

    /**
     * Confirm the transcription (possibly edited by user) and send as message
     */
    const confirmTranscript = useCallback((editedText: string) => {
        if (!editedText.trim()) {
            toast.error('Cannot send empty message');
            return;
        }

        if (websocket && websocket.readyState === WebSocket.OPEN) {
            websocket.send(JSON.stringify({
                type: 'transcription_confirmed',
                content: editedText
            }));
        }

        // Notify parent component
        if (onTranscriptReceived) {
            onTranscriptReceived(editedText);
        }

        // Clear transcript after confirmation
        setState({
            isRecording: false,
            isProcessing: false,
            transcript: '',
            confidence: 0,
            wasCorrected: false,
            error: null
        });

        console.log('[AudioRecording] Confirmed transcript:', editedText);
    }, [websocket, onTranscriptReceived]);

    /**
     * Clear the current transcript
     */
    const clearTranscript = useCallback(() => {
        setState(prev => ({
            ...prev,
            transcript: '',
            confidence: 0,
            wasCorrected: false,
            error: null,
            isProcessing: false
        }));
    }, []);

    /**
     * Handle transcription result from WebSocket
     * This should be called from the parent component when a transcription message is received
     */
    const handleTranscriptionResult = useCallback((data: {
        text: string;
        confidence?: number;
        was_corrected?: boolean;
    }) => {
        setState(prev => ({
            ...prev,
            isProcessing: false,
            transcript: data.text,
            confidence: data.confidence || 0,
            wasCorrected: data.was_corrected || false
        }));

        console.log('[AudioRecording] Received transcription:', data);
    }, []);

    /**
     * Handle audio status updates from WebSocket
     */
    const handleAudioStatus = useCallback((data: {
        status: string;
        message?: string;
    }) => {
        console.log('[AudioRecording] Status update:', data);

        if (data.status === 'transcribing') {
            setState(prev => ({
                ...prev,
                isProcessing: true
            }));
        }
    }, []);

    /**
     * Handle errors from WebSocket
     */
    const handleError = useCallback((errorMessage: string) => {
        setState(prev => ({
            ...prev,
            isRecording: false,
            isProcessing: false,
            error: errorMessage
        }));
        toast.error(errorMessage);
    }, []);

    return {
        state,
        startRecording,
        stopRecording,
        cancelRecording,
        confirmTranscript,
        clearTranscript,
        // Expose these for parent to call when WebSocket messages arrive
        handleTranscriptionResult,
        handleAudioStatus,
        handleError
    };
}
