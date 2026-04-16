import { Module } from '@nestjs/common';
import { FileService } from './file.service';
import { FileRepository } from './file.repository';
import { DbserviceService } from 'src/common/util/dbservice';
import { CommonModule } from 'src/common/common.module';
import { ApiModule } from 'src/api/api.module';
import { LogService } from 'src/common/util/log.service';

@Module({
  imports:[CommonModule,ApiModule],
  providers: [FileService,FileRepository,DbserviceService,LogService],
  exports:[FileService]
})
export class FileModule {}
