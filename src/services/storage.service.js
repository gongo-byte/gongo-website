import { apiClient } from '../app/config/api';
import { supabase } from '../app/config/supabase';

export const storageService = {
  /**
   * Lists administrative documents across partner, vehicle, and customer domains.
   */
  listDocuments: async (params = {}) => {
    const res = await apiClient.get('/admin/storage/documents', { params });
    return res.data || res;
  },

  /**
   * Retrieves single document detail with safe metadata.
   */
  getDocumentDetail: async (id) => {
    const res = await apiClient.get(`/admin/storage/documents/${id}`);
    return res.data || res;
  },

  /**
   * Generates temporary presigned GET URL for authorized document access.
   */
  getDocumentSignedUrl: async (id) => {
    const res = await apiClient.get(`/admin/storage/documents/${id}/url`);
    return res.data || res;
  },

  /**
   * Generates temporary presigned GET URL configured for inline browser preview.
   */
  previewDocument: async (id) => {
    const res = await apiClient.get(`/admin/storage/documents/${id}/preview`);
    return res.data || res;
  },

  /**
   * Generates temporary presigned GET URL for attachment download.
   */
  downloadDocument: async (id) => {
    const res = await apiClient.get(`/admin/storage/documents/${id}/download`);
    return res.data || res;
  },

  /**
   * Generates a temporary presigned upload URL for direct storage upload (Supabase / S3).
   */
  createUploadUrl: async ({ bucket, path, contentType }) => {
    const res = await apiClient.post('/admin/storage/upload-url', { bucket, path, contentType });
    return res.data || res;
  },

  /**
   * Uploads file directly to storage using presigned URL.
   */
  uploadFileWithPresignedUrl: async (uploadUrl, file, contentType) => {
    const response = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': contentType || file.type || 'application/octet-stream',
      },
      body: file,
    });
    if (!response.ok) {
      throw new Error(`Upload failed with status ${response.status}`);
    }
    return { success: true };
  },

  /**
   * Generates a temporary presigned download URL for direct storage download.
   */
  getDownloadUrl: async ({ path, bucket, expiresIn = 3600 }) => {
    const res = await apiClient.post('/admin/storage/download-url', { path, bucket, expiresIn });
    return res.data || res;
  },

  /**
   * Direct file upload using Supabase JS SDK client
   */
  uploadDirectToSupabase: async ({ bucket = 'gongo-uploads', path, file }) => {
    const { data, error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
    if (error) throw error;
    return data;
  },
};
