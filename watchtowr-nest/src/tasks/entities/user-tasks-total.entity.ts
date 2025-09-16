import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class UserTasksTotal {
  @Field(() => Int)
  total: number;

  @Field(() => Int)
  todo: number;

  @Field(() => Int)
  inProgress: number;

  @Field(() => Int)
  completed: number;
}
