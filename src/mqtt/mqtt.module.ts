import { Module } from '@nestjs/common';
import { mqttProviders } from './mqtt.providers';

@Module({
  providers: [...mqttProviders],
  exports: [...mqttProviders],
})
export class MultiMqttModule {}
