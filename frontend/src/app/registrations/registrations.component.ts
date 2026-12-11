import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RegistrationService, Registration } from './registrations.service';
import { EventService, Event } from '../events/events.service';
import { TicketService, TicketCategory } from '../tickets/tickets.service';
import { ToastService } from '../shared/toast.service';

@Component({
  selector: 'app-registrations',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './registrations.component.html',
  styleUrl: './registrations.component.css',
})
export class RegistrationsComponent implements OnInit {
  events: Event[] = [];
  ticketCategories: TicketCategory[] = [];
  registrations: Registration[] = [];
  loading = signal(true);
  showDialog = false;
  form = {
    eventId: '',
    ticketCategoryId: '',
    attendeeName: '',
    attendeeEmail: '',
  };

  constructor(
    private registrationService: RegistrationService,
    private eventService: EventService,
    private ticketService: TicketService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadRegistrations();
  }

  loadRegistrations(): void {
    this.loading.set(true);
    this.registrationService
      .getRegistrations()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: regs => {
          this.registrations = regs ?? [];
          if (this.registrations.length === 0) {
            this.toast.info('No registrations available.', 'No Data');
          }
        },
        error: err => {
          this.toast.error(err.error?.message || 'Failed to load registrations');
        },
      });
  }

  onEventChange(): void {
    this.form.ticketCategoryId = '';
    this.ticketCategories = [];
    if (!this.form.eventId) return;
    this.ticketService.getTicketCategories(this.form.eventId).subscribe({
      next: cats => {
        this.ticketCategories = cats ?? [];
        if (this.ticketCategories.length > 0 && this.ticketCategories[0].id) {
          this.form.ticketCategoryId = this.ticketCategories[0].id;
        }
      },
      error: err => this.toast.error(err.error?.message || 'Failed to load ticket categories'),
    });
  }

  openNewRegistration(): void {
    this.form = { eventId: '', ticketCategoryId: '', attendeeName: '', attendeeEmail: '' };
    const show = () => {
      if (this.events.length > 0 && this.events[0].id) {
        this.form.eventId = this.events[0].id;
        this.onEventChange();
      }
      this.showDialog = true;
    };

    if (this.events.length > 0) {
      show();
      return;
    }

    this.eventService.getEvents().subscribe({
      next: events => {
        this.events = events ?? [];
        if (this.events.length === 0) {
          this.toast.info('No events available. Create an event first.', 'No Data');
          return;
        }
        show();
      },
      error: err => this.toast.error(err.error?.message || 'Failed to load events'),
    });
  }

  submitRegistration(): void {
    if (!this.form.eventId || !this.form.ticketCategoryId || !this.form.attendeeName.trim()) {
      this.toast.warning('Event, ticket category, and attendee name are required');
      return;
    }

    this.registrationService
      .register(this.form.eventId, this.form.ticketCategoryId, {
        name: this.form.attendeeName.trim(),
        email: this.form.attendeeEmail.trim(),
      })
      .subscribe({
        next: () => {
          this.toast.success('Registration created');
          this.showDialog = false;
          this.loadRegistrations();
        },
        error: err => this.toast.error(err.error?.message || 'Registration failed'),
      });
  }

  cancelRegistration(registrationId: string): void {
    if (confirm('Cancel this registration?')) {
      this.registrationService.cancelRegistration(registrationId).subscribe({
        next: () => {
          this.toast.success('Registration cancelled');
          this.loadRegistrations();
        },
        error: err => this.toast.error(err.error?.message || 'Cancel failed'),
      });
    }
  }

  formatFormData(data: any): string {
    if (!data || typeof data !== 'object') return '-';
    if (data.name || data.email) return data.name || data.email;
    const entries = Object.entries(data).map(([k, v]) => `${k}: ${v}`);
    return entries.length > 0 ? entries.join(', ') : '-';
  }
}
