export const INGESTION_QUEUE = 'ingestion';

export enum IngestionJobName {
  PROCESS_DOCUMENT = 'process-document',
}

export interface ProcessDocumentJobData {
  documentId: string;
}
