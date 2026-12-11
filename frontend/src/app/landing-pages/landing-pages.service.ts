import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface LandingPage {
  id?: string;
  eventId: string;
  templateId?: string;
  customColors?: any;
  customFonts?: any;
  sections?: any[];
  event?: { id: string; name: string };
}

@Injectable({
  providedIn: 'root',
})
export class LandingPageService {
  private readonly API_URL = `${environment.apiUrl}/landing-pages`;

  constructor(private http: HttpClient) {}

  getLandingPages(): Observable<LandingPage[]> {
    return this.http.get<LandingPage[]>(this.API_URL);
  }

  getLandingPage(eventId: string): Observable<LandingPage> {
    return this.http.get<LandingPage>(`${this.API_URL}/${eventId}`);
  }

  createLandingPage(page: LandingPage): Observable<LandingPage> {
    return this.http.post<LandingPage>(this.API_URL, page);
  }

  updateLandingPage(eventId: string, page: Partial<LandingPage>): Observable<LandingPage> {
    return this.http.patch<LandingPage>(`${this.API_URL}/${eventId}`, page);
  }

  deleteLandingPage(eventId: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${eventId}`);
  }
}
