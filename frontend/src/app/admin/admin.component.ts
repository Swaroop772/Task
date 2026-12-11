import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize, forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AdminService, PlatformStats, Organization } from './admin.service';
import { ToastService } from '../shared/toast.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css',
})
export class AdminComponent implements OnInit {
  stats: PlatformStats = {
    totalOrganizations: 0,
    totalEvents: 0,
    totalRegistrations: 0,
    totalTicketCategories: 0,
  };
  organizations: Organization[] = [];
  events: any[] = [];
  loading = signal(true);

  constructor(
    private adminService: AdminService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadAdminData();
  }

  loadAdminData(): void {
    this.loading.set(true);
    forkJoin({
      stats: this.adminService.getPlatformStats(),
      orgs: this.adminService.getAllOrganizations(),
      events: this.adminService.getAllEvents(),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ stats, orgs, events }) => {
          this.stats = stats ?? {
            totalOrganizations: 0,
            totalEvents: 0,
            totalRegistrations: 0,
            totalTicketCategories: 0,
          };
          this.organizations = orgs ?? [];
          this.events = events ?? [];
          if (this.organizations.length === 0 && this.events.length === 0) {
            this.toast.info('No data available on platform yet.', 'No Data');
          }
        },
        error: err => {
          this.toast.error(err.error?.message || 'Failed to load admin data');
        },
      });
  }

  toggleOrgStatus(org: Organization): void {
    const next = !org.isActive;
    this.adminService.updateOrganizationStatus(org.id, next).subscribe({
      next: () => {
        this.toast.success(`Organization ${next ? 'activated' : 'deactivated'}`);
        this.loadAdminData();
      },
      error: err => this.toast.error(err.error?.message || 'Failed to update organization status'),
    });
  }

  deleteOrganization(id: string): void {
    if (confirm('Delete this organization and all its events?')) {
      this.adminService.deleteOrganization(id).subscribe({
        next: () => {
          this.toast.success('Organization deleted');
          this.loadAdminData();
        },
        error: err => this.toast.error(err.error?.message || 'Delete failed'),
      });
    }
  }

  takeDownEvent(event: any): void {
    const nextStatus = event.status === 'PUBLISHED' ? 'UNPUBLISHED' : 'PUBLISHED';
    this.adminService.updateEventStatus(event.id, nextStatus).subscribe({
      next: () => {
        this.toast.success(`Event ${nextStatus === 'UNPUBLISHED' ? 'taken down' : 're-published'}`);
        this.loadAdminData();
      },
      error: err => this.toast.error(err.error?.message || 'Failed to update event status'),
    });
  }

  deleteEvent(eventId: string): void {
    if (confirm('Permanently delete this event?')) {
      this.adminService.deleteEvent(eventId).subscribe({
        next: () => {
          this.toast.success('Event deleted');
          this.loadAdminData();
        },
        error: err => this.toast.error(err.error?.message || 'Delete failed'),
      });
    }
  }
}
