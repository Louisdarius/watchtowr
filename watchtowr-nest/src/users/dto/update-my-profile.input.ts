import { CreateUserInput } from './create-user.input';
import { InputType, PartialType } from '@nestjs/graphql';

@InputType()
export class UpdateMyProfileInput extends PartialType(CreateUserInput) {}
