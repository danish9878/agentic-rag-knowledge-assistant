import { TextChunk } from '../chunking/chunking.types';

export interface ChunkPayload {
  documentId: string;
  originalName: string;
  chunkIndex: number;
  content: string;
  startOffset: number;
  endOffset: number;
}

export abstract class VectorStoreService {
  /** Replace all stored chunks for a document with the given chunks + vectors. */
  abstract upsertDocumentChunks(
    meta: { documentId: string; originalName: string },
    chunks: TextChunk[],
    vectors: number[][],
  ): Promise<void>;

  /** Remove every chunk belonging to a document. */
  abstract deleteDocument(documentId: string): Promise<void>;
}
