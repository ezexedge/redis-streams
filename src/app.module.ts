import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RedisModule } from './redis/redis.module';
import { WorkerModule } from './worker/worker.module';

@Module({
  imports: [RedisModule, WorkerModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
