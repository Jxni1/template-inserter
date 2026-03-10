import { supabase } from './supabase';
import type { ApiResponse } from '../types';

const BUCKET_NAME = 'Template-Assets';

type AssetFolder = 'css' | 'js' | 'images' | 'fonts' | 'videos';

// Files from folder upload have webkitRelativePath
type FileWithPath = File & { readonly webkitRelativePath: string };

/**
 * Assets Service
 * 
 * Handles multi-file uploads for template assets.
 * Preserves folder structure from uploads.
 */
class AssetsService {
  /**
   * Uploads multiple CSS files for a template (paths saved to DB)
   */
  async uploadCssFiles(
    templateId: string,
    files: FileWithPath[]
  ): Promise<ApiResponse<string[]>> {
    return this.uploadFilesWithPaths(templateId, 'css', files);
  }

  /**
   * Uploads multiple JS files for a template (paths saved to DB)
   */
  async uploadJsFiles(
    templateId: string,
    files: FileWithPath[]
  ): Promise<ApiResponse<string[]>> {
    return this.uploadFilesWithPaths(templateId, 'js', files);
  }

  /**
   * Uploads image files preserving folder structure (NOT saved to DB)
   */
  async uploadImageFiles(
    templateId: string,
    files: FileWithPath[]
  ): Promise<ApiResponse<null>> {
    return this.uploadFilesNoTrack(templateId, 'images', files);
  }

  /**
   * Uploads font files preserving folder structure (NOT saved to DB)
   */
  async uploadFontFiles(
    templateId: string,
    files: FileWithPath[]
  ): Promise<ApiResponse<null>> {
    return this.uploadFilesNoTrack(templateId, 'fonts', files);
  }

  /**
   * Uploads video files preserving folder structure (NOT saved to DB)
   */
  async uploadVideoFiles(
    templateId: string,
    files: FileWithPath[]
  ): Promise<ApiResponse<null>> {
    return this.uploadFilesNoTrack(templateId, 'videos', files);
  }

  /**
   * Upload files and return paths (for CSS/JS that save to DB)
   */
  private async uploadFilesWithPaths(
    templateId: string,
    folder: AssetFolder,
    files: FileWithPath[]
  ): Promise<ApiResponse<string[]>> {
    const uploadedPaths: string[] = [];

    for (const file of files) {
      // Use webkitRelativePath if available, otherwise just filename
      const relativePath = file.webkitRelativePath || file.name;
      // Remove leading folder name from webkitRelativePath (it's usually the selected folder name)
      const cleanPath = relativePath.includes('/') 
        ? relativePath.split('/').slice(1).join('/') 
        : relativePath;
      
      const filePath = `${templateId}/${folder}/${cleanPath}`;
      const contentType = this.getContentType(folder, file);

      console.log(`Uploading ${folder}:`, cleanPath, '→', filePath);

      const { error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true,
          contentType,
        });

      if (uploadError) {
        console.error(`Upload error:`, uploadError);
        return { data: null, error: `Failed to upload ${file.name}: ${uploadError.message}` };
      }

      uploadedPaths.push(filePath);
    }

    return { data: uploadedPaths, error: null };
  }

  /**
   * Upload files without tracking paths (for images/fonts/videos)
   */
  private async uploadFilesNoTrack(
    templateId: string,
    folder: AssetFolder,
    files: FileWithPath[]
  ): Promise<ApiResponse<null>> {
    for (const file of files) {
      // Preserve folder structure from webkitRelativePath
      const relativePath = file.webkitRelativePath || file.name;
      // Remove first segment (the selected folder name itself)
      const cleanPath = relativePath.includes('/') 
        ? relativePath.split('/').slice(1).join('/') 
        : relativePath;
      
      const filePath = `${templateId}/${folder}/${cleanPath}`;
      const contentType = this.getContentType(folder, file);

      console.log(`Uploading ${folder}:`, cleanPath, '→', filePath);

      const { error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true,
          contentType,
        });

      if (uploadError) {
        console.error(`Upload error:`, uploadError);
        return { data: null, error: `Failed to upload ${file.name}: ${uploadError.message}` };
      }
    }

    return { data: null, error: null };
  }

  /**
   * Get appropriate content type for file
   */
  private getContentType(folder: AssetFolder, file: File): string {
    if (file.type) return file.type;

    const ext = file.name.split('.').pop()?.toLowerCase();
    
    switch (folder) {
      case 'css': return 'text/css';
      case 'js': return 'application/javascript';
      case 'images':
        if (ext === 'png') return 'image/png';
        if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
        if (ext === 'gif') return 'image/gif';
        if (ext === 'webp') return 'image/webp';
        if (ext === 'svg') return 'image/svg+xml';
        return 'image/png';
      case 'fonts':
        if (ext === 'woff') return 'font/woff';
        if (ext === 'woff2') return 'font/woff2';
        if (ext === 'ttf') return 'font/ttf';
        if (ext === 'otf') return 'font/otf';
        if (ext === 'eot') return 'application/vnd.ms-fontobject';
        return 'font/woff2';
      case 'videos':
        if (ext === 'mp4') return 'video/mp4';
        if (ext === 'webm') return 'video/webm';
        if (ext === 'ogg') return 'video/ogg';
        return 'video/mp4';
      default: return 'application/octet-stream';
    }
  }

  /**
   * Gets public URL for a single file path
   */
  getPublicUrl(filePath: string): string {
    const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);
    return data.publicUrl;
  }

  /**
   * Gets public URLs for an array of file paths
   */
  getPublicUrls(filePaths: string[]): string[] {
    return filePaths.map((path) => this.getPublicUrl(path));
  }

  /**
   * Deletes specific files from storage
   */
  async deleteFiles(filePaths: string[]): Promise<ApiResponse<null>> {
    if (filePaths.length === 0) return { data: null, error: null };

    const { error } = await supabase.storage.from(BUCKET_NAME).remove(filePaths);
    if (error) return { data: null, error: error.message };
    return { data: null, error: null };
  }

  /**
   * Deletes all assets for a template (all folders)
   */
  async deleteTemplateAssets(templateId: string): Promise<ApiResponse<null>> {
    const folders: AssetFolder[] = ['css', 'js', 'images', 'fonts', 'videos'];

    for (const folder of folders) {
      await this.deleteFolderRecursive(templateId, folder);
    }

    return { data: null, error: null };
  }

  /**
   * Recursively delete a folder and its contents
   */
  private async deleteFolderRecursive(templateId: string, folder: string): Promise<void> {
    const prefix = `${templateId}/${folder}`;
    const { data: files } = await supabase.storage.from(BUCKET_NAME).list(prefix, { limit: 1000 });

    if (files && files.length > 0) {
      const paths = files.map((file) => `${prefix}/${file.name}`);
      await supabase.storage.from(BUCKET_NAME).remove(paths);
    }
  }
}

export const assetsService = new AssetsService();
