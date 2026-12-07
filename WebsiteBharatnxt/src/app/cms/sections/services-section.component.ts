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
  selector: 'app-cms-services-section',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="cms-sec-inner" [style.max-width]="style().maxWidth || '1280px'">
      <div class="sec-head">
        @if (content()['tag']) { <span class="sec-tag">{{ content()['tag'] }}</span> }
        <h2 [style.color]="style().headingColor">{{ content()['heading'] || 'Our Services' }}</h2>
        @if (content()['subheading']) { <p class="sec-sub">{{ content()['subheading'] }}</p> }
      </div>

      <div class="cards-grid" [style.grid-template-columns]="'repeat(' + cols() + ', minmax(0, 1fr))'">
        @for (item of items(); track item.title) {
          <article class="service-card">
            @if (item.imageUrl) {
              <img [src]="item.imageUrl" [alt]="item.title" class="card-img" />
            }
            <div class="card-body">
              <h3>{{ item.title }}</h3>
              <p>{{ item.description }}</p>
              @if (item.link) {
                <a class="card-link" [routerLink]="item.link">Learn More →</a>
              }
            </div>
          </article>
        }
      </div>
    </div>
  `,
  styles: [`
    .cms-sec-inner { margin: 0 auto; width: 100%; }
    .sec-head { text-align: center; margin-bottom: 40px; }
    .sec-tag {
      display: inline-block; padding: 5px 14px; border-radius: 999px;
      background: rgba(255, 153, 51, 0.14); color: #e67300; font-weight: 600; font-size: 0.85rem; margin-bottom: 10px;
    }
    .sec-head h2 { font-size: clamp(1.5rem, 3vw, 2.4rem); font-weight: 700; margin: 0 0 10px; overflow-wrap: break-word; }
    .sec-sub { opacity: 0.8; max-width: 640px; margin: 0 auto; }
    .cards-grid { display: grid; gap: 24px; }
    .service-card {
      min-width: 0; overflow-wrap: break-word; display: flex; flex-direction: column;
      background: #fff; border-radius: 16px; overflow: hidden; color: #1e293b;
      border: 1px solid rgba(15, 23, 42, 0.08); box-shadow: 0 10px 28px rgba(15, 23, 42, 0.06);
      transition: transform 0.25s ease, box-shadow 0.25s ease;
    }
    .service-card:hover { transform: translateY(-6px); box-shadow: 0 16px 36px rgba(58, 28, 145, 0.12); }
    .card-img { display: block; width: 100%; aspect-ratio: 16 / 10; height: auto; max-height: 210px; object-fit: cover; }
    .card-body { padding: 22px; flex: 1; display: flex; flex-direction: column; }
    .card-body h3 { margin: 0 0 8px; font-size: 1.15rem; font-weight: 700; color: #0f172a; }
    .card-body p { margin: 0 0 14px; color: #475569; font-size: 0.94rem; line-height: 1.6; }
    .card-link {
      color: #3a1c91; font-weight: 600; text-decoration: none; font-size: 0.92rem;
      display: inline-flex; align-items: center; min-height: 40px; margin-top: auto;
    }
    @media (max-width: 480px) {
      .sec-head { margin-bottom: 26px; }
      .cards-grid { gap: 18px; }
      .card-body { padding: 18px; }
    }
  `]
})
export class ServicesSectionComponent {
  content = input<Record<string, any>>({});
  style = input<SectionStyleConfig>({});
  animation = input<SectionAnimationConfig>({});
  responsive = input<SectionResponsiveConfig>({});
  viewport = input<PreviewViewport>('desktop');

  items = computed(() => Array.isArray(this.content()['items']) ? this.content()['items'] : []);
  cols = computed(() => resolveGridColumns(this.responsive(), this.viewport(), 3));
}
