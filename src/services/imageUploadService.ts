/**
 * Image Upload Service
 * Handles image uploads to Supabase Storage
 */

import { supabase } from '@/lib/supabase';

export interface ImageUploadOptions {
  file: File;
  bucket: string;
  path?: string; // Optional path within bucket (e.g., 'school-logos/')
  onProgress?: (progress: number) => void;
}

export interface ImageUploadResult {
  url: string;
  path: string;
}

/**
 * Upload an image to Supabase Storage
 */
export async function uploadImage(options: ImageUploadOptions): Promise<ImageUploadResult> {
  const { file, bucket, path = '', onProgress } = options;

  // Validate file type
  if (!file.type.startsWith('image/')) {
    throw new Error('File must be an image');
  }

  // Validate file size (max 5MB)
  const maxSize = 5 * 1024 * 1024; // 5MB in bytes
  if (file.size > maxSize) {
    throw new Error(`File size exceeds maximum allowed size of ${maxSize / (1024 * 1024)}MB`);
  }

  // Check if user is authenticated
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !session) {
    throw new Error('You must be logged in to upload images. Please refresh the page and try again.');
  }

  // Generate unique filename
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 15);
  const fileExtension = file.name.split('.').pop();
  const fileName = `${timestamp}-${randomString}.${fileExtension}`;
  const filePath = path ? `${path}${fileName}` : fileName;

  try {
    // Upload file to Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      // Provide helpful error messages for common RLS issues
      if (error.message.includes('row-level security') || error.message.includes('RLS')) {
        throw new Error(
          `Storage bucket "${bucket}" requires Row Level Security (RLS) policies to be configured. ` +
          `Please ensure the bucket exists and has proper RLS policies set up. ` +
          `Contact your administrator or check Supabase Storage settings.`
        );
      }
      if (error.message.includes('Bucket not found')) {
        throw new Error(
          `Storage bucket "${bucket}" does not exist. ` +
          `Please create the bucket in Supabase Dashboard → Storage.`
        );
      }
      throw new Error(`Failed to upload image: ${error.message}`);
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);

    if (!urlData?.publicUrl) {
      throw new Error('Failed to get public URL for uploaded image');
    }

    if (onProgress) {
      onProgress(100);
    }

    return {
      url: urlData.publicUrl,
      path: filePath
    };
  } catch (error) {
    console.error('[imageUploadService] Error uploading image:', error);
    throw error;
  }
}

/**
 * Delete an image from Supabase Storage
 */
export async function deleteImage(bucket: string, path: string): Promise<void> {
  try {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path]);

    if (error) {
      throw new Error(`Failed to delete image: ${error.message}`);
    }
  } catch (error) {
    console.error('[imageUploadService] Error deleting image:', error);
    throw error;
  }
}
