import { IsString, IsOptional, IsInt, IsDate, IsBoolean } from 'class-validator';

export class UpdateTicketCategoryDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsInt()
  @IsOptional()
  quantity?: number;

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
}