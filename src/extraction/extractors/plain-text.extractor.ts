import { Injectable } from '@nestjs/common';
import { TextExtractor, ExtractedText } from '../extraction.types';

@Injectable()
export class PlainTextExtractor extends TextExtractor {
  supports(mimeType: string): boolean {
    return mimeType === 'text/plain' || mimeType === 'text/markdown';
  }

  extract(buffer: Buffer): Promise<ExtractedText> {
    return Promise.resolve({ text: buffer.toString('utf-8') });
  }
}
