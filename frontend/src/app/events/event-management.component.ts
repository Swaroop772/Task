import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { EventService } from './events.service';
import { RegistrationService } from '../registrations/registrations.service';
import { ToastService } from '../shared/toast.service';

@Component({
  selector: 'app-event-management',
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
  templateUrl: './event-management.component.html',
  styleUrl: './event-management.component.css',
})
export class EventManagementComponent implements OnInit {
  eventId = '';
  loading = signal(true);
  event: any = null;
  totalRegistrations = 0;
  totalCapacity = 0;
  totalRemaining = 0;
  ticketStats: any[] = [];
  registrations: any[] = [];

  searchQuery = '';
  selectedTicketId = '';
  selectedDate = '';
  inspectedReg: any = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private eventService: EventService,
    private registrationService: RegistrationService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.eventId = params.get('id') || '';
      if (this.eventId) {
        this.loadSummary();
      }
    });
  }

  loadSummary(): void {
    this.loading.set(true);
    this.eventService
      .getEventManagement(this.eventId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: res => {
          this.event = res.event;
          this.totalRegistrations = res.totalRegistrations ?? 0;
          this.totalCapacity = res.totalCapacity ?? 0;
          this.totalRemaining = res.totalRemaining ?? 0;
          this.ticketStats = res.ticketStats ?? [];
          this.registrations = res.registrations ?? [];
        },
        error: err => this.toast.error(err.error?.message || 'Failed to load event management data'),
      });
  }

  get filteredRegistrations(): any[] {
    return this.registrations.filter(r => {
      if (this.selectedTicketId && r.ticketCategoryId !== this.selectedTicketId) {
        return false;
      }
      if (this.selectedDate && r.createdAt) {
        const regDay = String(r.createdAt).slice(0, 10);
        if (regDay !== this.selectedDate) return false;
      }
      if (this.searchQuery.trim()) {
        const q = this.searchQuery.trim().toLowerCase();
        const blob = `${r.registrationId || ''} ${JSON.stringify(r.formData || {})}`.toLowerCase();
        if (!blob.includes(q)) return false;
      }
      return true;
    });
  }

  updateStatus(status: string): void {
    if (!this.event?.id) return;
    this.eventService.updateEvent(this.event.id, { status }).subscribe({
      next: () => {
        this.toast.success(`Event status changed to ${status}`);
        this.loadSummary();
      },
      error: err => this.toast.error(err.error?.message || 'Status update failed'),
    });
  }

  cancelRegistration(registrationId: string): void {
    if (confirm('Cancel this registration?')) {
      this.registrationService.cancelRegistration(registrationId).subscribe({
        next: () => {
          this.toast.success('Registration cancelled');
          this.loadSummary();
        },
        error: err => this.toast.error(err.error?.message || 'Cancel failed'),
      });
    }
  }

  copyPublicLink(): void {
    if (!this.event?.slug) return;
    const url = `${window.location.origin}/event/${this.event.slug}`;
    navigator.clipboard?.writeText(url).then(
      () => this.toast.success('Public link copied'),
      () => this.toast.info(url, 'Public URL')
    );
  }

  exportCsv(): void {
    const rows = this.filteredRegistrations;
    if (rows.length === 0) {
      this.toast.info('No participants to export', 'Empty');
      return;
    }

    const dynamicKeys = new Set<string>();
    rows.forEach(r => {
      if (r.formData && typeof r.formData === 'object') {
        Object.keys(r.formData).forEach(k => dynamicKeys.add(k));
      }
    });
    const keys = Array.from(dynamicKeys);
    const headers = ['Registration ID', 'Ticket Category', 'Status', 'Created At', ...keys];

    const escapeCell = (val: any) => {
      const s = val === undefined || val === null ? '' : String(val);
      return `"${s.replace(/"/g, '""')}"`;
    };

    const csvLines = [
      headers.map(escapeCell).join(','),
      ...rows.map(r =>
        [
          r.registrationId,
          r.ticketCategory?.name || '',
          r.status,
          r.createdAt,
          ...keys.map(k => (Array.isArray(r.formData?.[k]) ? r.formData[k].join('; ') : r.formData?.[k] ?? '')),
        ]
          .map(escapeCell)
          .join(',')
      ),
    ];

    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${this.event?.slug || 'event'}-participants.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    this.toast.success(`Exported ${rows.length} participants to CSV`);
  }

  formatAttendee(data: any): string {
    if (!data || typeof data !== 'object') return '-';
    return data.name || data.fullName || data['Full Name'] || data.email || Object.values(data)[0] || '-';
  }

  getObjectEntries(obj: any): Array<[string, any]> {
    if (!obj || typeof obj !== 'object') return [];
    return Object.entries(obj);
  }

  navigate(path: string): void {
    this.router.navigate([path]);
  }
}
