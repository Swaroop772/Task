import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface RegistrationForm {
  id?: string;
  eventId: string;
  fields: any[];
  event?: { id: string; name: string };
}

@Injectable({
  providedIn: 'root',
})
export class RegistrationFormService {
  private readonly API_URL = `${environment.apiUrl}/registration-forms`;

  constructor(private http: HttpClient) {}

  getForms(): Observable<RegistrationForm[]> {
    return this.http.get<RegistrationForm[]>(this.API_URL);
  }

  getFormByEvent(eventId: string): Observable<RegistrationForm> {
    return this.http.get<RegistrationForm>(`${this.API_URL}/${eventId}`);
  }

  saveForm(eventId: string, fields: any[]): Observable<RegistrationForm> {
    return this.http.post<RegistrationForm>(this.API_URL, { eventId, fields });
  }

  deleteForm(eventId: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${eventId}`);
  }
}
