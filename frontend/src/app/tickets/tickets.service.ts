import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface TicketCategory {
  id?: string;
  name: string;
  description?: string;
  quantity: number;
  maxPerRegistration?: number;
  salesStart?: string;
  salesEnd?: string;
  isActive?: boolean;
  eventId?: string;
  event?: { id: string; name: string };
}

@Injectable({
  providedIn: 'root',
})
export class TicketService {
  private readonly API_URL = `${environment.apiUrl}/tickets`;

  constructor(private http: HttpClient) {}

  getTicketCategories(eventId?: string): Observable<TicketCategory[]> {
    if (eventId) {
      return this.http.get<TicketCategory[]>(this.API_URL, { params: { eventId } });
    }
    return this.http.get<TicketCategory[]>(this.API_URL);
  }

  createTicketCategory(category: TicketCategory): Observable<TicketCategory> {
    return this.http.post<TicketCategory>(this.API_URL, category);
  }

  updateTicketCategory(
    id: string,
    eventId: string,
    category: Partial<TicketCategory>
  ): Observable<TicketCategory> {
    return this.http.patch<TicketCategory>(`${this.API_URL}/${id}`, category, {
      params: { eventId },
    });
  }

  deleteTicketCategory(id: string, eventId: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`, { params: { eventId } });
  }
}
