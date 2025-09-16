import { ObjectType, Field, Int } from '@nestjs/graphql';
import { Task } from './task.entity';

@ObjectType()
export class UserTasks {
  @Field(() => [Task])
  tasks: Task[];

  @Field(() => Int)
  total: number;

  @Field(() => Int)
  itemsPerPage: number;

  @Field(() => Int)
  page: number;
}
