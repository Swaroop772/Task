import { Controller, Get, Patch, Body, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiCookieAuth } from '@nestjs/swagger';

import { OrganizationsService } from './organizations.service';
import { JwtAuthGuard } from '../auth/auth.guard';

interface RequestWithUser extends Request {
  user: {
    userId: string;
    email: string;
    role: string;
    organizationId: string;
    organization?: {
      id: string;
      name: string;
      isActive: boolean;
    };
  };
}

@ApiTags('Organizations')
@Controller('organizations')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@ApiCookieAuth()
export class OrganizationsController {
  constructor(private orgService: OrganizationsService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current organization profile' })
  async getProfile(@Req() req: RequestWithUser) {
    return this.orgService.getProfile(req.user.organizationId);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update organization profile' })
  async updateProfile(@Req() req: RequestWithUser, @Body() data: { name?: string; phone?: string; description?: string; logo?: string }) {
    return this.orgService.updateProfile(req.user.organizationId, data);
  }

  @Get('dashboard')
  @ApiOperation({ summary: 'Get organization dashboard statistics' })
  async getDashboard(@Req() req: RequestWithUser) {
    return this.orgService.getDashboardStats(req.user.organizationId);
  }
}