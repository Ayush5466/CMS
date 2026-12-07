import { Component, HostListener, OnDestroy, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Subscription, switchMap } from 'rxjs';
import { PreviewViewport, PublicPageResponseDto } from '../../core/models/cms.models';
import { CmsApiService } from '../../core/services/cms-api.service';
import { CmsPublicStateService } from '../../core/services/cms-public-state.service';
import { DynamicSectionHostComponent } from '../../sections/dynamic-section-host.component';

@Component({
  selector: 'app-dynamic-page',
  standalone: true,
  imports: [CommonModule, RouterModule, DynamicSectionHostComponent],
  template: `
    @if (loading()) {
      <div class="cms-page-loading">
        <div class="spinner"></div>
        <p>Loading page...</p>
      </div>
    } @else if (errorMessage()) {
      <div class="cms-page-error">
        <h1>Page Not Found</h1>
        <p>{{ errorMessage() }}</p>
        <div class="err-actions">
          <a routerLink="/" class="btn-home">Back to Home</a>
          <a routerLink="/admin" class="btn-admin">Open CMS Admin</a>
        </div>
      </div>
    } @else if (page()) {
      <div class="cms-public-page">
        @for (section of page()!.sections; track section.id) {
          <app-dynamic-section-host [section]="section" [viewport]="viewport()" />
        }
      </div>
    }
  `,
  styles: [`
    .cms-page-loading, .cms-page-error {
      min-height: 60vh; display: flex; flex-direction: column; align-items: center;
      justify-content: center; gap: 14px; padding: 48px 24px; text-align: center;
    }
    .spinner {
      width: 44px; height: 44px; border: 4px solid #e2e8f0; border-top-color: #3a1c91;
      border-radius: 50%; animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .cms-page-error h1 { font-size: 2rem; color: #0f172a; margin: 0; }
    .cms-page-error p { color: #475569; max-width: 520px; }
    .err-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 8px; }
    .btn-home { padding: 10px 20px; border-radius: 10px; background: #3a1c91; color: #fff; text-decoration: none; font-weight: 600; }
    .btn-admin { padding: 10px 20px; border-radius: 10px; border: 1px solid #cbd5e1; color: #0f172a; text-decoration: none; font-weight: 600; }
    .cms-public-page { width: 100%; display: flex; flex-direction: column; }
  `]
})
export class DynamicPageComponent implements OnInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(CmsApiService);
  private readonly publicState = inject(CmsPublicStateService);

  page = signal<PublicPageResponseDto | null>(null);
  loading = signal(true);
  errorMessage = signal<string | null>(null);
  viewport = signal<PreviewViewport>('desktop');
  private sub?: Subscription;

  @HostListener('window:resize')
  onResize(): void {
    this.updateViewport();
  }

  private updateViewport(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const width = window.innerWidth;
    if (width < 768) {
      this.viewport.set('mobile');
    } else if (width < 1024) {
      this.viewport.set('tablet');
    } else {
      this.viewport.set('desktop');
    }
  }

  ngOnInit(): void {
    this.updateViewport();
    this.sub = this.route.paramMap
      .pipe(
        switchMap((params) => {
          this.loading.set(true);
          this.errorMessage.set(null);
          const slugFromParam = params.get('slug');
          const slugFromData = this.route.snapshot.data['slug'] as string | undefined;
          const slug = slugFromParam || slugFromData || 'home';
          return this.api.getPublicPage(slug);
        })
      )
      .subscribe({
        next: (res) => {
          this.loading.set(false);
          if (res.success && res.data) {
            this.page.set(res.data);
            this.publicState.applySiteConfig(res.data.globalSettings, res.data.menus);
            this.publicState.applySeo(res.data.seo, res.data.pageTitle);
          } else {
            this.errorMessage.set(res.message || 'This page is not published.');
          }
        },
        error: (err) => {
          this.loading.set(false);
          this.page.set(null);
          this.errorMessage.set(err?.error?.message || 'The requested CMS page could not be loaded or is not published yet.');
        }
      });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}
