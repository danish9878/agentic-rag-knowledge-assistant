import { Injectable } from '@nestjs/common';
import { PDFParse } from 'pdf-parse';
import { TextExtractor, ExtractedText } from '../extraction.types';

@Injectable()
export class PdfExtractor extends TextExtractor {
  supports(mimeType: string): boolean {
    return mimeType === 'application/pdf';
  }

  async extract(buffer: Buffer): Promise<ExtractedText> {
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      return { text: result.text, pageCount: result.total };
    } finally {
      // Releases the underlying pdf.js document and worker resources.
      await parser.destroy();
    }
  }
}
