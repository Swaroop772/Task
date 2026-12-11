import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Registration {
  id?: string;
  registrationId?: string;
  eventId?: string;
  ticketCategoryId?: string;
  formData?: any;
  status?: string;
  createdAt?: string;
  event?: { id: string; name: string };
  ticketCategory?: { id: string; name: string };
}

@Injectable({
  providedIn: 'root',
})
export class RegistrationService {
  private readonly API_URL = `${environment.apiUrl}/registrations`;

  constructor(private http: HttpClient) {}

  getRegistrations(): Observable<Registration[]> {
    return this.http.get<Registration[]>(this.API_URL);
  }

  getRegistrationsByEvent(eventId: string): Observable<Registration[]> {
    return this.http.get<Registration[]>(`${this.API_URL}/event/${eventId}`);
  }

  register(eventId: string, ticketCategoryId: string, formData: any): Observable<{ message: string; registration: Registration }> {
    return this.http.post<{ message: string; registration: Registration }>(this.API_URL, {
      eventId,
      ticketCategoryId,
      formData,
    });
  }

  cancelRegistration(registrationId: string): Observable<Registration> {
    return this.http.patch<Registration>(`${this.API_URL}/${registrationId}`, {});
  }
}
