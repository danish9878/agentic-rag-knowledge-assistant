import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TextChunk } from './chunking.types';

@Injectable()
export class ChunkingService {
  private readonly size: number;
  private readonly overlap: number;

  constructor(private readonly configService: ConfigService) {
    this.size = this.configService.get<number>('chunking.size') ?? 1000;
    this.overlap = this.configService.get<number>('chunking.overlap') ?? 150;
  }

  chunk(text: string): TextChunk[] {
    const normalized = this.normalize(text);
    const chunks: TextChunk[] = [];

    if (normalized.length === 0) {
      return chunks;
    }

    const step = this.size - this.overlap;
    let start = 0;
    let index = 0;

    while (start < normalized.length) {
      const end = Math.min(start + this.size, normalized.length);
      const content = normalized.slice(start, end).trim();

      if (content.length > 0) {
        chunks.push({ index, content, startOffset: start, endOffset: end });
        index += 1;
      }

      if (end === normalized.length) {
        break;
      }
      start += step;
    }

    return chunks;
  }

  private normalize(text: string): string {
    // Collapse excessive whitespace and newlines while keeping paragraph breaks.
    return text
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }
}
