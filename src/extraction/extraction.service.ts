import { Inject, Injectable } from '@nestjs/common';
import { TEXT_EXTRACTORS } from './extraction.constants';
import { ExtractedText, TextExtractor } from './extraction.types';

/** Thrown when no registered extractor handles a file's mime type. */
export class UnsupportedMimeTypeError extends Error {
  constructor(mimeType: string) {
    super(`No text extractor supports mime type: ${mimeType}`);
    this.name = 'UnsupportedMimeTypeError';
  }
}

@Injectable()
export class ExtractionService {
  constructor(
    @Inject(TEXT_EXTRACTORS)
    private readonly extractors: TextExtractor[],
  ) {}

  /** True if any registered extractor can handle this mime type. */
  supports(mimeType: string): boolean {
    return this.findExtractor(mimeType) !== undefined;
  }

  /**
   * Picks the extractor for the mime type and pulls plain text from the file.
   * Throws UnsupportedMimeTypeError if none matches.
   */
  async extract(buffer: Buffer, mimeType: string): Promise<ExtractedText> {
    const extractor = this.findExtractor(mimeType);
    if (!extractor) {
      throw new UnsupportedMimeTypeError(mimeType);
    }
    const result = await extractor.extract(buffer);
    if (!result.text || result.text.trim().length === 0) {
      throw new Error(
        'Extraction produced no text (document may be scanned or empty)',
      );
    }
    return result;
  }

  private findExtractor(mimeType: string): TextExtractor | undefined {
    return this.extractors.find((extractor) => extractor.supports(mimeType));
  }
}
