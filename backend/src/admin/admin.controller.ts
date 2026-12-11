import { Controller, Get, Post, Delete, Patch, UseGuards, Param, Body, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiCookieAuth } from '@nestjs/swagger';

import { AdminService } from './admin.service';
import { AdminGuard } from './admin.guard';
import { JwtAuthGuard } from '../auth/auth.guard';
import { AdminLoginDto, UpdateAdminEventStatusDto, UpdateOrgStatusDto } from './dto/admin.dto';

@ApiTags('Admin')
@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Platform admin login' })
  async login(@Body() body: AdminLoginDto) {
    return this.adminService.login(body.email, body.password);
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Get platform-wide statistics' })
  async getStats() {
    return this.adminService.getPlatformStats();
  }

  @Get('organizations')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Get all organizations' })
  async getAllOrganizations() {
    return this.adminService.getAllOrganizations();
  }

  @Get('organizations/:orgId')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Get organization details with events' })
  async getOrganizationDetails(@Param('orgId') orgId: string) {
    return this.adminService.getOrganizationDetails(orgId);
  }

  @Patch('organizations/:orgId/status')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Activate or deactivate an organization' })
  async updateOrganizationStatus(@Param('orgId') orgId: string, @Body() body: UpdateOrgStatusDto) {
    return this.adminService.updateOrganizationStatus(orgId, !!body.isActive);
  }

  @Delete('organizations/:orgId')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Delete organization' })
  async deleteOrganization(@Param('orgId') orgId: string) {
    return this.adminService.deleteOrganization(orgId);
  }

  @Get('events')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Get all events across all organizations' })
  async getAllEvents() {
    return this.adminService.getAllEvents();
  }

  @Patch('events/:eventId/status')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Update event status (e.g. take down reported event)' })
  async updateEventStatus(@Param('eventId') eventId: string, @Body() body: UpdateAdminEventStatusDto) {
    return this.adminService.updateEventStatus(eventId, body.status);
  }

  @Delete('events/:eventId')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Delete any event as platform admin' })
  async deleteEvent(@Param('eventId') eventId: string) {
    return this.adminService.deleteEvent(eventId);
  }
}
