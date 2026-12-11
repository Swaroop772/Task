import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TicketService, TicketCategory } from './tickets.service';
import { EventService, Event } from '../events/events.service';
import { ToastService } from '../shared/toast.service';

@Component({
  selector: 'app-tickets',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatDatepickerModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './tickets.component.html',
  styleUrl: './tickets.component.css',
})
export class TicketsComponent implements OnInit {
  events: Event[] = [];
  categories: TicketCategory[] = [];
  loading = signal(true);
  showDialog = false;
  editing = false;
  currentCategory: TicketCategory = { name: '', quantity: 0 };
  form: {
    eventId: string;
    name: string;
    description: string;
    quantity: number;
    maxPerRegistration: number;
    salesStart: Date | null;
    salesEnd: Date | null;
    isActive: boolean;
  } = {
    eventId: '',
    name: '',
    description: '',
    quantity: 50,
    maxPerRegistration: 5,
    salesStart: null,
    salesEnd: null,
    isActive: true,
  };

  constructor(
    private ticketService: TicketService,
    private eventService: EventService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading.set(true);
    this.ticketService
      .getTicketCategories()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: cats => {
          this.categories = cats ?? [];
          if (this.categories.length === 0) {
            this.toast.info('No ticket categories available.', 'No Data');
          }
        },
        error: err => {
          this.toast.error(err.error?.message || 'Failed to load ticket categories');
        },
      });
  }

  private ensureEventsLoaded(onReady?: () => void): void {
    if (this.events.length > 0) {
      onReady?.();
      return;
    }
    this.eventService.getEvents().subscribe({
      next: events => {
        this.events = events ?? [];
        if (this.events.length === 0) {
          this.toast.info('No events available. Create an event first.', 'No Data');
          return;
        }
        onReady?.();
      },
      error: err => this.toast.error(err.error?.message || 'Failed to load events'),
    });
  }

  private toIsoOrUndefined(val: Date | null): string | undefined {
    if (!val) return undefined;
    return Number.isNaN(val.getTime()) ? undefined : val.toISOString();
  }

  onSubmit(): void {
    const eventId = this.editing ? this.currentCategory.eventId : this.form.eventId;
    if (!eventId || !this.form.name.trim()) {
      this.toast.warning('Event and category name are required');
      return;
    }

    const salesStart = this.toIsoOrUndefined(this.form.salesStart);
    const salesEnd = this.toIsoOrUndefined(this.form.salesEnd);

    const basePayload: Partial<TicketCategory> = {
      name: this.form.name.trim(),
      ...(this.form.description?.trim() ? { description: this.form.description.trim() } : {}),
      quantity: Number(this.form.quantity) || 0,
      maxPerRegistration: Number(this.form.maxPerRegistration) || 1,
      ...(salesStart ? { salesStart } : {}),
      ...(salesEnd ? { salesEnd } : {}),
      isActive: !!this.form.isActive,
    };

    const request$ = this.editing
      ? this.ticketService.updateTicketCategory(this.currentCategory.id!, eventId, basePayload)
      : this.ticketService.createTicketCategory({ ...basePayload, eventId } as TicketCategory);

    request$.subscribe({
      next: () => {
        this.toast.success(this.editing ? 'Category updated' : 'Category created');
        this.showDialog = false;
        this.loadCategories();
      },
      error: err => this.toast.error(err.error?.message || 'Failed to save category'),
    });
  }

  deleteCategory(cat: TicketCategory): void {
    if (!cat.id || !cat.eventId) return;
    if (confirm('Delete this ticket category?')) {
      this.ticketService.deleteTicketCategory(cat.id, cat.eventId).subscribe({
        next: () => {
          this.toast.success('Category deleted');
          this.loadCategories();
        },
        error: err => this.toast.error(err.error?.message || 'Delete failed'),
      });
    }
  }

  addCategory(): void {
    this.editing = false;
    this.ensureEventsLoaded(() => {
      this.form = {
        eventId: this.events[0]?.id || '',
        name: '',
        description: '',
        quantity: 50,
        maxPerRegistration: 5,
        salesStart: null,
        salesEnd: null,
        isActive: true,
      };
      this.showDialog = true;
    });
  }

  editCategory(cat: TicketCategory): void {
    this.editing = true;
    this.currentCategory = cat;
    this.form = {
      eventId: cat.eventId || '',
      name: cat.name || '',
      description: cat.description || '',
      quantity: cat.quantity ?? 0,
      maxPerRegistration: cat.maxPerRegistration ?? 1,
      salesStart: cat.salesStart ? new Date(cat.salesStart) : null,
      salesEnd: cat.salesEnd ? new Date(cat.salesEnd) : null,
      isActive: cat.isActive ?? true,
    };
    this.showDialog = true;
  }
}
