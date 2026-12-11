import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from './auth/auth.service';
import { ToastContainerComponent } from './shared/toast-container.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, MatButtonModule, ToastContainerComponent],
  template: `
    <app-toast-container></app-toast-container>
    @if (showShell) {
      <div class="app-shell">
        <div class="sidebar-backdrop" [class.open]="sidebarOpen" (click)="sidebarOpen = false"></div>

        <aside class="app-sidebar" [class.open]="sidebarOpen">
          <div class="sidebar-brand">
            <div class="brand-mark"><i class="bi bi-ticket-perforated"></i></div>
            <div class="brand-text">
              <span class="brand-name">{{ auth.isAdmin() ? 'Stagecraft' : (auth.currentUserValue?.name || 'Stagecraft') }}</span>
              <span class="brand-sub">{{ auth.isAdmin() ? 'Platform Owner' : 'Organizer Studio' }}</span>
            </div>
          </div>

          <nav class="sidebar-nav" aria-label="Primary">
            @for (item of visibleNavItems; track item.path) {
              <a
                [routerLink]="item.path"
                routerLinkActive="active"
                class="nav-item"
                (click)="sidebarOpen = false"
              >
                <i class="bi" [ngClass]="item.icon"></i>
                <span>{{ item.label }}</span>
              </a>
            }
          </nav>

          <div class="sidebar-footer">
            <div class="sidebar-user">
              <div class="user-avatar">{{ userInitial }}</div>
              <div class="user-meta">
                <div class="user-name">{{ auth.currentUserValue?.name || 'Organizer' }}</div>
                <div class="user-role">{{ auth.currentUserValue?.email || auth.currentUserValue?.role || 'Member' }}</div>
              </div>
            </div>
            <button
              type="button"
              class="icon-btn-subtle"
              aria-label="Logout"
              title="Sign out"
              (click)="logout()"
            >
              <i class="bi bi-box-arrow-right"></i>
            </button>
          </div>
        </aside>

        <div class="app-main">
          <header class="mobile-topbar">
            <button
              mat-icon-button
              type="button"
              aria-label="Toggle navigation"
              (click)="sidebarOpen = !sidebarOpen"
            >
              <i class="bi bi-list" style="font-size: 1.25rem;"></i>
            </button>
            <span class="brand-name">Stagecraft</span>
            <button
              mat-icon-button
              type="button"
              aria-label="Logout"
              (click)="logout()"
            >
              <i class="bi bi-box-arrow-right" style="font-size: 1.15rem;"></i>
            </button>
          </header>

          <main class="page-content" [class.builder-shell]="isBuilderRoute">
            <router-outlet></router-outlet>
          </main>
        </div>
      </div>
    } @else {
      <router-outlet></router-outlet>
    }
  `,
  styleUrl: './app.component.css',
})
export class AppComponent {
  title = 'stagecraft-platform';
  showShell = false;
  isBuilderRoute = false;
  sidebarOpen = false;

  navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: 'bi-grid' },
    { path: '/events', label: 'Events', icon: 'bi-calendar-event' },
    { path: '/tickets', label: 'Tickets', icon: 'bi-ticket-perforated' },
    { path: '/registration-forms', label: 'Forms', icon: 'bi-ui-checks' },
    { path: '/registrations', label: 'Participants', icon: 'bi-people' },
    { path: '/landing-pages', label: 'Landing Builder', icon: 'bi-layout-text-window-reverse' },
    { path: '/admin', label: 'Admin', icon: 'bi-shield-check' },
  ];

  constructor(public auth: AuthService, private router: Router) {
    this.updateShell(this.router.url);
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(e => this.updateShell(e.urlAfterRedirects));
  }

  get userInitial(): string {
    return (this.auth.currentUserValue?.name || 'S').charAt(0).toUpperCase();
  }

  get visibleNavItems() {
    if (this.auth.isAdmin()) {
      return [{ path: '/admin', label: 'Admin Panel', icon: 'bi-shield-check' }];
    }
    return this.navItems.filter(item => item.path !== '/admin');
  }

  private updateShell(url: string): void {
    const path = url.split('?')[0];
    this.isBuilderRoute = path.startsWith('/landing-pages');
    this.showShell =
      path !== '' &&
      path !== '/' &&
      !path.startsWith('/auth') &&
      !path.startsWith('/event/') &&
      path !== '/admin/login';
  }

  logout(): void {
    const wasAdmin = this.auth.isAdmin();
    this.auth.logout();
    this.router.navigate([wasAdmin ? '/admin/login' : '/auth/login']);
  }
}
