import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { promises as fs } from 'fs';
import { join, extname } from 'path';
import { randomUUID } from 'crypto';
import { StorageService, StoredFile } from './storage.service';

@Injectable()
export class LocalStorageService extends StorageService {
  private readonly logger = new Logger(LocalStorageService.name);
  private readonly basePath: string;

  constructor(private readonly configService: ConfigService) {
    super();
    this.basePath =
      this.configService.get<string>('storage.localPath') ?? './storage';
  }

  private async ensureBaseDir(): Promise<void> {
    await fs.mkdir(this.basePath, { recursive: true });
  }

  async save(buffer: Buffer, originalName: string): Promise<StoredFile> {
    await this.ensureBaseDir();
    const key = `${randomUUID()}${extname(originalName)}`;
    const fullPath = join(this.basePath, key);
    await fs.writeFile(fullPath, buffer);
    this.logger.log(`Saved file ${originalName} as ${key}`);
    return { key };
  }

  async read(key: string): Promise<Buffer> {
    return fs.readFile(join(this.basePath, key));
  }

  async delete(key: string): Promise<void> {
    await fs.rm(join(this.basePath, key), { force: true });
  }
}
