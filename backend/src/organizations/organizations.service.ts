import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OrganizationsService {
  constructor(private prisma: PrismaService) {}

  async getProfile(orgId: string) {
    const org = await this.prisma.organization.findUnique({
      where: { id: orgId },
    });
    if (!org) {
      throw new NotFoundException('Organization not found');
    }
    return org;
  }

  async updateProfile(orgId: string, data: { name?: string; phone?: string; description?: string; logo?: string }) {
    const org = await this.prisma.organization.findUnique({
      where: { id: orgId },
    });
    if (!org) {
      throw new NotFoundException('Organization not found');
    }

    return this.prisma.organization.update({
      where: { id: orgId },
      data,
    });
  }

  async getDashboardStats(orgId: string) {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const [
      eventCount,
      publishedEvents,
      totalRegistrations,
      totalTicketCategories,
      upcomingEvents,
      pastEvents,
      recentRegistrations,
    ] = await Promise.all([
      this.prisma.event.count({ where: { organizationId: orgId } }),
      this.prisma.event.count({ where: { organizationId: orgId, status: 'PUBLISHED' } }),
      this.prisma.registration.count({
        where: {
          event: { organizationId: orgId },
          status: { not: 'CANCELLED' },
        },
      }),
      this.prisma.ticketCategory.count({
        where: {
          event: { organizationId: orgId },
        },
      }),
      this.prisma.event.findMany({
        where: { organizationId: orgId, date: { gte: startOfToday } },
        orderBy: { date: 'asc' },
        take: 5,
        select: { id: true, name: true, date: true, startTime: true, venue: true, status: true, slug: true },
      }),
      this.prisma.event.findMany({
        where: { organizationId: orgId, date: { lt: startOfToday } },
        orderBy: { date: 'desc' },
        take: 5,
        select: { id: true, name: true, date: true, startTime: true, venue: true, status: true, slug: true },
      }),
      this.prisma.registration.findMany({
        where: { event: { organizationId: orgId } },
        orderBy: { createdAt: 'desc' },
        take: 6,
        include: {
          event: { select: { id: true, name: true } },
          ticketCategory: { select: { id: true, name: true } },
        },
      }),
    ]);

    return {
      eventCount,
      publishedEvents,
      totalRegistrations,
      totalTicketCategories,
      upcomingEvents,
      pastEvents,
      recentRegistrations,
    };
  }
}
