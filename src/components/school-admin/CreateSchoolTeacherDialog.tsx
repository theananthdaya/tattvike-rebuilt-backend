import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useSchoolUserManagement } from '@/hooks/useSchoolUserManagement';
import { UiProfileCreateRequest } from '@/lib/types/uiModels';
import { X } from 'lucide-react';

interface CreateSchoolTeacherDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schoolId: string;
  onSuccess?: () => void;
}

export function CreateSchoolTeacherDialog({ 
  open, 
  onOpenChange, 
  schoolId,
  onSuccess 
}: CreateSchoolTeacherDialogProps) {
  const { createTeacher, isCreatingTeacher } = useSchoolUserManagement(schoolId);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    contact_email: '',
    contact_phone: '',
    qualifications: '',
    experience_years: '',
    specializations: [] as string[],
    bio: ''
  });
  const [specializationInput, setSpecializationInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.first_name.trim()) {
      newErrors.first_name = 'First name is required';
    }
    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Last name is required';
    }
    if (!formData.contact_email.trim()) {
      newErrors.contact_email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.contact_email)) {
      newErrors.contact_email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddSpecialization = () => {
    if (specializationInput.trim() && !formData.specializations.includes(specializationInput.trim())) {
      setFormData(prev => ({
        ...prev,
        specializations: [...prev.specializations, specializationInput.trim()]
      }));
      setSpecializationInput('');
    }
  };

  const handleRemoveSpecialization = (index: number) => {
    setFormData(prev => ({
      ...prev,
      specializations: prev.specializations.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      // Build UI request model
      const request: UiProfileCreateRequest = {
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        contact_email: formData.contact_email.trim(),
        role: 'school_teacher',
        school_id: schoolId,
        contact_phone: formData.contact_phone.trim() || undefined,
        qualifications: formData.qualifications.trim() || undefined,
        experience_years: formData.experience_years ? parseInt(formData.experience_years) : undefined,
        specializations: formData.specializations.length > 0 ? formData.specializations : undefined,
        bio: formData.bio.trim() || undefined
      };

      // Use hook mutation (toast handled by hook)
      await createTeacher(request);

      // Reset form
      setFormData({
        first_name: '',
        last_name: '',
        contact_email: '',
        contact_phone: '',
        qualifications: '',
        experience_years: '',
        specializations: [],
        bio: ''
      });
      setSpecializationInput('');
      setErrors({});

      onSuccess?.();
      onOpenChange(false);
    } catch (error) {
      // Error toast handled by hook
      console.error('Error creating school teacher:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add School Teacher</DialogTitle>
          <DialogDescription>
            Create a new school teacher. They will receive an invitation email to set up their account.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            {/* Basic Information */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="first_name">First Name *</Label>
                <Input
                  id="first_name"
                  value={formData.first_name}
                  onChange={(e) => {
                    setFormData(prev => ({ ...prev, first_name: e.target.value }));
                    if (errors.first_name) setErrors(prev => ({ ...prev, first_name: '' }));
                  }}
                  placeholder="Enter first name"
                  className={errors.first_name ? 'border-red-500' : ''}
                />
                {errors.first_name && (
                  <p className="text-sm text-red-500">{errors.first_name}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="last_name">Last Name *</Label>
                <Input
                  id="last_name"
                  value={formData.last_name}
                  onChange={(e) => {
                    setFormData(prev => ({ ...prev, last_name: e.target.value }));
                    if (errors.last_name) setErrors(prev => ({ ...prev, last_name: '' }));
                  }}
                  placeholder="Enter last name"
                  className={errors.last_name ? 'border-red-500' : ''}
                />
                {errors.last_name && (
                  <p className="text-sm text-red-500">{errors.last_name}</p>
                )}
              </div>
            </div>

            {/* Contact Information */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="contact_email">Email *</Label>
                <Input
                  id="contact_email"
                  type="email"
                  value={formData.contact_email}
                  onChange={(e) => {
                    setFormData(prev => ({ ...prev, contact_email: e.target.value }));
                    if (errors.contact_email) setErrors(prev => ({ ...prev, contact_email: '' }));
                  }}
                  placeholder="teacher@school.com"
                  className={errors.contact_email ? 'border-red-500' : ''}
                />
                {errors.contact_email && (
                  <p className="text-sm text-red-500">{errors.contact_email}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact_phone">Phone</Label>
                <Input
                  id="contact_phone"
                  type="tel"
                  value={formData.contact_phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, contact_phone: e.target.value }))}
                  placeholder="+91 98765 43210"
                />
              </div>
            </div>

            {/* Qualifications and Experience */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="qualifications">Qualifications</Label>
                <Input
                  id="qualifications"
                  value={formData.qualifications}
                  onChange={(e) => setFormData(prev => ({ ...prev, qualifications: e.target.value }))}
                  placeholder="B.Ed, M.Sc, etc."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="experience_years">Years of Experience</Label>
                <Input
                  id="experience_years"
                  type="number"
                  min="0"
                  max="50"
                  value={formData.experience_years}
                  onChange={(e) => setFormData(prev => ({ ...prev, experience_years: e.target.value }))}
                  placeholder="5"
                />
              </div>
            </div>

            {/* Specializations */}
            <div className="space-y-2">
              <Label htmlFor="specializations">Specializations</Label>
              <div className="flex space-x-2">
                <Input
                  id="specialization-input"
                  value={specializationInput}
                  onChange={(e) => setSpecializationInput(e.target.value)}
                  placeholder="Add a specialization (e.g., Algebra, Physics)"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSpecialization();
                    }
                  }}
                />
                <Button type="button" onClick={handleAddSpecialization}>Add</Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.specializations.map((spec, index) => (
                  <span key={index} className="flex items-center bg-muted text-muted-foreground px-3 py-1 rounded-full text-sm">
                    {spec}
                    <X className="ml-2 h-3 w-3 cursor-pointer" onClick={() => handleRemoveSpecialization(index)} />
                  </span>
                ))}
              </div>
            </div>

            {/* Bio */}
            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={formData.bio}
                onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                placeholder="Enter teacher bio and background information"
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isCreatingTeacher}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isCreatingTeacher}>
              {isCreatingTeacher ? 'Creating...' : 'Create Teacher'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
