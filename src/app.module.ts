import { CacheModule, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import {
  utilities as nestWinstonModuleUtilities,
  WinstonModule,
} from 'nest-winston';
import { AuthModule } from './auth/auth.module';
import * as winston from 'winston';
import * as path from 'path';
import * as Joi from 'joi';
import * as wsdf from 'winston-daily-rotate-file';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { CommonModule } from './common/common.module';
import { ActionLogInterceptor } from './common/interceptor/log.interceptor';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';
import config from './config/config';
import { LogService } from './common/util/log.service';
import { FileModule } from './file/file.module';
import { MqttModule} from 'nest-mqtt'
import { MultiMqttModule } from './mqtt/mqtt.module';
import { SttModule } from './stt/stt.module';


@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
      load: [config],
      // ignoreEnvFile:true
      envFilePath: process.env.NODE_ENV === 'local' ? '.env.dev' : '.env.prod',
      validationSchema: Joi.object({
        NODE_ENV: Joi.string()
          .valid('dev','prod','local')
          .required(),
        DB_HOST: Joi.string().required(),
        DB_PORT: Joi.string().required(),
        DB_PASSWORD: Joi.string().required(),
        DB_NAME: Joi.string().required(),
        DB_USERNAME: Joi.string().required(),
        // DB_CRYPTO_KEY: Joi.string().required(),
        // JWT_SECRET_KEY: Joi.string().required(),
      }),
    }),
    // MqttModule.forRoot({
    //   host:process.env.MQTT_HOST,
    //   port:+process.env.MQTT_PORT
    // }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST,
      port: +process.env.DB_PORT,
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      synchronize: false,
      autoLoadEntities: true,
      namingStrategy: new SnakeNamingStrategy(),
    }),
    WinstonModule.forRoot({
      transports: [
        new winston.transports.Console({
          level: 'debug',
          format: winston.format.combine(
            winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
            nestWinstonModuleUtilities.format.nestLike('STT', {
              prettyPrint: true,
            }),
          ),
        }),
        new wsdf({
          level: 'debug',
          format: winston.format.combine(
            winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
            nestWinstonModuleUtilities.format.nestLike('STT'),
          ),
          datePattern: 'YYYY-MM-DD',
          dirname: (process.env.NODE_ENV === 'local') ? path.join(__dirname, '../log') : `/home/metam/apiLog/${process.env.PROJ_CD}`, 
          // dirname: path.join(__dirname, '../log'), 
          filename: 'stt.log',
          maxFiles: '7d',
          zippedArchive: true,
          createSymlink:true,
          symlinkName:'stt.log'
        }),
      ],
    }),
    // CacheModule.register({
    //   isGlobal: true,
    //   store: redisStore,
    //   // host: '10.13.1.50',
    //   // host:'10.13.8.147',
    //   host: 'backend.metahub.co.kr',
    //   port: 6379,
    // }),
    AuthModule,
    CommonModule,
    FileModule,
    MultiMqttModule,
    SttModule
  ],
  providers: [    
    // { provide: APP_GUARD, useClass: JwtAuthGuard },
    {
      provide: APP_INTERCEPTOR,
      useClass: ActionLogInterceptor
    },
    LogService
    // { provide: APP_FILTER, useClass: HttpExceptionFilter },    
  ],

})
export class AppModule {}
