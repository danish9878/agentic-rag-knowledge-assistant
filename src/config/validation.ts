import * as Joi from 'joi';

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().default(3000),
  API_KEY: Joi.string().required(),

  STORAGE_DRIVER: Joi.string().valid('local', 's3').default('local'),
  LOCAL_STORAGE_PATH: Joi.string().default('./storage'),

  MONGODB_URI: Joi.string().required(),

  REDIS_HOST: Joi.string().default('localhost'),
  REDIS_PORT: Joi.number().default(6379),

  QDRANT_URL: Joi.string().uri().default('http://localhost:6333'),
  QDRANT_COLLECTION: Joi.string().default('document_chunks'),

  ANTHROPIC_API_KEY: Joi.string().required(),

  CHUNK_SIZE: Joi.number().default(1000),
  CHUNK_OVERLAP: Joi.number().default(150),

  EMBEDDING_MODEL: Joi.string().default('Xenova/all-MiniLM-L6-v2'),
  EMBEDDING_DIMENSIONS: Joi.number().default(384),
  EMBEDDING_CACHE_DIR: Joi.string().default('./.models'),

  RETRIEVAL_TOP_K: Joi.number().integer().min(1).default(5),
  RETRIEVAL_MIN_SCORE: Joi.number().min(0).max(1).default(0.3),
});
