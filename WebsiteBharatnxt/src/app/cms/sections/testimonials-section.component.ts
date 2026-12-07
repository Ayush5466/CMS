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
  selector: 'app-cms-testimonials-section',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="cms-sec-inner" [style.max-width]="style().maxWidth || '1280px'">
      <div class="sec-head">
        @if (content()['tag']) { <span class="sec-tag">{{ content()['tag'] }}</span> }
        <h2 [style.color]="style().headingColor">{{ content()['heading'] || 'What People Say' }}</h2>
        @if (content()['subheading']) { <p class="sec-sub">{{ content()['subheading'] }}</p> }
      </div>

      <div class="test-grid" [style.grid-template-columns]="'repeat(' + cols() + ', minmax(0, 1fr))'">
        @for (item of items(); track item.author) {
          <article class="test-card">
            <div class="stars">★★★★★</div>
            <p class="quote">“{{ item.quote }}”</p>
            <div class="author-row">
              @if (item.avatarUrl) {
                <img [src]="item.avatarUrl" [alt]="item.author" class="avatar" />
              }
              <div>
                <strong>{{ item.author }}</strong>
                @if (item.role) { <span>{{ item.role }}</span> }
              </div>
            </div>
          </article>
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
    .test-grid { display: grid; gap: 22px; }
    .test-card {
      min-width: 0; overflow-wrap: break-word;
      background: #fff; color: #1e293b; border-radius: 18px; padding: 26px;
      box-shadow: 0 12px 28px rgba(58, 28, 145, 0.08); border: 1px solid rgba(58, 28, 145, 0.08);
      display: flex; flex-direction: column; justify-content: space-between; gap: 16px;
    }
    .stars { color: #f59e0b; letter-spacing: 2px; font-size: 1rem; }
    .quote { margin: 0; font-size: 0.96rem; line-height: 1.68; color: #334155; }
    .author-row { display: flex; align-items: center; gap: 12px; padding-top: 12px; border-top: 1px solid #f1f5f9; min-width: 0; }
    .author-row > div { min-width: 0; }
    .avatar { width: 44px; height: 44px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
    .author-row strong { display: block; color: #0f172a; font-size: 0.96rem; }
    .author-row span { font-size: 0.82rem; color: #64748b; }
    @media (max-width: 480px) {
      .sec-head { margin-bottom: 24px; }
      .test-grid { gap: 16px; }
      .test-card { padding: 20px 18px; }
    }
  `]
})
export class TestimonialsSectionComponent {
  content = input<Record<string, any>>({});
  style = input<SectionStyleConfig>({});
  animation = input<SectionAnimationConfig>({});
  responsive = input<SectionResponsiveConfig>({});
  viewport = input<PreviewViewport>('desktop');

  items = computed(() => Array.isArray(this.content()['items']) ? this.content()['items'] : []);
  cols = computed(() => resolveGridColumns(this.responsive(), this.viewport(), 3));
}
