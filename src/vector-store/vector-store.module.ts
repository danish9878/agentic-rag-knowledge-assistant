import { Module } from '@nestjs/common';
import { VectorStoreService } from './vector-store.service';
import { QdrantVectorStoreService } from './qdrant-vector-store.service';

@Module({
  providers: [
    { provide: VectorStoreService, useClass: QdrantVectorStoreService },
  ],
  exports: [VectorStoreService],
})
export class VectorStoreModule {}
