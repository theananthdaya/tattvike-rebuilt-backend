import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface SchoolUsage {
  schoolId: string;
  schoolName: string;
  status: string;
}

interface UnpublishSubjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUnpublish: () => void;
  isUnpublishing?: boolean;
  subjectTitle: string;
  subjectId: string;
  usageInfo?: SchoolUsage[];
  isLoadingUsage?: boolean;
}

export function UnpublishSubjectDialog({
  open,
  onOpenChange,
  onUnpublish,
  isUnpublishing = false,
  subjectTitle,
  subjectId,
  usageInfo = [],
  isLoadingUsage = false,
}: UnpublishSubjectDialogProps) {
  const hasInUseSchools = usageInfo.length > 0;

  const handleUnpublish = () => {
    onUnpublish();
  };

  const handleClose = () => {
    if (!isUnpublishing) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Unpublish Subject</DialogTitle>
          <DialogDescription>
            Unpublish "{subjectTitle}" to enable editing. This will change the subject status from "published" to "complete".
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Loading State */}
          {isLoadingUsage && (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
              <span className="ml-2 text-sm text-gray-600">Checking subject usage...</span>
            </div>
          )}

          {/* InUse Warning */}
          {!isLoadingUsage && hasInUseSchools && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <div className="font-semibold mb-2">
                  Warning: This subject is currently in use by {usageInfo.length} school{usageInfo.length !== 1 ? 's' : ''}:
                </div>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {usageInfo.map((usage) => (
                    <li key={usage.schoolId}>{usage.schoolName}</li>
                  ))}
                </ul>
                <div className="mt-2 text-sm">
                  Unpublishing this subject may affect these schools. Please proceed with caution.
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* No Usage Info */}
          {!isLoadingUsage && !hasInUseSchools && (
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>
                This subject is not currently in use by any schools. You can safely unpublish it.
              </AlertDescription>
            </Alert>
          )}

          {/* Info Message */}
          <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-md">
            <p className="font-medium mb-1">After unpublishing:</p>
            <ul className="list-disc list-inside space-y-1 text-gray-600">
              <li>Subject status will change from "published" to "complete"</li>
              <li>You will be able to edit the subject content</li>
              <li>Subject will no longer be available for new school assignments</li>
              <li>Existing school assignments will remain (status: {hasInUseSchools ? '"in_use"' : '"assigned"'})</li>
            </ul>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isUnpublishing}
          >
            Cancel
          </Button>
          <Button
            onClick={handleUnpublish}
            disabled={isUnpublishing}
            variant={hasInUseSchools ? 'destructive' : 'default'}
          >
            {isUnpublishing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Unpublishing...
              </>
            ) : (
              'Unpublish Subject'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

