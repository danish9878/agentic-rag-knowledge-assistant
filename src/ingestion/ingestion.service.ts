import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import {
  INGESTION_QUEUE,
  IngestionJobName,
  ProcessDocumentJobData,
} from './ingestion.constants';

@Injectable()
export class IngestionService {
  constructor(
    @InjectQueue(INGESTION_QUEUE)
    private readonly ingestionQueue: Queue,
  ) {}

  async enqueueDocument(documentId: string): Promise<void> {
    const data: ProcessDocumentJobData = { documentId };
    await this.ingestionQueue.add(IngestionJobName.PROCESS_DOCUMENT, data, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
      removeOnComplete: true,
      removeOnFail: false,
    });
  }
}
