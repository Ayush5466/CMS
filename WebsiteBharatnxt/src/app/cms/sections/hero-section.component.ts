import { Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  PreviewViewport,
  SectionAnimationConfig,
  SectionResponsiveConfig,
  SectionStyleConfig
} from '../core/models/cms.models';
import { SafeHtmlPipe } from '../core/pipes/safe-html.pipe';

@Component({
  selector: 'app-cms-hero-section',
  standalone: true,
  imports: [CommonModule, RouterModule, SafeHtmlPipe],
  template: `
    <div class="cms-sec-inner hero-grid" [class.mobile-stack]="viewport() === 'mobile'" [style.max-width]="style().maxWidth || '1280px'">
      <div class="hero-copy">
        @if (content()['badgeText']) {
          <div class="hero-badge">🚀 {{ content()['badgeText'] }}</div>
        }
        <h1 class="hero-title" [style.color]="style().headingColor || '#ffffff'">
          @if (content()['highlightWord']) {
            <span class="highlight">{{ content()['highlightWord'] }}</span>
          }
          {{ remainingHeading() }}
        </h1>
        @if (content()['subheading']) {
          <p class="hero-sub">{{ content()['subheading'] }}</p>
        }
        @if (content()['richText']) {
          <div class="hero-rich" [innerHTML]="content()['richText'] | safeHtml"></div>
        }
        <div class="hero-actions">
          @if (content()['primaryButtonText']) {
            <a class="btn-primary" [routerLink]="content()['primaryButtonLink'] || '/contactus'">
              {{ content()['primaryButtonText'] }} →
            </a>
          }
          @if (content()['secondaryButtonText']) {
            <a class="btn-secondary" [routerLink]="content()['secondaryButtonLink'] || '/aboutus'">
              {{ content()['secondaryButtonText'] }}
            </a>
          }
        </div>
        @if (highlights().length) {
          <div class="hero-stats">
            @for (stat of highlights(); track stat.label) {
              <div class="stat-pill">
                <strong>{{ stat.value }}</strong>
                <span>{{ stat.label }}</span>
              </div>
            }
          </div>
        }
      </div>

      @if (content()['imageUrl']) {
        <div class="hero-media">
          <div class="media-glow"></div>
          <img [src]="content()['imageUrl']" [alt]="content()['heading'] || 'Hero visual'" class="hero-img" />
        </div>
      }
    </div>
  `,
  styles: [`
    .cms-sec-inner { margin: 0 auto; width: 100%; }
    .hero-grid {
      display: grid; grid-template-columns: 1.2fr 1fr; gap: 40px; align-items: center;
    }
    .hero-copy, .hero-media { min-width: 0; }
    .hero-grid.mobile-stack { grid-template-columns: 1fr; text-align: center; gap: 28px; }
    .hero-grid.mobile-stack .hero-actions, .hero-grid.mobile-stack .hero-stats { justify-content: center; }
    .hero-badge {
      display: inline-block; max-width: 100%; padding: 8px 16px; border-radius: 999px;
      background: rgba(255, 153, 51, 0.18); border: 1px solid rgba(255, 153, 51, 0.4);
      color: #ffb86c; font-weight: 600; font-size: 0.875rem; line-height: 1.4; margin-bottom: 18px;
    }
    .hero-title {
      font-size: clamp(1.85rem, 4.5vw, 3.6rem); font-weight: 800; line-height: 1.15;
      margin: 0 0 16px; overflow-wrap: break-word;
    }
    .hero-title .highlight { color: #ff9933; }
    .hero-sub { font-size: 1.125rem; line-height: 1.65; opacity: 0.9; margin: 0 0 14px; }
    .hero-rich { opacity: 0.85; font-size: 0.98rem; margin-bottom: 24px; }
    .hero-actions { display: flex; flex-wrap: wrap; gap: 14px; margin-bottom: 28px; }
    .btn-primary {
      display: inline-flex; align-items: center; justify-content: center; min-height: 46px;
      background: linear-gradient(135deg, #ff9933, #f4513b); color: #fff; padding: 13px 26px;
      border-radius: 10px; font-weight: 600; text-decoration: none; box-shadow: 0 10px 24px rgba(255, 153, 51, 0.28);
      transition: transform 0.2s ease;
    }
    .btn-secondary {
      display: inline-flex; align-items: center; justify-content: center; min-height: 46px;
      background: rgba(255, 255, 255, 0.12); color: inherit; border: 1px solid rgba(255, 255, 255, 0.28);
      padding: 13px 24px; border-radius: 10px; font-weight: 600; text-decoration: none;
      transition: background 0.2s ease;
    }
    .btn-primary:hover { transform: translateY(-2px); }
    .btn-secondary:hover { background: rgba(255, 255, 255, 0.2); }
    .hero-stats { display: flex; flex-wrap: wrap; gap: 14px; }
    .stat-pill {
      background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.14);
      padding: 12px 18px; border-radius: 12px; display: flex; flex-direction: column; min-width: 0;
    }
    .stat-pill strong { font-size: 1.35rem; color: #ff9933; }
    .stat-pill span { font-size: 0.8rem; opacity: 0.85; }
    .hero-media { position: relative; display: flex; justify-content: center; }
    .media-glow {
      position: absolute; inset: 10%; background: radial-gradient(circle, rgba(255, 153, 51, 0.3), transparent 70%);
      filter: blur(40px); z-index: 0;
    }
    .hero-img { position: relative; z-index: 1; width: auto; max-width: 100%; height: auto; max-height: 440px; object-fit: contain; border-radius: 16px; }
    @media (max-width: 900px) {
      .hero-grid { grid-template-columns: 1fr; text-align: center; gap: 30px; }
      .hero-actions, .hero-stats { justify-content: center; }
    }
    @media (max-width: 480px) {
      .hero-badge { font-size: 0.8rem; padding: 7px 14px; }
      .hero-sub { font-size: 1rem; }
      .hero-actions { flex-direction: column; align-items: stretch; gap: 12px; }
      .btn-primary, .btn-secondary { width: 100%; }
      .hero-stats { gap: 10px; }
      .stat-pill { flex: 1 1 95px; padding: 10px 12px; align-items: center; }
      .stat-pill strong { font-size: 1.15rem; }
      .hero-img { max-height: 300px; }
    }
  `]
})
export class HeroSectionComponent {
  content = input<Record<string, any>>({});
  style = input<SectionStyleConfig>({});
  animation = input<SectionAnimationConfig>({});
  responsive = input<SectionResponsiveConfig>({});
  viewport = input<PreviewViewport>('desktop');

  highlights = computed(() => Array.isArray(this.content()['highlights']) ? this.content()['highlights'] : []);

  remainingHeading = computed(() => {
    const heading = String(this.content()['heading'] || 'Business Setup Made Easy');
    const highlight = String(this.content()['highlightWord'] || '');
    if (!highlight) return heading;
    return heading.replace(highlight, '').trim();
  });
}
