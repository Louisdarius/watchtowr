import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { CustomPrismaService } from 'nestjs-prisma';
import { RedisService } from '../redis/redis.service';
import { ConfigService } from '@nestjs/config';
import { PubSub } from 'graphql-subscriptions';
import { RecordNotFoundException } from '../exceptions/record-not-found.exception';
import { CreateTaskInput } from './dto/create-task.input';
import { UpdateTaskInput } from './dto/update-task.input';
import { Task } from './entities/task.entity';
import { TASK_CREATED } from '../utils/constants';
import { PriorityEnum, TaskStatusEnum } from './enums/task.enum';
import { RoleLevelEnum } from '../users/enums/user.enum';
import { User } from 'src/users/entities/user.entity';

describe('TasksService', () => {
  let tasksService: TasksService;
  let prismaPostgres: jest.Mocked<CustomPrismaService<any>>;
  let redisService: jest.Mocked<RedisService>;
  let configService: jest.Mocked<ConfigService>;
  let pubSub: PubSub;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: 'PrismaServicePostgres',
          useValue: {
            client: {
              tasks: {
                create: jest.fn(),
                findMany: jest.fn(),
                findUnique: jest.fn(),
                count: jest.fn(),
                update: jest.fn(),
                delete: jest.fn(),
                deleteMany: jest.fn(),
              },
            },
          },
        },
        {
          provide: RedisService,
          useValue: {
            getCacheKey: jest.fn(),
            setCacheKey: jest.fn(),
            deleteMultipleCacheKeys: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key) => key),
          },
        },
      ],
    }).compile();

    tasksService = module.get<TasksService>(TasksService);
    prismaPostgres = module.get('PrismaServicePostgres');
    redisService = module.get<RedisService>(
      RedisService,
    ) as jest.Mocked<RedisService>;
    configService = module.get<ConfigService>(
      ConfigService,
    ) as jest.Mocked<ConfigService>;
    pubSub = tasksService.getPubSub();

    jest.spyOn(pubSub, 'publish').mockImplementation(async () => undefined);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new task', async () => {
      const createTaskInput: CreateTaskInput = {
        title: 'Test Task',
        description: 'Task description',
        user_id: 1,
        status: TaskStatusEnum.todo,
        priority: PriorityEnum.low,
        due_date: new Date(),
      };
      const createdTask: Task = {
        id: 1,
        title: 'Test Task',
        description: 'Task description',
        user_id: 1,
        created_at: new Date(),
        updated_at: new Date(),
        due_date: new Date(),
        status: 'IN_PROGRESS',
        priority: 'MEDIUM',
      };

      prismaPostgres.client.tasks.create.mockResolvedValue(createdTask);
      redisService.deleteMultipleCacheKeys.mockResolvedValue(false);

      const result = await tasksService.create(createTaskInput);
      expect(result).toEqual(createdTask);
      expect(prismaPostgres.client.tasks.create).toHaveBeenCalledWith({
        data: createTaskInput,
      });
      expect(pubSub.publish).toHaveBeenCalledWith(TASK_CREATED, {
        taskCreated: createdTask,
      });
    });
  });

  describe('findAll', () => {
    it('should return cached tasks if available', async () => {
      const cachedTasks: Task[] = [
        {
          id: 1,
          title: 'Task 1',
          description: 'Test',
          user_id: 1,
          created_at: new Date(),
          updated_at: new Date(),
          due_date: new Date(),
          status: 'IN_PROGRESS',
          priority: 'MEDIUM',
        },
      ];
      redisService.getCacheKey.mockResolvedValue(cachedTasks);

      const result = await tasksService.findAll();
      expect(result).toEqual(cachedTasks);
      expect(redisService.getCacheKey).toHaveBeenCalled();
      expect(prismaPostgres.client.tasks.findMany).not.toHaveBeenCalled();
    });

    it('should fetch tasks from database and cache them if cache is empty', async () => {
      const dbTasks: Task[] = [
        {
          id: 1,
          title: 'Task 1',
          description: 'Test',
          user_id: 1,
          created_at: new Date(),
          updated_at: new Date(),
          due_date: new Date(),
          status: 'IN_PROGRESS',
          priority: 'MEDIUM',
        },
      ];
      redisService.getCacheKey.mockResolvedValue(null);
      prismaPostgres.client.tasks.findMany.mockResolvedValue(dbTasks);
      redisService.setCacheKey.mockResolvedValue(undefined);

      const result = await tasksService.findAll();
      expect(result).toEqual(dbTasks);
      expect(prismaPostgres.client.tasks.findMany).toHaveBeenCalled();
      expect(redisService.setCacheKey).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should update a task', async () => {
      const user = { id: 1, role: RoleLevelEnum.user } as User;
      const taskId = 1;
      const updateTaskInput: UpdateTaskInput = {
        title: 'Updated Task',
        id: 1,
      };

      const existingTask: Task = {
        id: taskId,
        title: 'Old Task',
        user_id: user.id,
        created_at: new Date(),
        updated_at: new Date(),
        due_date: new Date(),
        priority: 'MEDIUM',
        status: TaskStatusEnum.inProgress,
        description: '',
      };

      const updatedTask: Task = {
        ...existingTask,
        title: updateTaskInput.title ?? existingTask.title,
      };

      // Mock findUserTask (it internally calls findUnique)
      prismaPostgres.client.tasks.findUnique.mockResolvedValue(existingTask);

      // Mock update method
      prismaPostgres.client.tasks.update.mockResolvedValue(updatedTask);

      const result = await tasksService.update(taskId, updateTaskInput, user);

      expect(result).toEqual(updatedTask);
      expect(prismaPostgres.client.tasks.findUnique).toHaveBeenCalledWith({
        where: { id: taskId, user_id: user.id },
      });
      expect(prismaPostgres.client.tasks.update).toHaveBeenCalledWith({
        where: { id: taskId },
        data: updateTaskInput,
      });
      expect(redisService.deleteMultipleCacheKeys).toHaveBeenCalled();
    });

    it('should throw RecordNotFoundException if task does not exist', async () => {
      const user = { id: 1, role: RoleLevelEnum.user } as User;
      const taskId = 1;
      const updateTaskInput: UpdateTaskInput = {
        title: 'Updated Task',
        id: 0,
      };

      prismaPostgres.client.tasks.findUnique.mockResolvedValue(null);

      await expect(
        tasksService.update(taskId, updateTaskInput, user),
      ).rejects.toThrow(RecordNotFoundException);

      expect(prismaPostgres.client.tasks.update).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('should delete a task', async () => {
      const user = { id: 1, role: RoleLevelEnum.user } as User;
      const taskId = 1;

      const existingTask: Task = {
        id: taskId,
        title: 'Sample Task',
        user_id: user.id,
        created_at: new Date(),
        updated_at: new Date(),
        due_date: new Date(),
        priority: 'HIGH',
        status: TaskStatusEnum.inProgress,
        description: '',
      };

      // Mock findUserTask (which internally calls findUnique)
      prismaPostgres.client.tasks.findUnique.mockResolvedValue(existingTask);

      // Mock delete method
      prismaPostgres.client.tasks.delete.mockResolvedValue(existingTask);

      const result = await tasksService.remove(taskId, user);

      expect(result).toEqual(existingTask);
      expect(prismaPostgres.client.tasks.findUnique).toHaveBeenCalledWith({
        where: { id: taskId, user_id: user.id },
      });
      expect(prismaPostgres.client.tasks.delete).toHaveBeenCalledWith({
        where: { id: taskId },
      });
      expect(redisService.deleteMultipleCacheKeys).toHaveBeenCalled();
    });

    it('should throw RecordNotFoundException if task does not exist', async () => {
      const user = { id: 1, role: RoleLevelEnum.user } as User;
      const taskId = 1;

      prismaPostgres.client.tasks.findUnique.mockResolvedValue(null);

      await expect(tasksService.remove(taskId, user)).rejects.toThrow(
        RecordNotFoundException,
      );

      expect(prismaPostgres.client.tasks.delete).not.toHaveBeenCalled();
    });
  });
});
