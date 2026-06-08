import React from 'react';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';

interface AIProcessingDialogProps {
  open: boolean;
  type: 'extraction' | 'preload';
}

export function AIProcessingDialog({ open, type }: AIProcessingDialogProps) {
  const config = {
    extraction: {
      title: 'Extracting Content from Textbook',
      description: 'Our AI is analyzing your textbook and extracting topics, concepts, and learning materials.',
      steps: [
        'Analyzing PDF structure',
        'Detecting topic boundaries',
        'Extracting content and concepts',
        'Generating AI explanations'
      ]
    },
    preload: {
      title: 'Generating Preloaded Content',
      description: 'Creating comprehensive learning materials for all extracted topics.',
      steps: [
        'Processing topic content',
        'Generating explanations',
        'Creating examples',
        'Preparing assessment questions'
      ]
    }
  };

  const { title, description, steps } = config[type];

  return (
    <Dialog open={open}>
      <DialogContent className="max-w-md [&>button]:hidden">
        <div className="flex flex-col items-center justify-center py-6 space-y-6">
          {/* Animated Loading Icon */}
          <div className="relative">
            <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
            <Loader2 className="w-8 h-8 text-primary absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
          </div>

          {/* Title and Description */}
          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold text-gray-900">
              {title}
            </h3>
            <p className="text-sm text-gray-600">
              {description}
            </p>
          </div>

          {/* Processing Steps */}
          <div className="w-full space-y-2">
            {steps.map((step, index) => (
              <div key={index} className="flex items-center gap-2 text-sm text-gray-600">
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" 
                     style={{ animationDelay: `${index * 0.2}s` }}></div>
                <span>{step}</span>
              </div>
            ))}
          </div>

          {/* Additional Message */}
          <p className="text-xs text-gray-500 text-center px-4">
            Please don't close this window. You'll be notified when the process is complete.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
