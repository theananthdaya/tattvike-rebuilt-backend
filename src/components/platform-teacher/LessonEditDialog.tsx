import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { UILesson, UILessonCreateRequest, UILessonUpdateRequest } from '@/lib/types/uiModels';

interface LessonEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lesson: UILesson | null; // null for create mode
  subjectId?: string; // Required for create mode
  onCreate?: (request: UILessonCreateRequest) => void;
  onSave: (lessonId: string, request: UILessonUpdateRequest) => void;
  isSaving?: boolean;
}

export function LessonEditDialog({ open, onOpenChange, lesson, subjectId, onCreate, onSave, isSaving = false }: LessonEditDialogProps) {
  const isCreateMode = !lesson;
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    order_number: 1
  });

  // Initialize form data when lesson changes or dialog opens
  useEffect(() => {
    if (lesson) {
      // Edit mode: populate with lesson data
      setFormData({
        title: lesson.title || '',
        description: lesson.description || '',
        order_number: lesson.order || 1
      });
    } else if (open && isCreateMode) {
      // Create mode: reset form
      setFormData({
        title: '',
        description: '',
        order_number: 1
      });
    }
  }, [lesson, open, isCreateMode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isCreateMode) {
      // Create mode
      if (!onCreate || !subjectId) return;
      const request: UILessonCreateRequest = {
        subjectId,
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        order: formData.order_number
      };
      onCreate(request);
    } else {
      // Edit mode
      if (!lesson) return;
      const request: UILessonUpdateRequest = {
        id: lesson.id,
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        order: formData.order_number
      };
      onSave(lesson.id, request);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isCreateMode ? 'Create Lesson' : 'Edit Lesson'}</DialogTitle>
          <DialogDescription>
            {isCreateMode 
              ? 'Create a new lesson for this subject.'
              : 'Update the lesson title, description, and order.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Lesson Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Lesson Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="e.g., Introduction to Algebra"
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
              placeholder="Enter lesson description"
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
              The order in which this lesson appears in the subject
            </p>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving || !formData.title.trim()}>
              {isSaving ? (isCreateMode ? 'Creating...' : 'Saving...') : (isCreateMode ? 'Create Lesson' : 'Save Changes')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

