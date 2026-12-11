import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { EventStatus } from '../events/dto/create-event.dto';

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async login(email: string, password: string) {
    let admin = await this.prisma.admin.findUnique({ where: { email } });

    const envAdminEmail = process.env.ADMIN_EMAIL;
    const envAdminPassword = process.env.ADMIN_PASSWORD;
    if (!admin && envAdminEmail && envAdminPassword && email === envAdminEmail && password === envAdminPassword) {
      const hashedPassword = await bcrypt.hash(password, 12);
      admin = await this.prisma.admin.create({
        data: {
          email,
          password: hashedPassword,
          name: 'Platform Admin',
          role: 'SUPER_ADMIN',
        },
      });
    }

    if (!admin) {
      throw new UnauthorizedException('Invalid admin credentials');
    }

    const envFallbackMatch =
      envAdminEmail && envAdminPassword && email === envAdminEmail && password === envAdminPassword;
    const passwordMatch = envFallbackMatch || (await bcrypt.compare(password, admin.password));

    if (!passwordMatch) {
      throw new UnauthorizedException('Invalid admin credentials');
    }

    const accessToken = this.jwt.sign({
      sub: admin.id,
      email: admin.email,
      role: admin.role,
    });

    return {
      accessToken,
      user: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    };
  }

  async getPlatformStats() {
    const [
      totalOrganizations,
      totalEvents,
      totalRegistrations,
      totalTicketCategories,
    ] = await Promise.all([
      this.prisma.organization.count(),
      this.prisma.event.count(),
      this.prisma.registration.count(),
      this.prisma.ticketCategory.count(),
    ]);

    return {
      totalOrganizations,
      totalEvents,
      totalRegistrations,
      totalTicketCategories,
    };
  }

  async getAllOrganizations() {
    return this.prisma.organization.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        createdAt: true,
        _count: { select: { events: true, users: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getOrganizationDetails(orgId: string) {
    const org = await this.prisma.organization.findUnique({
      where: { id: orgId },
      include: {
        events: {
          select: {
            id: true,
            name: true,
            status: true,
          },
        },
      },
    });
    if (!org) {
      throw new NotFoundException('Organization not found');
    }
    return org;
  }

  async updateOrganizationStatus(orgId: string, isActive: boolean) {
    const org = await this.prisma.organization.findUnique({ where: { id: orgId } });
    if (!org) {
      throw new NotFoundException('Organization not found');
    }
    return this.prisma.organization.update({
      where: { id: orgId },
      data: { isActive },
      select: { id: true, name: true, email: true, isActive: true, createdAt: true },
    });
  }

  async deleteOrganization(orgId: string) {
    return this.prisma.organization.delete({
      where: { id: orgId },
    });
  }

  async getAllEvents() {
    return this.prisma.event.findMany({
      include: {
        organization: { select: { id: true, name: true, email: true } },
        _count: { select: { registrations: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateEventStatus(eventId: string, status: EventStatus) {
    const event = await this.prisma.event.findUnique({ where: { id: eventId } });
    if (!event) {
      throw new NotFoundException('Event not found');
    }
    return this.prisma.event.update({
      where: { id: eventId },
      data: { status },
    });
  }

  async deleteEvent(eventId: string) {
    const event = await this.prisma.event.findUnique({ where: { id: eventId } });
    if (!event) {
      throw new NotFoundException('Event not found');
    }
    return this.prisma.event.delete({ where: { id: eventId } });
  }
}
