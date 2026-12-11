import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Event {
  id?: string;
  name: string;
  description?: string;
  category?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  venue?: string;
  isOnline?: boolean;
  onlineLink?: string;
  organizerDetails?: string;
  contactInfo?: string;
  bannerUrl?: string;
  logoUrl?: string;
  status?: string;
  slug?: string;
  organizationId?: string;
}

@Injectable({
  providedIn: 'root',
})
export class EventService {
  private readonly API_URL = `${environment.apiUrl}/events`;

  constructor(private http: HttpClient) {}

  getEvents(): Observable<Event[]> {
    return this.http.get<Event[]>(`${this.API_URL}`);
  }

  getEvent(id: string): Observable<Event> {
    return this.http.get<Event>(`${this.API_URL}/${id}`);
  }

  getEventManagement(id: string): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/${id}/management`);
  }

  createEvent(event: Event): Observable<Event> {
    return this.http.post<Event>(`${this.API_URL}`, event);
  }

  updateEvent(id: string, event: Partial<Event>): Observable<Event> {
    return this.http.patch<Event>(`${this.API_URL}/${id}`, event);
  }

  deleteEvent(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }
}