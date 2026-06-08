import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useSchoolUserManagement } from '@/hooks/useSchoolUserManagement';
import { UISchoolTeacherSummary, UiProfile, UiProfileUpdateRequest } from '@/lib/types/uiModels';
import { useAuth } from '@/hooks/useAuth';
import { X } from 'lucide-react';

interface EditUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teacher?: UISchoolTeacherSummary;
  student?: UiProfile;
  onSuccess?: () => void;
}

export function EditUserDialog({ 
  open, 
  onOpenChange, 
  teacher,
  student,
  onSuccess 
}: EditUserDialogProps) {
  const { profile } = useAuth();
  const schoolId = profile?.school_id;
  const isTeacher = !!teacher;
  const isStudent = !!student;
  const user = teacher || student;
  
  if (!user) {
    return null;
  }

  const { updateUser, isUpdatingUser } = useSchoolUserManagement(schoolId);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    contact_email: '',
    contact_phone: '',
    grade: '',
    qualifications: '',
    experience_years: '',
    specializations: [] as string[],
    bio: '',
    status: 'active' as 'active' | 'inactive' | 'suspended'
  });
  const [specializationInput, setSpecializationInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const grades = Array.from({ length: 12 }, (_, i) => i + 1);

  // Initialize form data from UI model
  useEffect(() => {
    if (user && open) {
      const initialData = {
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        contact_email: user.contact_email || '',
        contact_phone: user.contact_phone || '',
        grade: isStudent && student?.grade ? student.grade.toString() : '',
        qualifications: isTeacher && teacher?.qualifications ? teacher.qualifications : '',
        experience_years: isTeacher && teacher?.experience_years ? teacher.experience_years.toString() : '',
        specializations: isTeacher && teacher?.specializations ? [...teacher.specializations] : [],
        bio: isTeacher && teacher?.bio ? teacher.bio : '',
        status: user.status || 'active'
      };
      
      setFormData(initialData);
    } else if (!open) {
      // Reset form when dialog closes
      setFormData({
        first_name: '',
        last_name: '',
        contact_email: '',
        contact_phone: '',
        grade: '',
        qualifications: '',
        experience_years: '',
        specializations: [],
        bio: '',
        status: 'active'
      });
      setErrors({});
      setSpecializationInput('');
    }
  }, [user, open, isTeacher, isStudent, teacher, student]);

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
    if (isStudent && !formData.grade) {
      newErrors.grade = 'Grade is required';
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
      // Build UI update request model
      const request: UiProfileUpdateRequest = {
        id: user.id,
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        contact_email: formData.contact_email.trim(),
        contact_phone: formData.contact_phone.trim() || undefined,
        status: formData.status
      };

      if (isStudent) {
        request.grade = parseInt(formData.grade);
      }

      if (isTeacher) {
        request.qualifications = formData.qualifications.trim() || undefined;
        request.experience_years = formData.experience_years ? parseInt(formData.experience_years) : undefined;
        request.specializations = formData.specializations.length > 0 ? formData.specializations : undefined;
        request.bio = formData.bio.trim() || undefined;
      }

      // Use hook mutation (toast handled by hook)
      await updateUser({
        userId: user.id,
        request
      });

      onSuccess?.();
      onOpenChange(false);
    } catch (error) {
      // Error toast handled by hook
      console.error('Error updating user:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit {isStudent ? 'Student' : 'Teacher'}</DialogTitle>
          <DialogDescription>
            Update user information
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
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
                  className={errors.last_name ? 'border-red-500' : ''}
                />
                {errors.last_name && (
                  <p className="text-sm text-red-500">{errors.last_name}</p>
                )}
              </div>
            </div>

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
                className={errors.contact_email ? 'border-red-500' : ''}
              />
              {errors.contact_email && (
                <p className="text-sm text-red-500">{errors.contact_email}</p>
              )}
            </div>

            {isStudent && (
              <div className="space-y-2">
                <Label htmlFor="grade">Grade *</Label>
                <Select
                  value={formData.grade}
                  onValueChange={(value) => {
                    setFormData(prev => ({ ...prev, grade: value }));
                    if (errors.grade) setErrors(prev => ({ ...prev, grade: '' }));
                  }}
                >
                  <SelectTrigger className={errors.grade ? 'border-red-500' : ''}>
                    <SelectValue placeholder="Select grade" />
                  </SelectTrigger>
                  <SelectContent>
                    {grades.map((grade) => (
                      <SelectItem key={grade} value={grade.toString()}>
                        Grade {grade}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.grade && (
                  <p className="text-sm text-red-500">{errors.grade}</p>
                )}
              </div>
            )}

            {isTeacher && (
              <>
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
                      placeholder="Add a specialization"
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
                    placeholder="Enter teacher bio"
                    rows={4}
                  />
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="contact_phone">Phone</Label>
              <Input
                id="contact_phone"
                type="tel"
                value={formData.contact_phone}
                onChange={(e) => setFormData(prev => ({ ...prev, contact_phone: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData(prev => ({ ...prev, status: value as 'active' | 'inactive' | 'suspended' }))}
              >
                <SelectTrigger>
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
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isUpdatingUser}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isUpdatingUser}>
              {isUpdatingUser ? 'Updating...' : 'Update'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
