import { DocumentStatus } from '../schemas/document.schema';

export class DocumentResponseDto {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  status: DocumentStatus;
  chunkCount?: number;
  createdAt: Date;
}
