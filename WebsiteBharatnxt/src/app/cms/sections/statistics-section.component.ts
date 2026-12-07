import { Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  PreviewViewport,
  SectionAnimationConfig,
  SectionResponsiveConfig,
  SectionStyleConfig
} from '../core/models/cms.models';
import { resolveGridColumns } from '../core/utils/section-style.util';

@Component({
  selector: 'app-cms-statistics-section',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="cms-sec-inner" [style.max-width]="style().maxWidth || '1280px'">
      <div class="sec-head">
        <h2 [style.color]="style().headingColor">{{ content()['heading'] || 'Our Impact' }}</h2>
        @if (content()['subheading']) { <p class="sec-sub">{{ content()['subheading'] }}</p> }
      </div>

      <div class="stats-grid" [style.grid-template-columns]="'repeat(' + cols() + ', minmax(0, 1fr))'">
        @for (item of items(); track item.label) {
          <div class="stat-box">
            <div class="stat-val" [style.color]="item.accentColor || '#ff9933'">{{ item.value }}</div>
            <div class="stat-lbl">{{ item.label }}</div>
            @if (item.subLabel) { <div class="stat-sub">{{ item.subLabel }}</div> }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .cms-sec-inner { margin: 0 auto; width: 100%; }
    .sec-head { text-align: center; margin-bottom: 36px; }
    .sec-head h2 { font-size: clamp(1.45rem, 3vw, 2.2rem); font-weight: 700; margin: 0 0 10px; overflow-wrap: break-word; }
    .sec-sub { opacity: 0.85; max-width: 680px; margin: 0 auto; }
    .stats-grid { display: grid; gap: 20px; }
    .stat-box {
      min-width: 0; overflow-wrap: break-word;
      background: rgba(255, 255, 255, 0.1); backdrop-filter: blur(8px);
      border: 1px solid rgba(255, 255, 255, 0.16); border-radius: 16px;
      padding: 26px 18px; text-align: center;
    }
    .stat-val { font-size: 2.3rem; font-weight: 800; line-height: 1.1; margin-bottom: 8px; }
    .stat-lbl { font-weight: 600; font-size: 1rem; }
    .stat-sub { font-size: 0.8rem; opacity: 0.78; margin-top: 4px; }
    @media (max-width: 480px) {
      .sec-head { margin-bottom: 24px; }
      .stats-grid { gap: 14px; }
      .stat-box { padding: 20px 14px; }
      .stat-val { font-size: 1.95rem; }
    }
  `]
})
export class StatisticsSectionComponent {
  content = input<Record<string, any>>({});
  style = input<SectionStyleConfig>({});
  animation = input<SectionAnimationConfig>({});
  responsive = input<SectionResponsiveConfig>({});
  viewport = input<PreviewViewport>('desktop');

  items = computed(() => Array.isArray(this.content()['items']) ? this.content()['items'] : []);
  cols = computed(() => resolveGridColumns(this.responsive(), this.viewport(), 3));
}
