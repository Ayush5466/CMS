import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  PreviewViewport,
  SectionAnimationConfig,
  SectionResponsiveConfig,
  SectionStyleConfig
} from '../core/models/cms.models';

@Component({
  selector: 'app-cms-header-section',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="cms-sec-inner" [style.max-width]="style().maxWidth || '1280px'">
      <div class="header-banner-card">
        @if (content()['badgeText']) {
          <span class="cms-badge">{{ content()['badgeText'] }}</span>
        }
        <h1 class="cms-h1" [style.color]="style().headingColor">{{ content()['heading'] || 'Header Banner' }}</h1>
        @if (content()['subheading']) {
          <p class="cms-lead">{{ content()['subheading'] }}</p>
        }
        @if (content()['ctaText']) {
          <div class="cms-actions">
            <a class="cms-btn cms-btn-primary" [routerLink]="content()['ctaLink'] || '/contactus'">
              {{ content()['ctaText'] }} →
            </a>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .cms-sec-inner { margin: 0 auto; width: 100%; }
    .header-banner-card { display: flex; flex-direction: column; gap: 14px; align-items: flex-start; }
    .cms-badge {
      display: inline-block; padding: 6px 14px; border-radius: 999px;
      background: rgba(255, 153, 51, 0.16); color: #ff9933; font-weight: 600; font-size: 0.85rem;
    }
    .cms-h1 { font-size: clamp(2rem, 4vw, 3.2rem); font-weight: 700; line-height: 1.15; margin: 0; }
    .cms-lead { font-size: 1.1rem; opacity: 0.88; max-width: 720px; margin: 0; }
    .cms-btn {
      display: inline-flex; align-items: center; gap: 8px; padding: 12px 24px;
      border-radius: 10px; font-weight: 600; text-decoration: none; transition: transform 0.2s ease;
    }
    .cms-btn-primary { background: #ff9933; color: #fff; }
    .cms-btn:hover { transform: translateY(-2px); }
  `]
})
export class HeaderSectionComponent {
  content = input<Record<string, any>>({});
  style = input<SectionStyleConfig>({});
  animation = input<SectionAnimationConfig>({});
  responsive = input<SectionResponsiveConfig>({});
  viewport = input<PreviewViewport>('desktop');
}
