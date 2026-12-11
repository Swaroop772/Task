import { IsArray, IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

export class SaveLandingPageDto {
  @IsString()
  @IsNotEmpty()
  eventId!: string;

  @IsString()
  @IsOptional()
  templateId?: string;

  @IsObject()
  @IsOptional()
  customColors?: Record<string, any>;

  @IsObject()
  @IsOptional()
  customFonts?: Record<string, any>;

  @IsArray()
  @IsOptional()
  sections?: any[];
}

export class UpdateLandingPageDto {
  @IsString()
  @IsOptional()
  templateId?: string;

  @IsObject()
  @IsOptional()
  customColors?: Record<string, any>;

  @IsObject()
  @IsOptional()
  customFonts?: Record<string, any>;

  @IsArray()
  @IsOptional()
  sections?: any[];
}
