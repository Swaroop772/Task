import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { EventsModule } from './events/events.module';
import { LandingPagesModule } from './landing-pages/landing-pages.module';
import { RegistrationFormsModule } from './registration-forms/registration-forms.module';
import { TicketsModule } from './tickets/tickets.module';
import { RegistrationsModule } from './registrations/registrations.module';
import { AdminModule } from './admin/admin.module';
import { UploadsModule } from './uploads/uploads.module';
import { PublicModule } from './public/public.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    AuthModule,
    OrganizationsModule,
    EventsModule,
    LandingPagesModule,
    RegistrationFormsModule,
    TicketsModule,
    RegistrationsModule,
    AdminModule,
    UploadsModule,
    PublicModule,
  ],
})
export class AppModule {}