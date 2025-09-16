import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  Matches,
  IsOptional,
} from 'class-validator';
import { MatchesProperty } from '../../matches-property/matches-property';
import { Transform } from 'class-transformer';
import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class ResetPasswordInput {
  @Field(() => String)
  @IsNotEmpty({ message: 'Email is required!' })
  @IsEmail()
  @Transform(({ value }) => value.toLowerCase().trim())
  email: string;

  @Field(() => String)
  @IsString()
  @IsNotEmpty({ message: 'AccessToken is required!' })
  accessToken: string;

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

  @Field(() => String)
  @IsString()
  @IsNotEmpty()
  @MatchesProperty('password', {
    message: 'Confirm password must match password!',
  })
  confirmPassword: string;

  @Field(() => String, { nullable: true })
  @IsString()
  @IsOptional()
  currentPassword: string;
}
