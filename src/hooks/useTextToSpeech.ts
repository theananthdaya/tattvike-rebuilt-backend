import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Strip markdown syntax and HTML tags so TTS reads clean plain text.
 */
function stripMarkdown(text: string): string {
    return text
        // Remove HTML tags
        .replace(/<[^>]*>/g, '')
        // Remove images ![alt](url)
        .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
        // Remove links [text](url) -> text
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        // Remove bold/italic ***text*** or **text** or *text* or ___text___ etc.
        .replace(/(\*{1,3}|_{1,3})([^*_]+)\1/g, '$2')
        // Remove inline code `code`
        .replace(/`([^`]+)`/g, '$1')
        // Remove code blocks ```...```
        .replace(/```[\s\S]*?```/g, '')
        // Remove headings # ## etc.
        .replace(/^#{1,6}\s+/gm, '')
        // Remove horizontal rules
        .replace(/^[-*_]{3,}\s*$/gm, '')
        // Remove blockquote markers
        .replace(/^>\s+/gm, '')
        // Remove list markers
        .replace(/^[\s]*[-*+]\s+/gm, '')
        .replace(/^[\s]*\d+\.\s+/gm, '')
        // Collapse excessive whitespace
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

export type TTSStatus = 'idle' | 'playing' | 'paused';

interface UseTextToSpeechReturn {
    status: TTSStatus;
    speak: (text: string, language?: string) => void;
    pause: () => void;
    resume: () => void;
    stop: () => void;
    isSupported: boolean;
}

// Map backend language names to browser TTS language codes
const LANGUAGE_CODE_MAP: Record<string, string> = {
    'English': 'en-US',
    'Tamil': 'ta-IN',
    'Hindi': 'hi-IN',
    'Telugu': 'te-IN',
    'Bengali': 'bn-IN',
    'Kannada': 'kn-IN',
    'Malayalam': 'ml-IN',
    'Marathi': 'mr-IN',
};

export function useTextToSpeech(): UseTextToSpeechReturn {
    const [status, setStatus] = useState<TTSStatus>('idle');
    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
    const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

    // Clean up when component unmounts
    useEffect(() => {
        return () => {
            if (isSupported) {
                window.speechSynthesis.cancel();
            }
        };
    }, [isSupported]);

    const stop = useCallback(() => {
        if (isSupported) {
            window.speechSynthesis.cancel();
            setStatus('idle');
        }
    }, [isSupported]);

    const speak = useCallback(
        (text: string, language?: string) => {
            if (!isSupported) return;

            // Stop any existing speech
            window.speechSynthesis.cancel();

            const cleanText = stripMarkdown(text);
            if (!cleanText) return;

            const utterance = new SpeechSynthesisUtterance(cleanText);
            utterance.rate = 0.95;
            utterance.pitch = 1;
            utterance.volume = 1;

            // ✅ Set language based on parameter or default to English
            const languageCode = language ? LANGUAGE_CODE_MAP[language] || 'en-US' : 'en-US';
            utterance.lang = languageCode;

            // Optional: Try to find a specific voice for the language
            const voices = window.speechSynthesis.getVoices();
            const targetVoice = voices.find(voice => voice.lang.startsWith(languageCode));
            if (targetVoice) {
                utterance.voice = targetVoice;
            }

            utterance.onstart = () => setStatus('playing');
            utterance.onend = () => setStatus('idle');
            utterance.onerror = () => setStatus('idle');
            utterance.onpause = () => setStatus('paused');
            utterance.onresume = () => setStatus('playing');

            utteranceRef.current = utterance;
            window.speechSynthesis.speak(utterance);
            setStatus('playing');
        },
        [isSupported]
    );

    const pause = useCallback(() => {
        if (isSupported && window.speechSynthesis.speaking) {
            window.speechSynthesis.pause();
            setStatus('paused');
        }
    }, [isSupported]);

    const resume = useCallback(() => {
        if (isSupported && window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
            setStatus('playing');
        }
    }, [isSupported]);

    return { status, speak, pause, resume, stop, isSupported };
}
