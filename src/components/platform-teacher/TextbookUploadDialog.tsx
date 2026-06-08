import React, { useState, useRef, useCallback } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { prepareFileForAI, validatePDFFile } from '@/services/fileUploadService';
import { Upload, FileText, X, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

interface TextbookUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subjectId: string;
  subjectTitle?: string;
  onUpload: (file: File, fileName: string, fileSize: number, fileType: string) => void;
  isUploading?: boolean;
  existingTextbook?: {
    fileName: string;
    fileSize: number;
    uploadedAt?: string;
  } | null;
}

export function TextbookUploadDialog({
  open,
  onOpenChange,
  subjectId,
  subjectTitle,
  onUpload,
  isUploading = false,
  existingTextbook
}: TextbookUploadDialogProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset state when dialog opens/closes
  React.useEffect(() => {
    if (!open) {
      setSelectedFile(null);
      setUploadProgress(0);
      setError(null);
      setIsPreparing(false);
      setIsDragOver(false);
    }
  }, [open]);

  const handleFileSelect = useCallback((file: File) => {
    setError(null);
    
    // Validate file
    const validationError = validatePDFFile(file);
    if (validationError) {
      setError(validationError.message);
      return;
    }

    setSelectedFile(file);
  }, []);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setError(null);
    setIsPreparing(true);
    setUploadProgress(0);

    try {
      // Prepare file for AI service (validates and simulates progress)
      const result = await prepareFileForAI({
        file: selectedFile,
        onProgress: (progress) => {
          setUploadProgress(progress);
        }
      });

      // Call the upload handler with file and metadata
      onUpload(result.file, result.fileName, result.fileSize, result.fileType);
      
      // Reset and close dialog
      setSelectedFile(null);
      setUploadProgress(0);
      setIsPreparing(false);
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to prepare file');
      setIsPreparing(false);
      setUploadProgress(0);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Upload Textbook</DialogTitle>
          <DialogDescription>
            {subjectTitle ? `Upload PDF textbook for ${subjectTitle}` : 'Upload PDF textbook file'}
            {existingTextbook && (
              <span className="block mt-1 text-sm text-amber-600">
                Current: {existingTextbook.fileName} (will be replaced)
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Info Alert */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-sm">
              The file will be sent to AI service for content extraction. Only file metadata will be saved to the database.
            </AlertDescription>
          </Alert>

          {/* Drag and Drop Zone */}
          {!selectedFile && (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                isDragOver
                  ? 'border-blue-400 bg-blue-50'
                  : 'border-gray-300 bg-gray-50 hover:border-gray-400'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileInputChange}
                className="hidden"
                id="textbook-file-input"
              />
              <label htmlFor="textbook-file-input" className="cursor-pointer">
                <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-sm font-medium text-gray-700 mb-2">
                  Drag and drop PDF file here, or click to browse
                </p>
                <p className="text-xs text-gray-500">
                  PDF files only, max 50MB
                </p>
              </label>
            </div>
          )}

          {/* Selected File Display */}
          {selectedFile && (
            <div className="border rounded-lg p-4 bg-gray-50">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatFileSize(selectedFile.size)}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={handleRemoveFile}
                      disabled={isPreparing || isUploading}
                      className="flex-shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Upload Progress */}
          {(isPreparing || isUploading) && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">
                  {isPreparing ? 'Preparing file...' : 'Saving metadata...'}
                </span>
                <span className="text-gray-500">{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="h-2" />
            </div>
          )}

          {/* Error Display */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Existing Textbook Info */}
          {existingTextbook && !selectedFile && (
            <Alert>
              <FileText className="h-4 w-4" />
              <AlertDescription>
                <div className="text-sm">
                  <p className="font-medium">Current textbook:</p>
                  <p className="text-gray-600">{existingTextbook.fileName}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {existingTextbook.uploadedAt
                      ? `Uploaded: ${new Date(existingTextbook.uploadedAt).toLocaleDateString()}`
                      : 'Upload date not available'}
                  </p>
                </div>
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPreparing || isUploading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleUpload}
            disabled={!selectedFile || isPreparing || isUploading}
          >
            {isPreparing || isUploading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {isPreparing ? 'Preparing...' : 'Uploading...'}
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                Upload Textbook
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

