import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useLanguageManagement } from '@/hooks/useLanguageManagement';

interface CreateLanguageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateLanguageDialog({ open, onOpenChange }: CreateLanguageDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    nativeName: '',
    status: 'pending' as const,
    isDefault: false,
    aiSupport: false
  });

  const { createLanguage } = useLanguageManagement();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.code.trim() || !formData.name.trim() || !formData.nativeName.trim()) {
      // Error handling is done by the hook
      return;
    }

    // Validate language code format (2-3 characters, lowercase)
    if (!/^[a-z]{2,3}$/.test(formData.code)) {
      // Error handling is done by the hook
      return;
    }

    setIsSubmitting(true);
    
    try {
      await createLanguage({
        code: formData.code.trim(),
        name: formData.name.trim(),
        nativeName: formData.nativeName.trim(),
        status: formData.status,
        isDefault: formData.isDefault,
        aiSupport: formData.aiSupport
      });
      
      onOpenChange(false);
      
      // Reset form
      setFormData({
        code: '',
        name: '',
        nativeName: '',
        status: 'pending',
        isDefault: false,
        aiSupport: false
      });
    } catch (error) {
      console.error('Error creating language:', error);
      // Error handling is done by the hook
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add New Language</DialogTitle>
          <DialogDescription>
            Add a new language to the platform. Configure its status and AI support capabilities.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Language Code */}
          <div className="space-y-2">
            <Label htmlFor="code">Language Code *</Label>
            <Input
              id="code"
              value={formData.code}
              onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value.toLowerCase() }))}
              placeholder="e.g., hi, ta, te, bn"
              maxLength={3}
              required
            />
            <p className="text-xs text-muted-foreground">
              ISO 639-1 or 639-2 language code (2-3 lowercase letters)
            </p>
          </div>

          {/* Language Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Language Name (English) *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., Hindi, Tamil, Telugu"
              required
            />
          </div>

          {/* Native Name */}
          <div className="space-y-2">
            <Label htmlFor="nativeName">Native Name *</Label>
            <Input
              id="nativeName"
              value={formData.nativeName}
              onChange={(e) => setFormData(prev => ({ ...prev, nativeName: e.target.value }))}
              placeholder="e.g., हिन्दी, தமிழ், తెలుగు"
              required
            />
          </div>

          {/* Status */}
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={formData.status} onValueChange={(value) => setFormData(prev => ({ ...prev, status: value as 'active' | 'pending' | 'inactive' }))}>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* AI Support */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="aiSupport">AI Translation Support</Label>
              <p className="text-sm text-muted-foreground">
                Enable AI-powered translation for this language
              </p>
            </div>
            <Switch
              id="aiSupport"
              checked={formData.aiSupport}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, aiSupport: checked }))}
            />
          </div>

          {/* Default Language */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="isDefault">Set as Default Language</Label>
              <p className="text-sm text-muted-foreground">
                This will be the primary language for new users
              </p>
            </div>
            <Switch
              id="isDefault"
              checked={formData.isDefault}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isDefault: checked }))}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Adding...' : 'Add Language'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
