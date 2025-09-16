import { InputType, Field } from '@nestjs/graphql';
import {
  IsString,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  MinLength,
  Matches,
} from 'class-validator';
import { Transform } from 'class-transformer';

import { RoleLevelEnum, UserStatusEnum } from '../enums/user.enum';
import { TransformFirstLetterToUpperCase } from '../../utils/globalFunctionsUtils';

@InputType()
export class CreateUserInput {
  @Field(() => String)
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }: { value: string }) => {
    return TransformFirstLetterToUpperCase(value);
  })
  name: string;

  @Field(() => String)
  @IsEmail()
  @IsNotEmpty()
  @Transform(({ value }: { value: string }) => value.toLowerCase().trim())
  email: string;

  @Field(() => String)
  @IsString()
  @IsNotEmpty({ message: 'Password is required!' })
  @MinLength(12, { message: 'Password must be at least 12 characters long!' })
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{12,}$/,
    {
      message:
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character!',
    },
  )
  password: string;

  @Field(() => String, { nullable: true })
  @IsEnum(UserStatusEnum)
  @IsOptional()
  status: UserStatusEnum;

  @Field(() => String, { nullable: true })
  @IsEnum(RoleLevelEnum)
  @IsOptional()
  role: RoleLevelEnum;

  @Field(() => String, { nullable: true })
  @IsString()
  @IsOptional()
  @Transform(({ value }: { value: string }) => value?.trim() || null)
  photo_url: string;
}
