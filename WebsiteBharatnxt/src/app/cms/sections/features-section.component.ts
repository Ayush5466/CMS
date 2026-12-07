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
  selector: 'app-cms-features-section',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="cms-sec-inner" [style.max-width]="style().maxWidth || '1280px'">
      <div class="sec-head">
        @if (content()['tag']) { <span class="sec-tag">{{ content()['tag'] }}</span> }
        <h2 [style.color]="style().headingColor">{{ content()['heading'] || 'Why Choose Us' }}</h2>
        @if (content()['subheading']) { <p class="sec-sub">{{ content()['subheading'] }}</p> }
      </div>

      <div class="features-grid" [style.grid-template-columns]="'repeat(' + cols() + ', minmax(0, 1fr))'">
        @for (item of items(); track item.title; let idx = $index) {
          <div class="feature-card">
            <div class="feature-icon">{{ idx + 1 }}</div>
            <div>
              <h3>{{ item.title }}</h3>
              <p>{{ item.description }}</p>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .cms-sec-inner { margin: 0 auto; width: 100%; }
    .sec-head { text-align: center; margin-bottom: 36px; }
    .sec-tag {
      display: inline-block; padding: 5px 14px; border-radius: 999px;
      background: rgba(58, 28, 145, 0.1); color: #3a1c91; font-weight: 600; font-size: 0.85rem; margin-bottom: 10px;
    }
    .sec-head h2 { font-size: clamp(1.5rem, 3vw, 2.35rem); font-weight: 700; margin: 0 0 10px; overflow-wrap: break-word; }
    .sec-sub { opacity: 0.8; max-width: 640px; margin: 0 auto; }
    .features-grid { display: grid; gap: 20px; }
    .feature-card {
      min-width: 0; overflow-wrap: break-word;
      display: flex; gap: 16px; align-items: flex-start; padding: 22px; border-radius: 16px;
      background: rgba(255, 255, 255, 0.92); color: #1e293b; border: 1px solid rgba(58, 28, 145, 0.1);
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.05);
    }
    .feature-card > div { min-width: 0; }
    .feature-icon {
      flex-shrink: 0; width: 42px; height: 42px; border-radius: 12px;
      background: linear-gradient(135deg, #3a1c91, #ff9933); color: #fff;
      display: grid; place-items: center; font-weight: 700;
    }
    .feature-card h3 { margin: 0 0 6px; font-size: 1.1rem; font-weight: 700; color: #0f172a; }
    .feature-card p { margin: 0; color: #475569; font-size: 0.93rem; line-height: 1.55; }
    @media (max-width: 480px) {
      .sec-head { margin-bottom: 24px; }
      .features-grid { gap: 14px; }
      .feature-card { padding: 18px 16px; gap: 14px; }
    }
  `]
})
export class FeaturesSectionComponent {
  content = input<Record<string, any>>({});
  style = input<SectionStyleConfig>({});
  animation = input<SectionAnimationConfig>({});
  responsive = input<SectionResponsiveConfig>({});
  viewport = input<PreviewViewport>('desktop');

  items = computed(() => Array.isArray(this.content()['items']) ? this.content()['items'] : []);
  cols = computed(() => resolveGridColumns(this.responsive(), this.viewport(), 2));
}
