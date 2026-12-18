import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { INGESTION_QUEUE, ProcessDocumentJobData } from './ingestion.constants';
import { DocumentsService } from '../documents/documents.service';
import { DocumentStatus } from '../documents/schemas/document.schema';

@Processor(INGESTION_QUEUE)
export class IngestionProcessor extends WorkerHost {
  private readonly logger = new Logger(IngestionProcessor.name);

  constructor(private readonly documentsService: DocumentsService) {
    super();
  }

  async process(job: Job<ProcessDocumentJobData>): Promise<void> {
    const { documentId } = job.data;
    this.logger.log(
      `Processing document ${documentId} (attempt ${job.attemptsMade + 1})`,
    );

    const doc = await this.documentsService.findById(documentId);
    if (!doc) {
      this.logger.warn(`Document ${documentId} not found, skipping`);
      return;
    }

    try {
      await this.documentsService.updateStatus(
        documentId,
        DocumentStatus.PROCESSING,
      );

      // --- pipeline stages go here in later steps ---
      // extract text -> chunk -> embed -> upsert vectors
      // for now, we just simulate completion.
      this.logger.log(`(placeholder) would extract/chunk/embed ${documentId}`);

      await this.documentsService.updateStatus(
        documentId,
        DocumentStatus.PROCESSED,
      );
      this.logger.log(`Document ${documentId} processed`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logger.error(`Failed processing ${documentId}: ${message}`);
      await this.documentsService.updateStatus(
        documentId,
        DocumentStatus.FAILED,
        { failureReason: message },
      );
      throw err; // rethrow so BullMQ records the failure and retries
    }
  }
}
