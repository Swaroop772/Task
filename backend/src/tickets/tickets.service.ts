import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTicketCategoryDto, UpdateTicketCategoryDto } from './dto/ticket.dto';

@Injectable()
export class TicketsService {
  constructor(private prisma: PrismaService) {}

  async create(eventId: string, orgId: string, dto: CreateTicketCategoryDto) {
    const event = await this.prisma.event.findFirst({
      where: { id: eventId, organizationId: orgId },
    });
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return this.prisma.ticketCategory.create({
      data: {
        name: dto.name,
        description: dto.description,
        quantity: dto.quantity,
        maxPerRegistration: dto.maxPerRegistration ?? 1,
        event: { connect: { id: eventId } },
        salesStart: dto.salesStart,
        salesEnd: dto.salesEnd,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async findAll(eventId: string | undefined, orgId: string) {
    return this.prisma.ticketCategory.findMany({
      where: {
        event: { organizationId: orgId },
        ...(eventId ? { eventId } : {}),
      },
      include: {
        event: { select: { id: true, name: true } },
        _count: { select: { registrations: { where: { status: { not: 'CANCELLED' } } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(eventId: string | undefined, orgId: string, categoryId: string) {
    const category = await this.prisma.ticketCategory.findFirst({
      where: {
        id: categoryId,
        ...(eventId ? { eventId } : {}),
        event: { organizationId: orgId },
      },
    });
    if (!category) {
      throw new NotFoundException('Ticket category not found');
    }
    return category;
  }

  async update(
    eventId: string | undefined,
    orgId: string,
    categoryId: string,
    dto: UpdateTicketCategoryDto,
  ) {
    const category = await this.prisma.ticketCategory.findFirst({
      where: {
        id: categoryId,
        ...(eventId ? { eventId } : {}),
        event: { organizationId: orgId },
      },
    });
    if (!category) {
      throw new NotFoundException('Ticket category not found');
    }

    return this.prisma.ticketCategory.update({
      where: { id: categoryId },
      data: {
        name: dto.name,
        description: dto.description,
        quantity: dto.quantity,
        maxPerRegistration: dto.maxPerRegistration,
        salesStart: dto.salesStart,
        salesEnd: dto.salesEnd,
        isActive: dto.isActive,
      },
    });
  }

  async remove(eventId: string | undefined, orgId: string, categoryId: string) {
    const category = await this.prisma.ticketCategory.findFirst({
      where: {
        id: categoryId,
        ...(eventId ? { eventId } : {}),
        event: { organizationId: orgId },
      },
    });
    if (!category) {
      throw new NotFoundException('Ticket category not found');
    }

    return this.prisma.ticketCategory.delete({
      where: { id: categoryId },
    });
  }
}
