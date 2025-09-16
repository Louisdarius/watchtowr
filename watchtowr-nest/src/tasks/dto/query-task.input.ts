import { IsNumber, IsOptional, IsString } from 'class-validator';
import { Field, InputType, Int } from '@nestjs/graphql';

@InputType()
export class QueryTaskInput {
  @Field(() => String, { nullable: true })
  @IsString()
  @IsOptional()
  filter?: string;

  @Field(() => Int, { nullable: true })
  @IsNumber()
  @IsOptional()
  pageNumber: number;

  @Field(() => Int, { nullable: true })
  @IsNumber()
  @IsOptional()
  itemsPerPage: number;

  @Field(() => String, { nullable: true })
  @IsString()
  @IsOptional()
  priority?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  status?: string;
}
