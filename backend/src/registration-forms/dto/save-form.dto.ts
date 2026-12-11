import { IsArray, IsNotEmpty, IsString } from 'class-validator';

export class SaveRegistrationFormDto {
  @IsString()
  @IsNotEmpty()
  eventId!: string;

  @IsArray()
  fields!: any[];
}
