import { Controller, Post, Body, Get, Patch, Delete, Param, UseGuards, Query, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiCookieAuth } from '@nestjs/swagger';

import { RegistrationsService } from './registrations.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { v4 as uuidv4 } from 'uuid';

@ApiTags('Registrations')
@Controller('registrations')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@ApiCookieAuth()
export class RegistrationsController {
  constructor(private registrationsService: RegistrationsService) {}

  @Post()
  @ApiOperation({ summary: 'Register for event' })
  async register(
    @Body() dto: { eventId: string; ticketCategoryId: string; formData: any },
    @Req() req: any,
  ) {
    return this.registrationsService.register(
      dto.eventId,
      dto.ticketCategoryId,
      dto.formData,
      req.user.organizationId,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all registrations for organization' })
  async findAll(@Req() req: any) {
    return this.registrationsService.findAll(req.user.organizationId);
  }

  @Get(':registrationId')
  @ApiOperation({ summary: 'Get registration by ID' })
  async findOne(@Param('registrationId') registrationId: string, @Req() req: any) {
    return this.registrationsService.findOne(registrationId, req.user.organizationId);
  }

  @Get('event/:eventId')
  @ApiOperation({ summary: 'Get all registrations for event' })
  async findByEvent(@Param('eventId') eventId: string, @Req() req: any) {
    return this.registrationsService.findByEvent(eventId, req.user.organizationId);
  }

  @Patch(':registrationId')
  @ApiOperation({ summary: 'Cancel registration' })
  async cancel(@Param('registrationId') registrationId: string, @Req() req: any) {
    return this.registrationsService.cancel(registrationId, req.user.organizationId);
  }
}