import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LandingPagesService {
  constructor(private prisma: PrismaService) {}

  async create(
    eventId: string,
    orgId: string,
    templateId?: string,
    customColors?: any,
    customFonts?: any,
    sections?: any[],
  ) {
    const event = await this.prisma.event.findFirst({
      where: { id: eventId, organizationId: orgId },
    });
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return this.prisma.landingPage.upsert({
      where: { eventId },
      update: {
        ...(templateId !== undefined ? { templateId } : {}),
        ...(customColors !== undefined ? { customColors } : {}),
        ...(customFonts !== undefined ? { customFonts } : {}),
        ...(sections !== undefined ? { sections } : {}),
      },
      create: {
        eventId,
        templateId: templateId || 'default',
        customColors,
        customFonts,
        sections: sections || [],
      },
    });
  }

  async findAll(orgId: string) {
    return this.prisma.landingPage.findMany({
      where: { event: { organizationId: orgId } },
      include: { event: { select: { id: true, name: true, slug: true, status: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(eventId: string, orgId: string) {
    const landingPage = await this.prisma.landingPage.findFirst({
      where: { eventId, event: { organizationId: orgId } },
      include: { event: true },
    });
    if (!landingPage) {
      throw new NotFoundException('Landing page not found');
    }
    return landingPage;
  }

  async update(eventId: string, orgId: string, data: any) {
    const landingPage = await this.prisma.landingPage.findFirst({
      where: { eventId, event: { organizationId: orgId } },
    });
    if (!landingPage) {
      throw new NotFoundException('Landing page not found');
    }

    return this.prisma.landingPage.update({
      where: { id: landingPage.id },
      data: {
        ...(data.templateId !== undefined ? { templateId: data.templateId } : {}),
        ...(data.customColors !== undefined ? { customColors: data.customColors } : {}),
        ...(data.customFonts !== undefined ? { customFonts: data.customFonts } : {}),
        ...(data.sections !== undefined ? { sections: data.sections } : {}),
      },
    });
  }

  async remove(eventId: string, orgId: string) {
    const landingPage = await this.prisma.landingPage.findFirst({
      where: { eventId, event: { organizationId: orgId } },
    });
    if (!landingPage) {
      throw new NotFoundException('Landing page not found');
    }

    return this.prisma.landingPage.delete({
      where: { id: landingPage.id },
    });
  }
}
