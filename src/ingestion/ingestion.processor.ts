import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { INGESTION_QUEUE, ProcessDocumentJobData } from './ingestion.constants';
import { DocumentsService } from '../documents/documents.service';
import { DocumentStatus } from '../documents/schemas/document.schema';
import { StorageService } from '../storage/storage.service';
import { ExtractionService } from '../extraction/extraction.service';
import { ChunkingService } from '../chunking/chunking.service';
import { EmbeddingService } from '../embedding/embedding.service';
import { VectorStoreService } from '../vector-store/vector-store.service';

@Processor(INGESTION_QUEUE)
export class IngestionProcessor extends WorkerHost {
  private readonly logger = new Logger(IngestionProcessor.name);

  constructor(
    private readonly documentsService: DocumentsService,
    private readonly storageService: StorageService,
    private readonly extractionService: ExtractionService,
    private readonly chunkingService: ChunkingService,
    private readonly embeddingService: EmbeddingService,
    private readonly vectorStore: VectorStoreService,
  ) {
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

      // Stage 1: extract text
      const buffer = await this.storageService.read(doc.storageKey);
      const extracted = await this.extractionService.extract(
        buffer,
        doc.mimeType,
      );
      this.logger.log(
        `Extracted ${extracted.text.length} chars from ${documentId}` +
          (extracted.pageCount ? ` (${extracted.pageCount} pages)` : ''),
      );

      // Stage 2: chunk
      const chunks = this.chunkingService.chunk(extracted.text);
      this.logger.log(`Split ${documentId} into ${chunks.length} chunks`);

      if (chunks.length === 0) {
        throw new Error('Chunking produced no chunks');
      }

      // Stage 3: embed
      const vectors = await this.embeddingService.embed(
        chunks.map((c) => c.content),
      );
      this.logger.log(
        `Embedded ${vectors.length} chunks for ${documentId} ` +
          `(${this.embeddingService.dimensions} dims)`,
      );

      // Stage 4: store vectors
      await this.vectorStore.upsertDocumentChunks(
        { documentId, originalName: doc.originalName },
        chunks,
        vectors,
      );

      await this.documentsService.updateStatus(
        documentId,
        DocumentStatus.PROCESSED,
        { chunkCount: chunks.length },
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
