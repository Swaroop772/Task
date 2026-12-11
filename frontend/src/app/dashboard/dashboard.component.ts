import { Component, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../auth/auth.service';
import { ToastService } from '../shared/toast.service';
import { environment } from '../../environments/environment';

export interface DashboardEventSummary {
  id: string;
  name: string;
  date: string;
  startTime: string;
  venue?: string;
  status: string;
  slug: string;
}

export interface DashboardStats {
  totalEvents: number;
  publishedEvents: number;
  totalRegistrations: number;
  totalTicketCategories: number;
  upcomingEvents: DashboardEventSummary[];
  pastEvents: DashboardEventSummary[];
  recentRegistrations: any[];
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MatButtonModule, MatProgressSpinnerModule, CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  stats: DashboardStats = {
    totalEvents: 0,
    publishedEvents: 0,
    totalRegistrations: 0,
    totalTicketCategories: 0,
    upcomingEvents: [],
    pastEvents: [],
    recentRegistrations: [],
  };
  loading = signal(true);

  constructor(
    public auth: AuthService,
    private http: HttpClient,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    this.loading.set(true);
    this.http
      .get<any>(`${environment.apiUrl}/organizations/dashboard`)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: orgStats => {
          this.stats = {
            totalEvents: orgStats?.eventCount ?? 0,
            publishedEvents: orgStats?.publishedEvents ?? 0,
            totalRegistrations: orgStats?.totalRegistrations ?? 0,
            totalTicketCategories: orgStats?.totalTicketCategories ?? 0,
            upcomingEvents: orgStats?.upcomingEvents ?? [],
            pastEvents: orgStats?.pastEvents ?? [],
            recentRegistrations: orgStats?.recentRegistrations ?? [],
          };
          if (
            this.stats.totalEvents === 0 &&
            this.stats.totalRegistrations === 0 &&
            this.stats.totalTicketCategories === 0
          ) {
            this.toast.info('No data available yet. Create your first event to get started.', 'No Data');
          }
        },
        error: err => {
          this.toast.error(err.error?.message || 'Failed to load dashboard stats');
        },
      });
  }

  formatAttendee(data: any): string {
    if (!data || typeof data !== 'object') return 'Attendee';
    return data.name || data.fullName || data['Full Name'] || data.email || data['Email Address'] || 'Attendee';
  }

  navigate(path: string): void {
    this.router.navigate([path]);
  }
}
