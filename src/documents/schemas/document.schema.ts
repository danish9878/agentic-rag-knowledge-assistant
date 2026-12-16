import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export enum DocumentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  PROCESSED = 'processed',
  FAILED = 'failed',
}

export type DocumentRecordDocument = HydratedDocument<DocumentRecord>;

@Schema({ timestamps: true, collection: 'documents' })
export class DocumentRecord {
  @Prop({ required: true })
  originalName: string;

  @Prop({ required: true })
  mimeType: string;

  @Prop({ required: true })
  sizeBytes: number;

  @Prop({ required: true })
  storageKey: string;

  @Prop({
    required: true,
    enum: DocumentStatus,
    default: DocumentStatus.PENDING,
    index: true,
  })
  status: DocumentStatus;

  @Prop()
  chunkCount?: number;

  @Prop()
  failureReason?: string;
}

export const DocumentRecordSchema =
  SchemaFactory.createForClass(DocumentRecord);
