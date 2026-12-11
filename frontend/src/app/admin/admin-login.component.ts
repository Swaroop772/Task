import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../auth/auth.service';
import { ToastService } from '../shared/toast.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, RouterLink],
  template: `
    <div class="auth-split">
      <section class="auth-showcase" aria-hidden="true">
        <div class="auth-showcase-grid"></div>
        <div class="auth-showcase-orb orb-1"></div>
        <div class="auth-showcase-orb orb-2"></div>

        <div class="auth-showcase-brand">
          <div class="brand-mark"><i class="bi bi-shield-lock"></i></div>
          <span class="auth-showcase-brand-name">Stagecraft Admin</span>
        </div>

        <div class="auth-showcase-body">
          <h2>Platform governance and moderation console.</h2>
          <p>Oversee active organizations, monitor platform-wide registration volume, and moderate reported events.</p>

          <div class="auth-motion-stack">
            <div class="motion-preview-card">
              <div>
                <div class="motion-preview-title">Organization Access Control</div>
                <div class="motion-preview-sub">Activate or suspend accounts in real time</div>
              </div>
              <span class="motion-preview-pill">Owner</span>
            </div>
          </div>
        </div>

        <div class="auth-showcase-footer">
          <span><i class="bi bi-shield-check"></i> Role-restricted access</span>
          <span><i class="bi bi-activity"></i> Live platform metrics</span>
        </div>
      </section>

      <section class="auth-panel">
        <div class="auth-right-motion" aria-hidden="true">
          <div class="motion-shape shape-1"></div>
          <div class="motion-shape shape-2"></div>
          <div class="motion-shape shape-3"></div>
          <div class="motion-dot"></div>
        </div>

        <div class="auth-panel-inner">
          <div class="auth-mobile-header">
            <div class="brand-mark"><i class="bi bi-shield-lock"></i></div>
            <div class="auth-brand-title">Stagecraft</div>
            <div class="auth-brand-sub">Platform Owner Administration</div>
          </div>

          <div class="auth-card">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem;">
              <h1 style="margin: 0;">Admin Sign In</h1>
              <span class="badge badge-accent">Platform Admin</span>
            </div>
            <p class="auth-subtitle">Monitor organizations, moderate events, and view platform-wide metrics.</p>

            <form [formGroup]="form" (ngSubmit)="onSubmit()">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Admin Email</mat-label>
                <i class="bi bi-envelope" matPrefix></i>
                <input matInput type="email" formControlName="email" placeholder="admin@eventplatform.com" />
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Password</mat-label>
                <i class="bi bi-lock" matPrefix></i>
                <input matInput [type]="hidePassword ? 'password' : 'text'" formControlName="password" placeholder="Enter your password" />
                <button
                  mat-icon-button
                  matSuffix
                  type="button"
                  [attr.aria-label]="hidePassword ? 'Show password' : 'Hide password'"
                  (click)="hidePassword = !hidePassword"
                >
                  <i [class]="hidePassword ? 'bi bi-eye' : 'bi bi-eye-slash'"></i>
                </button>
              </mat-form-field>

              <button mat-flat-button color="primary" type="submit" class="auth-submit" [disabled]="loading">
                {{ loading ? 'Signing in...' : 'Sign In as Admin' }}
              </button>
            </form>

            <div class="auth-divider-footer">
              <a routerLink="/auth/login" class="auth-link">Back to Organization Login</a>
              <span class="badge badge-secondary">Restricted</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
  styleUrl: '../auth/login/login.component.css',
})
export class AdminLoginComponent {
  form: FormGroup;
  loading = false;
  hidePassword = true;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private toast: ToastService
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.auth.adminLogin(this.form.value.email, this.form.value.password).subscribe({
      next: () => {
        this.loading = false;
        this.toast.success('Admin signed in');
        this.router.navigate(['/admin']);
      },
      error: err => {
        this.loading = false;
        this.toast.error(err.error?.message || 'Admin login failed');
      },
    });
  }
}
