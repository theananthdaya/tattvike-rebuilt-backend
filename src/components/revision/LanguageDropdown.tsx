import React, { useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Globe, AlertTriangle } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export interface LanguageDropdownProps {
  selectedLanguage: string;
  onLanguageChange: (language: string) => void;
  disabled?: boolean;
  triggerClassName?: string;
}

export const LanguageDropdown = ({
  selectedLanguage,
  onLanguageChange,
  disabled = false,
  triggerClassName
}: LanguageDropdownProps) => {
  const [showWarning, setShowWarning] = useState(false);
  const [pendingLanguage, setPendingLanguage] = useState<string | null>(null);

  const languages = [
    { value: 'English', label: 'English', nativeLabel: 'English' },
    { value: 'Tamil', label: 'Tamil', nativeLabel: 'தமிழ்' }
  ];

  const handleLanguageSelect = (newLanguage: string) => {
    if (newLanguage === selectedLanguage) {
      return;
    }

    // Show warning dialog
    setPendingLanguage(newLanguage);
    setShowWarning(true);
  };

  const handleConfirmChange = () => {
    if (pendingLanguage) {
      onLanguageChange(pendingLanguage);
    }
    setShowWarning(false);
    setPendingLanguage(null);
  };

  const handleCancelChange = () => {
    setShowWarning(false);
    setPendingLanguage(null);
  };

  const selectedLanguageLabel = languages.find(lang => lang.value === selectedLanguage)?.nativeLabel || selectedLanguage;
  const pendingLanguageLabel = languages.find(lang => lang.value === pendingLanguage)?.nativeLabel || pendingLanguage;

  return (
    <>
      <div className="flex items-center gap-2">
        <Globe className="w-4 h-4 text-muted-foreground" />
        <Select
          value={selectedLanguage}
          onValueChange={handleLanguageSelect}
          disabled={disabled}
        >
          <SelectTrigger className={triggerClassName || "w-32 h-8 text-sm"}>
            <SelectValue placeholder="Language">
              {languages.find(lang => lang.value === selectedLanguage)?.label || selectedLanguage}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {languages.map((lang) => (
              <SelectItem key={lang.value} value={lang.value}>
                <span className="flex items-center gap-2">
                  <span>{lang.label}</span>
                  <span className="text-muted-foreground text-xs">
                    {lang.nativeLabel}
                  </span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <AlertDialog open={showWarning} onOpenChange={setShowWarning}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Change Language?
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>
                Changing the language from <strong>{selectedLanguageLabel}</strong> to <strong>{pendingLanguageLabel}</strong> will:
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Clear your current chat session</li>
                <li>Reset all conversation history</li>
                <li>Remove your current progress state</li>
              </ul>
              <p className="text-sm font-medium mt-3">
                Are you sure you want to continue?
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelChange}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmChange}>
              Change Language
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};