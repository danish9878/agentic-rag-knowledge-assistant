export type StorageConfig = {
  driver: 'local' | 's3';
  localPath: string;
};

export type MongoDbConfig = {
  uri: string;
};

export type RedisConfig = {
  host: string;
  port: number;
};

export type QdrantConfig = {
  url: string;
  collection: string;
};

export type AnthropicConfig = {
  apiKey: string;
};

export type ChunkingConfig = {
  size: number;
  overlap: number;
};

export type EmbeddingConfig = {
  model: string;
  dimensions: number;
  cacheDir: string;
};

export type RetrievalConfig = {
  topK: number;
  minScore: number;
};

export type AppConfig = {
  nodeEnv: string;
  port: number;
  apiKey: string;
  storage: StorageConfig;
  mongodb: MongoDbConfig;
  redis: RedisConfig;
  qdrant: QdrantConfig;
  anthropic: AnthropicConfig;
  chunking: ChunkingConfig;
  embedding: EmbeddingConfig;
  retrieval: RetrievalConfig;
};

export default (): AppConfig => ({
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,
  apiKey: process.env.API_KEY || '',
  storage: {
    driver: process.env.STORAGE_DRIVER === 's3' ? 's3' : 'local',
    localPath: process.env.LOCAL_STORAGE_PATH || './storage',
  },
  mongodb: {
    uri: process.env.MONGODB_URI || '',
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: Number(process.env.REDIS_PORT) || 6379,
  },
  qdrant: {
    url: process.env.QDRANT_URL || 'http://localhost:6333',
    collection: process.env.QDRANT_COLLECTION || 'document_chunks',
  },
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY || '',
  },
  chunking: {
    size: Number(process.env.CHUNK_SIZE) || 1000,
    overlap: Number(process.env.CHUNK_OVERLAP) || 150,
  },
  embedding: {
    model: process.env.EMBEDDING_MODEL || 'Xenova/all-MiniLM-L6-v2',
    dimensions: Number(process.env.EMBEDDING_DIMENSIONS) || 384,
    cacheDir: process.env.EMBEDDING_CACHE_DIR || './.models',
  },
  retrieval: {
    topK: Number(process.env.RETRIEVAL_TOP_K) || 5,
    minScore: Number(process.env.RETRIEVAL_MIN_SCORE ?? 0.3),
  },
});
