import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { GeneralChatPage } from '@/pages/student/GeneralChatPage';
import { MobileGeneralChatPage } from '@/pages/student/MobileGeneralChatPage';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

interface ChatOverlayProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * ChatOverlay Component
 * Full-screen overlay for the Guided AI Chat feature
 * Covers entire screen including sidebar
 * Desktop: Slides in from right, sidebar + chat layout
 * Mobile: Slides up from bottom, distinct mobile UI (thread list + chat view)
 */
export const ChatOverlay: React.FC<ChatOverlayProps> = ({ open, onOpenChange }) => {
  const { isMobile } = useResponsiveLayout();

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

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100]">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 animate-in fade-in-0 duration-300"
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />

      {/* Chat Panel */}
      <div
        className={cn(
          "fixed inset-0 bg-background flex",
          isMobile
            ? "animate-in slide-in-from-bottom duration-300"
            : "animate-in slide-in-from-right duration-300"
        )}
      >
        {/* Close Button - Desktop only; mobile uses header X */}
        {!isMobile && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 z-10"
            onClick={() => onOpenChange(false)}
            aria-label="Close chat"
          >
            <X className="h-5 w-5" />
        </Button>
        )}

        {/* Chat Content */}
        <div className="flex-1 overflow-hidden h-full">
          {isMobile ? <MobileGeneralChatPage /> : <GeneralChatPage />}
        </div>
      </div>
    </div>
  );
};

