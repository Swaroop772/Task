import { IsBoolean, IsEmail, IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { EventStatus } from '../../events/dto/create-event.dto';

export class AdminLoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  password!: string;
}

export class UpdateOrgStatusDto {
  @IsBoolean()
  isActive!: boolean;
}

export class UpdateAdminEventStatusDto {
  @IsEnum(EventStatus)
  status!: EventStatus;
}
