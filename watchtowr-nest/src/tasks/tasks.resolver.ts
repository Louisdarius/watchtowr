import {
  Resolver,
  Query,
  Mutation,
  Args,
  Int,
  Context,
  Subscription,
} from '@nestjs/graphql';
import { PubSub } from 'graphql-subscriptions';
import { TasksService } from './tasks.service';
import { Task } from './entities/task.entity';
import { CreateTaskInput } from './dto/create-task.input';
import { UpdateTaskInput } from './dto/update-task.input';
import { PrismaExceptionFilter } from '../exception-filter/prisma-exception-filter';
import { SetMetadata, UseFilters, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/auth.jwt.guard';
import { RolesGuard } from '../guards/roles.guard';
import { RoleLevelEnum } from '../users/enums/user.enum';
import { TASK_CREATED, TASK_DELETED, TASK_UPDATED } from '../utils/constants';
import { TaskStatusEnum } from './enums/task.enum';
import { UserTasks } from './entities/user-tasks.entity';
import { UserTasksTotal } from './entities/user-tasks-total.entity';
import { User } from '../users/entities/user.entity';

@Resolver(() => Task)
@UseFilters(PrismaExceptionFilter)
export class TasksResolver {
  update(
    updateTaskInput: UpdateTaskInput,
    context: { req: { user: { id: number } } },
    user: User,
  ) {
    throw new Error('Method not implemented.');
  }
  private pubSub: PubSub;

  constructor(private readonly tasksService: TasksService) {
    this.pubSub = tasksService.getPubSub();
  }

  @Mutation(() => Task)
  @UseGuards(JwtAuthGuard)
  createTask(@Args('createTaskInput') createTaskInput: CreateTaskInput) {
    return this.tasksService.create(createTaskInput);
  }

  @Query(() => [Task], { name: 'tasks' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [RoleLevelEnum.admin])
  findAll() {
    return this.tasksService.findAll();
  }

  @Query(() => UserTasksTotal, { name: 'userTotalTasks' })
  @UseGuards(JwtAuthGuard)
  userTotalTasks(@Context() context) {
    return this.tasksService.userTotalTasks(context.req.user);
  }

  @Query(() => UserTasks, { name: 'userTasks' })
  @UseGuards(JwtAuthGuard)
  async getUserTasks(
    @Context() context,
    @Args('pageNumber', { type: () => Int, nullable: true })
    pageNumber?: number,
    @Args('itemsPerPage', { type: () => Int, nullable: true })
    itemsPerPage?: number,
    @Args('status', { type: () => String, nullable: true })
    status?: TaskStatusEnum,
    @Args('priority', { type: () => String, nullable: true })
    priority?: string,
    @Args('filter', { type: () => String, nullable: true }) filter?: string,
  ) {
    return this.tasksService.getUserTasks(context.req.user, {
      pageNumber: pageNumber || 1,
      itemsPerPage: itemsPerPage || 10,
      status,
      priority,
      filter,
    });
  }

  @Query(() => Task, { name: 'task' })
  @UseGuards(JwtAuthGuard)
  findOne(@Args('id', { type: () => Int }) id: number, @Context() context) {
    return this.tasksService.findOne(id, context.req.user);
  }

  @Mutation(() => Task)
  @UseGuards(JwtAuthGuard)
  updateTask(
    @Args('updateTaskInput')
    updateTaskInput: UpdateTaskInput,
    @Context()
    context,
    user: User,
  ) {
    return this.tasksService.update(
      updateTaskInput.id,
      updateTaskInput,
      context.req.user,
    );
  }

  @Mutation(() => Task)
  @UseGuards(JwtAuthGuard)
  removeTask(@Args('id', { type: () => Int }) id: number, @Context() context) {
    return this.tasksService.remove(id, context.req.user);
  }

  @Subscription(() => Task, {
    resolve: (payload) => payload.taskCreated,
  })
  taskCreated() {
    return this.pubSub.asyncIterableIterator(TASK_CREATED);
  }

  @Subscription(() => Task, {
    resolve: (payload) => payload.taskUpdated,
  })
  taskUpdated() {
    return this.pubSub.asyncIterableIterator(TASK_UPDATED);
  }

  @Subscription(() => Task, {
    resolve: (payload) => payload.taskDeleted,
  })
  taskDeleted() {
    return this.pubSub.asyncIterableIterator(TASK_DELETED);
  }
}
