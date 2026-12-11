import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RegistrationsService } from '../registrations/registrations.service';

@Injectable()
export class PublicService {
  constructor(
    private prisma: PrismaService,
    private registrationsService: RegistrationsService,
  ) {}

  async getEventBySlug(slug: string) {
    const event = await this.prisma.event.findUnique({
      where: { slug },
      include: {
        organization: {
          select: { id: true, name: true, logo: true, description: true, isActive: true },
        },
        landingPage: true,
        registrationForm: true,
        ticketCategories: {
          where: { isActive: true },
          include: {
            _count: {
              select: { registrations: { where: { status: { not: 'CANCELLED' } } } },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!event || !event.organization?.isActive || event.status === 'DRAFT' || event.status === 'UNPUBLISHED') {
      throw new NotFoundException('Event not found or not published');
    }

    const now = new Date();
    const ticketCategories = event.ticketCategories.map(cat => {
      const registeredCount = cat._count.registrations;
      const remainingSeats = Math.max(0, cat.quantity - registeredCount);
      const notStarted = !!(cat.salesStart && now < new Date(cat.salesStart));
      const expired = !!(cat.salesEnd && now > new Date(cat.salesEnd));
      const soldOut = cat.quantity > 0 && remainingSeats === 0;
      const isAvailable = event.status === 'PUBLISHED' && !notStarted && !expired && !soldOut;

      let unavailableReason: string | null = null;
      if (soldOut) unavailableReason = 'Sold Out';
      else if (expired) unavailableReason = 'Registration Closed';
      else if (notStarted) unavailableReason = 'Not Open Yet';

      return {
        id: cat.id,
        name: cat.name,
        description: cat.description,
        quantity: cat.quantity,
        maxPerRegistration: cat.maxPerRegistration,
        salesStart: cat.salesStart,
        salesEnd: cat.salesEnd,
        registeredCount,
        remainingSeats,
        isAvailable,
        unavailableReason,
      };
    });

    return {
      id: event.id,
      name: event.name,
      description: event.description,
      category: event.category,
      date: event.date,
      startTime: event.startTime,
      endTime: event.endTime,
      venue: event.venue,
      isOnline: event.isOnline,
      onlineLink: event.onlineLink,
      organizerDetails: event.organizerDetails,
      contactInfo: event.contactInfo,
      bannerUrl: event.bannerUrl,
      logoUrl: event.logoUrl,
      status: event.status,
      slug: event.slug,
      registrationsOpen: event.status === 'PUBLISHED' && ticketCategories.some(t => t.isAvailable),
      organization: event.organization,
      landingPage: event.landingPage,
      registrationForm: event.registrationForm,
      ticketCategories,
    };
  }

  async registerForEvent(slug: string, ticketCategoryId: string, formData: any) {
    const event = await this.prisma.event.findUnique({
      where: { slug },
      include: { organization: { select: { isActive: true } } },
    });

    if (!event || !event.organization?.isActive) {
      throw new NotFoundException('Event not found');
    }

    return this.registrationsService.register(event.id, ticketCategoryId, formData, undefined, true);
  }
}
