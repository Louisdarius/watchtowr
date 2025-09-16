import { Inject, Injectable } from '@nestjs/common';
import { CustomPrismaService } from 'nestjs-prisma';
import {
  PriorityEnum,
  PrismaClient as PrismaPostgresClient,
  RoleLevelEnum,
  TaskStatusEnum,
} from '@watchtowr/postgres-client';
import { PubSub } from 'graphql-subscriptions';
import { RedisService } from '../redis/redis.service';
import { ConfigService } from '@nestjs/config';
import { RedisTTL } from '../redis/redis.ttl';
import { RecordNotFoundException } from '../exceptions/record-not-found.exception';
import { CreateTaskInput } from './dto/create-task.input';
import { UpdateTaskInput } from './dto/update-task.input';
import { User } from '../users/entities/user.entity';
import { Task } from './entities/task.entity';
import {
  TASK_CREATED,
  TASK_DELETED,
  TASK_NOT_FOUND,
  TASK_UPDATED,
} from '../utils/constants';
import { QueryTaskInput } from './dto/query-task.input';
import { Prisma } from '@prisma/client';
import { UserTasksTotal } from './entities/user-tasks-total.entity';

@Injectable()
export class TasksService {
  private pubSub = new PubSub();

  constructor(
    @Inject('PrismaServicePostgres')
    private prismaPostgres: CustomPrismaService<PrismaPostgresClient>,
    private readonly redisService: RedisService,
    private readonly configService: ConfigService,
  ) {}

  async create(createTaskInput: CreateTaskInput) {
    const task = await this.prismaPostgres.client.tasks.create({
      data: createTaskInput,
    });

    await this.clearTasksCache(createTaskInput.user_id);
    this.pubSub.publish(TASK_CREATED, { taskCreated: task });

    return task;
  }

  async findAll() {
    const cacheTasks = await this.getCachedTasks();
    if (cacheTasks && cacheTasks.length > 0) {
      return cacheTasks;
    }
    return await this.cacheAndReturnTasks();
  }

  async userTotalTasks(user: User) {
    const cacheKey = `${this.configService.get('tasksRedisKey')}-user:${user.id}`;

    const cacheValue = (await this.redisService.getCacheKey(
      cacheKey,
    )) as UserTasksTotal;

    if (cacheValue) return cacheValue;

    const tasks = await this.prismaPostgres.client.tasks.findMany({
      where: {
        user_id: user.id,
      },
    });

    // Initialize counters for each status
    let todoCount = 0;
    let inProgressCount = 0;
    let completedCount = 0;

    // Iterate through tasks and count based on status
    tasks.forEach((task) => {
      switch (task.status) {
        case TaskStatusEnum.TODO:
          todoCount++;
          break;
        case TaskStatusEnum.IN_PROGRESS:
          inProgressCount++;
          break;
        case TaskStatusEnum.DONE:
          completedCount++;
          break;
        default:
          break;
      }
    });
    const result = {
      total: tasks.length,
      todo: todoCount,
      inProgress: inProgressCount,
      completed: completedCount,
    };

    await this.redisService.setCacheKey(
      cacheValue,
      result,
      RedisTTL.EVERY_5_DAYS,
    );

    return result;
  }

  async getUserTasks(user: User, queryTaskDto: QueryTaskInput) {
    const { pageNumber, itemsPerPage, status, priority, filter } = queryTaskDto;
    const page = filter ? 1 : pageNumber;

    const query: Prisma.TransactionClient = {
      ...(filter && {
        // Split the filter into tokens (e.g., "John Doe" becomes ["John", "Doe"])
        AND: filter
          .split(/\s+/)
          .filter((token) => token.trim() !== '')
          .map((token) => ({
            OR: [
              { title: { contains: token, mode: 'insensitive' } },
              { description: { contains: token, mode: 'insensitive' } },
            ],
          })),
      }),
      ...(status &&
        TaskStatusEnum[status.toUpperCase()] && {
          status: status,
        }),
      ...(priority &&
        PriorityEnum[priority.toUpperCase()] && {
          priority: priority,
        }),
    };

    const [total, tasks] = await Promise.all([
      this.prismaPostgres.client.tasks.count({
        where: { ...query, user_id: user.id },
      }),
      this.prismaPostgres.client.tasks.findMany({
        skip: (page - 1) * itemsPerPage,
        take: itemsPerPage,
        where: { ...query, user_id: user.id },
        orderBy: {
          id: 'desc',
        },
      }),
    ]);

    return {
      tasks,
      total,
      itemsPerPage,
      page,
    };
  }

  async findOne(id: number, user: User) {
    await this.findUserTask(id, user);

    const cacheUser = await this.getCachedTask(id);
    if (cacheUser) return cacheUser;
    return await this.cacheAndReturnTask(id);
  }

  async update(id: number, updateTaskInput: UpdateTaskInput, user: User) {
    await this.findUserTask(id, user);

    const updatedTask = await this.prismaPostgres.client.tasks.update({
      where: { id },
      data: updateTaskInput,
    });

    if (!updatedTask) throw new RecordNotFoundException(TASK_NOT_FOUND);

    await this.deleteCacheKeys(updatedTask.id, user.id);
    this.pubSub.publish(TASK_UPDATED, { taskUpdated: updatedTask });

    return updatedTask;
  }

  async remove(id: number, user: User) {
    await this.findUserTask(id, user);

    const deletedTask = await this.prismaPostgres.client.tasks.delete({
      where: { id },
    });

    if (!deletedTask) throw new RecordNotFoundException(TASK_NOT_FOUND);

    await this.deleteCacheKeys(deletedTask.id, user.id);
    this.pubSub.publish(TASK_DELETED, { taskDeleted: deletedTask });

    return deletedTask;
  }

  async removeUserTasks(userId: number) {
    const deleteUserTasks = await this.prismaPostgres.client.tasks.deleteMany({
      where: {
        user_id: userId,
      },
    });

    await this.clearTasksCache(userId);

    return deleteUserTasks;
  }

  private async getCachedTasks() {
    const cacheValue = (await this.redisService.getCacheKey(
      `${this.configService.get('tasksRedisKey')}`,
    )) as Task[];

    if (!cacheValue) return null;

    return cacheValue.map((task) => ({
      ...task,
      created_at: task.created_at ? new Date(task.created_at) : null,
      updated_at: task.updated_at ? new Date(task.updated_at) : null,
      due_date: task.due_date ? new Date(task.due_date) : null,
    }));
  }

  private async cacheAndReturnTasks() {
    const tasks = await this.prismaPostgres.client.tasks.findMany();
    await this.redisService.setCacheKey(
      `${this.configService.get('tasksRedisKey')}`,
      tasks,
      RedisTTL.EVERY_5_DAYS,
    );
    return tasks;
  }

  private async getCachedTask(id: number) {
    const cacheValue = (await this.redisService.getCacheKey(
      `${this.configService.get('tasksRedisKey')}:${id}`,
    )) as Task;

    if (!cacheValue) return null;

    return {
      ...cacheValue,
      created_at: cacheValue.created_at
        ? new Date(cacheValue.created_at)
        : null,
      updated_at: cacheValue.updated_at
        ? new Date(cacheValue.updated_at)
        : null,
      due_date: cacheValue.due_date ? new Date(cacheValue.due_date) : null,
    };
  }

  private async cacheAndReturnTask(id: number) {
    const task = await this.prismaPostgres.client.tasks.findUnique({
      where: {
        id,
      },
    });

    if (!task) throw new RecordNotFoundException('Taks not found!');

    await this.redisService.setCacheKey(
      `${this.configService.get('tasksRedisKey')}:${id}`,
      task,
      RedisTTL.EVERY_5_DAYS,
    );

    return task;
  }

  private async findUserTask(id: number, user: User) {
    const task = await this.prismaPostgres.client.tasks.findUnique({
      where: {
        id,
        user_id: user.role === RoleLevelEnum.ADMIN ? undefined : user.id,
      },
    });

    if (!task) throw new RecordNotFoundException(TASK_NOT_FOUND);
    return task;
  }

  private async clearTasksCache(userId: number) {
    await this.redisService.deleteMultipleCacheKeys([
      `${this.configService.get('tasksRedisKey')}`,
      `${this.configService.get('tasksRedisKey')}-user:${userId}`,
    ]);
  }

  async deleteCacheKeys(id: number, userId: number) {
    await this.redisService.deleteMultipleCacheKeys([
      `${this.configService.get('usersRedisKey')}`,
      `${this.configService.get('usersRedisKey')}:${id}`,
      `${this.configService.get('usersRedisKey')}-user:${userId}`,
    ]);
  }

  getPubSub() {
    return this.pubSub;
  }
}
