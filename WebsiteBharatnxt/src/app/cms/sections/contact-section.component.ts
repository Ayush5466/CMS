import { Component, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  PreviewViewport,
  SectionAnimationConfig,
  SectionResponsiveConfig,
  SectionStyleConfig
} from '../core/models/cms.models';
import { CmsValidators, getControlErrorMessage, markFormTreeTouched } from '../core/validators/cms-validators';

@Component({
  selector: 'app-cms-contact-section',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="cms-sec-inner contact-grid" [class.mobile-stack]="viewport() === 'mobile'" [style.max-width]="style().maxWidth || '1280px'">
      <div class="contact-info">
        @if (content()['tag']) { <span class="sec-tag">{{ content()['tag'] }}</span> }
        <h2 [style.color]="style().headingColor">{{ content()['heading'] || 'Get In Touch' }}</h2>
        @if (content()['subheading']) { <p class="sec-sub">{{ content()['subheading'] }}</p> }

        <div class="info-items">
          @if (content()['phone']) {
            <div class="info-row"><strong>📞 Phone:</strong> <span>{{ content()['phone'] }}</span></div>
          }
          @if (content()['email']) {
            <div class="info-row"><strong>✉ Email:</strong> <span>{{ content()['email'] }}</span></div>
          }
          @if (content()['address']) {
            <div class="info-row"><strong>📍 Address:</strong> <span>{{ content()['address'] }}</span></div>
          }
        </div>

        @if (content()['imageUrl']) {
          <img [src]="content()['imageUrl']" alt="Contact office" class="office-img" />
        }
      </div>

      <form [formGroup]="contactForm" class="contact-form" (ngSubmit)="submitForm()" novalidate>
        <div class="field-wrap">
          <label>Full Name <span class="req">*</span></label>
          <input type="text" formControlName="name" placeholder="Your name" />
          @if (errMsg('name')) { <small class="err">{{ errMsg('name') }}</small> }
        </div>

        <div class="row-2">
          <div class="field-wrap">
            <label>Phone <span class="req">*</span></label>
            <input type="tel" formControlName="phone" placeholder="+91..." />
            @if (errMsg('phone')) { <small class="err">{{ errMsg('phone') }}</small> }
          </div>
          <div class="field-wrap">
            <label>Email <span class="req">*</span></label>
            <input type="email" formControlName="email" placeholder="you@company.com" />
            @if (errMsg('email')) { <small class="err">{{ errMsg('email') }}</small> }
          </div>
        </div>

        <div class="field-wrap">
          <label>Message <span class="req">*</span></label>
          <textarea rows="4" formControlName="message" placeholder="How can we help?"></textarea>
          @if (errMsg('message')) { <small class="err">{{ errMsg('message') }}</small> }
        </div>

        <button type="submit" class="submit-btn">{{ content()['submitButtonText'] || 'Send Message' }} →</button>
        @if (submitted()) {
          <p class="thanks">Thank you! Our team has received your inquiry.</p>
        }
      </form>
    </div>
  `,
  styles: [`
    .cms-sec-inner { margin: 0 auto; width: 100%; }
    .contact-grid { display: grid; grid-template-columns: 1fr 1.1fr; gap: 40px; align-items: start; }
    .contact-info, .contact-form { min-width: 0; overflow-wrap: break-word; }
    .contact-grid.mobile-stack { grid-template-columns: 1fr; gap: 28px; }
    .sec-tag { display: inline-block; padding: 5px 14px; border-radius: 999px; background: rgba(58, 28, 145, 0.1); color: #3a1c91; font-weight: 600; font-size: 0.85rem; margin-bottom: 10px; }
    h2 { font-size: clamp(1.75rem, 3vw, 2.3rem); font-weight: 700; margin: 0 0 10px; }
    .sec-sub { opacity: 0.82; margin: 0 0 20px; }
    .info-items { display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; }
    .info-row { font-size: 0.95rem; }
    .office-img { width: 100%; max-height: 220px; object-fit: cover; border-radius: 14px; }
    .contact-form { background: #fff; color: #1e293b; padding: 28px; border-radius: 18px; box-shadow: 0 12px 32px rgba(15, 23, 42, 0.08); display: flex; flex-direction: column; gap: 14px; }
    .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .field-wrap { display: flex; flex-direction: column; gap: 5px; }
    label { font-size: 0.86rem; font-weight: 600; color: #334155; }
    .req { color: #dc2626; font-weight: 700; }
    input, textarea { padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 10px; font: inherit; font-weight: 400; }
    input.ng-invalid.ng-touched, textarea.ng-invalid.ng-touched { border-color: #dc2626; }
    .err { color: #dc2626; font-size: 0.78rem; }
    .submit-btn { padding: 12px 22px; border: none; border-radius: 10px; background: #3a1c91; color: #fff; font-weight: 600; cursor: pointer; align-self: flex-start; }
    .thanks { color: #138808; font-weight: 600; margin: 0; font-size: 0.9rem; }
    @media (max-width: 900px) { .contact-grid, .row-2 { grid-template-columns: 1fr; } }
    @media (max-width: 480px) {
      .contact-form { padding: 20px 16px; }
      .submit-btn { width: 100%; min-height: 46px; }
    }
  `]
})
export class ContactSectionComponent {
  private readonly fb = inject(FormBuilder);

  content = input<Record<string, any>>({});
  style = input<SectionStyleConfig>({});
  animation = input<SectionAnimationConfig>({});
  responsive = input<SectionResponsiveConfig>({});
  viewport = input<PreviewViewport>('desktop');

  submitted = signal(false);
  attempted = signal(false);

  contactForm = this.fb.nonNullable.group({
    name: ['', [CmsValidators.trimmedRequired('Full name is required.'), CmsValidators.trimmedMinLength(2)]],
    phone: ['', [CmsValidators.trimmedRequired('Phone number is required.'), CmsValidators.phoneNumber()]],
    email: ['', [CmsValidators.trimmedRequired('Email address is required.'), Validators.email]],
    message: ['', [CmsValidators.trimmedRequired('Message is required.'), CmsValidators.trimmedMinLength(5)]]
  });

  errMsg(field: 'name' | 'phone' | 'email' | 'message'): string | null {
    const ctrl = this.contactForm.controls[field];
    if (!ctrl.invalid || (!ctrl.touched && !this.attempted())) return null;
    const labels = { name: 'Full name', phone: 'Phone', email: 'Email', message: 'Message' };
    return getControlErrorMessage(ctrl, labels[field]);
  }

  submitForm(): void {
    this.attempted.set(true);
    this.submitted.set(false);
    if (this.contactForm.invalid) {
      markFormTreeTouched(this.contactForm);
      return;
    }
    this.submitted.set(true);
  }
}
