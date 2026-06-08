import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { BoardsWithGradesAndSubjects } from '@/lib/types/uiModels';
import { UISubjectUpdateRequest } from '@/lib/types/uiModels';
import { useSubjectManagement } from '@/hooks/useSubjectManagement';

interface EditSubjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subject: any;
  boards: BoardsWithGradesAndSubjects[];
}

export function EditSubjectDialog({ open, onOpenChange, subject, boards }: EditSubjectDialogProps) {
  const [formData, setFormData] = useState<UISubjectUpdateRequest>({
    title: '',
    description: '',
    imageUrl: '',
    totalLessons: 1
  });

  const { updateSubjectMutation } = useSubjectManagement();

  // Initialize form data when subject changes
  useEffect(() => {
    if (subject) {
      setFormData({
        title: subject.title || '',
        description: subject.description || '',
        imageUrl: subject.image_url || '',
        totalLessons: subject.total_lessons || 1
      });
    }
  }, [subject]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || formData.totalLessons < 1) {
      return;
    }

    try {
      await updateSubjectMutation.mutateAsync({
        subjectId: subject.id,
        request: formData
      });
      
      onOpenChange(false);
    } catch (error) {
      console.error('Error updating subject:', error);
    }
  };

  if (!subject) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Subject</DialogTitle>
          <DialogDescription>
            Update the subject configuration and details.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Subject Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Subject Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="e.g., Mathematics, Physics, Biology"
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
              placeholder="Enter subject description"
              rows={3}
            />
          </div>

          {/* Image URL */}
          <div className="space-y-2">
            <Label htmlFor="imageUrl">Image URL</Label>
            <Input
              id="imageUrl"
              type="url"
              value={formData.imageUrl}
              onChange={(e) => setFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
              placeholder="https://example.com/image.jpg"
            />
          </div>

          {/* Total Lessons */}
          <div className="space-y-2">
            <Label htmlFor="totalLessons">Total Lessons *</Label>
            <Input
              id="totalLessons"
              type="number"
              min="1"
              value={formData.totalLessons}
              onChange={(e) => setFormData(prev => ({ ...prev, totalLessons: parseInt(e.target.value) || 1 }))}
              placeholder="Enter total number of lessons"
              required
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updateSubjectMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateSubjectMutation.isPending}>
              {updateSubjectMutation.isPending ? 'Updating...' : 'Update Subject'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
