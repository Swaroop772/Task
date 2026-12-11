import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../auth.service';
import { ToastService } from '../../shared/toast.service';
import { UploadService, resolveMediaUrl } from '../../shared/upload.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, RouterLink],
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.css',
})
export class SignupComponent {
  form: FormGroup;
  loading = false;
  uploadingLogo = false;
  hidePassword = true;
  resolveMedia = resolveMediaUrl;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private uploadService: UploadService,
    private router: Router,
    private toast: ToastService
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      phone: [''],
      logo: [''],
      description: [''],
    });
  }

  onLogoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.uploadingLogo = true;
    this.uploadService.uploadImage(file).subscribe({
      next: res => {
        this.form.patchValue({ logo: res.url });
        this.uploadingLogo = false;
        this.toast.success('Logo uploaded');
      },
      error: err => {
        this.uploadingLogo = false;
        this.toast.error(err.error?.message || 'Logo upload failed');
      },
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.auth
      .signup({
        name: this.form.value.name,
        email: this.form.value.email,
        password: this.form.value.password,
        phone: this.form.value.phone || undefined,
        logo: this.form.value.logo || undefined,
        description: this.form.value.description || undefined,
      })
      .subscribe({
        next: () => {
          this.loading = false;
          this.toast.success('Organization account created');
          this.router.navigate(['/dashboard']);
        },
        error: err => {
          this.loading = false;
          const msg = Array.isArray(err.error?.message)
            ? err.error.message.join(', ')
            : err.error?.message;
          this.toast.error(msg || 'Signup failed');
        },
      });
  }
}
