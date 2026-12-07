import { Component, input } from '@angular/core';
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
  selector: 'app-cms-about-section',
  standalone: true,
  imports: [CommonModule, RouterModule, SafeHtmlPipe],
  template: `
    <div class="cms-sec-inner about-grid" [class.mobile-stack]="viewport() === 'mobile'" [style.max-width]="style().maxWidth || '1280px'">
      <div class="about-media">
        @if (content()['videoUrl']) {
          <video class="about-video" [src]="content()['videoUrl']" [poster]="content()['imageUrl'] || ''" autoplay muted loop playsinline controls></video>
        } @else if (content()['imageUrl']) {
          <img class="about-img" [src]="content()['imageUrl']" [alt]="content()['heading'] || 'About us'" />
        }
      </div>

      <div class="about-copy">
        @if (content()['tag']) {
          <span class="about-tag">{{ content()['tag'] }}</span>
        }
        <h2 class="about-heading" [style.color]="style().headingColor">{{ content()['heading'] || 'About Our Company' }}</h2>
        @if (content()['subheading']) {
          <p class="about-sub">{{ content()['subheading'] }}</p>
        }
        @if (content()['richText']) {
          <div class="about-rich" [innerHTML]="content()['richText'] | safeHtml"></div>
        }
        @if (content()['buttonText']) {
          <a class="about-btn" [routerLink]="content()['buttonLink'] || '/aboutus'">
            {{ content()['buttonText'] }} →
          </a>
        }
      </div>
    </div>
  `,
  styles: [`
    .cms-sec-inner { margin: 0 auto; width: 100%; }
    .about-grid { display: grid; grid-template-columns: 1fr 1.1fr; gap: 48px; align-items: center; }
    .about-media, .about-copy { min-width: 0; }
    .about-grid.mobile-stack { grid-template-columns: 1fr; gap: 28px; }
    .about-video, .about-img {
      width: 100%; height: auto; aspect-ratio: 16 / 10; border-radius: 18px;
      box-shadow: 0 20px 44px rgba(15, 23, 42, 0.14);
      max-height: 420px; object-fit: cover; display: block;
    }
    .about-tag {
      display: inline-block; padding: 5px 14px; border-radius: 999px;
      background: rgba(58, 28, 145, 0.1); color: #3a1c91; font-weight: 600; font-size: 0.85rem; margin-bottom: 12px;
    }
    .about-heading { font-size: clamp(1.5rem, 3vw, 2.4rem); font-weight: 700; margin: 0 0 12px; line-height: 1.25; overflow-wrap: break-word; }
    .about-sub { font-size: 1.05rem; font-weight: 500; opacity: 0.85; margin: 0 0 14px; }
    .about-rich { line-height: 1.75; opacity: 0.9; margin-bottom: 22px; overflow-wrap: break-word; }
    .about-btn {
      display: inline-flex; align-items: center; justify-content: center; min-height: 46px; gap: 8px; padding: 12px 24px;
      border-radius: 10px; background: #3a1c91; color: #fff; font-weight: 600; text-decoration: none;
    }
    @media (max-width: 900px) {
      .about-grid { grid-template-columns: 1fr; gap: 28px; }
    }
    @media (max-width: 480px) {
      .about-copy { text-align: center; }
      .about-btn { width: 100%; }
    }
  `]
})
export class AboutSectionComponent {
  content = input<Record<string, any>>({});
  style = input<SectionStyleConfig>({});
  animation = input<SectionAnimationConfig>({});
  responsive = input<SectionResponsiveConfig>({});
  viewport = input<PreviewViewport>('desktop');
}
