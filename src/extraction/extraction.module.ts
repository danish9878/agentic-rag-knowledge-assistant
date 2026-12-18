import { Module } from '@nestjs/common';
import { ExtractionService } from './extraction.service';
import { TEXT_EXTRACTORS } from './extraction.constants';
import { PdfExtractor } from './extractors/pdf.extractor';
import { DocxExtractor } from './extractors/docx.extractor';
import { PlainTextExtractor } from './extractors/plain-text.extractor';

@Module({
  providers: [
    PdfExtractor,
    DocxExtractor,
    PlainTextExtractor,
    {
      // Collects every extractor into one array for ExtractionService.
      // To support a new format, add its extractor here and to `inject`.
      provide: TEXT_EXTRACTORS,
      useFactory: (
        pdf: PdfExtractor,
        docx: DocxExtractor,
        plainText: PlainTextExtractor,
      ) => [pdf, docx, plainText],
      inject: [PdfExtractor, DocxExtractor, PlainTextExtractor],
    },
    ExtractionService,
  ],
  exports: [ExtractionService],
})
export class ExtractionModule {}
