import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { X, Plus } from 'lucide-react';
import { useBoardManagement } from '@/hooks/useBoardManagement';
import { UIBoardCreateRequest } from '@/lib/types/uiModels';

interface CreateBoardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateBoardDialog({ open, onOpenChange }: CreateBoardDialogProps) {
  const [formData, setFormData] = useState<UIBoardCreateRequest>({
    title: '',
    description: '',
    countryCode: '',
    grades: []
  });

  const { createBoardMutation, countries, isLoadingCountries } = useBoardManagement();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.title.trim() && formData.countryCode && formData.grades.length > 0) {
      try {
        await createBoardMutation.mutateAsync(formData);
        // Close dialog and reset form only on success
        onOpenChange(false);
      setFormData({
        title: '',
        description: '',
        countryCode: '',
        grades: []
      });
      } catch (error) {
        // Error is already handled by the mutation's onError handler
        // Dialog stays open so user can fix the issue
      }
    }
  };

  const handleAddGrade = () => {
    const newGrade = Math.max(0, ...formData.grades) + 1;
    if (newGrade <= 12 && !formData.grades.includes(newGrade)) {
      setFormData(prev => ({
        ...prev,
        grades: [...prev.grades, newGrade].sort((a, b) => a - b)
      }));
    }
  };

  const handleRemoveGrade = (grade: number) => {
    setFormData(prev => ({
      ...prev,
      grades: prev.grades.filter(g => g !== grade)
    }));
  };

  const handleGradeChange = (oldGrade: number, newGrade: number) => {
    if (newGrade >= 1 && newGrade <= 12 && !formData.grades.includes(newGrade)) {
      setFormData(prev => ({
        ...prev,
        grades: prev.grades.map(g => g === oldGrade ? newGrade : g).sort((a, b) => a - b)
      }));
    }
  };

  // Countries are now loaded from the service via useBoardCreation hook

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Educational Board</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            {/* Board Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Board Title *</Label>
              <Input
                id="title"
                placeholder="e.g., CBSE, ICSE, IB"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                required
              />
            </div>

            {/* Board Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Brief description of the board"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>

            {/* Country */}
            <div className="space-y-2">
              <Label htmlFor="country">Country *</Label>
              <Select
                value={formData.countryCode}
                onValueChange={(value) => setFormData(prev => ({ ...prev, countryCode: value }))}
                required
                disabled={isLoadingCountries}
              >
                <SelectTrigger>
                  <SelectValue placeholder={isLoadingCountries ? "Loading countries..." : "Select a country"} />
                </SelectTrigger>
                <SelectContent>
                  {isLoadingCountries ? (
                    <div className="p-2 text-center text-sm text-muted-foreground">
                      Loading countries...
                    </div>
                  ) : countries.length === 0 ? (
                    <div className="p-2 text-center text-sm text-muted-foreground">
                      No countries available
                    </div>
                  ) : (
                    countries.map((country) => (
                      <SelectItem key={country.code} value={country.code}>
                        {country.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Grades */}
            <div className="space-y-2">
              <Label>Grades *</Label>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddGrade}
                    disabled={formData.grades.length >= 12}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Grade
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    {formData.grades.length}/12 grades
                  </span>
                </div>
                
                {formData.grades.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    No grades selected. Please add at least one grade.
                  </p>
                )}
                
                <div className="flex flex-wrap gap-2">
                  {formData.grades.map((grade) => (
                    <div key={grade} className="flex items-center gap-1">
                      <Select
                        value={grade.toString()}
                        onValueChange={(value) => handleGradeChange(grade, parseInt(value))}
                      >
                        <SelectTrigger className="w-20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => (
                            <SelectItem key={g} value={g.toString()}>
                              {g}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveGrade(grade)}
                        className="h-8 w-8 text-destructive"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Error Display */}
          {createBoardMutation.isError && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive">{createBoardMutation.error.message}</p>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createBoardMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createBoardMutation.isPending || !formData.title.trim() || !formData.countryCode || formData.grades.length === 0}
            >
              {createBoardMutation.isPending ? 'Creating...' : 'Create Board'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
