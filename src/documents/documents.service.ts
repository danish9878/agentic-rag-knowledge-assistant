import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  DocumentRecord,
  DocumentRecordDocument,
  DocumentStatus,
} from './schemas/document.schema';
import { Model } from 'mongoose';

@Injectable()
export class DocumentsService {
  constructor(
    @InjectModel(DocumentRecord.name)
    private readonly documentModel: Model<DocumentRecordDocument>,
  ) {}

  async create(data: {
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    storageKey: string;
  }): Promise<DocumentRecordDocument> {
    const doc = new this.documentModel({
      ...data,
      status: DocumentStatus.PENDING,
    });
    return doc.save();
  }

  async findById(id: string): Promise<DocumentRecordDocument | null> {
    return this.documentModel.findById(id).exec();
  }

  async findAll(): Promise<DocumentRecordDocument[]> {
    return this.documentModel.find().sort({ createdAt: -1 }).exec();
  }

  async updateStatus(
    id: string,
    status: DocumentStatus,
    extra?: { chunkCount?: number; failureReason?: string },
  ): Promise<void> {
    await this.documentModel.findByIdAndUpdate(id, { status, ...extra }).exec();
  }
}
