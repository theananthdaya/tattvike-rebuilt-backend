import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UiProfile, UiProfileUpdateRequest } from '@/lib/types/uiModels';
import { updateSchoolAdmin } from '@/services/schoolManagementService';

interface EditSchoolAdminDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  admin: UiProfile | null;
  onSuccess?: () => void;
  /** When provided, used for update (handles toast and cache). Otherwise not used. */
  onUpdate?: (params: { userId: string; request: UiProfileUpdateRequest }) => void;
  isUpdating?: boolean;
}

/**
 * Dialog for platform admin to edit a school admin's profile (name, contact, status).
 */
export function EditSchoolAdminDialog({
  open,
  onOpenChange,
  admin,
  onSuccess,
  onUpdate,
  isUpdating = false
}: EditSchoolAdminDialogProps) {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    contact_email: '',
    contact_phone: '',
    status: 'active' as 'active' | 'inactive' | 'suspended'
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (admin && open) {
      setFormData({
        first_name: admin.first_name || '',
        last_name: admin.last_name || '',
        contact_email: admin.contact_email || admin.username || '',
        contact_phone: admin.contact_phone || '',
        status: (admin.status as 'active' | 'inactive' | 'suspended') || 'active'
      });
      setErrors({});
    }
  }, [admin, open]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.first_name.trim()) newErrors.first_name = 'First name is required';
    if (!formData.last_name.trim()) newErrors.last_name = 'Last name is required';
    if (!formData.contact_email.trim()) newErrors.contact_email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.contact_email)) newErrors.contact_email = 'Please enter a valid email';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!admin || !validateForm()) return;
    const request: UiProfileUpdateRequest = {
      id: admin.id,
      first_name: formData.first_name.trim(),
      last_name: formData.last_name.trim(),
      contact_email: formData.contact_email.trim(),
      contact_phone: formData.contact_phone.trim() || undefined,
      status: formData.status
    };
    if (onUpdate) {
      onUpdate({ userId: admin.id, request });
      onSuccess?.();
      onOpenChange(false);
      return;
    }
    setIsSubmitting(true);
    try {
      await updateSchoolAdmin(admin.id, request);
      onSuccess?.();
      onOpenChange(false);
    } catch (err) {
      console.error('Error updating school admin:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const busy = isUpdating || isSubmitting;

  if (!admin) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit School Admin</DialogTitle>
          <DialogDescription>
            Update this school admin's contact details and status.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="edit-first_name">First Name *</Label>
                <Input
                  id="edit-first_name"
                  value={formData.first_name}
                  onChange={(e) => {
                    setFormData(prev => ({ ...prev, first_name: e.target.value }));
                    if (errors.first_name) setErrors(prev => ({ ...prev, first_name: '' }));
                  }}
                  className={errors.first_name ? 'border-red-500' : ''}
                />
                {errors.first_name && <p className="text-sm text-red-500">{errors.first_name}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-last_name">Last Name *</Label>
                <Input
                  id="edit-last_name"
                  value={formData.last_name}
                  onChange={(e) => {
                    setFormData(prev => ({ ...prev, last_name: e.target.value }));
                    if (errors.last_name) setErrors(prev => ({ ...prev, last_name: '' }));
                  }}
                  className={errors.last_name ? 'border-red-500' : ''}
                />
                {errors.last_name && <p className="text-sm text-red-500">{errors.last_name}</p>}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-contact_email">Email *</Label>
              <Input
                id="edit-contact_email"
                type="email"
                value={formData.contact_email}
                onChange={(e) => {
                  setFormData(prev => ({ ...prev, contact_email: e.target.value }));
                  if (errors.contact_email) setErrors(prev => ({ ...prev, contact_email: '' }));
                }}
                className={errors.contact_email ? 'border-red-500' : ''}
              />
              {errors.contact_email && <p className="text-sm text-red-500">{errors.contact_email}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-contact_phone">Phone</Label>
              <Input
                id="edit-contact_phone"
                type="tel"
                value={formData.contact_phone}
                onChange={(e) => setFormData(prev => ({ ...prev, contact_phone: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData(prev => ({ ...prev, status: value as 'active' | 'inactive' | 'suspended' }))}
              >
                <SelectTrigger id="edit-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? 'Updating...' : 'Update'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
