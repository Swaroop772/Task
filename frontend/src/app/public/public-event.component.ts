import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';
import QRCode from 'qrcode';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { environment } from '../../environments/environment';
import { ToastService } from '../shared/toast.service';
import { UploadService, resolveMediaUrl } from '../shared/upload.service';

@Component({
  selector: 'app-public-event',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatRadioModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './public-event.component.html',
  styleUrl: './public-event.component.css',
})
export class PublicEventComponent implements OnInit {
  slug = '';
  loading = signal(true);
  submitting = signal(false);
  notFound = false;
  event: any = null;
  selectedTicketId = '';
  formValues: Record<string, any> = {};
  confirmation: any = null;
  qrDataUrl = '';

  resolveMedia = resolveMediaUrl;

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private uploadService: UploadService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.slug = params.get('slug') || '';
      if (this.slug) {
        this.confirmation = null;
        this.qrDataUrl = '';
        this.notFound = false;
        this.loadEvent();
      }
    });
  }

  loadEvent(): void {
    this.loading.set(true);
    this.http
      .get<any>(`${environment.apiUrl}/public/events/${this.slug}`)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: data => {
          this.event = data;
          const firstAvail = (data.ticketCategories || []).find((t: any) => t.isAvailable);
          if (firstAvail) {
            this.selectedTicketId = firstAvail.id;
          }
          this.initFormValues();
        },
        error: () => {
          this.notFound = true;
        },
      });
  }

  get fields(): any[] {
    const raw = this.event?.registrationForm?.fields;
    if (Array.isArray(raw) && raw.length > 0) {
      return raw.map((f: any, idx: number) => ({
        ...f,
        key: f.name || f.label || `field_${idx}`,
        normType: this.normalizeType(f.type),
      }));
    }
    return [
      { key: 'name', name: 'name', label: 'Full Name', normType: 'SHORT_TEXT', required: true },
      { key: 'email', name: 'email', label: 'Email Address', normType: 'EMAIL', required: true },
      { key: 'phone', name: 'phone', label: 'Phone Number', normType: 'PHONE', required: false },
    ];
  }

  private normalizeType(type: string): string {
    const upper = (type || 'SHORT_TEXT').toUpperCase();
    if (upper === 'TEXT') return 'SHORT_TEXT';
    if (upper === 'SELECT') return 'DROPDOWN';
    return upper;
  }

  private initFormValues(): void {
    this.formValues = {};
    for (const f of this.fields) {
      this.formValues[f.key] = f.normType === 'CHECKBOX' && f.options?.length ? [] : '';
    }
  }

  toggleCheckboxOption(key: string, option: string, checked: boolean): void {
    const current: string[] = Array.isArray(this.formValues[key]) ? [...this.formValues[key]] : [];
    if (checked && !current.includes(option)) {
      current.push(option);
    } else if (!checked) {
      const idx = current.indexOf(option);
      if (idx >= 0) current.splice(idx, 1);
    }
    this.formValues[key] = current;
  }

  onFileUpload(e: Event, key: string): void {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.uploadService.uploadImage(file).subscribe({
      next: res => {
        this.formValues[key] = res.url;
        this.toast.success('File uploaded');
      },
      error: err => this.toast.error(err.error?.message || 'Upload failed'),
    });
  }

  get primaryColor(): string {
    return this.event?.landingPage?.customColors?.primary || '#004343';
  }

  get secondaryColor(): string {
    return this.event?.landingPage?.customColors?.secondary || '#d97707';
  }

  get backgroundColor(): string {
    return this.event?.landingPage?.customColors?.background || '#f8faf9';
  }

  get textColor(): string {
    return this.event?.landingPage?.customColors?.text || '#191c1c';
  }

  get fontFamily(): string {
    return this.event?.landingPage?.customFonts?.body || 'Instrument Sans, sans-serif';
  }

  private validateClient(): boolean {
    if (!this.selectedTicketId) {
      this.toast.warning('Please select an available ticket category');
      return false;
    }
    for (const f of this.fields) {
      const val = this.formValues[f.key];
      const str = val === undefined || val === null ? '' : String(val).trim();
      if (f.required) {
        if (Array.isArray(val) && val.length === 0) {
          this.toast.warning(`${f.label} is required`);
          return false;
        }
        if (!Array.isArray(val) && !str) {
          this.toast.warning(`${f.label} is required`);
          return false;
        }
      }
      if (!str) continue;
      if (f.normType === 'EMAIL' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str)) {
        this.toast.warning(`Enter a valid email for ${f.label}`);
        return false;
      }
      if (f.normType === 'PHONE' && !/^[+\d\s()-]{7,20}$/.test(str)) {
        this.toast.warning(`Enter a valid phone number for ${f.label}`);
        return false;
      }
    }
    return true;
  }

  submitRegistration(): void {
    if (!this.validateClient()) return;
    this.submitting.set(true);
    this.http
      .post<any>(`${environment.apiUrl}/public/events/${this.slug}/register`, {
        ticketCategoryId: this.selectedTicketId,
        formData: this.formValues,
      })
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: async res => {
          this.confirmation = res;
          this.toast.success('Registration confirmed!');
          try {
            this.qrDataUrl = await QRCode.toDataURL(
              res.registration?.qrCode || res.registration?.registrationId || 'REG'
            );
          } catch {
            this.qrDataUrl = '';
          }
          this.loadEvent();
        },
        error: err => {
          const msg = Array.isArray(err.error?.message) ? err.error.message.join(', ') : err.error?.message;
          this.toast.error(msg || 'Registration failed');
        },
      });
  }

  printTicket(): void {
    window.print();
  }

  downloadQr(): void {
    if (!this.qrDataUrl) return;
    const link = document.createElement('a');
    link.href = this.qrDataUrl;
    link.download = `${this.confirmation?.registration?.registrationId || 'ticket'}-qr.png`;
    link.click();
  }

  registerAnother(): void {
    this.confirmation = null;
    this.qrDataUrl = '';
    this.initFormValues();
  }
}
