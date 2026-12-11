import { Routes } from '@angular/router';
import { AuthGuard, GuestGuard } from './auth/auth.guard';
import { AdminGuard } from './admin/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  {
    path: 'auth/login',
    loadComponent: () => import('./auth/login/login.component').then(m => m.LoginComponent),
    canActivate: [GuestGuard],
  },
  {
    path: 'auth/signup',
    loadComponent: () => import('./auth/signup/signup.component').then(m => m.SignupComponent),
    canActivate: [GuestGuard],
  },
  {
    path: 'event/:slug',
    loadComponent: () => import('./public/public-event.component').then(m => m.PublicEventComponent),
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'events',
    loadComponent: () => import('./events/events.component').then(m => m.EventsComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'events/:id',
    loadComponent: () => import('./events/event-management.component').then(m => m.EventManagementComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'tickets',
    loadComponent: () => import('./tickets/tickets.component').then(m => m.TicketsComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'registration-forms',
    loadComponent: () =>
      import('./registration-forms/registration-forms.component').then(m => m.RegistrationFormsComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'registrations',
    loadComponent: () => import('./registrations/registrations.component').then(m => m.RegistrationsComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'landing-pages',
    loadComponent: () => import('./landing-pages/landing-pages.component').then(m => m.LandingPagesComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'admin/login',
    loadComponent: () => import('./admin/admin-login.component').then(m => m.AdminLoginComponent),
    canActivate: [GuestGuard],
  },
  {
    path: 'admin',
    loadComponent: () => import('./admin/admin.component').then(m => m.AdminComponent),
    canActivate: [AdminGuard],
  },
  { path: '**', redirectTo: '/dashboard' },
];
