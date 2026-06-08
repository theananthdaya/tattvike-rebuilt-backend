import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { UITopic, UITopicCreateRequest, UITopicUpdateRequest } from '@/lib/types/uiModels';

interface TopicEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  topic: UITopic | null; // null for create mode
  lessonId?: string; // Required for create mode
  onCreate?: (request: UITopicCreateRequest) => void;
  onSave: (topicId: string, request: UITopicUpdateRequest) => void;
  isSaving?: boolean;
}

export function TopicEditDialog({ open, onOpenChange, topic, lessonId, onCreate, onSave, isSaving = false }: TopicEditDialogProps) {
  const isCreateMode = !topic;
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    order_number: 1
  });

  // Initialize form data when topic changes or dialog opens
  useEffect(() => {
    if (topic) {
      // Edit mode: populate with topic data
      setFormData({
        title: topic.title || '',
        description: topic.description || '',
        order_number: topic.order || 1
      });
    } else if (open && isCreateMode) {
      // Create mode: reset form
      setFormData({
        title: '',
        description: '',
        order_number: 1
      });
    }
  }, [topic, open, isCreateMode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isCreateMode) {
      // Create mode
      if (!onCreate || !lessonId) return;
      const request: UITopicCreateRequest = {
        lessonId,
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        order: formData.order_number
      };
      onCreate(request);
    } else {
      // Edit mode
      if (!topic) return;
      const request: UITopicUpdateRequest = {
        id: topic.id,
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        order: formData.order_number
      };
      onSave(topic.id, request);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isCreateMode ? 'Create Topic' : 'Edit Topic'}</DialogTitle>
          <DialogDescription>
            {isCreateMode 
              ? 'Create a new topic for this lesson.'
              : 'Update the topic title, description, and order.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Topic Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Topic Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="e.g., Linear Equations"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Enter topic description"
              rows={3}
            />
          </div>

          {/* Order Number */}
          <div className="space-y-2">
            <Label htmlFor="order_number">Order Number *</Label>
            <Input
              id="order_number"
              type="number"
              min="1"
              value={formData.order_number}
              onChange={(e) => setFormData(prev => ({ ...prev, order_number: parseInt(e.target.value) || 1 }))}
              required
            />
            <p className="text-xs text-muted-foreground">
              The order in which this topic appears in the lesson
            </p>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving || !formData.title.trim()}>
              {isSaving ? (isCreateMode ? 'Creating...' : 'Saving...') : (isCreateMode ? 'Create Topic' : 'Save Changes')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

