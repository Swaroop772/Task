import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PublicService } from './public.service';
import { PublicRegisterDto } from './dto/public-register.dto';

@ApiTags('Public Events')
@Controller('public/events')
export class PublicController {
  constructor(private publicService: PublicService) {}

  @Get(':slug')
  @ApiOperation({ summary: 'Get public event landing page, form, and ticket availability' })
  async getPublicEvent(@Param('slug') slug: string) {
    return this.publicService.getEventBySlug(slug);
  }

  @Post(':slug/register')
  @ApiOperation({ summary: 'Register for a public event without authentication' })
  async registerPublic(
    @Param('slug') slug: string,
    @Body() dto: PublicRegisterDto,
  ) {
    return this.publicService.registerForEvent(slug, dto.ticketCategoryId, dto.formData);
  }
}
