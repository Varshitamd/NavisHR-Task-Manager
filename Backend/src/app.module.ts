import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { AuthModule } from './auth/auth.module';
import { TaskModule } from './task/task.module';

import { Auth } from './auth/entities/auth.entity';
import { Task } from './task/entities/task.entity';
import { TaskLog } from './task/entities/task-log.entity';

@Module({
  imports: [
    // ✅ Load environment variables globally
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // ✅ Database configuration
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST') || 'localhost',
        port: parseInt(config.get<string>('DB_PORT') || '5432', 10),
        username: config.get<string>('DB_USERNAME') || 'postgres',
        password: config.get<string>('DB_PASSWORD') || '123456789',
        database: config.get<string>('DB_NAME') || 'task-manager',
        entities: [Auth, Task, TaskLog],
        synchronize: true,
        logging: false,
      }),
    }),

    // ✅ Import other modules
    AuthModule,
    TaskModule,
  ],

  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
