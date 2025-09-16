import { NotFoundException } from "@nestjs/common";

export class RecordNotFoundException extends NotFoundException {
  constructor(message = "Record not found!") {
    super(message);
  }
}
