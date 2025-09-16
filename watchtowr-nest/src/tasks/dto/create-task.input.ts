import { InputType, Int, Field } from '@nestjs/graphql';
import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsDate,
  IsNumber,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { PriorityEnum, TaskStatusEnum } from '../enums/task.enum';
import { TransformFirstLetterToUpperCase } from '../../utils/globalFunctionsUtils';

@InputType()
export class CreateTaskInput {
  @Field()
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }: { value: string }) => {
    return TransformFirstLetterToUpperCase(value);
  })
  title: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  description: string;

  @Field(() => String)
  @IsEnum(TaskStatusEnum)
  @IsNotEmpty()
  status: TaskStatusEnum;

  @Field(() => String)
  @IsEnum(PriorityEnum)
  @IsNotEmpty()
  priority: PriorityEnum;

  @Field(() => Date)
  @IsDate()
  @IsNotEmpty()
  due_date: Date;

  @Field(() => Int)
  @IsNumber()
  @IsNotEmpty()
  user_id: number;
}
