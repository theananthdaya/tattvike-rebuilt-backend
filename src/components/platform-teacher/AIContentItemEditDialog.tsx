import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UIConceptAIExplanation, UIConceptAIExample, UIConceptAIAssessmentQuestion } from '@/lib/types/uiModels';
import { AIRegenerationDialog, AIRegenerationOptions } from './AIRegenerationDialog';
import { Loader2, Sparkles } from 'lucide-react';

interface AIContentItemEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: 'explanation' | 'example' | 'assessment';
  item: UIConceptAIExplanation | UIConceptAIExample | UIConceptAIAssessmentQuestion | null;
  isCreating: boolean;
  onSave: (item: UIConceptAIExplanation | UIConceptAIExample | UIConceptAIAssessmentQuestion) => void;
  onGenerateWithAI?: (options: AIRegenerationOptions) => Promise<void>;
  isGenerating?: boolean;
  conceptTitle?: string;
}

export function AIContentItemEditDialog({
  open,
  onOpenChange,
  type,
  item,
  isCreating,
  onSave,
  onGenerateWithAI,
  isGenerating = false,
  conceptTitle = 'Concept'
}: AIContentItemEditDialogProps) {
  const [text, setText] = useState('');
  const [explanation, setExplanation] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [regenerationDialogOpen, setRegenerationDialogOpen] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  useEffect(() => {
    if (item) {
      setText(item.text);
      setImages(item.images || []);
      if (type === 'assessment' && 'explanation' in item) {
        setExplanation(item.explanation);
      }
    } else {
      // Reset for new item
      setText('');
      setExplanation('');
      setImages([]);
    }
  }, [item, type, open]);

  const handleSave = () => {
    if (!text.trim()) {
      return;
    }

    if (type === 'assessment' && !explanation.trim()) {
      return;
    }

    let savedItem: UIConceptAIExplanation | UIConceptAIExample | UIConceptAIAssessmentQuestion;
    
    if (type === 'explanation') {
      savedItem = {
        id: item?.id || `exp-${Date.now()}`,
        text: text.trim(),
        images: images
      } as UIConceptAIExplanation;
    } else if (type === 'example') {
      savedItem = {
        id: item?.id || `ex-${Date.now()}`,
        text: text.trim(),
        images: images
      } as UIConceptAIExample;
    } else {
      savedItem = {
        id: item?.id || `q-${Date.now()}`,
        text: text.trim(),
        images: images,
        explanation: explanation.trim()
      } as UIConceptAIAssessmentQuestion;
    }

    onSave(savedItem);
    onOpenChange(false);
  };

  const handleGenerateWithAI = async (options: AIRegenerationOptions) => {
    if (!onGenerateWithAI) return;
    
    setIsGeneratingAI(true);
    try {
      await onGenerateWithAI(options);
      setRegenerationDialogOpen(false);
    } catch (error) {
      console.error('Failed to generate with AI:', error);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const getTitle = () => {
    if (isCreating) {
      return `Add New ${type === 'explanation' ? 'Explanation' : type === 'example' ? 'Example' : 'Assessment Question'}`;
    }
    return `Edit ${type === 'explanation' ? 'Explanation' : type === 'example' ? 'Example' : 'Assessment Question'}`;
  };

  const getDescription = () => {
    if (isCreating) {
      return `Create a new ${type === 'explanation' ? 'explanation' : type === 'example' ? 'example' : 'assessment question'} manually or generate it using AI.`;
    }
    return `Edit the ${type === 'explanation' ? 'explanation' : type === 'example' ? 'example' : 'assessment question'} content.`;
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{getTitle()}</DialogTitle>
            <DialogDescription>{getDescription()}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {isCreating && onGenerateWithAI && (
              <div className="flex items-center justify-end">
                <Button
                  variant="outline"
                  onClick={() => setRegenerationDialogOpen(true)}
                  disabled={isGenerating || isGeneratingAI}
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  {isGenerating || isGeneratingAI ? 'Generating...' : 'Generate with AI'}
                </Button>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="text">
                {type === 'explanation' ? 'Explanation Text' : type === 'example' ? 'Example Text' : 'Question Text'}
                <span className="text-red-500 ml-1">*</span>
              </Label>
              <Textarea
                id="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={`Enter ${type === 'explanation' ? 'explanation' : type === 'example' ? 'example' : 'question'} text...`}
                rows={6}
                className="resize-none"
              />
            </div>

            {type === 'assessment' && (
              <div className="space-y-2">
                <Label htmlFor="explanation">
                  Explanation
                  <span className="text-red-500 ml-1">*</span>
                </Label>
                <Textarea
                  id="explanation"
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Enter explanation for the question..."
                  rows={4}
                  className="resize-none"
                />
              </div>
            )}

            {/* Images section - placeholder for future implementation */}
            <div className="space-y-2">
              <Label>Images</Label>
              <div className="text-sm text-gray-500">
                Image upload functionality will be available in a future update.
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={!text.trim() || (type === 'assessment' && !explanation.trim()) || isGenerating || isGeneratingAI}
              >
                {isGenerating || isGeneratingAI ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* AI Regeneration Dialog for creating new items */}
      {isCreating && onGenerateWithAI && (
        <AIRegenerationDialog
          open={regenerationDialogOpen}
          onOpenChange={setRegenerationDialogOpen}
          onRegenerate={handleGenerateWithAI}
          isRegenerating={isGenerating || isGeneratingAI}
          type={type === 'assessment' ? 'assessment' : type === 'example' ? 'example' : 'explanation'}
          conceptTitle={conceptTitle}
          currentContent={undefined}
          isCreating={true}
        />
      )}
    </>
  );
}

