import { Controller, Post, Get, Patch, Delete, Body, Param, UseGuards, Query, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiCookieAuth } from '@nestjs/swagger';

import { TicketsService } from './tickets.service';
import { CreateTicketCategoryDto, UpdateTicketCategoryDto } from './dto/ticket.dto';

import { JwtAuthGuard } from '../auth/auth.guard';

@ApiTags('Tickets')
@Controller('tickets')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@ApiCookieAuth()
export class TicketsController {
  constructor(private ticketsService: TicketsService) {}

  @Post()
  @ApiOperation({ summary: 'Create ticket category' })
  async create(
    @Body() dto: CreateTicketCategoryDto,
    @Req() req: any,
  ) {
    return this.ticketsService.create(
      dto.eventId,
      req.user.organizationId,
      dto,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all ticket categories for event' })
  async findAll(@Req() req: any) {
    return this.ticketsService.findAll(
      req.query.eventId,
      req.user.organizationId,
    );
  }

  @Get(':categoryId')
  @ApiOperation({ summary: 'Get ticket category by ID' })
  async findOne(
    @Param('categoryId') categoryId: string,
    @Req() req: any,
  ) {
    return this.ticketsService.findOne(
      req.query.eventId,
      req.user.organizationId,
      categoryId,
    );
  }

  @Patch(':categoryId')
  @ApiOperation({ summary: 'Update ticket category' })
  async update(
    @Param('categoryId') categoryId: string,
    @Body() dto: UpdateTicketCategoryDto,
    @Req() req: any,
  ) {
    return this.ticketsService.update(
      req.query.eventId,
      req.user.organizationId,
      categoryId,
      dto,
    );
  }

  @Delete(':categoryId')
  @ApiOperation({ summary: 'Delete ticket category' })
  async remove(
    @Param('categoryId') categoryId: string,
    @Req() req: any,
  ) {
    return this.ticketsService.remove(
      req.query.eventId,
      req.user.organizationId,
      categoryId,
    );
  }
}