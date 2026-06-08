import React from 'react';
import { Globe } from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from './select';

export interface Language {
    code: string;
    name: string;
    nativeName: string;
}

export const SUPPORTED_LANGUAGES: Language[] = [
    { code: 'en-US', name: 'English', nativeName: 'English' },
    { code: 'hi-IN', name: 'Hindi', nativeName: 'हिन्दी' },
    { code: 'ta-IN', name: 'Tamil', nativeName: 'தமிழ்' },
    { code: 'te-IN', name: 'Telugu', nativeName: 'తెలుగు' },
    { code: 'kn-IN', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
    { code: 'ml-IN', name: 'Malayalam', nativeName: 'മലയാളം' },
    { code: 'mr-IN', name: 'Marathi', nativeName: 'मराठी' },
    { code: 'bn-IN', name: 'Bengali', nativeName: 'বাংলা' },
    { code: 'gu-IN', name: 'Gujarati', nativeName: 'ગુજરાતી' },
    { code: 'pa-IN', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
];

interface LanguageSelectorProps {
    selectedLanguage: string;
    onLanguageChange: (languageCode: string) => void;
    className?: string;
    compact?: boolean;
}

/**
 * Language selector for voice input
 * Supports multiple Indian languages for speech-to-text
 */
export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
    selectedLanguage,
    onLanguageChange,
    className,
    compact = false
}) => {
    const selectedLang = SUPPORTED_LANGUAGES.find(lang => lang.code === selectedLanguage);

    return (
        <Select value={selectedLanguage} onValueChange={onLanguageChange}>
            <SelectTrigger className={className}>
                <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-gray-500" />
                    <SelectValue>
                        {compact
                            ? selectedLang?.nativeName
                            : `${selectedLang?.name} (${selectedLang?.nativeName})`
                        }
                    </SelectValue>
                </div>
            </SelectTrigger>
            <SelectContent>
                {SUPPORTED_LANGUAGES.map((language) => (
                    <SelectItem key={language.code} value={language.code}>
                        <div className="flex items-center justify-between w-full gap-3">
                            <span className="font-medium">{language.name}</span>
                            <span className="text-sm text-gray-500">{language.nativeName}</span>
                        </div>
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
};
