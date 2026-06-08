import React from 'react';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';

interface ConceptSwitchModalProps {
  isOpen: boolean;
  conceptTitle?: string;
}

export const ConceptSwitchModal: React.FC<ConceptSwitchModalProps> = ({
  isOpen,
  conceptTitle
}) => {
  return (
    <Dialog open={isOpen}>
      <DialogContent className="max-w-md [&>button]:hidden">
        <div className="flex flex-col items-center justify-center py-6 space-y-4">
          {/* Spinning loader */}
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>

          {/* Loading text */}
          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold">
              Switching Concept
            </h3>
            {conceptTitle && (
              <p className="text-sm text-muted-foreground">
                Loading: <span className="font-medium">{conceptTitle}</span>
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Please wait while we prepare your next lesson...
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};