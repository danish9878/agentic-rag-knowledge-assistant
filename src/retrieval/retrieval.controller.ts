import { Body, Controller, Post } from '@nestjs/common';
import { RetrievalService } from './retrieval.service';
import { SearchRequestDto } from './dto/search-request.dto';

@Controller('retrieval')
export class RetrievalController {
  constructor(private readonly retrievalService: RetrievalService) {}

  /**
   * Inspection endpoint: shows what retrieval returns for a query, with
   * scores. Used to tune top-k and the similarity threshold.
   */
  @Post('search')
  async search(@Body() dto: SearchRequestDto) {
    const chunks = await this.retrievalService.retrieve(dto.query, {
      topK: dto.topK,
      minScore: dto.minScore,
    });
    return {
      query: dto.query,
      count: chunks.length,
      results: chunks.map((c) => ({
        score: Number(c.score.toFixed(4)),
        document: c.originalName,
        documentId: c.documentId,
        chunkIndex: c.chunkIndex,
        preview: c.content.slice(0, 200),
      })),
    };
  }
}
