import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { BoardsWithGradesAndSubjects, UISchoolSummary, UISchoolUpdateRequest } from '@/lib/types/uiModels';
import { useGroupManagement } from '@/hooks/useGroupManagement';
import { useSchoolManagement } from '@/hooks/useSchoolManagement';
import { uploadImage, deleteImage } from '@/services/imageUploadService';
import { X, Upload } from 'lucide-react';

interface EditSchoolDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  school: UISchoolSummary | null; // Accept the summary object directly
  boards: BoardsWithGradesAndSubjects[];
}

export function EditSchoolDialog({ open, onOpenChange, school, boards }: EditSchoolDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<UISchoolSummary | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [existingLogoUrl, setExistingLogoUrl] = useState<string | null>(null);
  const [logoRemoved, setLogoRemoved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { groups, isLoadingGroups } = useGroupManagement();
  const { updateSchool } = useSchoolManagement();

  // Initialize form data from the passed school summary
  useEffect(() => {
    if (school) {
      setFormData(school);
      setExistingLogoUrl(school.logoUrl || null);
      setLogoPreview(school.logoUrl || null);
      setLogoFile(null);
      setLogoRemoved(false);
    }
  }, [school]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size must be less than 5MB');
        return;
      }
      setLogoFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setLogoFile(null);
    setLogoPreview(existingLogoUrl);
    setLogoRemoved(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveExistingLogo = () => {
    setExistingLogoUrl(null);
    setLogoPreview(null);
    setLogoFile(null);
    setLogoRemoved(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData || !formData.groupId.trim() || !formData.boardId.trim() || !formData.title.trim() || formData.grades.length === 0) {
      // Error handling is done by the hook
      return;
    }

    setIsSubmitting(true);
    let logoUrl: string | undefined = undefined;
    
    try {
      // Upload new logo if provided
      if (logoFile) {
        setIsUploadingLogo(true);
        try {
          const result = await uploadImage({
            file: logoFile,
            bucket: 'school-logos',
            path: ''
          });
          logoUrl = result.url;
          
          // Delete old logo if it exists and is different
          if (existingLogoUrl && existingLogoUrl !== result.url) {
            try {
              // Extract path from URL
              const urlParts = existingLogoUrl.split('/');
              const pathIndex = urlParts.findIndex(part => part === 'school-logos');
              if (pathIndex !== -1) {
                const oldPath = urlParts.slice(pathIndex + 1).join('/');
                await deleteImage('school-logos', oldPath);
              }
            } catch (deleteError) {
              console.error('Error deleting old logo:', deleteError);
              // Don't fail the update if deletion fails
            }
          }
        } catch (error) {
          console.error('Error uploading logo:', error);
          alert('Failed to upload logo. Please try again.');
          setIsSubmitting(false);
          setIsUploadingLogo(false);
          return;
        } finally {
          setIsUploadingLogo(false);
        }
      } else if (logoRemoved && formData.logoUrl) {
        // Logo was removed - delete the old one from storage
        try {
          const urlParts = formData.logoUrl.split('/');
          const pathIndex = urlParts.findIndex(part => part === 'school-logos');
          if (pathIndex !== -1) {
            const oldPath = urlParts.slice(pathIndex + 1).join('/');
            await deleteImage('school-logos', oldPath);
          }
        } catch (deleteError) {
          console.error('Error deleting logo:', deleteError);
          // Continue with update even if deletion fails
        }
        logoUrl = undefined; // Explicitly set to undefined to remove logo from database
      } else {
        // Keep existing logo (don't change it)
        logoUrl = existingLogoUrl || formData.logoUrl || undefined;
      }

      // Only create UpdateRequest when saving - display text fields are for UI only
      const updateRequest: UISchoolUpdateRequest = {
        groupId: formData.groupId.trim(),
        boardId: formData.boardId.trim(),
        title: formData.title.trim(),
        grades: formData.grades,
        gradeBoardGradeMap: formData.gradeBoardGradeMap,
        contactEmail: formData.contactEmail || undefined,
        contactPhone: formData.contactPhone || undefined,
        address: formData.address || undefined,
        logoUrl: logoUrl
      };

      await updateSchool({
        schoolId: formData.id,
        request: updateRequest
      });
      
      onOpenChange(false);
      
      // Reset logo state
      setLogoFile(null);
      setLogoPreview(null);
      setLogoRemoved(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Error updating school:', error);
      // Error handling is done by the hook
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGradeToggle = (grade: number) => {
    setFormData(prev => {
      if (!prev) return null;
      
      const isSelected = prev.grades.includes(grade);
      const board = boards.find(b => b.id === prev.boardId);
      const boardGrade = board?.board_grades?.find(bg => bg.grade === grade);
      
      if (isSelected) {
        // Remove grade and its board_grade_id mapping
        const newMap = { ...prev.gradeBoardGradeMap };
        delete newMap[grade];
        return {
          ...prev,
          grades: prev.grades.filter(g => g !== grade).sort(),
          gradeBoardGradeMap: newMap
        };
      } else {
        // Add grade and its board_grade_id mapping
        if (!boardGrade) {
          console.error(`Board grade not found for grade ${grade}`);
          return prev;
        }
        return {
      ...prev,
          grades: [...prev.grades, grade].sort(),
          gradeBoardGradeMap: {
            ...prev.gradeBoardGradeMap,
            [grade]: boardGrade.id
          }
        };
      }
    });
  };

  const getAvailableGrades = () => {
    const board = boards.find(b => b.id === formData.boardId);
    return board?.board_grades?.map(g => g.grade) || [];
  };

  if (!formData || !school) {
    return null; // Don't render if no school data
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit School Configuration</DialogTitle>
          <DialogDescription>
            Update the school's configuration, board, grades, and contact information.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Group Information */}
          <div className="space-y-2">
            <Label htmlFor="groupName">Organization/Group Name *</Label>
            <Select 
              value={formData.groupId} 
              onValueChange={(value) => {
                const selectedGroup = groups.find(g => g.id === value);
                setFormData(prev => prev ? ({ 
                  ...prev, 
                  groupId: value,
                  groupName: selectedGroup?.title || ''
                }) : null);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a group">
                  {formData.groupName || 'Select a group'}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {isLoadingGroups ? (
                  <div className="px-2 py-1.5 text-sm text-muted-foreground">Loading groups...</div>
                ) : (
                  (groups || []).map((group) => (
                    <SelectItem key={group.id} value={group.id}>
                      {group.title}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          {/* School Information */}
          <div className="space-y-2">
            <Label htmlFor="schoolName">School Name *</Label>
            <Input
              id="schoolName"
              value={formData.title}
              onChange={(e) => setFormData(prev => prev ? ({ ...prev, title: e.target.value }) : null)}
              placeholder="e.g., Delhi Public School, St. Mary's Convent"
              required
            />
          </div>

          {/* School Logo Upload */}
          <div className="space-y-2">
            <Label htmlFor="schoolLogo">School Logo</Label>
            {logoPreview ? (
              <div className="relative inline-block">
                <img
                  src={logoPreview}
                  alt="Logo preview"
                  className="h-24 w-24 object-contain border rounded-md"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={logoFile ? handleRemoveLogo : handleRemoveExistingLogo}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Input
                  id="schoolLogo"
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleLogoChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isSubmitting || isUploadingLogo}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Logo
                </Button>
                <span className="text-sm text-muted-foreground">Max 5MB, PNG/JPG recommended</span>
              </div>
            )}
          </div>

          {/* Board Selection */}
          <div className="space-y-2">
            <Label htmlFor="board">Educational Board *</Label>
            <Select 
              value={formData.boardId} 
              onValueChange={(value) => {
                const selectedBoard = boards.find(b => b.id === value);
                setFormData(prev => prev ? ({ 
                  ...prev, 
                  boardId: value,
                  boardName: selectedBoard?.title || '',
                  grades: [], // Reset grades when board changes
                  gradeBoardGradeMap: {} // Reset grade mapping when board changes
                }) : null);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a board">
                  {formData.boardName || 'Select a board'}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {boards.map((board) => (
                  <SelectItem key={board.id} value={board.id}>
                    {board.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Grade Selection */}
          <div className="space-y-2">
            <Label>Grades to Enable *</Label>
            {formData.boardId && getAvailableGrades().length === 0 ? (
              <p className="text-sm text-muted-foreground">No grades available for this board</p>
            ) : (
              <div className="flex flex-wrap gap-2 mt-2">
              {getAvailableGrades().map((grade) => (
                  <Badge
                    key={grade}
                    variant={formData.grades.includes(grade) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => handleGradeToggle(grade)}
                  >
                    Grade {grade}
                  </Badge>
              ))}
            </div>
            )}
          </div>

          {/* Contact Information */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contactEmail">Contact Email</Label>
              <Input
                id="contactEmail"
                type="email"
                value={formData.contactEmail || ''}
                onChange={(e) => setFormData(prev => prev ? ({ ...prev, contactEmail: e.target.value }) : null)}
                placeholder="admin@school.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contactPhone">Contact Phone</Label>
              <Input
                id="contactPhone"
                type="tel"
                value={formData.contactPhone || ''}
                onChange={(e) => setFormData(prev => prev ? ({ ...prev, contactPhone: e.target.value }) : null)}
                placeholder="+91 98765 43210"
              />
            </div>
          </div>

          {/* Address */}
          <div className="space-y-2">
            <Label htmlFor="address">School Address</Label>
            <Textarea
              id="address"
              value={formData.address || ''}
              onChange={(e) => setFormData(prev => prev ? ({ ...prev, address: e.target.value }) : null)}
              placeholder="Full school address"
              rows={2}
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
            <Button type="submit" disabled={isSubmitting || isUploadingLogo}>
              {isUploadingLogo ? 'Uploading Logo...' : isSubmitting ? 'Updating...' : 'Update School'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
