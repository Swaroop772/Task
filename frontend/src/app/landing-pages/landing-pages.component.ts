import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { LandingPageService, LandingPage } from './landing-pages.service';
import { EventService, Event as EventModel } from '../events/events.service';
import { ToastService } from '../shared/toast.service';
import { UploadService, resolveMediaUrl } from '../shared/upload.service';

export interface LandingSection {
  type: string;
  title: string;
  content: string;
  highlights?: string;
  imageUrl?: string;
}

@Component({
  selector: 'app-landing-pages',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './landing-pages.component.html',
  styleUrl: './landing-pages.component.css',
})
export class LandingPagesComponent implements OnInit {
  events: EventModel[] = [];
  pages: LandingPage[] = [];
  loading = signal(true);
  studioOpen = false;
  showPreview = false;
  editing = false;
  saving = false;
  leftTab: 'sections' | 'theme' = 'sections';
  selectedSectionIndex = 0;
  uploadingSectionIndex: number | null = null;

  form: {
    eventId: string;
    templateId: string;
    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    textColor: string;
    headingFont: string;
    bodyFont: string;
    sections: LandingSection[];
  } = {
    eventId: '',
    templateId: 'modern',
    primaryColor: '#004343',
    secondaryColor: '#d97707',
    backgroundColor: '#f8faf9',
    textColor: '#191c1c',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'Instrument Sans',
    sections: [],
  };

  previewEvent: EventModel | null = null;

  templates = [
    { label: 'Stagecraft Editorial', value: 'default' },
    { label: 'Modern (Bold Hero)', value: 'modern' },
    { label: 'Classic (Structured)', value: 'classic' },
    { label: 'Minimal (Compact)', value: 'minimal' },
  ];

  fonts = ['Plus Jakarta Sans', 'Instrument Sans', 'Inter', 'Poppins', 'Roboto', 'Georgia'];

  sectionPresets: Array<{ type: string; title: string; placeholder: string }> = [
    { type: 'about', title: 'About the Event', placeholder: 'Share what makes this event special...' },
    { type: 'highlights', title: 'Highlights', placeholder: 'Keynote talks\nLive workshops\nNetworking dinner' },
    { type: 'schedule', title: 'Event Schedule', placeholder: '09:00 AM - Registration & Coffee\n10:00 AM - Opening Keynote' },
    { type: 'speakers', title: 'Speakers / Guests', placeholder: 'Ananya Rao - Principal Engineer\nVikramaditya Sen - Systems Architect' },
    { type: 'sponsors', title: 'Sponsors', placeholder: 'Gold: VerveCloud\nSilver: StackOps' },
    { type: 'venue', title: 'Venue Details', placeholder: 'HICC Novotel, Hyderabad · Free parking available' },
    { type: 'faqs', title: 'FAQs', placeholder: 'Q: Is registration free?\nA: Yes, all tickets are free.' },
    { type: 'contact', title: 'Contact Information', placeholder: 'Email: events@northstar.org · Phone: +91-40-2980-4410' },
  ];

  resolveMedia = resolveMediaUrl;

  constructor(
    private landingPageService: LandingPageService,
    private eventService: EventService,
    private uploadService: UploadService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadPages();
  }

  get activeEvent(): EventModel | null {
    return this.events.find(e => e.id === this.form.eventId) || this.previewEvent;
  }

  get selectedSection(): LandingSection | null {
    return this.form.sections[this.selectedSectionIndex] || null;
  }

  loadPages(): void {
    this.loading.set(true);
    this.landingPageService
      .getLandingPages()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: pages => {
          this.pages = pages ?? [];
          if (this.pages.length === 0) {
            this.toast.info('No landing pages available.', 'No Data');
          }
        },
        error: err => {
          this.toast.error(err.error?.message || 'Failed to load landing pages');
        },
      });
  }

  private ensureEventsLoaded(onReady?: () => void): void {
    if (this.events.length > 0) {
      onReady?.();
      return;
    }
    this.eventService.getEvents().subscribe({
      next: events => {
        this.events = events ?? [];
        if (this.events.length === 0) {
          this.toast.info('No events available. Create an event first.', 'No Data');
          return;
        }
        onReady?.();
      },
      error: err => this.toast.error(err.error?.message || 'Failed to load events'),
    });
  }

  addSection(preset?: { type: string; title: string; placeholder: string }): void {
    this.form.sections.push({
      type: preset?.type || 'custom',
      title: preset?.title || 'Custom Section',
      content: '',
      highlights: '',
      imageUrl: '',
    });
    this.selectedSectionIndex = this.form.sections.length - 1;
  }

  moveSection(index: number, delta: number, e?: globalThis.Event): void {
    e?.stopPropagation();
    const target = index + delta;
    if (target < 0 || target >= this.form.sections.length) return;
    const copy = [...this.form.sections];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    this.form.sections = copy;
    if (this.selectedSectionIndex === index) {
      this.selectedSectionIndex = target;
    } else if (this.selectedSectionIndex === target) {
      this.selectedSectionIndex = index;
    }
  }

  removeSection(index: number, e?: globalThis.Event): void {
    e?.stopPropagation();
    this.form.sections.splice(index, 1);
    if (this.selectedSectionIndex >= this.form.sections.length) {
      this.selectedSectionIndex = Math.max(0, this.form.sections.length - 1);
    }
  }

  onSectionImageUpload(e: globalThis.Event, index: number): void {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.uploadingSectionIndex = index;
    this.uploadService.uploadImage(file).subscribe({
      next: res => {
        this.form.sections[index].imageUrl = res.url;
        this.uploadingSectionIndex = null;
        this.toast.success('Section image uploaded');
      },
      error: err => {
        this.uploadingSectionIndex = null;
        this.toast.error(err.error?.message || 'Upload failed');
      },
    });
  }

  openPreview(page?: LandingPage): void {
    if (page) {
      this.editPage(page, true);
      return;
    }
    this.previewEvent = this.events.find(e => e.id === this.form.eventId) || this.previewEvent;
    if (!this.previewEvent && this.form.eventId) {
      this.eventService.getEvent(this.form.eventId).subscribe({
        next: ev => {
          this.previewEvent = ev;
          this.showPreview = true;
        },
        error: () => {
          this.showPreview = true;
        },
      });
    } else {
      this.showPreview = true;
    }
  }

  onSubmit(): void {
    if (!this.form.eventId) {
      this.toast.warning('Please select an event');
      return;
    }

    const payload = {
      templateId: this.form.templateId || 'default',
      customColors: {
        primary: this.form.primaryColor,
        secondary: this.form.secondaryColor,
        background: this.form.backgroundColor,
        text: this.form.textColor,
      },
      customFonts: {
        heading: this.form.headingFont,
        body: this.form.bodyFont,
      },
      sections: this.form.sections.map(s => ({
        type: s.type,
        title: s.title,
        content: s.content,
        ...(s.highlights ? { highlights: s.highlights } : {}),
        ...(s.imageUrl ? { imageUrl: s.imageUrl } : {}),
      })),
    };

    this.saving = true;
    const request$ = this.editing
      ? this.landingPageService.updateLandingPage(this.form.eventId, payload)
      : this.landingPageService.createLandingPage({ eventId: this.form.eventId, ...payload });

    request$.pipe(finalize(() => (this.saving = false))).subscribe({
      next: () => {
        this.toast.success(this.editing ? 'Landing page updated' : 'Landing page created');
        this.studioOpen = false;
        this.loadPages();
      },
      error: err => this.toast.error(err.error?.message || 'Failed to save landing page'),
    });
  }

  deletePage(eventId: string): void {
    if (confirm('Delete this landing page?')) {
      this.landingPageService.deleteLandingPage(eventId).subscribe({
        next: () => {
          this.toast.success('Landing page deleted');
          this.loadPages();
        },
        error: err => this.toast.error(err.error?.message || 'Delete failed'),
      });
    }
  }

  addPage(): void {
    this.editing = false;
    this.ensureEventsLoaded(() => {
      this.form = {
        eventId: this.events[0]?.id || '',
        templateId: 'modern',
        primaryColor: '#004343',
        secondaryColor: '#d97707',
        backgroundColor: '#f8faf9',
        textColor: '#191c1c',
        headingFont: 'Plus Jakarta Sans',
        bodyFont: 'Instrument Sans',
        sections: [
          { type: 'about', title: 'About the Event', content: '' },
          { type: 'schedule', title: 'Event Schedule', content: '' },
          { type: 'venue', title: 'Venue Details', content: '' },
        ],
      };
      this.previewEvent = this.events[0] || null;
      this.selectedSectionIndex = 0;
      this.leftTab = 'sections';
      this.studioOpen = true;
    });
  }

  editPage(page: LandingPage, previewOnly = false): void {
    this.editing = true;
    const colors = page.customColors || {};
    const fonts = page.customFonts || {};
    const rawSections = Array.isArray(page.sections) ? page.sections : [];
    this.form = {
      eventId: page.eventId,
      templateId: page.templateId || 'default',
      primaryColor: colors.primary || '#004343',
      secondaryColor: colors.secondary || '#d97707',
      backgroundColor: colors.background || '#f8faf9',
      textColor: colors.text || '#191c1c',
      headingFont: fonts.heading || 'Plus Jakarta Sans',
      bodyFont: fonts.body || 'Instrument Sans',
      sections: rawSections.map((s: any) => ({
        type: s.type || 'about',
        title: s.title || this.sectionPresets.find(p => p.type === s.type)?.title || 'Section',
        content: s.content || '',
        highlights: s.highlights || '',
        imageUrl: s.imageUrl || '',
      })),
    };
    this.previewEvent = (page.event as EventModel) || null;
    this.selectedSectionIndex = 0;
    this.leftTab = 'sections';
    if (previewOnly) {
      this.openPreview();
    } else {
      this.studioOpen = true;
    }
  }

  openPublicPage(slug?: string): void {
    if (!slug) return;
    window.open(`/event/${slug}`, '_blank');
  }
}
