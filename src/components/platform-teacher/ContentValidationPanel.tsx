import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { UIContentValidation, UIContentValidationStep } from '@/lib/types/uiModels';
import { CheckCircle, XCircle, AlertCircle, Loader2, RefreshCw } from 'lucide-react';

interface ContentValidationPanelProps {
  validation: UIContentValidation | null | undefined;
  isValidating: boolean;
  onValidate: () => void;
  subjectId: string;
}

export function ContentValidationPanel({
  validation,
  isValidating,
  onValidate,
  subjectId
}: ContentValidationPanelProps) {
  const getStatusBadge = (status: UIContentValidation['validationStatus']) => {
    switch (status) {
      case 'complete':
        return <Badge className="bg-green-100 text-green-800">Complete</Badge>;
      case 'failed':
        return <Badge className="bg-red-100 text-red-800">Failed</Badge>;
      case 'in_progress':
        return <Badge className="bg-blue-100 text-blue-800">In Progress</Badge>;
      case 'pending':
      default:
        return <Badge variant="outline">Not Validated</Badge>;
    }
  };

  const getStepStatusIcon = (status: UIContentValidationStep['status']) => {
    switch (status) {
      case 'passed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'needs_review':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      case 'pending':
      default:
        return <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />;
    }
  };

  const getStepStatusColor = (status: UIContentValidationStep['status']) => {
    switch (status) {
      case 'passed':
        return 'border-green-200 bg-green-50';
      case 'failed':
        return 'border-red-200 bg-red-50';
      case 'needs_review':
        return 'border-yellow-200 bg-yellow-50';
      case 'pending':
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  return (
    <div className="space-y-6">
      {/* Validation Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Content Validation</CardTitle>
              <CardDescription>
                Validate subject content completeness and quality
              </CardDescription>
            </div>
            <Button
              onClick={onValidate}
              disabled={isValidating}
              className="min-w-[140px]"
            >
              {isValidating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Validating...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Validate Content
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {!validation && !isValidating && (
            <div className="text-center py-8 text-muted-foreground">
              <AlertCircle className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>Click "Validate Content" to run validation checks</p>
            </div>
          )}

          {isValidating && !validation && (
            <div className="text-center py-8">
              <Loader2 className="w-12 h-12 mx-auto mb-4 text-blue-600 animate-spin" />
              <p className="text-muted-foreground">Running validation checks...</p>
            </div>
          )}

          {validation && (
            <div className="space-y-6">
              {/* Overall Status */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">Overall Status:</span>
                  {getStatusBadge(validation.validationStatus)}
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-900">
                    {validation.overallScore}%
                  </div>
                  <div className="text-xs text-muted-foreground">Validation Score</div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <Progress value={validation.overallScore} className="h-2" />
                <p className="text-xs text-muted-foreground">
                  {validation.validatedAt && `Last validated: ${new Date(validation.validatedAt).toLocaleString()}`}
                </p>
              </div>

              {/* Validation Steps */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold">Validation Steps</h3>
                {validation.validationSteps.map((step, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border ${getStepStatusColor(step.status)}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5">
                        {getStepStatusIcon(step.status)}
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm">{step.step}</span>
                          <Badge
                            variant={
                              step.status === 'passed'
                                ? 'default'
                                : step.status === 'failed'
                                ? 'destructive'
                                : 'secondary'
                            }
                            className="text-xs"
                          >
                            {step.status === 'passed'
                              ? 'Passed'
                              : step.status === 'failed'
                              ? 'Failed'
                              : step.status === 'needs_review'
                              ? 'Needs Review'
                              : 'Pending'}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{step.details}</p>
                        {step.issues && step.issues.length > 0 && (
                          <Alert className="mt-2">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle className="text-xs">Issues Found</AlertTitle>
                            <AlertDescription>
                              <ul className="list-disc list-inside text-xs space-y-1 mt-2">
                                {step.issues.map((issue, issueIndex) => (
                                  <li key={issueIndex}>{issue}</li>
                                ))}
                              </ul>
                            </AlertDescription>
                          </Alert>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Items */}
              {validation.needsManualReview && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Manual Review Required</AlertTitle>
                  <AlertDescription>
                    Some validation checks failed. Please review the issues above and fix them before publishing the subject.
                  </AlertDescription>
                </Alert>
              )}

              {validation.validationStatus === 'complete' && (
                <Alert className="border-green-200 bg-green-50">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertTitle className="text-green-800">Validation Complete</AlertTitle>
                  <AlertDescription className="text-green-700">
                    All validation checks passed. The subject is ready to be marked as complete and published.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

