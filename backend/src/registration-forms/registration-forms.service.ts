import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RegistrationFormsService {
  constructor(private prisma: PrismaService) {}

  async create(eventId: string, orgId: string, fields: any[]) {
    const event = await this.prisma.event.findFirst({
      where: { id: eventId, organizationId: orgId },
    });
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const existing = await this.prisma.registrationForm.findUnique({
      where: { eventId },
    });

    if (existing) {
      return this.prisma.registrationForm.update({
        where: { id: existing.id },
        data: { fields },
      });
    }

    return this.prisma.registrationForm.create({
      data: {
        eventId,
        fields,
      },
    });
  }

  async findAll(orgId: string) {
    return this.prisma.registrationForm.findMany({
      where: { event: { organizationId: orgId } },
      include: { event: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(eventId: string, orgId: string) {
    const form = await this.prisma.registrationForm.findFirst({
      where: { eventId, event: { organizationId: orgId } },
      include: { event: true },
    });
    if (!form) {
      throw new NotFoundException('Registration form not found');
    }
    return form;
  }

  async update(eventId: string, orgId: string, fields: any[]) {
    const form = await this.prisma.registrationForm.findFirst({
      where: { eventId, event: { organizationId: orgId } },
    });
    if (!form) {
      throw new NotFoundException('Registration form not found');
    }

    return this.prisma.registrationForm.update({
      where: { id: form.id },
      data: { fields },
    });
  }

  async remove(eventId: string, orgId: string) {
    const form = await this.prisma.registrationForm.findFirst({
      where: { eventId, event: { organizationId: orgId } },
    });
    if (!form) {
      throw new NotFoundException('Registration form not found');
    }

    return this.prisma.registrationForm.delete({
      where: { id: form.id },
    });
  }
}
