import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RegistrationFormService, RegistrationForm } from './registration-forms.service';
import { EventService, Event } from '../events/events.service';
import { ToastService } from '../shared/toast.service';

export interface FormFieldModel {
  name?: string;
  type: string;
  label: string;
  required: boolean;
  options?: string[];
  optionsText?: string;
  validation?: {
    minLength?: number | null;
    maxLength?: number | null;
    min?: number | null;
    max?: number | null;
  };
  order?: number;
}

@Component({
  selector: 'app-registration-forms',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './registration-forms.component.html',
  styleUrl: './registration-forms.component.css',
})
export class RegistrationFormsComponent implements OnInit {
  events: Event[] = [];
  forms: RegistrationForm[] = [];
  loading = signal(true);
  showDialog = false;
  editing = false;
  formData: { eventId: string; fields: FormFieldModel[] } = { eventId: '', fields: [] };

  fieldTypes = [
    { label: 'Short Text', value: 'SHORT_TEXT' },
    { label: 'Long Text', value: 'LONG_TEXT' },
    { label: 'Email', value: 'EMAIL' },
    { label: 'Phone', value: 'PHONE' },
    { label: 'Number', value: 'NUMBER' },
    { label: 'Dropdown', value: 'DROPDOWN' },
    { label: 'Radio', value: 'RADIO' },
    { label: 'Checkbox', value: 'CHECKBOX' },
    { label: 'Date', value: 'DATE' },
    { label: 'File Upload', value: 'FILE_UPLOAD' },
  ];

  presets: Array<{ label: string; type: string; required: boolean; optionsText?: string }> = [
    { label: 'Full Name', type: 'SHORT_TEXT', required: true },
    { label: 'Email', type: 'EMAIL', required: true },
    { label: 'Phone', type: 'PHONE', required: true },
    { label: 'College / University', type: 'SHORT_TEXT', required: false },
    { label: 'Company', type: 'SHORT_TEXT', required: false },
    { label: 'Designation', type: 'SHORT_TEXT', required: false },
    { label: 'Gender', type: 'DROPDOWN', required: false, optionsText: 'Male, Female, Non-binary, Prefer not to say' },
  ];

  constructor(
    private formService: RegistrationFormService,
    private eventService: EventService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadForms();
  }

  loadForms(): void {
    this.loading.set(true);
    this.formService
      .getForms()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: forms => {
          this.forms = forms ?? [];
          if (this.forms.length === 0) {
            this.toast.info('No registration forms available.', 'No Data');
          }
        },
        error: err => {
          this.toast.error(err.error?.message || 'Failed to load registration forms');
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

  hasOptions(type: string): boolean {
    const upper = (type || '').toUpperCase();
    return upper === 'DROPDOWN' || upper === 'RADIO' || upper === 'CHECKBOX' || upper === 'SELECT';
  }

  addField(preset?: { label: string; type: string; required: boolean; optionsText?: string }): void {
    this.formData.fields.push({
      type: preset?.type || 'SHORT_TEXT',
      label: preset?.label || '',
      required: preset?.required ?? false,
      options: [],
      optionsText: preset?.optionsText || '',
      validation: {},
      order: this.formData.fields.length + 1,
    });
  }

  removeField(index: number): void {
    this.formData.fields.splice(index, 1);
  }

  moveField(index: number, delta: number): void {
    const target = index + delta;
    if (target < 0 || target >= this.formData.fields.length) return;
    const copy = [...this.formData.fields];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    this.formData.fields = copy;
  }

  private normalizeFields(): any[] {
    return this.formData.fields
      .filter(f => f.label && f.label.trim())
      .map((f, idx) => {
        const key =
          f.name?.trim() ||
          f.label
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/^_|_$/g, '') ||
          `field_${idx + 1}`;
        const options = this.hasOptions(f.type)
          ? (f.optionsText || '')
              .split(',')
              .map(o => o.trim())
              .filter(Boolean)
          : [];
        return {
          name: key,
          type: f.type,
          label: f.label.trim(),
          required: !!f.required,
          options,
          validation: f.validation || {},
          order: idx + 1,
        };
      });
  }

  onSubmit(): void {
    if (!this.formData.eventId) {
      this.toast.warning('Please select an event');
      return;
    }
    const fields = this.normalizeFields();
    if (fields.length === 0) {
      this.toast.warning('Add at least one field with a label');
      return;
    }
    this.formService.saveForm(this.formData.eventId, fields).subscribe({
      next: () => {
        this.toast.success(this.editing ? 'Form updated' : 'Form created');
        this.showDialog = false;
        this.loadForms();
      },
      error: err => this.toast.error(err.error?.message || 'Failed to save form'),
    });
  }

  deleteForm(eventId: string): void {
    if (confirm('Delete this registration form?')) {
      this.formService.deleteForm(eventId).subscribe({
        next: () => {
          this.toast.success('Form deleted');
          this.loadForms();
        },
        error: err => this.toast.error(err.error?.message || 'Delete failed'),
      });
    }
  }

  addForm(): void {
    this.editing = false;
    this.ensureEventsLoaded(() => {
      this.formData = {
        eventId: this.events[0]?.id || '',
        fields: [
          { type: 'SHORT_TEXT', label: 'Full Name', required: true, optionsText: '', validation: {}, order: 1 },
          { type: 'EMAIL', label: 'Email Address', required: true, optionsText: '', validation: {}, order: 2 },
          { type: 'PHONE', label: 'Phone Number', required: true, optionsText: '', validation: {}, order: 3 },
        ],
      };
      this.showDialog = true;
    });
  }

  editForm(form: RegistrationForm): void {
    this.editing = true;
    this.formData = {
      eventId: form.eventId,
      fields: Array.isArray(form.fields)
        ? form.fields.map(f => ({
            ...f,
            type: (f.type || 'SHORT_TEXT').toUpperCase() === 'TEXT' ? 'SHORT_TEXT' : (f.type || 'SHORT_TEXT').toUpperCase() === 'SELECT' ? 'DROPDOWN' : (f.type || 'SHORT_TEXT').toUpperCase(),
            optionsText: Array.isArray(f.options) ? f.options.join(', ') : '',
            validation: f.validation || {},
          }))
        : [],
    };
    this.showDialog = true;
  }
}
