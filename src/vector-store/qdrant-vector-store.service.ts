import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QdrantClient } from '@qdrant/js-client-rest';
import { createHash } from 'crypto';
import { TextChunk } from '../chunking/chunking.types';
import {
  ChunkPayload,
  SearchOptions,
  SearchResult,
  VectorStoreService,
} from './vector-store.service';

const UPSERT_BATCH_SIZE = 100;

@Injectable()
export class QdrantVectorStoreService
  extends VectorStoreService
  implements OnModuleInit
{
  private readonly logger = new Logger(QdrantVectorStoreService.name);
  private readonly client: QdrantClient;
  private readonly collection: string;
  private readonly dimensions: number;

  constructor(configService: ConfigService) {
    super();
    this.client = new QdrantClient({
      url: configService.get<string>('qdrant.url'),
    });
    this.collection =
      configService.get<string>('qdrant.collection') ?? 'document_chunks';
    this.dimensions = configService.get<number>('embedding.dimensions') ?? 384;
  }

  async onModuleInit(): Promise<void> {
    const { exists } = await this.client.collectionExists(this.collection);

    if (!exists) {
      this.logger.log(
        `Creating collection ${this.collection} (size ${this.dimensions}, cosine)`,
      );
      await this.client.createCollection(this.collection, {
        vectors: { size: this.dimensions, distance: 'Cosine' },
      });
      await this.client.createPayloadIndex(this.collection, {
        field_name: 'documentId',
        field_schema: 'keyword',
      });
      return;
    }

    // Fail fast if the existing collection was built for a different model.
    const info = await this.client.getCollection(this.collection);
    const vectors = info.config.params.vectors as { size?: number };
    if (vectors?.size !== this.dimensions) {
      throw new Error(
        `Qdrant collection ${this.collection} has vector size ${vectors?.size}, ` +
          `but the embedding model produces ${this.dimensions}. ` +
          `Use a new collection name and re-ingest documents.`,
      );
    }
    this.logger.log(`Using existing collection ${this.collection}`);
  }

  async upsertDocumentChunks(
    meta: { documentId: string; originalName: string },
    chunks: TextChunk[],
    vectors: number[][],
  ): Promise<void> {
    if (chunks.length !== vectors.length) {
      throw new Error(
        `Chunk/vector count mismatch: ${chunks.length} chunks, ${vectors.length} vectors`,
      );
    }

    // Clear any previous points for this document (handles reprocessing
    // that yields fewer chunks than before).
    await this.deleteDocument(meta.documentId);

    const points = chunks.map((chunk, i) => {
      const payload: ChunkPayload = {
        documentId: meta.documentId,
        originalName: meta.originalName,
        chunkIndex: chunk.index,
        content: chunk.content,
        startOffset: chunk.startOffset,
        endOffset: chunk.endOffset,
      };
      return {
        id: this.pointId(meta.documentId, chunk.index),
        vector: vectors[i],
        payload: { ...payload },
      };
    });

    for (let i = 0; i < points.length; i += UPSERT_BATCH_SIZE) {
      await this.client.upsert(this.collection, {
        wait: true,
        points: points.slice(i, i + UPSERT_BATCH_SIZE),
      });
    }
    this.logger.log(
      `Upserted ${points.length} points for document ${meta.documentId}`,
    );
  }

  async deleteDocument(documentId: string): Promise<void> {
    await this.client.delete(this.collection, {
      wait: true,
      filter: { must: [{ key: 'documentId', match: { value: documentId } }] },
    });
  }

  async search(
    vector: number[],
    { limit, minScore, documentIds }: SearchOptions,
  ): Promise<SearchResult[]> {
    const filter = documentIds?.length
      ? { must: [{ key: 'documentId', match: { any: documentIds } }] }
      : undefined;

    const response = await this.client.query(this.collection, {
      query: vector,
      limit,
      score_threshold: minScore,
      filter,
      with_payload: true,
    });

    return response.points.map((point) => ({
      score: point.score,
      payload: point.payload as unknown as ChunkPayload,
    }));
  }

  /**
   * Deterministic point ID: the same document + chunk index always maps to the
   * same UUID, so retries overwrite instead of duplicating.
   */
  private pointId(documentId: string, chunkIndex: number): string {
    const hex = createHash('sha256')
      .update(`${documentId}:${chunkIndex}`)
      .digest('hex')
      .slice(0, 32);
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
  }
}
