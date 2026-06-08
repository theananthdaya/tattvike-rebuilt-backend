import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useLanguageManagement } from '@/hooks/useLanguageManagement';

interface EditLanguageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  language: any;
}

export function EditLanguageDialog({ open, onOpenChange, language }: EditLanguageDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    nativeName: '',
    status: 'pending' as 'active' | 'pending' | 'inactive',
    isDefault: false,
    aiSupport: false
  });

  const { updateLanguage } = useLanguageManagement();

  // Initialize form data when language changes
  useEffect(() => {
    if (language) {
      setFormData({
        code: language.code || '',
        name: language.name || '',
        nativeName: language.native_name || '',
        status: language.status || 'pending',
        isDefault: language.is_default || false,
        aiSupport: language.ai_support || false
      });
    }
  }, [language]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.code.trim() || !formData.name.trim() || !formData.nativeName.trim()) {
      // Error handling is done by the hook
      return;
    }

    setIsSubmitting(true);
    
    try {
      await updateLanguage({
        languageId: language.id,
        request: {
          code: formData.code.trim(),
          name: formData.name.trim(),
          nativeName: formData.nativeName.trim(),
          status: formData.status,
          isDefault: formData.isDefault,
          aiSupport: formData.aiSupport
        }
      });
      
      onOpenChange(false);
    } catch (error) {
      console.error('Error updating language:', error);
      // Error handling is done by the hook
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!language) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Language Configuration</DialogTitle>
          <DialogDescription>
            Update the language configuration, status, and AI support capabilities.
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
              disabled={language.is_default} // Don't allow editing default language code
            />
            <p className="text-xs text-muted-foreground">
              ISO 639-1 or 639-2 language code (2-3 lowercase letters)
              {language.is_default && ' - Cannot change default language code'}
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
              {isSubmitting ? 'Updating...' : 'Update Language'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
