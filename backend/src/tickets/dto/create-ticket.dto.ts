import { IsString, IsOptional, IsInt, IsDate, IsBoolean } from 'class-validator';

export class CreateTicketCategoryDto {
  @IsString()
  name!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsInt()
  quantity!: number;

  @IsInt()
  @IsOptional()
  maxPerRegistration?: number;

  @IsDate()
  @IsOptional()
  salesStart?: Date;

  @IsDate()
  @IsOptional()
  salesEnd?: Date;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsString()
  eventId!: string;
}