import React from 'react';
import { MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useChatOverlay } from '@/contexts/ChatOverlayContext';
import { cn } from '@/lib/utils';

/**
 * FloatingChatButton Component
 * Floating action button for mobile to open chat overlay
 * Positioned bottom-right, above bottom navigation
 */
export const FloatingChatButton: React.FC = () => {
  const { openChat } = useChatOverlay();

  return (
    <Button
      onClick={openChat}
      className={cn(
        "fixed bottom-24 right-4 z-50 w-14 h-14 rounded-full shadow-lg",
        "bg-primary hover:bg-primary/90 text-primary-foreground",
        "flex items-center justify-center p-0",
        "animate-in fade-in-0 slide-in-from-bottom-4 duration-300"
      )}
      aria-label="Open Chat Assistant"
      title="Open Chat Assistant"
    >
      <MessageSquare className="h-6 w-6" />
    </Button>
  );
};


