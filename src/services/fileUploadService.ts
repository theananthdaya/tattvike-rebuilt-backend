/**
 * File Upload Service
 * Handles file validation and preparation for AI service
 * Files are NOT stored in Supabase Storage - they are passed directly to AI service
 * Only file metadata is saved to the database
 */

export interface FileUploadOptions {
  file: File;
  onProgress?: (progress: number) => void; // Progress callback (0-100) - for UI feedback only
}

export interface FileUploadResult {
  fileName: string;
  fileSize: number;
  fileType: string;
  file: File; // File object to be passed to AI service
}

export interface FileValidationError {
  field: 'type' | 'size' | 'name';
  message: string;
}

/**
 * Validate PDF file
 */
export function validatePDFFile(file: File): FileValidationError | null {
  // Check file type
  if (file.type !== 'application/pdf') {
    return {
      field: 'type',
      message: 'Only PDF files are allowed'
    };
  }

  // Check file size (max 50MB)
  const maxSize = 50 * 1024 * 1024; // 50MB in bytes
  if (file.size > maxSize) {
    return {
      field: 'size',
      message: `File size exceeds maximum allowed size of ${maxSize / (1024 * 1024)}MB`
    };
  }

  // Check file name (basic validation)
  if (!file.name || file.name.trim().length === 0) {
    return {
      field: 'name',
      message: 'File name is required'
    };
  }

  return null;
}

/**
 * Prepare file for AI service upload
 * Validates the file and returns file metadata
 * The actual file will be passed to AI service (integration to be done later)
 */
export async function prepareFileForAI(
  options: FileUploadOptions
): Promise<FileUploadResult> {
  const { file, onProgress } = options;

  // Validate file
  const validationError = validatePDFFile(file);
  if (validationError) {
    throw new Error(validationError.message);
  }

  // Simulate progress for UI feedback (since we're not actually uploading)
  if (onProgress) {
    // Simulate upload progress
    const steps = [10, 30, 50, 70, 90, 100];
    for (const step of steps) {
      await new Promise(resolve => setTimeout(resolve, 100));
      onProgress(step);
    }
  }

  return {
    fileName: file.name,
    fileSize: file.size,
    fileType: file.type,
    file: file // Return file object to be passed to AI service
  };
}

