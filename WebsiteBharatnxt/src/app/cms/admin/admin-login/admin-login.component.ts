import { Component, ElementRef, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CmsAuthService } from '../../core/services/cms-auth.service';
import {
  CmsValidators,
  extractBackendErrors,
  focusFirstInvalidControl,
  markFormTreeTouched
} from '../../core/validators/cms-validators';
import { CmsFormFieldComponent } from '../shared/cms-form-field.component';
import { CmsIconComponent } from '../shared/cms-icon.component';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, CmsIconComponent, CmsFormFieldComponent],
  template: `
    <div class="cms-admin-root login-shell">
      <!-- Subtle decorative background grid & aurora orbs -->
      <div class="bg-grid" aria-hidden="true"></div>
      <div class="bg-orb orb-1" aria-hidden="true"></div>
      <div class="bg-orb orb-2" aria-hidden="true"></div>

      <div class="login-container">
        <!-- Left Brand & Product Showcase -->
        <section class="login-brand-panel">
          <div class="brand-top-row">
            <div class="logo-badge">
              <img src="/assets/logo.jpg" alt="Bharat NXT Wave" />
            </div>
            <div>
              <span class="company-name">Bharat NXT Wave</span>
              <span class="product-tag">Enterprise CMS Studio</span>
            </div>
          </div>

          <div class="brand-hero">
            <div class="brand-chip">
              <app-cms-icon name="sparkles" [size]="15" />
              <span>Dynamic Content &amp; Visual Builder</span>
            </div>

            <h1>Craft, preview, and publish dynamic web experiences in seconds.</h1>
            <p>
              Manage multi-page layouts, reusable section templates, media libraries,
              navigation menus, and brand themes from one unified workspace.
            </p>
          </div>

          <div class="highlights-grid">
            <div class="highlight-card">
              <span class="hl-icon"><app-cms-icon name="builder" [size]="17" /></span>
              <div>
                <strong>Visual Page Builder</strong>
                <small>Drag-and-drop sections with Desktop, Tablet &amp; Mobile live preview</small>
              </div>
            </div>
            <div class="highlight-card">
              <span class="hl-icon"><app-cms-icon name="shield" [size]="17" /></span>
              <div>
                <strong>Versioned Publishing</strong>
                <small>Draft isolation, snapshot comparison, and instant rollback</small>
              </div>
            </div>
          </div>
        </section>

        <!-- Right Login Card -->
        <section class="login-card" aria-label="Administrator Sign In">
          <div class="card-header">
            <div class="mobile-brand">
              <img src="/assets/logo.jpg" alt="Bharat NXT Wave" />
              <span>BharatNXT CMS</span>
            </div>
            <h2>Welcome back</h2>
            <p>Sign in with your administrator credentials to continue.</p>
          </div>

          <form [formGroup]="form" (ngSubmit)="submit()" [class.cms-submitted]="submitted()" novalidate>
            <app-cms-form-field
              label="Email / Username"
              forId="login-user"
              [required]="true"
              [control]="form.controls.usernameOrEmail"
              [submitted]="submitted()">
              <div class="input-icon-wrap">
                <span class="input-prefix"><app-cms-icon name="mail" [size]="16" /></span>
                <input
                  id="login-user"
                  class="cms-input has-prefix"
                  type="text"
                  formControlName="usernameOrEmail"
                  autocomplete="username"
                  placeholder="admin or admin@bharatnxtwave.com" />
              </div>
            </app-cms-form-field>

            <app-cms-form-field
              label="Password"
              forId="login-pass"
              [required]="true"
              [control]="form.controls.password"
              [submitted]="submitted()">
              <div class="input-icon-wrap">
                <span class="input-prefix"><app-cms-icon name="lock" [size]="16" /></span>
                <input
                  id="login-pass"
                  class="cms-input has-prefix has-suffix"
                  [type]="showPassword() ? 'text' : 'password'"
                  formControlName="password"
                  autocomplete="current-password"
                  placeholder="Enter your password" />
                <button
                  type="button"
                  class="toggle-pass"
                  (click)="showPassword.set(!showPassword())"
                  [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'">
                  <app-cms-icon [name]="showPassword() ? 'eye-off' : 'eye'" [size]="17" />
                </button>
              </div>
            </app-cms-form-field>

            @if (error()) {
              <div class="cms-alert is-error" role="alert">
                <app-cms-icon name="alert" [size]="16" />
                <span>{{ error() }}</span>
              </div>
            }

            <button type="submit" class="cms-btn cms-btn-primary submit-btn" [disabled]="loading()">
              @if (loading()) {
                <span class="btn-spinner" aria-hidden="true"></span>
                <span>Signing in...</span>
              } @else {
                <span>Sign In</span>
                <app-cms-icon name="chevron-right" [size]="16" />
              }
            </button>
          </form>

          <div class="login-footer">
            <div class="demo-cred-pill">
              <app-cms-icon name="shield" [size]="14" />
              <span>Seeded Admin: <code>admin</code> / <code>Admin&#64;123!</code></span>
            </div>
            <a routerLink="/" class="back-public">
              <app-cms-icon name="globe" [size]="15" />
              <span>Return to Public Website</span>
            </a>
          </div>
        </section>
      </div>
    </div>
  `,
  styles: [`
    .login-shell {
      position: relative;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 28px 20px;
      overflow: hidden;
      background: linear-gradient(135deg, #060919 0%, #0f172a 48%, #1e1b4b 100%);
    }

    .bg-grid {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px),
        linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px);
      background-size: 40px 40px;
      mask-image: radial-gradient(circle at center, black 45%, transparent 90%);
      pointer-events: none;
    }

    .bg-orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(90px);
      pointer-events: none;
      opacity: 0.45;
    }

    .orb-1 {
      width: 440px;
      height: 440px;
      top: -120px;
      left: -80px;
      background: radial-gradient(circle, rgba(99, 102, 241, 0.7), transparent 70%);
    }

    .orb-2 {
      width: 420px;
      height: 420px;
      bottom: -140px;
      right: -80px;
      background: radial-gradient(circle, rgba(255, 153, 51, 0.45), transparent 70%);
    }

    .login-container {
      position: relative;
      z-index: 2;
      width: 100%;
      max-width: 1040px;
      display: grid;
      grid-template-columns: 1.15fr 0.95fr;
      border-radius: 26px;
      overflow: hidden;
      background: rgba(15, 23, 42, 0.65);
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 36px 90px rgba(0, 0, 0, 0.55);
      backdrop-filter: blur(16px);
      animation: loginContainerEnter 380ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
    }

    @keyframes loginContainerEnter {
      from { opacity: 0; transform: translateY(14px) scale(0.99); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .login-brand-panel {
      padding: 44px;
      color: #f8fafc;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 28px;
      background: linear-gradient(160deg, rgba(79, 70, 229, 0.16) 0%, rgba(15, 23, 42, 0.2) 100%);
    }

    .brand-top-row {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .logo-badge {
      width: 48px;
      height: 48px;
      border-radius: 14px;
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.22);
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);

      img { width: 100%; height: 100%; object-fit: cover; display: block; }
    }

    .company-name { display: block; font-weight: 700; font-size: 1.05rem; letter-spacing: -0.01em; }
    .product-tag { display: block; font-size: 0.78rem; color: #94a3b8; }

    .brand-hero {
      display: flex;
      flex-direction: column;
      gap: 16px;

      h1 {
        margin: 0;
        font-size: clamp(1.6rem, 2.5vw, 2.15rem);
        font-weight: 800;
        line-height: 1.18;
        letter-spacing: -0.025em;
      }

      p {
        margin: 0;
        color: #cbd5e1;
        line-height: 1.65;
        font-size: 0.94rem;
      }
    }

    .brand-chip {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      align-self: flex-start;
      padding: 6px 13px;
      border-radius: 999px;
      background: rgba(255, 153, 51, 0.16);
      border: 1px solid rgba(255, 153, 51, 0.36);
      color: #fdba74;
      font-size: 0.78rem;
      font-weight: 600;
    }

    .highlights-grid {
      display: grid;
      gap: 12px;
    }

    .highlight-card {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 13px 15px;
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.09);

      strong { display: block; font-size: 0.88rem; color: #fff; margin-bottom: 2px; }
      small { display: block; font-size: 0.78rem; color: #94a3b8; line-height: 1.4; }
    }

    .hl-icon {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: rgba(99, 102, 241, 0.24);
      color: #a5b4fc;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    /* Right Card */
    .login-card {
      background: #ffffff;
      padding: 44px 40px;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .card-header {
      margin-bottom: 26px;

      h2 {
        margin: 0 0 6px;
        font-size: 1.55rem;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: var(--cms-text);
      }

      p {
        margin: 0;
        font-size: 0.9rem;
        color: var(--cms-text-muted);
      }
    }

    .mobile-brand {
      display: none;
      align-items: center;
      gap: 10px;
      margin-bottom: 16px;
      font-weight: 700;
      color: var(--cms-text);

      img { width: 34px; height: 34px; border-radius: 9px; object-fit: cover; }
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .input-icon-wrap {
      position: relative;
      display: flex;
      align-items: center;
    }

    .input-prefix {
      position: absolute;
      left: 12px;
      color: var(--cms-text-muted);
      display: inline-flex;
      pointer-events: none;
    }

    .cms-input.has-prefix { padding-left: 38px; }
    .cms-input.has-suffix { padding-right: 40px; }

    .toggle-pass {
      position: absolute;
      right: 10px;
      border: none;
      background: transparent;
      color: var(--cms-text-muted);
      cursor: pointer;
      padding: 4px;
      border-radius: 6px;

      &:hover { color: var(--cms-text); background: var(--cms-surface-hover); }
    }

    .submit-btn {
      width: 100%;
      padding: 12px 18px;
      font-size: 0.94rem;
      border-radius: 11px;
      margin-top: 4px;
    }

    .btn-spinner {
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255, 255, 255, 0.35);
      border-top-color: #fff;
      border-radius: 50%;
      animation: cmsSpin 0.7s linear infinite;
    }

    @keyframes cmsSpin { to { transform: rotate(360deg); } }

    .login-footer {
      margin-top: 26px;
      padding-top: 18px;
      border-top: 1px solid var(--cms-border);
      display: flex;
      flex-direction: column;
      gap: 12px;
      align-items: center;
    }

    .demo-cred-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 6px 12px;
      border-radius: 999px;
      background: var(--cms-surface-subtle);
      border: 1px solid var(--cms-border);
      font-size: 0.78rem;
      color: var(--cms-text-secondary);

      code {
        background: #fff;
        padding: 1px 6px;
        border-radius: 5px;
        border: 1px solid var(--cms-border);
        color: var(--cms-primary);
        font-weight: 600;
      }
    }

    .back-public {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      color: var(--cms-primary);
      font-weight: 600;
      font-size: 0.85rem;
      text-decoration: none;

      &:hover { text-decoration: underline; }
    }

    @media (max-width: 880px) {
      .login-container {
        grid-template-columns: 1fr;
        max-width: 470px;
      }
      .login-brand-panel { display: none; }
      .mobile-brand { display: flex; }
      .login-card { padding: 32px 24px; }
    }
  `]
})
export class AdminLoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(CmsAuthService);
  private readonly router = inject(Router);
  private readonly elRef = inject(ElementRef<HTMLElement>);

  loading = signal(false);
  showPassword = signal(false);
  submitted = signal(false);
  error = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    usernameOrEmail: ['', [CmsValidators.trimmedRequired('Username or email is required.'), CmsValidators.trimmedMaxLength(150)]],
    password: ['', [CmsValidators.trimmedRequired('Password is required.'), CmsValidators.trimmedMinLength(4, 'Password must be at least 4 characters.'), CmsValidators.trimmedMaxLength(100)]]
  });

  submit(): void {
    this.submitted.set(true);
    this.error.set(null);

    if (this.form.invalid) {
      markFormTreeTouched(this.form);
      focusFirstInvalidControl(this.elRef.nativeElement);
      return;
    }

    const { usernameOrEmail, password } = this.form.getRawValue();
    this.loading.set(true);

    this.auth.login(usernameOrEmail.trim(), password).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success) {
          this.router.navigate(['/admin/dashboard']);
        } else {
          this.error.set(res.message || 'Invalid username/email or password.');
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(extractBackendErrors(err, 'Invalid username/email or password.'));
      }
    });
  }
}
