import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info, Loader2 } from 'lucide-react';

export interface AIRegenerationOptions {
  predefinedPrompt?: string;
  customPrompt?: string;
  relatedContentLinks?: string;
}

interface AIRegenerationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRegenerate: (options: AIRegenerationOptions) => void;
  isRegenerating?: boolean;
  type: 'explanation' | 'example' | 'assessment';
  conceptTitle: string;
  currentContent?: string | string[]; // Current explanation, examples, or assessment questions
  isCreating?: boolean; // If true, shows "Generate" instead of "Regenerate"
}

const PREDEFINED_PROMPTS_REGENERATE = {
  explanation: [
    { value: 'more_detailed', label: 'More Detailed' },
    { value: 'less_detailed', label: 'Less Detailed' },
    { value: 'include_examples', label: 'Include Examples' },
    { value: 'simplify', label: 'Simplify for Beginners' },
    { value: 'add_context', label: 'Add Context from Related Concepts' },
  ],
  example: [
    { value: 'simpler', label: 'Make Examples Simpler' },
    { value: 'more_detailed', label: 'More Detailed Examples' },
    { value: 'practical', label: 'Focus on Practical Applications' },
    { value: 'real_world', label: 'Add Real-World Context' },
    { value: 'different_approach', label: 'Different Approach' },
  ],
  assessment: [
    { value: 'easier', label: 'Make Questions Easier' },
    { value: 'harder', label: 'Make Questions Harder' },
    { value: 'practical', label: 'Focus on Practical Applications' },
    { value: 'conceptual', label: 'Focus on Conceptual Understanding' },
    { value: 'different_format', label: 'Different Question Format' },
  ],
};

const PREDEFINED_PROMPTS_CREATE = {
  explanation: [
    { value: 'basic', label: 'Basic Explanation' },
    { value: 'detailed', label: 'Detailed Explanation' },
    { value: 'beginner_friendly', label: 'Beginner-Friendly' },
    { value: 'with_examples', label: 'Include Examples in Explanation' },
    { value: 'comprehensive', label: 'Comprehensive Explanation' },
  ],
  example: [
    { value: 'simple', label: 'Simple Example' },
    { value: 'detailed', label: 'Detailed Example' },
    { value: 'practical', label: 'Practical Application Example' },
    { value: 'real_world', label: 'Real-World Example' },
    { value: 'step_by_step', label: 'Step-by-Step Example' },
  ],
  assessment: [
    { value: 'basic', label: 'Basic Question' },
    { value: 'moderate', label: 'Moderate Difficulty' },
    { value: 'challenging', label: 'Challenging Question' },
    { value: 'practical', label: 'Practical Application Question' },
    { value: 'conceptual', label: 'Conceptual Understanding Question' },
  ],
};

export function AIRegenerationDialog({
  open,
  onOpenChange,
  onRegenerate,
  isRegenerating = false,
  type,
  conceptTitle,
  currentContent,
  isCreating = false,
}: AIRegenerationDialogProps) {
  const [predefinedPrompt, setPredefinedPrompt] = useState<string>('none');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [relatedContentLinks, setRelatedContentLinks] = useState<string>('');

  const handleSubmit = () => {
    onRegenerate({
      predefinedPrompt: predefinedPrompt && predefinedPrompt !== 'none' ? predefinedPrompt : undefined,
      customPrompt: customPrompt.trim() || undefined,
      relatedContentLinks: relatedContentLinks.trim() || undefined,
    });
  };

  const handleClose = () => {
    if (!isRegenerating) {
      setPredefinedPrompt('none');
      setCustomPrompt('');
      setRelatedContentLinks('');
      onOpenChange(false);
    }
  };

  const prompts = isCreating ? PREDEFINED_PROMPTS_CREATE[type] : PREDEFINED_PROMPTS_REGENERATE[type];

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] grid-rows-[auto_1fr_auto] overflow-hidden">
        <DialogHeader>
          <DialogTitle>
            {isCreating ? 'Generate' : 'Regenerate'} {type === 'explanation' ? 'Explanation' : type === 'example' ? 'Examples' : 'Assessment'} for "{conceptTitle}"
          </DialogTitle>
          <DialogDescription>
            Customize the prompt to {isCreating ? 'generate' : 'regenerate'} the {type === 'explanation' ? 'AI explanation' : type === 'example' ? 'AI examples' : 'AI assessment questions'}.
            You can use predefined options, add custom instructions, or include links to related content.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2 overflow-y-auto min-h-0 pr-1">
          {/* Predefined Prompt Options */}
          <div className="space-y-2">
            <Label htmlFor="predefined-prompt">
              Predefined Prompt (Optional)
            </Label>
            <Select
              value={predefinedPrompt || 'none'}
              onValueChange={setPredefinedPrompt}
            >
              <SelectTrigger id="predefined-prompt">
                <SelectValue placeholder="Select a predefined prompt option" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {prompts.map((prompt) => (
                  <SelectItem key={prompt.value} value={prompt.value}>
                    {prompt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Custom Prompt */}
          <div className="space-y-2">
            <Label htmlFor="custom-prompt">
              Custom Prompt (Optional)
            </Label>
            <Textarea
              id="custom-prompt"
              placeholder={`Enter custom instructions for ${type === 'explanation' ? 'explanation' : type === 'example' ? 'examples' : 'assessment'} generation...`}
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              rows={4}
              disabled={isRegenerating}
            />
            <p className="text-xs text-gray-500">
              Add any specific instructions or requirements for the {type === 'explanation' ? 'explanation' : type === 'example' ? 'examples' : 'assessment'}.
            </p>
          </div>

          {/* Related Content Links */}
          <div className="space-y-2">
            <Label htmlFor="related-links">
              Related Content Links (Optional)
            </Label>
            <Textarea
              id="related-links"
              placeholder="Paste URLs or internal content references (e.g., Topic/Concept names as deep links)..."
              value={relatedContentLinks}
              onChange={(e) => setRelatedContentLinks(e.target.value)}
              rows={2}
              disabled={isRegenerating}
            />
            <p className="text-xs text-gray-500">
              Include external URLs or internal content references. Internal references should be Topic/Concept names (will be converted to deep links).
            </p>
          </div>

          {/* Info Alert */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription className="text-sm">
              <strong>Note:</strong> The AI service will combine the predefined prompt, custom instructions, and related content to {isCreating ? 'generate' : 'regenerate'} the {type === 'explanation' ? 'explanation' : type === 'example' ? 'examples' : 'assessment questions'}.
              {type === 'explanation' && ' The explanation will be stored in the AI service and fetched using the concept ID.'}
              {type === 'example' && ' The examples will be stored in the AI service and fetched using the concept ID.'}
              {type === 'assessment' && ' The assessment questions will be stored in the AI service and fetched using the concept ID.'}
            </AlertDescription>
          </Alert>

          {/* Current Content Preview (if available) */}
          {currentContent && (
            <div className="space-y-2">
              <Label>Current {type === 'explanation' ? 'Explanation' : type === 'example' ? 'Examples' : 'Assessment'}</Label>
              <div className="p-3 bg-gray-50 rounded-md text-sm text-gray-700 max-h-32 overflow-y-auto">
                {type === 'explanation' ? (
                  <p>{currentContent as string}</p>
                ) : (
                  <ul className="list-disc list-inside space-y-1">
                    {Array.isArray(currentContent) ? (
                      currentContent.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))
                    ) : (
                      <li>{currentContent as string}</li>
                    )}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isRegenerating}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isRegenerating || ((!predefinedPrompt || predefinedPrompt === 'none') && !customPrompt.trim())}
          >
            {isRegenerating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {isCreating ? 'Generating...' : 'Regenerating...'}
              </>
            ) : (
              isCreating ? 'Generate' : 'Regenerate'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

