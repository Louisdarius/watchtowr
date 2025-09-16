import { ObjectType, Field, Int } from '@nestjs/graphql';
import PrismaClient from '@watchtowr/postgres-client';

@ObjectType()
export class User implements PrismaClient.users {
  @Field(() => Int)
  id: number;

  @Field(() => String)
  name: string;

  @Field(() => String)
  email: string;

  @Field(() => String)
  password: string;

  @Field(() => String)
  status: PrismaClient.$Enums.UserStatusEnum;

  @Field(() => String)
  role: PrismaClient.$Enums.RoleLevelEnum;

  @Field(() => String, { nullable: true })
  photo_url: string | null;

  @Field(() => Date, { nullable: true })
  created_at: Date;

  @Field(() => Date, { nullable: true })
  updated_at: Date;
}
