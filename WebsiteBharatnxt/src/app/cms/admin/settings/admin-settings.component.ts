import { Component, ElementRef, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { GlobalSettingDto, MediaDto } from '../../core/models/cms.models';
import { CmsApiService } from '../../core/services/cms-api.service';
import {
  CmsValidators,
  extractBackendErrors,
  focusFirstInvalidControl,
  markFormTreeTouched
} from '../../core/validators/cms-validators';
import { MediaPickerModalComponent } from '../media/media-picker-modal.component';
import { CmsFormFieldComponent } from '../shared/cms-form-field.component';
import { CmsIconComponent } from '../shared/cms-icon.component';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MediaPickerModalComponent, CmsIconComponent, CmsFormFieldComponent],
  template: `
    <div class="cms-page-container">
      <div class="cms-page-hero">
        <div>
          <h1 class="cms-page-title">Website Settings</h1>
          <p class="cms-page-subtitle">Manage site identity, brand palette, typography, contact info, social links, and default SEO.</p>
        </div>
        <button type="button" class="cms-btn cms-btn-primary" (click)="save()" [disabled]="saving()">
          <app-cms-icon name="save" [size]="16" /> {{ saving() ? 'Saving...' : 'Save Global Settings' }}
        </button>
      </div>

      @if (notice()) {
        <div class="cms-alert is-success"><app-cms-icon name="check" [size]="16" /> <span>{{ notice() }}</span></div>
      }
      @if (error()) {
        <div class="cms-alert is-error" role="alert"><app-cms-icon name="alert" [size]="16" /> <span>{{ error() }}</span></div>
      }

      @if (loaded()) {
        <form [formGroup]="settingsForm" [class.cms-submitted]="submitted()" (ngSubmit)="save()" class="settings-grid" novalidate>
          <section class="cms-card setting-card">
            <div class="card-title"><app-cms-icon name="palette" [size]="17" /> <h3>Brand Identity &amp; Theme</h3></div>

            <app-cms-form-field label="Website Name" [required]="true" [control]="settingsForm.controls.websiteName" [submitted]="submitted()">
              <input class="cms-input" type="text" formControlName="websiteName" placeholder="Bharat NXT Wave" />
            </app-cms-form-field>

            <app-cms-form-field label="Tagline" [showOptional]="true" [control]="settingsForm.controls.tagline" [submitted]="submitted()">
              <input class="cms-input" type="text" formControlName="tagline" />
            </app-cms-form-field>

            <app-cms-form-field label="Top Announcement Bar" [showOptional]="true" [control]="settingsForm.controls.topAnnouncementText" [submitted]="submitted()">
              <input class="cms-input" type="text" formControlName="topAnnouncementText" />
            </app-cms-form-field>

            <app-cms-form-field label="Logo URL" [showOptional]="true" [control]="settingsForm.controls.logoUrl" [submitted]="submitted()">
              <div class="media-pick-row">
                <input class="cms-input" type="text" formControlName="logoUrl" />
                <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" (click)="pickerTarget = 'logo'">Pick Logo</button>
              </div>
              @if (settingsForm.controls.logoUrl.value) {
                <img [src]="settingsForm.controls.logoUrl.value" alt="Logo preview" class="logo-preview" />
              }
            </app-cms-form-field>

            <app-cms-form-field label="Favicon URL" [showOptional]="true" [control]="settingsForm.controls.faviconUrl" [submitted]="submitted()">
              <div class="media-pick-row">
                <input class="cms-input" type="text" formControlName="faviconUrl" />
                <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" (click)="pickerTarget = 'favicon'">Pick Favicon</button>
              </div>
            </app-cms-form-field>

            <div class="colors-row">
              <app-cms-form-field label="Primary Color" [required]="true" [control]="settingsForm.controls.primaryColor" [submitted]="submitted()">
                <input class="color-picker" type="color" formControlName="primaryColor" />
              </app-cms-form-field>
              <app-cms-form-field label="Secondary Color" [required]="true" [control]="settingsForm.controls.secondaryColor" [submitted]="submitted()">
                <input class="color-picker" type="color" formControlName="secondaryColor" />
              </app-cms-form-field>
              <app-cms-form-field label="Accent Color" [required]="true" [control]="settingsForm.controls.accentColor" [submitted]="submitted()">
                <input class="color-picker" type="color" formControlName="accentColor" />
              </app-cms-form-field>
            </div>

            <app-cms-form-field label="Default Font" [required]="true" [control]="settingsForm.controls.defaultFont" [submitted]="submitted()">
              <select class="cms-select" formControlName="defaultFont">
                <option value="Poppins">Poppins</option>
                <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                <option value="Inter">Inter</option>
                <option value="Roboto">Roboto</option>
                <option value="Segoe UI">Segoe UI</option>
              </select>
            </app-cms-form-field>
          </section>

          <section class="cms-card setting-card">
            <div class="card-title"><app-cms-icon name="globe" [size]="17" /> <h3>Contact &amp; Social Links</h3></div>

            <app-cms-form-field label="Phone" [showOptional]="true" [control]="settingsForm.controls.phone" [submitted]="submitted()">
              <input class="cms-input" type="text" formControlName="phone" placeholder="+91-8595555756" />
            </app-cms-form-field>

            <app-cms-form-field label="Email" [showOptional]="true" [control]="settingsForm.controls.email" [submitted]="submitted()">
              <input class="cms-input" type="email" formControlName="email" placeholder="info@bharatnxtwave.com" />
            </app-cms-form-field>

            <app-cms-form-field label="Office Address" [showOptional]="true" [control]="settingsForm.controls.address" [submitted]="submitted()">
              <textarea class="cms-textarea" rows="2" formControlName="address"></textarea>
            </app-cms-form-field>

            <app-cms-form-field label="Facebook URL" [showOptional]="true" [control]="settingsForm.controls.facebook" [submitted]="submitted()">
              <input class="cms-input" type="text" formControlName="facebook" placeholder="https://facebook.com/..." />
            </app-cms-form-field>

            <app-cms-form-field label="Instagram URL" [showOptional]="true" [control]="settingsForm.controls.instagram" [submitted]="submitted()">
              <input class="cms-input" type="text" formControlName="instagram" placeholder="https://instagram.com/..." />
            </app-cms-form-field>

            <app-cms-form-field label="LinkedIn URL" [showOptional]="true" [control]="settingsForm.controls.linkedin" [submitted]="submitted()">
              <input class="cms-input" type="text" formControlName="linkedin" placeholder="https://linkedin.com/..." />
            </app-cms-form-field>

            <app-cms-form-field label="Footer Copyright" [showOptional]="true" [control]="settingsForm.controls.copyrightText" [submitted]="submitted()">
              <input class="cms-input" type="text" formControlName="copyrightText" />
            </app-cms-form-field>
          </section>

          <section class="cms-card setting-card full-span">
            <div class="card-title"><app-cms-icon name="search" [size]="17" /> <h3>Default SEO Settings</h3></div>
            <div class="seo-grid">
              <app-cms-form-field label="Default Meta Title" [showOptional]="true" [control]="settingsForm.controls.metaTitle" [submitted]="submitted()">
                <input class="cms-input" type="text" formControlName="metaTitle" />
              </app-cms-form-field>
              <app-cms-form-field label="Default Keywords" [showOptional]="true" [control]="settingsForm.controls.metaKeywords" [submitted]="submitted()">
                <input class="cms-input" type="text" formControlName="metaKeywords" />
              </app-cms-form-field>
            </div>
            <app-cms-form-field label="Default Meta Description" [showOptional]="true" [control]="settingsForm.controls.metaDescription" [submitted]="submitted()">
              <textarea class="cms-textarea" rows="2" formControlName="metaDescription"></textarea>
            </app-cms-form-field>
          </section>
        </form>
      }

      @if (pickerTarget) {
        <app-media-picker-modal
          initialType="Image"
          (selected)="onMediaPicked($event)"
          (closed)="pickerTarget = null" />
      }
    </div>
  `,
  styles: [`
    .settings-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .setting-card { padding: 22px; display: flex; flex-direction: column; gap: 14px; }
    .card-title { display: flex; align-items: center; gap: 8px; color: var(--cms-primary); h3 { margin: 0; font-size: 1.04rem; color: var(--cms-text); } }
    .full-span { grid-column: 1 / -1; }
    .media-pick-row { display: flex; gap: 8px; align-items: center; }
    .logo-preview { max-height: 52px; max-width: 180px; object-fit: contain; border-radius: 8px; border: 1px solid var(--cms-border); padding: 4px; background: #fff; align-self: flex-start; margin-top: 4px; }
    .colors-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    .color-picker { width: 100%; height: 40px; padding: 3px; border: 1px solid var(--cms-border-strong); border-radius: 8px; cursor: pointer; }
    .seo-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    @media (max-width: 900px) { .settings-grid, .seo-grid { grid-template-columns: 1fr; } }
  `]
})
export class AdminSettingsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(CmsApiService);
  private readonly elRef = inject(ElementRef<HTMLElement>);

  private existingModel: GlobalSettingDto | null = null;
  private contactRaw: Record<string, any> = {};
  private socialRaw: Record<string, any> = {};
  private footerRaw: Record<string, any> = {};
  private seoRaw: Record<string, any> = {};

  loaded = signal(false);
  saving = signal(false);
  submitted = signal(false);
  notice = signal<string | null>(null);
  error = signal<string | null>(null);
  pickerTarget: 'logo' | 'favicon' | null = null;

  settingsForm = this.fb.nonNullable.group({
    websiteName: ['', [CmsValidators.trimmedRequired('Website name is required.'), CmsValidators.trimmedMinLength(2), CmsValidators.trimmedMaxLength(150)]],
    tagline: ['', [CmsValidators.trimmedMaxLength(250)]],
    topAnnouncementText: ['', [CmsValidators.trimmedMaxLength(500)]],
    logoUrl: ['', [CmsValidators.urlOrPath()]],
    faviconUrl: ['', [CmsValidators.urlOrPath()]],
    primaryColor: ['#3a1c91', [CmsValidators.trimmedRequired('Primary color is required.'), CmsValidators.hexColor()]],
    secondaryColor: ['#ff9933', [CmsValidators.trimmedRequired('Secondary color is required.'), CmsValidators.hexColor()]],
    accentColor: ['#138808', [CmsValidators.trimmedRequired('Accent color is required.'), CmsValidators.hexColor()]],
    defaultFont: ['Poppins', [CmsValidators.trimmedRequired('Default font is required.'), CmsValidators.trimmedMaxLength(100)]],
    phone: ['', [CmsValidators.phoneNumber()]],
    email: ['', [Validators.email]],
    address: ['', [CmsValidators.trimmedMaxLength(500)]],
    facebook: ['', [CmsValidators.httpUrl()]],
    instagram: ['', [CmsValidators.httpUrl()]],
    linkedin: ['', [CmsValidators.httpUrl()]],
    copyrightText: ['', [CmsValidators.trimmedMaxLength(250)]],
    metaTitle: ['', [CmsValidators.trimmedMaxLength(250)]],
    metaKeywords: ['', [CmsValidators.trimmedMaxLength(500)]],
    metaDescription: ['', [CmsValidators.trimmedMaxLength(500)]]
  });

  ngOnInit(): void {
    this.api.getGlobalSettings().subscribe((res) => {
      if (res.success && res.data) {
        this.existingModel = res.data;
        this.contactRaw = this.tryParse(res.data.contactInfoJson);
        this.socialRaw = this.tryParse(res.data.socialLinksJson);
        this.footerRaw = this.tryParse(res.data.footerSettingsJson);
        this.seoRaw = this.tryParse(res.data.defaultSeoJson);

        this.settingsForm.reset({
          websiteName: res.data.websiteName,
          tagline: res.data.tagline ?? '',
          topAnnouncementText: res.data.topAnnouncementText ?? '',
          logoUrl: res.data.logoUrl ?? '',
          faviconUrl: res.data.faviconUrl ?? '',
          primaryColor: res.data.primaryColor,
          secondaryColor: res.data.secondaryColor,
          accentColor: res.data.accentColor,
          defaultFont: res.data.defaultFont,
          phone: String(this.contactRaw['phone'] ?? ''),
          email: String(this.contactRaw['email'] ?? ''),
          address: String(this.contactRaw['address'] ?? ''),
          facebook: String(this.socialRaw['facebook'] ?? ''),
          instagram: String(this.socialRaw['instagram'] ?? ''),
          linkedin: String(this.socialRaw['linkedin'] ?? ''),
          copyrightText: String(this.footerRaw['copyrightText'] ?? ''),
          metaTitle: String(this.seoRaw['metaTitle'] ?? ''),
          metaKeywords: String(this.seoRaw['metaKeywords'] ?? ''),
          metaDescription: String(this.seoRaw['metaDescription'] ?? '')
        });
        this.loaded.set(true);
      }
    });
  }

  onMediaPicked(media: MediaDto): void {
    if (!this.existingModel) return;
    if (this.pickerTarget === 'logo') {
      this.settingsForm.controls.logoUrl.setValue(media.publicUrl);
      this.existingModel.logoMediaId = media.id;
    } else if (this.pickerTarget === 'favicon') {
      this.settingsForm.controls.faviconUrl.setValue(media.publicUrl);
      this.existingModel.faviconMediaId = media.id;
    }
    this.pickerTarget = null;
  }

  save(): void {
    if (!this.existingModel || this.saving()) return;
    this.submitted.set(true);
    this.error.set(null);
    this.notice.set(null);

    if (this.settingsForm.invalid) {
      markFormTreeTouched(this.settingsForm);
      this.error.set('Please fix the highlighted validation errors before saving.');
      focusFirstInvalidControl(this.elRef.nativeElement);
      return;
    }

    const v = this.settingsForm.getRawValue();
    const payload: Partial<GlobalSettingDto> = {
      ...this.existingModel,
      websiteName: v.websiteName.trim(),
      tagline: v.tagline.trim() || undefined,
      topAnnouncementText: v.topAnnouncementText.trim() || undefined,
      logoUrl: v.logoUrl.trim() || undefined,
      faviconUrl: v.faviconUrl.trim() || undefined,
      primaryColor: v.primaryColor.trim(),
      secondaryColor: v.secondaryColor.trim(),
      accentColor: v.accentColor.trim(),
      defaultFont: v.defaultFont.trim(),
      contactInfoJson: JSON.stringify({ ...this.contactRaw, phone: v.phone.trim(), email: v.email.trim(), address: v.address.trim() }),
      socialLinksJson: JSON.stringify({ ...this.socialRaw, facebook: v.facebook.trim(), instagram: v.instagram.trim(), linkedin: v.linkedin.trim() }),
      footerSettingsJson: JSON.stringify({ ...this.footerRaw, copyrightText: v.copyrightText.trim() }),
      defaultSeoJson: JSON.stringify({ ...this.seoRaw, metaTitle: v.metaTitle.trim(), metaKeywords: v.metaKeywords.trim(), metaDescription: v.metaDescription.trim() })
    };

    this.saving.set(true);
    this.api.updateGlobalSettings(payload).subscribe({
      next: (res) => {
        this.saving.set(false);
        if (res.success) {
          this.existingModel = res.data;
          this.notice.set('Global settings saved and public cache invalidated.');
        }
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(extractBackendErrors(err, 'Failed to save global settings.'));
      }
    });
  }

  private tryParse(json?: string): Record<string, any> {
    if (!json) return {};
    try { return JSON.parse(json); } catch { return {}; }
  }
}
