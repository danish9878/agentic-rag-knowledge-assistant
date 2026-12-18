export interface ExtractedText {
  /** The full plain text pulled from the document. */
  text: string;
  /** Optional structural hints captured during extraction (e.g. page count). */
  pageCount?: number;
}

export abstract class TextExtractor {
  /** True if this extractor handles the given mime type. */
  abstract supports(mimeType: string): boolean;

  /** Pull plain text from the raw file bytes. */
  abstract extract(buffer: Buffer): Promise<ExtractedText>;
}
