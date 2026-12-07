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
  selector: 'app-cms-custom-content-section',
  standalone: true,
  imports: [CommonModule, RouterModule, SafeHtmlPipe],
  template: `
    <div class="cms-sec-inner custom-grid" [class.no-img]="!content()['imageUrl']" [style.max-width]="style().maxWidth || '1200px'">
      <div class="custom-copy">
        @if (content()['tag']) { <span class="sec-tag">{{ content()['tag'] }}</span> }
        @if (content()['heading']) { <h2 [style.color]="style().headingColor">{{ content()['heading'] }}</h2> }
        @if (content()['subheading']) { <p class="sec-sub">{{ content()['subheading'] }}</p> }
        @if (content()['richText']) {
          <div class="rich-body" [innerHTML]="content()['richText'] | safeHtml"></div>
        }
        @if (content()['buttonText']) {
          <a class="cta-btn" [routerLink]="content()['buttonLink'] || '/'">{{ content()['buttonText'] }} →</a>
        }
      </div>

      @if (content()['imageUrl']) {
        <div class="custom-media">
          <img [src]="content()['imageUrl']" [alt]="content()['heading'] || 'Content media'" />
        </div>
      }
    </div>
  `,
  styles: [`
    .cms-sec-inner { margin: 0 auto; width: 100%; }
    .custom-grid { display: grid; grid-template-columns: 1.15fr 1fr; gap: 36px; align-items: center; }
    .custom-copy, .custom-media { min-width: 0; overflow-wrap: break-word; }
    .custom-grid.no-img { grid-template-columns: 1fr; }
    .sec-tag {
      display: inline-block; padding: 5px 14px; border-radius: 999px;
      background: rgba(255, 153, 51, 0.14); color: #e67300; font-weight: 600; font-size: 0.85rem; margin-bottom: 10px;
    }
    h2 { font-size: clamp(1.5rem, 3vw, 2.25rem); font-weight: 700; margin: 0 0 10px; }
    .sec-sub { font-size: 1.05rem; opacity: 0.85; margin: 0 0 14px; }
    .rich-body { line-height: 1.75; margin-bottom: 20px; }
    .cta-btn {
      display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 11px 22px; border-radius: 10px;
      background: #3a1c91; color: #fff; text-decoration: none; font-weight: 600;
    }
    .custom-media img { display: block; width: 100%; height: auto; aspect-ratio: 16 / 10; max-height: 380px; object-fit: cover; border-radius: 16px; }
    @media (max-width: 900px) { .custom-grid { grid-template-columns: 1fr; gap: 24px; } }
  `]
})
export class CustomContentSectionComponent {
  content = input<Record<string, any>>({});
  style = input<SectionStyleConfig>({});
  animation = input<SectionAnimationConfig>({});
  responsive = input<SectionResponsiveConfig>({});
  viewport = input<PreviewViewport>('desktop');
}
