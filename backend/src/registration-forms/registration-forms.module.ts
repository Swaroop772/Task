import { Module } from '@nestjs/common';
import { RegistrationFormsController } from './registration-forms.controller';
import { RegistrationFormsService } from './registration-forms.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [RegistrationFormsController],
  providers: [RegistrationFormsService],
})
export class RegistrationFormsModule {}