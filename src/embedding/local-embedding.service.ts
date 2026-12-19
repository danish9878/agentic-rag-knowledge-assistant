import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  env,
  pipeline,
  FeatureExtractionPipeline,
} from '@huggingface/transformers';
import { EmbeddingService } from './embedding.service';
import { resolve } from 'path';

const BATCH_SIZE = 16;

@Injectable()
export class LocalEmbeddingService
  extends EmbeddingService
  implements OnModuleInit
{
  private readonly logger = new Logger(LocalEmbeddingService.name);
  private extractor: FeatureExtractionPipeline | null = null;
  private readonly modelName: string;
  readonly dimensions: number;
  private readonly cacheDir: string;

  constructor(configService: ConfigService) {
    super();
    this.modelName =
      configService.get<string>('embedding.model') ?? 'Xenova/all-MiniLM-L6-v2';
    this.dimensions = configService.get<number>('embedding.dimensions') ?? 384;
    this.cacheDir = resolve(
      configService.get<string>('embedding.cacheDir') ?? './.models',
    );
  }

  async onModuleInit(): Promise<void> {
    env.cacheDir = this.cacheDir;
    this.logger.log(`Loading embedding model ${this.modelName}...`);
    this.extractor = (await pipeline(
      'feature-extraction',
      this.modelName,
    )) as FeatureExtractionPipeline;
    this.logger.log('Embedding model loaded');
  }

  async embed(texts: string[]): Promise<number[][]> {
    if (!this.extractor) {
      throw new Error('Embedding model not loaded');
    }

    const vectors: number[][] = [];
    for (let i = 0; i < texts.length; i += BATCH_SIZE) {
      const batch = texts.slice(i, i + BATCH_SIZE);
      const output = await this.extractor(batch, {
        pooling: 'mean',
        normalize: true,
      });
      vectors.push(...(output.tolist() as number[][]));
    }

    if (vectors.length > 0 && vectors[0].length !== this.dimensions) {
      throw new Error(
        `Embedding dimension mismatch: model produced ${vectors[0].length}, ` +
          `config expects ${this.dimensions}`,
      );
    }
    return vectors;
  }
}
