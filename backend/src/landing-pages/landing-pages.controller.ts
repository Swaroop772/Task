import { Controller, Post, Get, Patch, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiCookieAuth } from '@nestjs/swagger';

import { LandingPagesService } from './landing-pages.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { SaveLandingPageDto, UpdateLandingPageDto } from './dto/landing-page.dto';

@ApiTags('Landing Pages')
@Controller('landing-pages')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@ApiCookieAuth()
export class LandingPagesController {
  constructor(private landingPagesService: LandingPagesService) {}

  @Post()
  @ApiOperation({ summary: 'Create or update landing page' })
  async create(
    @Body() dto: SaveLandingPageDto,
    @Req() req: any,
  ) {
    return this.landingPagesService.create(
      dto.eventId,
      req.user.organizationId,
      dto.templateId,
      dto.customColors,
      dto.customFonts,
      dto.sections,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all landing pages for organization' })
  async findAll(@Req() req: any) {
    return this.landingPagesService.findAll(req.user.organizationId);
  }

  @Get(':eventId')
  @ApiOperation({ summary: 'Get landing page by event ID' })
  async findOne(@Param('eventId') eventId: string, @Req() req: any) {
    return this.landingPagesService.findOne(eventId, req.user.organizationId);
  }

  @Patch(':eventId')
  @ApiOperation({ summary: 'Update landing page' })
  async update(
    @Param('eventId') eventId: string,
    @Body() data: UpdateLandingPageDto,
    @Req() req: any,
  ) {
    return this.landingPagesService.update(eventId, req.user.organizationId, data);
  }

  @Delete(':eventId')
  @ApiOperation({ summary: 'Delete landing page' })
  async remove(@Param('eventId') eventId: string, @Req() req: any) {
    return this.landingPagesService.remove(eventId, req.user.organizationId);
  }
}
