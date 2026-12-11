import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface PlatformStats {
  totalOrganizations: number;
  totalEvents: number;
  totalRegistrations: number;
  totalTicketCategories: number;
}

export interface Organization {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  createdAt: string;
  _count?: { events: number; users: number };
}

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  private readonly API_URL = `${environment.apiUrl}/admin`;

  constructor(private http: HttpClient) {}

  getPlatformStats(): Observable<PlatformStats> {
    return this.http.get<PlatformStats>(`${this.API_URL}/stats`);
  }

  getAllOrganizations(): Observable<Organization[]> {
    return this.http.get<Organization[]>(`${this.API_URL}/organizations`);
  }

  updateOrganizationStatus(id: string, isActive: boolean): Observable<Organization> {
    return this.http.patch<Organization>(`${this.API_URL}/organizations/${id}/status`, { isActive });
  }

  deleteOrganization(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/organizations/${id}`);
  }

  getAllEvents(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/events`);
  }

  updateEventStatus(eventId: string, status: string): Observable<any> {
    return this.http.patch<any>(`${this.API_URL}/events/${eventId}/status`, { status });
  }

  deleteEvent(eventId: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/events/${eventId}`);
  }
}
