import React, { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { UIPracticeConfiguration, UIPracticeConfigurationCreateRequest, UIPracticeConfigurationUpdateRequest } from '@/lib/types/uiModels';
import { AlertCircle } from 'lucide-react';

interface PracticeConfigurationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  configuration: UIPracticeConfiguration | null; // null for create mode
  onCreate: (request: UIPracticeConfigurationCreateRequest) => void;
  onUpdate: (request: UIPracticeConfigurationUpdateRequest) => void;
  isSubmitting?: boolean;
}

export function PracticeConfigurationDialog({
  open,
  onOpenChange,
  configuration,
  onCreate,
  onUpdate,
  isSubmitting = false
}: PracticeConfigurationDialogProps) {
  const isEditMode = !!configuration;

  const [formData, setFormData] = useState({
    type: 'Daily' as 'Daily' | 'Exam',
    noOf1MarkQuestions: 0,
    noOf2MarkQuestions: 0,
    noOf5MarkQuestions: 0,
    noOf10MarkQuestions: 0,
    noOf15MarkQuestions: 0,
    totalMarks: 0,
    totalTime: null as number | null
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Initialize form data when configuration changes
  useEffect(() => {
    if (configuration) {
      setFormData({
        type: configuration.type,
        noOf1MarkQuestions: configuration.noOf1MarkQuestions,
        noOf2MarkQuestions: configuration.noOf2MarkQuestions,
        noOf5MarkQuestions: configuration.noOf5MarkQuestions,
        noOf10MarkQuestions: configuration.noOf10MarkQuestions,
        noOf15MarkQuestions: configuration.noOf15MarkQuestions,
        totalMarks: configuration.totalMarks,
        totalTime: configuration.totalTime
      });
    } else {
      // Reset for create mode
      setFormData({
        type: 'Daily',
        noOf1MarkQuestions: 0,
        noOf2MarkQuestions: 0,
        noOf5MarkQuestions: 0,
        noOf10MarkQuestions: 0,
        noOf15MarkQuestions: 0,
        totalMarks: 0,
        totalTime: null
      });
    }
    setErrors({});
  }, [configuration, open]);

  // Auto-calculate total marks
  const calculatedTotalMarks = useMemo(() => {
    return (
      formData.noOf1MarkQuestions * 1 +
      formData.noOf2MarkQuestions * 2 +
      formData.noOf5MarkQuestions * 5 +
      formData.noOf10MarkQuestions * 10 +
      formData.noOf15MarkQuestions * 15
    );
  }, [
    formData.noOf1MarkQuestions,
    formData.noOf2MarkQuestions,
    formData.noOf5MarkQuestions,
    formData.noOf10MarkQuestions,
    formData.noOf15MarkQuestions
  ]);

  // Update total marks when question counts change
  useEffect(() => {
    setFormData(prev => ({ ...prev, totalMarks: calculatedTotalMarks }));
  }, [calculatedTotalMarks]);

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Check if at least one question category has questions
    const totalQuestions =
      formData.noOf1MarkQuestions +
      formData.noOf2MarkQuestions +
      formData.noOf5MarkQuestions +
      formData.noOf10MarkQuestions +
      formData.noOf15MarkQuestions;

    if (totalQuestions === 0) {
      newErrors.questions = 'At least one question category must have questions';
    }

    // Check for negative values
    if (formData.noOf1MarkQuestions < 0) newErrors.noOf1MarkQuestions = 'Cannot be negative';
    if (formData.noOf2MarkQuestions < 0) newErrors.noOf2MarkQuestions = 'Cannot be negative';
    if (formData.noOf5MarkQuestions < 0) newErrors.noOf5MarkQuestions = 'Cannot be negative';
    if (formData.noOf10MarkQuestions < 0) newErrors.noOf10MarkQuestions = 'Cannot be negative';
    if (formData.noOf15MarkQuestions < 0) newErrors.noOf15MarkQuestions = 'Cannot be negative';

    // Validate total marks matches calculation
    if (formData.totalMarks !== calculatedTotalMarks) {
      newErrors.totalMarks = `Total marks should be ${calculatedTotalMarks} (calculated from question distribution)`;
    }

    // Validate total time for Exam type
    if (formData.type === 'Exam') {
      if (formData.totalTime === null || formData.totalTime === undefined || formData.totalTime <= 0) {
        newErrors.totalTime = 'Total time is required and must be greater than 0 for Exam type';
      }
    } else {
      // For Daily type, ensure totalTime is null
      if (formData.totalTime !== null && formData.totalTime !== undefined) {
        newErrors.totalTime = 'Total time should be empty for Daily type';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (isEditMode && configuration) {
      const updateRequest: UIPracticeConfigurationUpdateRequest = {
        id: configuration.id,
        noOf1MarkQuestions: formData.noOf1MarkQuestions,
        noOf2MarkQuestions: formData.noOf2MarkQuestions,
        noOf5MarkQuestions: formData.noOf5MarkQuestions,
        noOf10MarkQuestions: formData.noOf10MarkQuestions,
        noOf15MarkQuestions: formData.noOf15MarkQuestions,
        totalMarks: formData.totalMarks,
        totalTime: formData.type === 'Exam' ? formData.totalTime : null
      };
      onUpdate(updateRequest);
    } else {
      const createRequest: UIPracticeConfigurationCreateRequest = {
        type: formData.type,
        noOf1MarkQuestions: formData.noOf1MarkQuestions,
        noOf2MarkQuestions: formData.noOf2MarkQuestions,
        noOf5MarkQuestions: formData.noOf5MarkQuestions,
        noOf10MarkQuestions: formData.noOf10MarkQuestions,
        noOf15MarkQuestions: formData.noOf15MarkQuestions,
        totalMarks: formData.totalMarks,
        totalTime: formData.type === 'Exam' ? formData.totalTime : null
      };
      onCreate(createRequest);
    }
  };

  const handleQuestionCountChange = (field: string, value: string) => {
    const numValue = parseInt(value) || 0;
    setFormData(prev => ({ ...prev, [field]: numValue }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? 'Edit Practice Configuration' : 'Create Practice Configuration'}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? 'Update the practice configuration settings.'
              : 'Create a new practice configuration for daily practice or exams.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Selector */}
          <div className="space-y-2">
            <Label htmlFor="type">Configuration Type *</Label>
            <Select
              value={formData.type}
              onValueChange={(value) => {
                const newType = value as 'Daily' | 'Exam';
                setFormData(prev => ({
                  ...prev,
                  type: newType,
                  totalTime: newType === 'Daily' ? null : prev.totalTime
                }));
              }}
              disabled={isEditMode} // Type cannot be changed in edit mode
            >
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Daily">Daily Practice</SelectItem>
                <SelectItem value="Exam">Exam</SelectItem>
              </SelectContent>
            </Select>
            {isEditMode && (
              <p className="text-xs text-muted-foreground">
                Configuration type cannot be changed after creation
              </p>
            )}
          </div>

          {/* Question Distribution */}
          <div className="space-y-4">
            <Label>Question Distribution by Marks *</Label>
            <div className="grid grid-cols-5 gap-4">
              {/* 1 Mark Questions */}
              <div className="space-y-2">
                <Label htmlFor="noOf1MarkQuestions" className="text-xs">
                  1 Mark Questions
                </Label>
                <Input
                  id="noOf1MarkQuestions"
                  type="number"
                  min="0"
                  value={formData.noOf1MarkQuestions}
                  onChange={(e) => handleQuestionCountChange('noOf1MarkQuestions', e.target.value)}
                  className={errors.noOf1MarkQuestions ? 'border-red-500' : ''}
                />
                {errors.noOf1MarkQuestions && (
                  <p className="text-xs text-red-500">{errors.noOf1MarkQuestions}</p>
                )}
              </div>

              {/* 2 Mark Questions */}
              <div className="space-y-2">
                <Label htmlFor="noOf2MarkQuestions" className="text-xs">
                  2 Mark Questions
                </Label>
                <Input
                  id="noOf2MarkQuestions"
                  type="number"
                  min="0"
                  value={formData.noOf2MarkQuestions}
                  onChange={(e) => handleQuestionCountChange('noOf2MarkQuestions', e.target.value)}
                  className={errors.noOf2MarkQuestions ? 'border-red-500' : ''}
                />
                {errors.noOf2MarkQuestions && (
                  <p className="text-xs text-red-500">{errors.noOf2MarkQuestions}</p>
                )}
              </div>

              {/* 5 Mark Questions */}
              <div className="space-y-2">
                <Label htmlFor="noOf5MarkQuestions" className="text-xs">
                  5 Mark Questions
                </Label>
                <Input
                  id="noOf5MarkQuestions"
                  type="number"
                  min="0"
                  value={formData.noOf5MarkQuestions}
                  onChange={(e) => handleQuestionCountChange('noOf5MarkQuestions', e.target.value)}
                  className={errors.noOf5MarkQuestions ? 'border-red-500' : ''}
                />
                {errors.noOf5MarkQuestions && (
                  <p className="text-xs text-red-500">{errors.noOf5MarkQuestions}</p>
                )}
              </div>

              {/* 10 Mark Questions */}
              <div className="space-y-2">
                <Label htmlFor="noOf10MarkQuestions" className="text-xs">
                  10 Mark Questions
                </Label>
                <Input
                  id="noOf10MarkQuestions"
                  type="number"
                  min="0"
                  value={formData.noOf10MarkQuestions}
                  onChange={(e) => handleQuestionCountChange('noOf10MarkQuestions', e.target.value)}
                  className={errors.noOf10MarkQuestions ? 'border-red-500' : ''}
                />
                {errors.noOf10MarkQuestions && (
                  <p className="text-xs text-red-500">{errors.noOf10MarkQuestions}</p>
                )}
              </div>

              {/* 15 Mark Questions */}
              <div className="space-y-2">
                <Label htmlFor="noOf15MarkQuestions" className="text-xs">
                  15 Mark Questions
                </Label>
                <Input
                  id="noOf15MarkQuestions"
                  type="number"
                  min="0"
                  value={formData.noOf15MarkQuestions}
                  onChange={(e) => handleQuestionCountChange('noOf15MarkQuestions', e.target.value)}
                  className={errors.noOf15MarkQuestions ? 'border-red-500' : ''}
                />
                {errors.noOf15MarkQuestions && (
                  <p className="text-xs text-red-500">{errors.noOf15MarkQuestions}</p>
                )}
              </div>
            </div>
            {errors.questions && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{errors.questions}</AlertDescription>
              </Alert>
            )}
          </div>

          {/* Total Marks (Auto-calculated, read-only) */}
          <div className="space-y-2">
            <Label htmlFor="totalMarks">Total Marks *</Label>
            <Input
              id="totalMarks"
              type="number"
              value={formData.totalMarks}
              readOnly
              className="bg-gray-50"
            />
            <p className="text-xs text-muted-foreground">
              Automatically calculated from question distribution
            </p>
            {errors.totalMarks && (
              <p className="text-xs text-red-500">{errors.totalMarks}</p>
            )}
          </div>

          {/* Total Time (Only for Exam type) */}
          {formData.type === 'Exam' && (
            <div className="space-y-2">
              <Label htmlFor="totalTime">Total Time (minutes) *</Label>
              <Input
                id="totalTime"
                type="number"
                min="1"
                value={formData.totalTime || ''}
                onChange={(e) => {
                  const value = e.target.value === '' ? null : parseInt(e.target.value);
                  setFormData(prev => ({ ...prev, totalTime: value }));
                }}
                placeholder="e.g., 60, 90, 120"
                className={errors.totalTime ? 'border-red-500' : ''}
              />
              <p className="text-xs text-muted-foreground">
                Total time allowed for the exam in minutes
              </p>
              {errors.totalTime && (
                <p className="text-xs text-red-500">{errors.totalTime}</p>
              )}
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : isEditMode ? 'Update Configuration' : 'Create Configuration'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

