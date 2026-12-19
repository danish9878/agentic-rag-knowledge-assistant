export interface TextChunk {
  /** Zero-based position of this chunk within the document. */
  index: number;
  /** The chunk's text content. */
  content: string;
  /** Character offset in the source text where this chunk starts. */
  startOffset: number;
  /** Character offset where this chunk ends. */
  endOffset: number;
}
