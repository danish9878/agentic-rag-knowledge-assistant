import {
  Controller,
  Post,
  Get,
  Param,
  UploadedFile,
  UseInterceptors,
  ParseFilePipe,
  MaxFileSizeValidator,
  NotFoundException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentsService } from './documents.service';
import { DocumentResponseDto } from './dto/document-response.dto';
import { DocumentRecordDocument } from './schemas/document.schema';
import { BadRequestException } from '@nestjs/common';
import { IngestionService } from '../ingestion/ingestion.service';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/markdown',
];

@Controller('documents')
export class DocumentsController {
  constructor(
    private readonly documentsService: DocumentsService,
    private readonly ingestionService: IngestionService,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: MAX_FILE_SIZE })],
      }),
    )
    file: Express.Multer.File,
  ): Promise<DocumentResponseDto> {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw new BadRequestException(
        `Unsupported file type: ${file.mimetype}. Allowed: ${ALLOWED_MIME_TYPES.join(', ')}`,
      );
    }
    const doc = await this.documentsService.ingest(file);
    await this.ingestionService.enqueueDocument(doc._id.toString());
    return this.toDto(doc);
  }

  @Get()
  async list(): Promise<DocumentResponseDto[]> {
    const docs = await this.documentsService.findAll();
    return docs.map((d) => this.toDto(d));
  }

  @Get(':id')
  async getOne(@Param('id') id: string): Promise<DocumentResponseDto> {
    const doc = await this.documentsService.findById(id);
    if (!doc) {
      throw new NotFoundException('Document not found');
    }
    return this.toDto(doc);
  }

  private toDto(doc: DocumentRecordDocument): DocumentResponseDto {
    return {
      id: doc._id.toString(),
      originalName: doc.originalName,
      mimeType: doc.mimeType,
      sizeBytes: doc.sizeBytes,
      status: doc.status,
      chunkCount: doc.chunkCount,
      createdAt: (doc as DocumentRecordDocument & { createdAt: Date })
        .createdAt,
    };
  }
}
