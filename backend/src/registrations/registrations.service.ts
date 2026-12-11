import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { v4 as uuidv4 } from 'uuid';
import * as nodemailer from 'nodemailer';

@Injectable()
export class RegistrationsService {
  constructor(private prisma: PrismaService) {}

  private validateDynamicFields(fields: any[], formData: Record<string, any>): void {
    if (!Array.isArray(fields) || fields.length === 0) return;

    for (const field of fields) {
      const key = field.name || field.label;
      if (!key) continue;
      const rawValue = formData?.[key] ?? formData?.[field.label] ?? formData?.[field.name];
      const strValue = rawValue === undefined || rawValue === null ? '' : String(rawValue).trim();

      if (field.required) {
        if (field.type === 'CHECKBOX' && Array.isArray(rawValue)) {
          if (rawValue.length === 0) {
            throw new BadRequestException(`${field.label || key} is required`);
          }
        } else if (field.type === 'CHECKBOX' && typeof rawValue === 'boolean') {
          if (!rawValue) {
            throw new BadRequestException(`${field.label || key} is required`);
          }
        } else if (!strValue) {
          throw new BadRequestException(`${field.label || key} is required`);
        }
      }

      if (!strValue) continue;

      if (field.type === 'EMAIL' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(strValue)) {
        throw new BadRequestException(`${field.label || key} must be a valid email address`);
      }

      if (field.type === 'PHONE' && !/^[+\d\s()-]{7,20}$/.test(strValue)) {
        throw new BadRequestException(`${field.label || key} must be a valid phone number`);
      }

      if (field.type === 'NUMBER') {
        const num = Number(strValue);
        if (Number.isNaN(num)) {
          throw new BadRequestException(`${field.label || key} must be a valid number`);
        }
        if (field.validation?.min !== undefined && num < Number(field.validation.min)) {
          throw new BadRequestException(`${field.label || key} must be at least ${field.validation.min}`);
        }
        if (field.validation?.max !== undefined && num > Number(field.validation.max)) {
          throw new BadRequestException(`${field.label || key} must be at most ${field.validation.max}`);
        }
      }

      if (field.validation?.minLength !== undefined && strValue.length < Number(field.validation.minLength)) {
        throw new BadRequestException(
          `${field.label || key} must be at least ${field.validation.minLength} characters`,
        );
      }
      if (field.validation?.maxLength !== undefined && strValue.length > Number(field.validation.maxLength)) {
        throw new BadRequestException(
          `${field.label || key} must be at most ${field.validation.maxLength} characters`,
        );
      }
    }
  }

  private extractRecipientEmail(formData: Record<string, any>): string | null {
    if (!formData || typeof formData !== 'object') return null;
    for (const [k, v] of Object.entries(formData)) {
      if (typeof v === 'string' && /email/i.test(k) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())) {
        return v.trim();
      }
    }
    for (const v of Object.values(formData)) {
      if (typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())) {
        return v.trim();
      }
    }
    return null;
  }

  private async sendConfirmationEmail(
    toEmail: string | null,
    event: { name: string; date: Date; startTime: string; endTime: string; venue?: string | null },
    ticketName: string,
    registrationId: string,
  ): Promise<boolean> {
    if (!toEmail) return false;
    const user = process.env.EMAIL_USER;
    const pass = process.env.EMAIL_PASS;
    if (!user || !pass || user === 'your-email@gmail.com' || pass === 'your-app-password') {
      console.log(`[Email Sandbox] Confirmation for ${toEmail} | ${event.name} (${ticketName}) | ID: ${registrationId}`);
      return false;
    }
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: Number(process.env.EMAIL_PORT) || 587,
        secure: false,
        auth: { user, pass },
      });
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || 'EventFlow <noreply@eventplatform.com>',
        to: toEmail,
        subject: `Registration Confirmed: ${event.name}`,
        text: [
          `Your registration for ${event.name} is confirmed.`,
          `Registration ID: ${registrationId}`,
          `Ticket Category: ${ticketName}`,
          `Date: ${new Date(event.date).toDateString()} (${event.startTime} - ${event.endTime})`,
          event.venue ? `Venue: ${event.venue}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
      });
      return true;
    } catch (err: any) {
      console.warn(`Email delivery skipped: ${err?.message || err}`);
      return false;
    }
  }

  async register(
    eventId: string,
    ticketCategoryId: string,
    formData: any,
    orgId?: string,
    requirePublished = false,
  ) {
    const event = await this.prisma.event.findFirst({
      where: {
        id: eventId,
        ...(orgId ? { organizationId: orgId } : {}),
      },
      include: { registrationForm: true },
    });
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    if (requirePublished && event.status !== 'PUBLISHED') {
      throw new ConflictException('Registrations are closed for this event');
    }

    const ticketCategory = await this.prisma.ticketCategory.findFirst({
      where: { id: ticketCategoryId, eventId },
    });
    if (!ticketCategory) {
      throw new NotFoundException('Ticket category not found');
    }

    if (!ticketCategory.isActive) {
      throw new ConflictException('This ticket category is currently inactive');
    }

    const now = new Date();
    if (ticketCategory.salesStart && now < new Date(ticketCategory.salesStart)) {
      throw new ConflictException('Registrations for this ticket have not opened yet');
    }
    if (ticketCategory.salesEnd && now > new Date(ticketCategory.salesEnd)) {
      throw new ConflictException('Registration deadline for this ticket has passed');
    }

    if (ticketCategory.quantity > 0) {
      const currentRegistrations = await this.prisma.registration.count({
        where: { ticketCategoryId, status: { not: 'CANCELLED' } },
      });
      if (currentRegistrations >= ticketCategory.quantity) {
        throw new ConflictException('Ticket category is sold out');
      }
    }

    if (requirePublished && event.registrationForm?.fields) {
      this.validateDynamicFields(event.registrationForm.fields as any[], formData || {});
    }

    const shortSlug = (event.slug || 'EVT').replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase() || 'EVT';
    const registrationId = `REG-${shortSlug}-${uuidv4().slice(0, 6).toUpperCase()}`;
    const qrCode = JSON.stringify({
      registrationId,
      eventId: event.id,
      eventName: event.name,
      ticketCategory: ticketCategory.name,
    });

    const recipientEmail = this.extractRecipientEmail(formData);
    const emailSent = await this.sendConfirmationEmail(recipientEmail, event, ticketCategory.name, registrationId);

    const registration = await this.prisma.registration.create({
      data: {
        eventId,
        ticketCategoryId,
        formData: formData || {},
        registrationId,
        status: 'CONFIRMED',
        emailSent,
        qrCode,
      },
    });

    return {
      message: 'Registration successful',
      registration: {
        id: registration.id,
        registrationId: registration.registrationId,
        eventId: registration.eventId,
        ticketCategoryId: registration.ticketCategoryId,
        formData: registration.formData,
        status: registration.status,
        emailSent: registration.emailSent,
        qrCode: registration.qrCode,
        createdAt: registration.createdAt,
      },
      event: {
        id: event.id,
        name: event.name,
        slug: event.slug,
        date: event.date,
        startTime: event.startTime,
        endTime: event.endTime,
        venue: event.venue,
        isOnline: event.isOnline,
        onlineLink: event.onlineLink,
      },
      ticketCategory: {
        id: ticketCategory.id,
        name: ticketCategory.name,
      },
    };
  }

  async findAll(orgId: string) {
    return this.prisma.registration.findMany({
      where: { event: { organizationId: orgId } },
      include: { event: { select: { id: true, name: true } }, ticketCategory: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(registrationId: string, orgId: string) {
    const registration = await this.prisma.registration.findFirst({
      where: { registrationId, event: { organizationId: orgId } },
      include: { event: true, ticketCategory: true },
    });
    if (!registration) {
      throw new NotFoundException('Registration not found');
    }
    return registration;
  }

  async findByEvent(eventId: string, orgId: string) {
    return this.prisma.registration.findMany({
      where: { eventId, event: { organizationId: orgId } },
      include: { ticketCategory: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async cancel(registrationId: string, orgId: string) {
    const registration = await this.prisma.registration.findFirst({
      where: { registrationId, event: { organizationId: orgId } },
    });
    if (!registration) {
      throw new NotFoundException('Registration not found');
    }

    return this.prisma.registration.update({
      where: { registrationId },
      data: { status: 'CANCELLED' },
    });
  }
}
