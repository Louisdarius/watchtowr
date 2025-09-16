import { ObjectType, Field, Int } from '@nestjs/graphql';
import PrismaClient from '@watchtowr/postgres-client';

@ObjectType()
export class Task implements PrismaClient.tasks {
  @Field(() => Int)
  id: number;

  @Field()
  title: string;

  @Field()
  description: string;

  @Field(() => String)
  status: PrismaClient.$Enums.TaskStatusEnum;

  @Field(() => String)
  priority: PrismaClient.$Enums.PriorityEnum;

  @Field(() => Date)
  due_date: Date;

  @Field(() => Int)
  user_id: number;

  @Field(() => Date)
  created_at: Date;

  @Field(() => Date)
  updated_at: Date;
}
