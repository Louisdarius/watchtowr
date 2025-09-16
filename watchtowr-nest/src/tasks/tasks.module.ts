import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksResolver } from './tasks.resolver';
import { RedisModule } from '../redis/redis.module';

@Module({
  providers: [TasksResolver, TasksService],
  imports: [RedisModule],
  exports: [TasksService],
})
export class TasksModule {}
