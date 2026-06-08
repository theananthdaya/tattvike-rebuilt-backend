import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UIConcept, UIConceptCreateRequest, UIConceptUpdateRequest } from '@/lib/types/uiModels';

interface ConceptEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  concept: UIConcept | null; // null for create mode
  topicId?: string; // Required for create mode
  onCreate?: (request: UIConceptCreateRequest) => void;
  onSave: (conceptId: string, request: UIConceptUpdateRequest) => void;
  isSaving?: boolean;
}

export function ConceptEditDialog({ open, onOpenChange, concept, topicId, onCreate, onSave, isSaving = false }: ConceptEditDialogProps) {
  const isCreateMode = !concept;
  const [formData, setFormData] = useState({
    title: '',
    order_number: 1,
    status: 'incomplete' as 'incomplete' | 'active' | 'deleted'
  });

  // Initialize form data when concept changes or dialog opens
  useEffect(() => {
    if (concept) {
      // Edit mode: populate with concept data
      setFormData({
        title: concept.title || '',
        order_number: concept.order || 1,
        status: concept.status || 'incomplete'
      });
    } else if (open && isCreateMode) {
      // Create mode: reset form
      setFormData({
        title: '',
        order_number: 1,
        status: 'incomplete'
      });
    }
  }, [concept, open, isCreateMode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isCreateMode) {
      // Create mode
      if (!onCreate || !topicId) return;
      const request: UIConceptCreateRequest = {
        topicId,
        title: formData.title.trim(),
        order: formData.order_number
      };
      onCreate(request);
    } else {
      // Edit mode
      if (!concept) return;
      const request: UIConceptUpdateRequest = {
        id: concept.id,
        title: formData.title.trim(),
        order: formData.order_number,
        status: formData.status
      };
      onSave(concept.id, request);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isCreateMode ? 'Create Concept' : 'Edit Concept'}</DialogTitle>
          <DialogDescription>
            {isCreateMode 
              ? 'Create a new concept for this topic.'
              : 'Update the concept title, order, and status.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Concept Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Concept Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="e.g., Solving Linear Equations"
              required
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
              The order in which this concept appears in the topic
            </p>
          </div>

          {/* Status Field - Only show in edit mode */}
          {!isCreateMode && (
            <div className="space-y-2">
              <Label htmlFor="status">Status *</Label>
              <Select 
                value={formData.status} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, status: value as 'incomplete' | 'active' | 'deleted' }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="incomplete">Incomplete</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="deleted">Deleted</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Mark as active when ready. All concepts must be active before marking topic as active.
              </p>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving || !formData.title.trim()}>
              {isSaving ? (isCreateMode ? 'Creating...' : 'Saving...') : (isCreateMode ? 'Create Concept' : 'Save Changes')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

