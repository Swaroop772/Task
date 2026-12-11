import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto, UpdateEventDto } from './dto/event.dto';

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateEventDto, orgId: string) {
    return this.prisma.event.create({
      data: {
        name: dto.name,
        description: dto.description,
        category: dto.category,
        date: dto.date || undefined,
        startTime: dto.startTime || undefined,
        endTime: dto.endTime || undefined,
        venue: dto.venue || undefined,
        isOnline: dto.isOnline,
        onlineLink: dto.onlineLink || undefined,
        organizerDetails: dto.organizerDetails || undefined,
        contactInfo: dto.contactInfo || undefined,
        bannerUrl: dto.bannerUrl || undefined,
        logoUrl: dto.logoUrl || undefined,
        status: dto.status || 'DRAFT',
        publishedAt: dto.status === 'PUBLISHED' ? new Date() : undefined,
        organization: { connect: { id: orgId } },
        slug: dto.slug || undefined,
      } as any,
    });
  }

  async findAll(orgId: string, status?: string) {
    const where = orgId ? { organizationId: orgId, ...(status ? { status } : {}) } : {};
    return this.prisma.event.findMany({
      where,
      include: {
        _count: {
          select: {
            registrations: { where: { status: { not: 'CANCELLED' } } },
            ticketCategories: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, orgId: string) {
    const event = await this.prisma.event.findFirst({
      where: { id, organizationId: orgId },
    });
    if (!event) {
      throw new NotFoundException('Event not found');
    }
    return event;
  }

  async getManagementSummary(id: string, orgId: string) {
    const event = await this.prisma.event.findFirst({
      where: { id, organizationId: orgId },
      include: {
        landingPage: true,
        registrationForm: true,
        ticketCategories: {
          include: {
            _count: { select: { registrations: { where: { status: { not: 'CANCELLED' } } } } },
          },
        },
        registrations: {
          include: { ticketCategory: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const ticketStats = event.ticketCategories.map(cat => {
      const registeredCount = cat._count.registrations;
      return {
        id: cat.id,
        name: cat.name,
        quantity: cat.quantity,
        registeredCount,
        remainingSeats: Math.max(0, cat.quantity - registeredCount),
        isActive: cat.isActive,
        salesStart: cat.salesStart,
        salesEnd: cat.salesEnd,
      };
    });

    const totalRegistrations = event.registrations.filter(r => r.status !== 'CANCELLED').length;
    const totalCapacity = ticketStats.reduce((sum, t) => sum + t.quantity, 0);
    const totalRemaining = ticketStats.reduce((sum, t) => sum + t.remainingSeats, 0);

    return {
      event,
      totalRegistrations,
      totalCapacity,
      totalRemaining,
      ticketStats,
      registrations: event.registrations,
    };
  }

  async update(id: string, dto: UpdateEventDto, orgId: string) {
    const existing = await this.prisma.event.findFirst({
      where: { id, organizationId: orgId },
    });
    if (!existing) {
      throw new NotFoundException('Event not found');
    }
    return this.prisma.event.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        category: dto.category,
        date: dto.date || undefined,
        startTime: dto.startTime || undefined,
        endTime: dto.endTime || undefined,
        venue: dto.venue || undefined,
        isOnline: dto.isOnline,
        onlineLink: dto.onlineLink || undefined,
        organizerDetails: dto.organizerDetails || undefined,
        contactInfo: dto.contactInfo || undefined,
        bannerUrl: dto.bannerUrl || undefined,
        logoUrl: dto.logoUrl || undefined,
        status: dto.status,
        ...(dto.status === 'PUBLISHED' && !existing.publishedAt ? { publishedAt: new Date() } : {}),
        slug: dto.slug || undefined,
      } as any,
    });
  }

  async remove(id: string, orgId: string) {
    const existing = await this.prisma.event.findFirst({
      where: { id, organizationId: orgId },
    });
    if (!existing) {
      throw new NotFoundException('Event not found');
    }
    return this.prisma.event.delete({
      where: { id },
    });
  }
}
