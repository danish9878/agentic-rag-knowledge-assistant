import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EmbeddingService } from '../embedding/embedding.service';
import { VectorStoreService } from '../vector-store/vector-store.service';
import { RetrievedChunk, RetrieveOptions } from './retrieval.types';

@Injectable()
export class RetrievalService {
  private readonly logger = new Logger(RetrievalService.name);
  private readonly defaultTopK: number;
  private readonly defaultMinScore: number;

  constructor(
    private readonly embeddingService: EmbeddingService,
    private readonly vectorStore: VectorStoreService,
    configService: ConfigService,
  ) {
    this.defaultTopK = configService.get<number>('retrieval.topK') ?? 5;
    this.defaultMinScore =
      configService.get<number>('retrieval.minScore') ?? 0.3;
  }

  async retrieve(
    query: string,
    options: RetrieveOptions = {},
  ): Promise<RetrievedChunk[]> {
    const topK = options.topK ?? this.defaultTopK;
    const minScore = options.minScore ?? this.defaultMinScore;

    const vector = await this.embeddingService.embedOne(query);
    const results = await this.vectorStore.search(vector, {
      limit: topK,
      minScore,
      documentIds: options.documentIds,
    });

    this.logger.log(
      `Retrieved ${results.length} chunks (topK=${topK}, minScore=${minScore})`,
    );
    return results.map((r) => ({ ...r.payload, score: r.score }));
  }
}
