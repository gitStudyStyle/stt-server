import { Module } from '@nestjs/common';
import { SttService } from './stt.service';
import { MultiMqttModule } from 'src/mqtt/mqtt.module';
import { CommonModule } from 'src/common/common.module';
import { LogService } from 'src/common/util/log.service';
import { SttRepository } from './stt.repository';
import { ApiModule } from 'src/api/api.module';
import { SttController } from './stt.controller';

@Module({
  imports:[CommonModule,MultiMqttModule,ApiModule],
  providers: [SttService,SttRepository,LogService],
  exports:[SttService,SttRepository],
  controllers: [SttController]
})
export class SttModule {}
