import { IsNotEmpty, IsString, IsEmail, MinLength, IsOptional, IsBoolean, IsUrl } from 'class-validator';

export class SignupDto {
  @IsNotEmpty()
  @IsString()
  name!: string;

  @IsEmail()
  email!: string;

  @MinLength(8)
  password!: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  logo?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
