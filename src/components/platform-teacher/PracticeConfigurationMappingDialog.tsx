import React, { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { usePracticeConfiguration } from '@/hooks/usePracticeConfiguration';
import { getAssignedBoardSubjects } from '@/services/platformTeacherService';
import { getSubjectsUsingConfigurationAsSummaries } from '@/services/practiceConfigurationService';
import { UIPracticeConfiguration, UIBoardSubjectSummary } from '@/lib/types/uiModels';
import { AlertCircle, Search, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';

interface PracticeConfigurationMappingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  configuration: UIPracticeConfiguration | null;
  platformTeacherId: string;
  onMappingComplete?: () => void;
}

export function PracticeConfigurationMappingDialog({
  open,
  onOpenChange,
  configuration,
  platformTeacherId,
  onMappingComplete
}: PracticeConfigurationMappingDialogProps) {
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');

  const {
    bulkMapToSubjects,
    isBulkMapping
  } = usePracticeConfiguration(platformTeacherId);

  // Fetch all subjects assigned to platform teacher with board and grade information
  const { data: allSubjects = [], isLoading: isLoadingSubjects } = useQuery({
    queryKey: ['platform-teacher-subjects', platformTeacherId],
    queryFn: () => getAssignedBoardSubjects(platformTeacherId),
    enabled: open && !!platformTeacherId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch subjects already using this configuration with board and grade information
  const { data: subjectsUsingConfig = [], isLoading: isLoadingUsage } = useQuery({
    queryKey: ['subjects-using-config', configuration?.id],
    queryFn: () => {
      if (!configuration?.id) return [];
      return getSubjectsUsingConfigurationAsSummaries(configuration.id);
    },
    enabled: open && !!configuration?.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Initialize selected subjects with those already using the configuration
  useEffect(() => {
    if (subjectsUsingConfig.length > 0 && selectedSubjectIds.size === 0) {
      const alreadyUsingIds = new Set(subjectsUsingConfig.map(s => s.id));
      setSelectedSubjectIds(alreadyUsingIds);
    }
  }, [subjectsUsingConfig]);

  // Filter subjects based on search query
  const filteredSubjects = useMemo(() => {
    if (!searchQuery.trim()) return allSubjects;

    const query = searchQuery.toLowerCase();
    return allSubjects.filter(subject =>
      subject.title.toLowerCase().includes(query) ||
      subject.boardGradeId?.toLowerCase().includes(query) ||
      subject.boardTitle?.toLowerCase().includes(query) ||
      subject.grade?.toString().includes(query)
    );
  }, [allSubjects, searchQuery]);

  const handleSubjectToggle = (subjectId: string) => {
    setSelectedSubjectIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(subjectId)) {
        newSet.delete(subjectId);
      } else {
        newSet.add(subjectId);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    setSelectedSubjectIds(new Set(filteredSubjects.map(s => s.id)));
  };

  const handleDeselectAll = () => {
    setSelectedSubjectIds(new Set());
  };

  const handleApplyMapping = async () => {
    if (!configuration) return;

    const subjectIds = Array.from(selectedSubjectIds);
    if (subjectIds.length === 0) {
      alert('Please select at least one subject');
      return;
    }

    if (window.confirm(`Apply this practice configuration to ${subjectIds.length} subject(s)?`)) {
      bulkMapToSubjects({
        configId: configuration.id,
        subjectIds
      });
      onMappingComplete?.();
      onOpenChange(false);
    }
  };

  const isSubjectUsingConfig = (subjectId: string) => {
    return subjectsUsingConfig.some(s => s.id === subjectId);
  };

  if (!configuration) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Map Practice Configuration to Subjects</DialogTitle>
          <DialogDescription>
            Select subjects to apply the "{configuration.type} - {configuration.totalMarks} marks" configuration.
            Topics in selected subjects will automatically inherit this configuration.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Configuration Summary */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <div className="font-medium mb-1">Configuration Details:</div>
              <div className="text-sm space-y-1">
                <div>Type: {configuration.type}</div>
                <div>Total Marks: {configuration.totalMarks}</div>
                <div>Question Distribution: {configuration.noOf1MarkQuestions}×1M, {configuration.noOf2MarkQuestions}×2M, {configuration.noOf5MarkQuestions}×5M, {configuration.noOf10MarkQuestions}×10M, {configuration.noOf15MarkQuestions}×15M</div>
              </div>
            </AlertDescription>
          </Alert>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search subjects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Bulk Actions */}
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              {selectedSubjectIds.size} of {filteredSubjects.length} selected
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSelectAll}
                disabled={filteredSubjects.length === 0}
              >
                Select All
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleDeselectAll}
                disabled={selectedSubjectIds.size === 0}
              >
                Deselect All
              </Button>
            </div>
          </div>

          {/* Subjects List */}
          {isLoadingSubjects || isLoadingUsage ? (
            <div className="text-center py-8 text-gray-500">
              Loading subjects...
            </div>
          ) : filteredSubjects.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {searchQuery ? 'No subjects found matching your search' : 'No subjects available'}
            </div>
          ) : (
            <div className="border rounded-lg max-h-[400px] overflow-y-auto">
              <div className="divide-y">
                {filteredSubjects.map((subject) => {
                  const isSelected = selectedSubjectIds.has(subject.id);
                  const isUsingConfig = isSubjectUsingConfig(subject.id);

                  return (
                    <div
                      key={subject.id}
                      className={`p-4 hover:bg-gray-50 transition-colors ${
                        isSelected ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Checkbox
                          id={`subject-${subject.id}`}
                          checked={isSelected}
                          onCheckedChange={() => handleSubjectToggle(subject.id)}
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <Label
                              htmlFor={`subject-${subject.id}`}
                              className="font-medium cursor-pointer flex-1"
                            >
                              {subject.title}
                            </Label>
                            {isUsingConfig && (
                              <Badge variant="secondary" className="text-xs">
                                <CheckCircle2 className="w-3 h-3 mr-1" />
                                Currently using
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mt-1">
                            Board/Grade: {subject.boardTitle && subject.grade ? `${subject.boardTitle} Grade ${subject.grade}` : 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Info Message */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-sm">
              Note: Topics in selected subjects will automatically inherit this practice configuration.
              You don't need to map configurations to individual topics.
            </AlertDescription>
          </Alert>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isBulkMapping}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleApplyMapping}
            disabled={isBulkMapping || selectedSubjectIds.size === 0}
          >
            {isBulkMapping ? 'Applying...' : `Apply to ${selectedSubjectIds.size} Subject(s)`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

