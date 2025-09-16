import * as bcrypt from 'bcrypt';
import { Injectable } from '@nestjs/common';

@Injectable()
export class BcryptService {
  hashPassword(password: string) {
    const SALT = bcrypt.genSaltSync();

    return bcrypt.hashSync(password, SALT);
  }

  comparePasswords(plainTextPassword: string, hashedPassword: string) {
    return bcrypt.compareSync(plainTextPassword, hashedPassword);
  }
}
