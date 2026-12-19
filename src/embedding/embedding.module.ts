import { Module } from '@nestjs/common';
import { EmbeddingService } from './embedding.service';
import { LocalEmbeddingService } from './local-embedding.service';

@Module({
  providers: [{ provide: EmbeddingService, useClass: LocalEmbeddingService }],
  exports: [EmbeddingService],
})
export class EmbeddingModule {}
