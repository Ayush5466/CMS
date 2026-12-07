import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { GlobalSettingDto, MenuDto } from '../models/cms.models';
import { CmsApiService } from './cms-api.service';

@Injectable({ providedIn: 'root' })
export class CmsPublicStateService {
  private readonly api = inject(CmsApiService);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);

  private readonly _settings = signal<GlobalSettingDto | null>(null);
  private readonly _menus = signal<MenuDto[]>([]);
  private readonly _loaded = signal(false);

  readonly settings = this._settings.asReadonly();
  readonly menus = this._menus.asReadonly();
  readonly loaded = this._loaded.asReadonly();

  readonly headerMenu = computed(() =>
    this._menus().find((m) => m.location === 'Header' || m.code === 'main-header') ?? null
  );

  readonly footerMenu = computed(() =>
    this._menus().find((m) => m.location === 'Footer' || m.code === 'main-footer') ?? null
  );

  loadBootstrap(): void {
    if (this._loaded()) return;
    this.api.getPublicBootstrap().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.applySiteConfig(res.data.globalSettings, res.data.menus);
          this._loaded.set(true);
        }
      },
      error: () => {
        // Keep defaults gracefully if API is starting up
      }
    });
  }

  applySiteConfig(settings?: GlobalSettingDto | null, menus?: MenuDto[]): void {
    if (settings) {
      this._settings.set(settings);
      const root = this.doc?.documentElement;
      if (root) {
        root.style.setProperty('--cms-primary', settings.primaryColor || '#3a1c91');
        root.style.setProperty('--cms-secondary', settings.secondaryColor || '#ff9933');
        root.style.setProperty('--cms-accent', settings.accentColor || '#138808');
        root.style.setProperty('--cms-font', settings.defaultFont || 'Poppins, sans-serif');
      }
      if (settings.faviconUrl) {
        const link = this.doc?.querySelector("link[rel*='icon']") as HTMLLinkElement | null;
        if (link) link.href = settings.faviconUrl;
      }
    }
    if (menus) {
      this._menus.set(menus);
    }
  }

  applySeo(seo: { metaTitle?: string; metaDescription?: string; metaKeywords?: string }, fallbackTitle: string): void {
    this.title.setTitle(seo.metaTitle || fallbackTitle || 'Bharat NXT Wave');
    if (seo.metaDescription) {
      this.meta.updateTag({ name: 'description', content: seo.metaDescription });
    }
    if (seo.metaKeywords) {
      this.meta.updateTag({ name: 'keywords', content: seo.metaKeywords });
    }
  }
}
