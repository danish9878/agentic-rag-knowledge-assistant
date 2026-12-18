import { Injectable } from '@nestjs/common';
import mammoth from 'mammoth';
import { TextExtractor, ExtractedText } from '../extraction.types';

const DOCX_MIME_TYPE =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

@Injectable()
export class DocxExtractor extends TextExtractor {
  supports(mimeType: string): boolean {
    // Only the modern .docx format. Legacy .doc (application/msword) is a
    // binary format that mammoth cannot read.
    return mimeType === DOCX_MIME_TYPE;
  }

  async extract(buffer: Buffer): Promise<ExtractedText> {
    // extractRawText drops formatting and keeps paragraph breaks, which is
    // what the chunker needs. DOCX has no fixed pages, so no pageCount.
    const result = await mammoth.extractRawText({ buffer });
    return { text: result.value };
  }
}
