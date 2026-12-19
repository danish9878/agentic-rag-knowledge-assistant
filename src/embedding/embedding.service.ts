export abstract class EmbeddingService {
  /** Vector length this provider produces. Must match the Qdrant collection size. */
  abstract readonly dimensions: number;

  /** Embed many texts; returns one vector per input, in order. */
  abstract embed(texts: string[]): Promise<number[][]>;

  /** Convenience for a single text (used for query embedding later). */
  async embedOne(text: string): Promise<number[]> {
    const [vector] = await this.embed([text]);
    return vector;
  }
}
