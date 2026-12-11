import { IsNotEmpty, IsObject, IsString } from 'class-validator';

export class PublicRegisterDto {
  @IsString()
  @IsNotEmpty()
  ticketCategoryId!: string;

  @IsObject()
  formData!: Record<string, any>;
}
