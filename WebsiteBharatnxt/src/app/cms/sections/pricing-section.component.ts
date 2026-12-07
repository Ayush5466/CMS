import { Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  PreviewViewport,
  SectionAnimationConfig,
  SectionResponsiveConfig,
  SectionStyleConfig
} from '../core/models/cms.models';
import { resolveGridColumns } from '../core/utils/section-style.util';

@Component({
  selector: 'app-cms-pricing-section',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="cms-sec-inner" [style.max-width]="style().maxWidth || '1280px'">
      <div class="sec-head">
        @if (content()['tag']) { <span class="sec-tag">{{ content()['tag'] }}</span> }
        <h2 [style.color]="style().headingColor">{{ content()['heading'] || 'Pricing Plans' }}</h2>
        @if (content()['subheading']) { <p class="sec-sub">{{ content()['subheading'] }}</p> }
      </div>

      <div class="pricing-grid" [style.grid-template-columns]="'repeat(' + cols() + ', minmax(0, 1fr))'">
        @for (plan of plans(); track plan.name) {
          <div class="plan-card" [class.highlighted]="plan.highlighted">
            @if (plan.badge) { <span class="plan-badge">{{ plan.badge }}</span> }
            <h3>{{ plan.name }}</h3>
            <div class="price-row">
              <strong>{{ plan.price }}</strong>
              @if (plan.period) { <span>/ {{ plan.period }}</span> }
            </div>
            <ul>
              @for (feat of (plan.features || []); track feat) {
                <li>✓ {{ feat }}</li>
              }
            </ul>
            <a class="plan-btn" [routerLink]="plan.ctaLink || '/contactus'">{{ plan.ctaText || 'Get Started' }}</a>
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
    .sec-head h2 { font-size: clamp(1.75rem, 3vw, 2.35rem); font-weight: 700; margin: 0 0 10px; }
    .sec-sub { opacity: 0.8; max-width: 640px; margin: 0 auto; }
    .pricing-grid { display: grid; gap: 22px; align-items: stretch; }
    .plan-card {
      min-width: 0; overflow-wrap: break-word;
      position: relative; background: #fff; color: #1e293b; border-radius: 18px; padding: 28px;
      border: 1px solid #e2e8f0; box-shadow: 0 10px 26px rgba(15, 23, 42, 0.06);
      display: flex; flex-direction: column; gap: 16px;
    }
    .plan-card.highlighted { border: 2px solid #3a1c91; box-shadow: 0 18px 40px rgba(58, 28, 145, 0.15); }
    .plan-badge {
      position: absolute; top: -12px; right: 20px; background: #ff9933; color: #fff;
      font-size: 0.75rem; font-weight: 700; padding: 4px 12px; border-radius: 999px;
    }
    .plan-card h3 { margin: 0; font-size: 1.2rem; color: #0f172a; }
    .price-row strong { font-size: 2rem; color: #3a1c91; }
    .price-row span { color: #64748b; font-size: 0.9rem; }
    ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 10px; flex: 1; }
    li { font-size: 0.92rem; color: #334155; }
    .plan-btn {
      display: block; text-align: center; padding: 12px; border-radius: 10px;
      background: #3a1c91; color: #fff; font-weight: 600; text-decoration: none;
    }
  `]
})
export class PricingSectionComponent {
  content = input<Record<string, any>>({});
  style = input<SectionStyleConfig>({});
  animation = input<SectionAnimationConfig>({});
  responsive = input<SectionResponsiveConfig>({});
  viewport = input<PreviewViewport>('desktop');

  plans = computed(() => Array.isArray(this.content()['plans']) ? this.content()['plans'] : []);
  cols = computed(() => resolveGridColumns(this.responsive(), this.viewport(), 3));
}
