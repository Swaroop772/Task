import { Controller, Post, Get, Patch, Delete, Body, Param, UseGuards, Query, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiCookieAuth } from '@nestjs/swagger';

import { RegistrationFormsService } from './registration-forms.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { SaveRegistrationFormDto } from './dto/save-form.dto';

@ApiTags('Registration Forms')
@Controller('registration-forms')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@ApiCookieAuth()
export class RegistrationFormsController {
  constructor(private registrationFormsService: RegistrationFormsService) {}

  @Post()
  @ApiOperation({ summary: 'Create or update registration form' })
  async create(
    @Body() dto: SaveRegistrationFormDto,
    @Req() req: any,
  ) {
    return this.registrationFormsService.create(
      dto.eventId,
      req.user.organizationId,
      dto.fields,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all registration forms for organization' })
  async findAll(@Req() req: any) {
    return this.registrationFormsService.findAll(req.user.organizationId);
  }

  @Get(':eventId')
  @ApiOperation({ summary: 'Get registration form by event ID' })
  async findOne(@Param('eventId') eventId: string, @Req() req: any) {
    return this.registrationFormsService.findOne(eventId, req.user.organizationId);
  }

  @Patch(':eventId')
  @ApiOperation({ summary: 'Update registration form' })
  async update(
    @Param('eventId') eventId: string,
    @Body() fields: any[],
    @Req() req: any,
  ) {
    return this.registrationFormsService.update(eventId, req.user.organizationId, fields);
  }

  @Delete(':eventId')
  @ApiOperation({ summary: 'Delete registration form' })
  async remove(@Param('eventId') eventId: string, @Req() req: any) {
    return this.registrationFormsService.remove(eventId, req.user.organizationId);
  }
}