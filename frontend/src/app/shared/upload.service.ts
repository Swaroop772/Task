import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export function resolveMediaUrl(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('/uploads/')) return `${environment.backendUrl}${url}`;
  return url;
}

@Injectable({
  providedIn: 'root',
})
export class UploadService {
  private readonly API_URL = `${environment.apiUrl}/uploads`;

  constructor(private http: HttpClient) {}

  uploadImage(file: File): Observable<{ url: string; filename: string }> {
    const data = new FormData();
    data.append('file', file);
    return this.http.post<{ url: string; filename: string }>(this.API_URL, data);
  }
}
