import { supabase } from './supabase';
import type { ApiResponse } from '../types';

const BUCKET_NAME = 'Template-Images';

/**
 * Storage Service
 * 
 * Handles file uploads to Supabase Storage.
 * Images are stored as {templateId}/{filename}
 */
class StorageService {
  /**
   * Uploads an image for a template
   */
  async uploadTemplateImage(
    templateId: string,
    file: File
  ): Promise<ApiResponse<string>> {
    // Generate unique filename
    const fileExt = file.name.split('.').pop();
    const fileName = `image.${fileExt}`;
    const filePath = `${templateId}/${fileName}`;

    // Upload to storage
    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true, // Replace if exists
      });

    if (uploadError) {
      return { data: null, error: uploadError.message };
    }

    return { data: filePath, error: null };
  }

  /**
   * Gets the public URL for a template image
   */
  getPublicUrl(filePath: string): string {
    const { data } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);
    
    return data.publicUrl;
  }

  /**
   * Deletes a specific file from template images bucket
   */
  async deleteFile(filePath: string): Promise<ApiResponse<null>> {
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([filePath]);

    return {
      data: null,
      error: error?.message ?? null,
    };
  }

  /**
   * Deletes a template's image folder
   */
  async deleteTemplateImages(templateId: string): Promise<ApiResponse<null>> {
    const { data: files, error: listError } = await supabase.storage
      .from(BUCKET_NAME)
      .list(templateId);

    if (listError) {
      return { data: null, error: listError.message };
    }

    if (files && files.length > 0) {
      const filePaths = files.map((file) => `${templateId}/${file.name}`);
      const { error: deleteError } = await supabase.storage
        .from(BUCKET_NAME)
        .remove(filePaths);

      if (deleteError) {
        return { data: null, error: deleteError.message };
      }
    }

    return { data: null, error: null };
  }
}

export const storageService = new StorageService();
