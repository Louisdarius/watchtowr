import { Test, TestingModule } from '@nestjs/testing';
import { TasksResolver } from './tasks.resolver';
import { TasksService } from './tasks.service';
import { PubSub } from 'graphql-subscriptions';
import { Task } from './entities/task.entity';
import { CreateTaskInput } from './dto/create-task.input';
import { UpdateTaskInput } from './dto/update-task.input';
import { PriorityEnum, TaskStatusEnum } from './enums/task.enum';
import { UserTasks } from './entities/user-tasks.entity';
import { User } from '../users/entities/user.entity';

// Mocked dependencies
const mockTasksService = {
  create: jest.fn(),
  findAll: jest.fn(),
  getUserTasks: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
  getPubSub: jest.fn().mockReturnValue(new PubSub()),
};

describe('TasksResolver', () => {
  let resolver: TasksResolver;
  let service: TasksService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksResolver,
        { provide: TasksService, useValue: mockTasksService },
      ],
    }).compile();

    resolver = module.get<TasksResolver>(TasksResolver);
    service = module.get<TasksService>(TasksService);
  });

  describe('createTask', () => {
    it('should create a task', async () => {
      const createTaskInput: CreateTaskInput = {
        title: 'Test Task',
        description: 'Test Description',
        status: TaskStatusEnum.todo,
        priority: PriorityEnum.low,
        due_date: new Date(),
        user_id: 0,
      };
      const mockTask: Task = {
        id: 1,
        ...createTaskInput,
        created_at: new Date(),
        updated_at: new Date(),
      };
      mockTasksService.create.mockResolvedValue(mockTask);

      const result = await resolver.createTask(createTaskInput);
      expect(result).toEqual(mockTask);
      expect(mockTasksService.create).toHaveBeenCalledWith(createTaskInput);
    });
  });

  describe('findAll', () => {
    it('should return a list of tasks', async () => {
      const mockTasks: Task[] = [
        {
          id: 1,
          title: 'Test Task 1',
          description: 'Test Description 1',
          status: 'TODO',
          priority: 'LOW',
          due_date: new Date(),
          user_id: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: 2,
          title: 'Test Task 2',
          description: 'Test Description 2',
          status: 'TODO',
          priority: 'LOW',
          due_date: new Date(),
          user_id: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];
      mockTasksService.findAll.mockResolvedValue(mockTasks);

      const result = await resolver.findAll();
      expect(result).toEqual(mockTasks);
      expect(mockTasksService.findAll).toHaveBeenCalled();
    });
  });

  describe('getUserTasks', () => {
    it('should return user tasks with pagination and filters', async () => {
      const mockUserTasks: UserTasks = {
        tasks: [
          {
            id: 1,
            title: 'Test Task 1',
            description: 'Test Description 1',
            status: 'TODO',
            priority: 'LOW',
            due_date: new Date(),
            user_id: 1,
            created_at: new Date(),
            updated_at: new Date(),
          },
        ],
        total: 80,
        itemsPerPage: 10,
        page: 1,
      };
      const context = { req: { user: { id: 1 } } };
      mockTasksService.getUserTasks.mockResolvedValue(mockUserTasks);

      const result = await resolver.getUserTasks(
        context,
        1,
        10,
        TaskStatusEnum.inProgress,
      );
      expect(result).toEqual(mockUserTasks);
      expect(mockTasksService.getUserTasks).toHaveBeenCalledWith(
        context.req.user,
        expect.objectContaining({
          pageNumber: 1,
          itemsPerPage: 10,
          status: TaskStatusEnum.inProgress,
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return a task by id', async () => {
      const mockTask: Task = {
        id: 1,
        title: 'Test Task',
        description: 'Test Description',
        status: TaskStatusEnum.todo,
        priority: 'LOW',
        due_date: new Date(),
        user_id: 1,
        created_at: new Date(),
        updated_at: new Date(),
      };
      const context = { req: { user: { id: 1 } } };
      mockTasksService.findOne.mockResolvedValue(mockTask);

      const result = await resolver.findOne(1, context);
      expect(result).toEqual(mockTask);
      expect(mockTasksService.findOne).toHaveBeenCalledWith(
        1,
        context.req.user,
      );
    });
  });

  describe('removeTask', () => {
    it('should remove a task', async () => {
      const mockTask: Task = {
        id: 1,
        title: 'Test Task',
        description: 'Test Description',
        status: 'TODO',
        priority: 'LOW',
        due_date: new Date(),
        user_id: 0,
        created_at: new Date(),
        updated_at: new Date(),
      };
      const context = { req: { user: { id: 1 } } };
      mockTasksService.remove.mockResolvedValue(mockTask);

      const result = await resolver.removeTask(1, context);
      expect(result).toEqual(mockTask);
      expect(mockTasksService.remove).toHaveBeenCalledWith(1, context.req.user);
    });
  });
});
