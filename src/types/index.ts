export interface ValidationItemResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  isDuplicate?: boolean;
}

export interface BoundingBox {
  ymin: number; // 0 to 1000
  xmin: number; // 0 to 1000
  ymax: number; // 0 to 1000
  xmax: number; // 0 to 1000
}

export interface ParcelItem {
  id: string;
  sourceFileName: string;
  senderName: string;
  senderPhone: string;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  notes: string;
  validation: ValidationItemResult;
  sourceImagePreview?: string;
  cropPreviewUrl?: string; // Cropped portion of the original photo
  boundingBox?: BoundingBox;
  processedAt: string;
}

export interface ProcessingFile {
  id: string;
  file: File;
  previewUrl: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  extractedCount: number;
  errorMessage?: string;
}

export interface EmailDispatchConfig {
  senderStoreName: string; // 발송처 명칭 (예: 나주 배 판매장, 햇살과수원 등)
  recipientEmail: string; // 계약된 택배지점 담당자 이메일
  ccEmail?: string;
  password: string;
  enablePasswordProtection: boolean;
  fileName: string;
  customNotes?: string;
}
