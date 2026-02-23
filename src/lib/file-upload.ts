import { NextRequest } from 'next/server';

const ALLOWED_FILE_TYPES = {
  image: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  document: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  archive: ['application/zip', 'application/x-rar-compressed']
};

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  file?: File;
}

export async function validateFile(
  req: NextRequest,
  allowedTypes: keyof typeof ALLOWED_FILE_TYPES = 'image'
): Promise<FileValidationResult> {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return { valid: false, error: 'No file provided' };
    }
    
    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      return { valid: false, error: 'File too large (max 10MB)' };
    }
    
    // Check file type
    const allowedMimeTypes = ALLOWED_FILE_TYPES[allowedTypes];
    if (!allowedMimeTypes.includes(file.type)) {
      return { valid: false, error: `Invalid file type. Allowed: ${allowedMimeTypes.join(', ')}` };
    }
    
    // Check file name
    const fileName = file.name;
    if (!/^[a-zA-Z0-9._-]+$/.test(fileName)) {
      return { valid: false, error: 'Invalid file name characters' };
    }
    
    return { valid: true, file };
  } catch (error) {
    return { valid: false, error: 'File validation failed' };
  }
}

export function sanitizeFileName(fileName: string): string {
  return fileName
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_{2,}/g, '_')
    .substring(0, 100);
}