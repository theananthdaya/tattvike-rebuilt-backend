import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UIGroupSummary, UIGroupUpdateRequest } from '@/lib/types/uiModels';
import { useGroupManagement } from '@/hooks/useGroupManagement';

interface EditGroupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  group: UIGroupSummary | null;
}

export function EditGroupDialog({ open, onOpenChange, group }: EditGroupDialogProps) {
  const [formData, setFormData] = useState<UIGroupUpdateRequest>({
    title: ''
  });

  const { updateGroupMutation } = useGroupManagement();

  useEffect(() => {
    if (group) {
      setFormData({
        title: group.title
      });
    }
  }, [group]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!group || !formData.title?.trim()) {
      return;
    }

    try {
      await updateGroupMutation.mutateAsync({ groupId: group.id, request: formData });
      onOpenChange(false);
    } catch (error) {
      console.error('Error updating group:', error);
    }
  };

  if (!group) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Group</DialogTitle>
          <DialogDescription>
            Update group information.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Group Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Group Name *</Label>
            <Input
              id="title"
              placeholder="e.g., ABC Education Group, XYZ Schools"
              value={formData.title || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              required
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={updateGroupMutation.isPending}>
              {updateGroupMutation.isPending ? 'Updating...' : 'Update Group'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

