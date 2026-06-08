import React, { useState } from 'react';
import { PlatformAdminLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Save, X } from 'lucide-react';
import { usePlatformTeacherManagement } from '@/hooks/usePlatformTeacherManagement';
import { UiProfileCreateRequest } from '@/lib/types/uiModels';
import { useNavigate } from 'react-router-dom';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

export default function CreatePlatformTeacherPage() {
  const navigate = useNavigate();
  const { createTeacherMutation } = usePlatformTeacherManagement();

  const [formData, setFormData] = useState<Omit<UiProfileCreateRequest, 'role' | 'school_id' | 'grade'>>({
    first_name: '',
    last_name: '',
    contact_email: '', // Now required and used as username
    qualifications: '',
    experience_years: undefined,
    specializations: [],
    bio: '',
    contact_phone: ''
  });

  const [specializationInput, setSpecializationInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [createdUser, setCreatedUser] = useState<{ name: string; contact_email: string } | null>(null);

  const handleInputChange = (field: keyof Omit<UiProfileCreateRequest, 'role' | 'school_id' | 'grade'>, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleAddSpecialization = () => {
    if (specializationInput.trim() && !formData.specializations?.includes(specializationInput.trim())) {
      setFormData(prev => ({
        ...prev,
        specializations: [...(prev.specializations || []), specializationInput.trim()]
      }));
      setSpecializationInput('');
    }
  };

  const handleRemoveSpecialization = (index: number) => {
    setFormData(prev => ({
      ...prev,
      specializations: prev.specializations?.filter((_, i) => i !== index) || []
    }));
  };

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

    if (formData.experience_years && (formData.experience_years < 0 || formData.experience_years > 50)) {
      newErrors.experience_years = 'Experience years must be between 0 and 50';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Build complete UI request with required fields
    const request: UiProfileCreateRequest = {
      ...formData,
      role: 'platform_teacher',
      school_id: null, // Platform teachers don't have school_id
      grade: null // Platform teachers don't have grade
    };
    
    const result = await createTeacherMutation.mutateAsync(request);
    if (result) {
      // Show success dialog with invitation information
      setCreatedUser({
        name: `${formData.first_name} ${formData.last_name}`,
        contact_email: formData.contact_email
      });
      setShowSuccessDialog(true);
      toast.success('Invitation email sent successfully');
    }
  };

  const handleCloseSuccessDialog = () => {
    setShowSuccessDialog(false);
    setCreatedUser(null);
    navigate('/platform-admin/platform-teachers');
  };

  const handleCancel = () => {
    navigate('/platform-admin/platform-teachers');
  };

  return (
    <PlatformAdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCancel}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Create Platform Teacher</h1>
            <p className="text-muted-foreground">
              Add a new platform teacher to the system
            </p>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle>Teacher Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="first_name">First Name *</Label>
                  <Input
                    id="first_name"
                    value={formData.first_name}
                    onChange={(e) => handleInputChange('first_name', e.target.value)}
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
                    onChange={(e) => handleInputChange('last_name', e.target.value)}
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
                    onChange={(e) => handleInputChange('contact_email', e.target.value)}
                    placeholder="Enter email address"
                    className={errors.contact_email ? 'border-red-500' : ''}
                    required
                  />
                  {errors.contact_email && (
                    <p className="text-sm text-red-500">{errors.contact_email}</p>
                  )}
                  <p className="text-sm text-muted-foreground">
                    This will be used for login and account creation (also serves as username)
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact_phone">Phone</Label>
                  <Input
                    id="contact_phone"
                    value={formData.contact_phone}
                    onChange={(e) => handleInputChange('contact_phone', e.target.value)}
                    placeholder="Enter phone number"
                  />
                </div>
              </div>

              {/* Professional Information */}
              <div className="space-y-2">
                <Label htmlFor="qualifications">Qualifications</Label>
                <Textarea
                  id="qualifications"
                  value={formData.qualifications}
                  onChange={(e) => handleInputChange('qualifications', e.target.value)}
                  placeholder="Enter qualifications, degrees, certifications, etc."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="experience_years">Years of Experience</Label>
                <Input
                  id="experience_years"
                  type="number"
                  min="0"
                  max="50"
                  value={formData.experience_years || ''}
                  onChange={(e) => handleInputChange('experience_years', parseInt(e.target.value) || 0)}
                  placeholder="Enter years of experience"
                  className={errors.experience_years ? 'border-red-500' : ''}
                />
                {errors.experience_years && (
                  <p className="text-sm text-red-500">{errors.experience_years}</p>
                )}
              </div>

              {/* Specializations */}
              <div className="space-y-2">
                <Label>Specializations</Label>
                <div className="flex space-x-2">
                  <Input
                    value={specializationInput}
                    onChange={(e) => setSpecializationInput(e.target.value)}
                    placeholder="Enter specialization"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSpecialization())}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddSpecialization}
                  >
                    Add
                  </Button>
                </div>
                {formData.specializations && formData.specializations.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.specializations.map((spec, index) => (
                      <div
                        key={index}
                        className="flex items-center space-x-1 bg-muted px-2 py-1 rounded-md text-sm"
                      >
                        <span>{spec}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveSpecialization(index)}
                          className="h-4 w-4 p-0"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bio */}
              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  placeholder="Enter teacher bio and background information"
                  rows={4}
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-4 pt-6 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  disabled={createTeacherMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createTeacherMutation.isPending}
                >
                  {createTeacherMutation.isPending ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Create Teacher
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Success Dialog */}
        <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Invitation Sent Successfully</DialogTitle>
              <DialogDescription>
                The platform teacher has been invited and will receive an email to set up their account.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Teacher Name</Label>
                <div className="text-sm text-muted-foreground">{createdUser?.name}</div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Email</Label>
                <div className="text-sm text-muted-foreground">{createdUser?.contact_email}</div>
              </div>
              <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-md p-3">
                <p className="text-sm text-green-900 dark:text-green-100">
                  <strong>✓ Invitation Email Sent</strong>
                  <br />
                  The teacher will receive an email with a link to set their password and activate their account.
                </p>
              </div>
              <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-md p-3">
                <p className="text-sm text-blue-900 dark:text-blue-100">
                  <strong>Note:</strong> The teacher must click the invitation link in their email to set their password and complete account setup.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={handleCloseSuccessDialog}>
                Done
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </PlatformAdminLayout>
  );
}
