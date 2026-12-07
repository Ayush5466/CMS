import { Component, AfterViewInit, ElementRef, PLATFORM_ID, computed, inject, viewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CmsPublicStateService } from '../cms/core/services/cms-public-state.service';
import { safeParseJson } from '../cms/core/utils/section-style.util';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
})
export class FooterComponent implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly publicState = inject(CmsPublicStateService);
  readonly footerWrapper = viewChild<ElementRef<HTMLElement>>('footerWrapper');

  readonly settings = this.publicState.settings;
  readonly footerMenu = this.publicState.footerMenu;
  readonly contactInfo = computed(() =>
    safeParseJson<{ phone?: string; email?: string; address?: string }>(this.settings()?.contactInfoJson, {})
  );
  readonly footerConfig = computed(() =>
    safeParseJson<{ copyrightText?: string; tagline?: string; officeImage?: string }>(this.settings()?.footerSettingsJson, {})
  );
  readonly socialLinks = computed(() =>
    safeParseJson<{ facebook?: string; instagram?: string; linkedin?: string }>(this.settings()?.socialLinksJson, {})
  );

  ngAfterViewInit() {
    if (!isPlatformBrowser(this.platformId)) return;
    const element = this.footerWrapper()?.nativeElement;

    if (element) {
      if (typeof IntersectionObserver === 'undefined') {
        element.classList.add('reveal-active');
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              element.classList.add('reveal-active');
              observer.unobserve(element);
            }
          });
        },
        {
          threshold: 0.02,
          rootMargin: '0px 0px 80px 0px'
        }
      );

      observer.observe(element);
    }
  }
}