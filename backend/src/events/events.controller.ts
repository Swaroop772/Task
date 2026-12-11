import { Controller, Post, Get, Patch, Delete, Body, Param, UseGuards, Query, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiCookieAuth } from '@nestjs/swagger';

import { CreateEventDto, UpdateEventDto } from './dto/event.dto';

import { EventsService } from './events.service';
import { JwtAuthGuard } from '../auth/auth.guard';

@ApiTags('Events')
@Controller('events')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@ApiCookieAuth()
export class EventsController {
  constructor(private eventsService: EventsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new event' })
  async create(@Body() dto: CreateEventDto, @Req() req: any) {
    return this.eventsService.create(dto, req.user.organizationId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all events for organization' })
  async findAll(@Query('status') status: string, @Req() req: any) {
    return this.eventsService.findAll(req.user.organizationId, status);
  }

  @Get(':id/management')
  @ApiOperation({ summary: 'Get full event management stats and registrations summary' })
  async management(@Param('id') id: string, @Req() req: any) {
    return this.eventsService.getManagementSummary(id, req.user.organizationId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get event by ID' })
  async findOne(@Param('id') id: string, @Req() req: any) {
    return this.eventsService.findOne(id, req.user.organizationId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update event' })
  async update(@Param('id') id: string, @Body() dto: UpdateEventDto, @Req() req: any) {
    return this.eventsService.update(id, dto, req.user.organizationId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete event' })
  async remove(@Param('id') id: string, @Req() req: any) {
    return this.eventsService.remove(id, req.user.organizationId);
  }
}
