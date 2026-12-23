import { ChunkPayload } from '../vector-store/vector-store.service';

export type RetrievedChunk = ChunkPayload & { score: number };

export interface RetrieveOptions {
  topK?: number;
  minScore?: number;
  documentIds?: string[];
}
