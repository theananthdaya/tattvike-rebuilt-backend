import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { UIContentValidation } from '@/lib/types/uiModels';
import { CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface ContentValidationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  validation: UIContentValidation | null | undefined;
  isValidating: boolean;
  onValidate: () => void;
}

export function ContentValidationModal({
  open,
  onOpenChange,
  validation,
  isValidating,
  onValidate
}: ContentValidationModalProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'needs_review':
        return <AlertCircle className="w-5 h-5 text-orange-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'passed':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Passed</Badge>;
      case 'failed':
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Failed</Badge>;
      case 'needs_review':
        return <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">Needs Review</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Content Validation</DialogTitle>
          <DialogDescription>
            Review validation results for subject content completeness and quality
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {isValidating ? (
            <div className="flex flex-col items-center justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-4" />
              <p className="text-gray-600">Validating content...</p>
            </div>
          ) : validation ? (
            <>
              {/* Overall Status */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">Overall Status</h3>
                    <p className="text-sm text-gray-600">
                      {validation.validationStatus === 'complete' 
                        ? 'All validations passed' 
                        : 'Some validations need attention'}
                    </p>
                  </div>
                  {getStatusBadge(validation.validationStatus)}
                </div>

                {/* Score */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Validation Score</span>
                    <span className="font-semibold">{validation.overallScore}%</span>
                  </div>
                  <Progress value={validation.overallScore} className="h-2" />
                </div>
              </div>

              {/* Validation Steps */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Validation Steps</h3>
                <div className="space-y-3">
                  {validation.validationSteps.map((step, index) => (
                    <div
                      key={index}
                      className="border rounded-lg p-4 space-y-2"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          {getStatusIcon(step.status)}
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{step.step}</h4>
                            <p className="text-sm text-gray-600 mt-1">{step.details}</p>
                            {step.issues && step.issues.length > 0 && (
                              <div className="mt-2 space-y-1">
                                {step.issues.map((issue, issueIndex) => (
                                  <div
                                    key={issueIndex}
                                    className="text-sm text-red-600 flex items-start gap-2"
                                  >
                                    <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                    <span>{issue}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="ml-4">
                          {getStatusBadge(step.status)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Required */}
              {validation.needsManualReview && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-orange-900">Manual Review Required</h4>
                      <p className="text-sm text-orange-800 mt-1">
                        Please address the issues identified above before publishing the subject.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Validated At */}
              {validation.validatedAt && (
                <div className="text-xs text-gray-500 text-center">
                  Last validated: {new Date(validation.validatedAt).toLocaleString()}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">No validation results available</p>
              <Button onClick={onValidate}>
                Run Validation
              </Button>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-2">
            {!validation && !isValidating && (
              <Button onClick={onValidate}>
                Run Validation
              </Button>
            )}
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}


