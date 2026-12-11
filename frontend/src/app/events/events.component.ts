import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { EventService, Event as EventModel } from './events.service';
import { ToastService } from '../shared/toast.service';
import { UploadService } from '../shared/upload.service';

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './events.component.html',
  styleUrl: './events.component.css',
})
export class EventsComponent implements OnInit {
  events: EventModel[] = [];
  loading = signal(true);
  showDialog = false;
  editing = false;
  uploadingField: 'banner' | 'logo' | null = null;
  currentEvent: EventModel = { name: '', date: '', startTime: '', endTime: '' };
  form = {
    name: '',
    description: '',
    category: '',
    date: '',
    startTime: '',
    endTime: '',
    venue: '',
    isOnline: false,
    onlineLink: '',
    organizerDetails: '',
    contactInfo: '',
    bannerUrl: '',
    logoUrl: '',
    status: 'DRAFT',
    slug: '',
  };

  statusOptions = [
    { label: 'Draft', value: 'DRAFT' },
    { label: 'Published', value: 'PUBLISHED' },
    { label: 'Unpublished', value: 'UNPUBLISHED' },
    { label: 'Completed (Closed)', value: 'COMPLETED' },
    { label: 'Cancelled', value: 'CANCELLED' },
  ];

  constructor(
    private eventService: EventService,
    private uploadService: UploadService,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.loading.set(true);
    this.eventService
      .getEvents()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: events => {
          this.events = events ?? [];
          if (this.events.length === 0) {
            this.toast.info('No events available yet.', 'No Data');
          }
        },
        error: err => {
          this.toast.error(err.error?.message || 'Failed to load events');
        },
      });
  }

  onFileUpload(e: globalThis.Event, target: 'banner' | 'logo'): void {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.uploadingField = target;
    this.uploadService.uploadImage(file).subscribe({
      next: res => {
        if (target === 'banner') this.form.bannerUrl = res.url;
        else this.form.logoUrl = res.url;
        this.uploadingField = null;
        this.toast.success(`${target === 'banner' ? 'Banner' : 'Logo'} uploaded`);
      },
      error: err => {
        this.uploadingField = null;
        this.toast.error(err.error?.message || 'Upload failed');
      },
    });
  }

  private buildPayload(): Partial<EventModel> {
    const baseSlug = (this.form.name || 'event')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const slug = this.form.slug?.trim() || `${baseSlug}-${Date.now().toString(36)}`;

    return {
      name: this.form.name.trim(),
      ...(this.form.description?.trim() ? { description: this.form.description.trim() } : {}),
      ...(this.form.category?.trim() ? { category: this.form.category.trim() } : {}),
      ...(this.form.date ? { date: new Date(this.form.date).toISOString() } : {}),
      ...(this.form.startTime ? { startTime: this.form.startTime } : {}),
      ...(this.form.endTime ? { endTime: this.form.endTime } : {}),
      ...(this.form.venue?.trim() ? { venue: this.form.venue.trim() } : {}),
      isOnline: !!this.form.isOnline,
      ...(this.form.onlineLink?.trim() ? { onlineLink: this.form.onlineLink.trim() } : {}),
      ...(this.form.organizerDetails?.trim() ? { organizerDetails: this.form.organizerDetails.trim() } : {}),
      ...(this.form.contactInfo?.trim() ? { contactInfo: this.form.contactInfo.trim() } : {}),
      ...(this.form.bannerUrl?.trim() ? { bannerUrl: this.form.bannerUrl.trim() } : {}),
      ...(this.form.logoUrl?.trim() ? { logoUrl: this.form.logoUrl.trim() } : {}),
      status: this.form.status || 'DRAFT',
      slug,
    };
  }

  onSubmit(): void {
    if (!this.form.name.trim() || !this.form.date || !this.form.startTime || !this.form.endTime) {
      this.toast.warning('Name, date, start time, and end time are required');
      return;
    }

    const payload = this.buildPayload();
    const request$ = this.editing
      ? this.eventService.updateEvent(this.currentEvent.id!, payload)
      : this.eventService.createEvent(payload as EventModel);

    request$.subscribe({
      next: () => {
        this.toast.success(this.editing ? 'Event updated' : 'Event created');
        this.showDialog = false;
        this.loadEvents();
      },
      error: err => {
        const msg = Array.isArray(err.error?.message) ? err.error.message.join(', ') : err.error?.message;
        this.toast.error(msg || 'Failed to save event');
      },
    });
  }

  togglePublish(event: EventModel): void {
    if (!event.id) return;
    const nextStatus = event.status === 'PUBLISHED' ? 'UNPUBLISHED' : 'PUBLISHED';
    this.eventService.updateEvent(event.id, { status: nextStatus }).subscribe({
      next: () => {
        this.toast.success(nextStatus === 'PUBLISHED' ? 'Event published' : 'Event unpublished');
        this.loadEvents();
      },
      error: err => this.toast.error(err.error?.message || 'Status update failed'),
    });
  }

  copyPublicLink(slug?: string): void {
    if (!slug) return;
    const url = `${window.location.origin}/event/${slug}`;
    navigator.clipboard?.writeText(url).then(
      () => this.toast.success('Public link copied to clipboard'),
      () => this.toast.info(url, 'Public URL')
    );
  }

  openPublicPage(slug?: string): void {
    if (!slug) return;
    window.open(`/event/${slug}`, '_blank');
  }

  manageEvent(id?: string): void {
    if (!id) return;
    this.router.navigate(['/events', id]);
  }

  deleteEvent(id: string): void {
    if (confirm('Delete this event?')) {
      this.eventService.deleteEvent(id).subscribe({
        next: () => {
          this.toast.success('Event deleted');
          this.loadEvents();
        },
        error: err => this.toast.error(err.error?.message || 'Delete failed'),
      });
    }
  }

  editEvent(event: EventModel): void {
    this.editing = true;
    this.currentEvent = event;
    this.form = {
      name: event.name || '',
      description: event.description || '',
      category: event.category || '',
      date: event.date ? String(event.date).slice(0, 10) : '',
      startTime: event.startTime || '',
      endTime: event.endTime || '',
      venue: event.venue || '',
      isOnline: !!event.isOnline,
      onlineLink: event.onlineLink || '',
      organizerDetails: event.organizerDetails || '',
      contactInfo: event.contactInfo || '',
      bannerUrl: event.bannerUrl || '',
      logoUrl: event.logoUrl || '',
      status: event.status || 'DRAFT',
      slug: event.slug || '',
    };
    this.showDialog = true;
  }

  addEvent(): void {
    this.editing = false;
    this.form = {
      name: '',
      description: '',
      category: '',
      date: '',
      startTime: '',
      endTime: '',
      venue: '',
      isOnline: false,
      onlineLink: '',
      organizerDetails: '',
      contactInfo: '',
      bannerUrl: '',
      logoUrl: '',
      status: 'DRAFT',
      slug: '',
    };
    this.showDialog = true;
  }
}
