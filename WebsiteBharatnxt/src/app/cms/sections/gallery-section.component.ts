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
  selector: 'app-cms-gallery-section',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="cms-sec-inner" [style.max-width]="style().maxWidth || '1280px'">
      <div class="sec-head">
        @if (content()['tag']) { <span class="sec-tag">{{ content()['tag'] }}</span> }
        <h2 [style.color]="style().headingColor">{{ content()['heading'] || 'Image Gallery' }}</h2>
        @if (content()['subheading']) { <p class="sec-sub">{{ content()['subheading'] }}</p> }
      </div>

      <div class="gallery-grid" [style.grid-template-columns]="'repeat(' + cols() + ', minmax(0, 1fr))'">
        @for (img of images(); track img.url) {
          <figure class="gallery-item" [ngClass]="'hover-' + (content()['hoverEffect'] || 'zoom')">
            <img
              [src]="img.url"
              [alt]="img.alt || img.caption || 'Gallery image'"
              [style.aspect-ratio]="content()['aspectRatio'] || '16 / 10'" />
            @if (img.caption) {
              <figcaption>{{ img.caption }}</figcaption>
            }
          </figure>
        }
      </div>
    </div>
  `,
  styles: [`
    .cms-sec-inner { margin: 0 auto; width: 100%; }
    .sec-head { text-align: center; margin-bottom: 36px; }
    .sec-tag {
      display: inline-block; padding: 5px 14px; border-radius: 999px;
      background: rgba(255, 153, 51, 0.14); color: #e67300; font-weight: 600; font-size: 0.85rem; margin-bottom: 10px;
    }
    .sec-head h2 { font-size: clamp(1.75rem, 3vw, 2.35rem); font-weight: 700; margin: 0 0 10px; }
    .sec-sub { opacity: 0.8; max-width: 640px; margin: 0 auto; }
    .gallery-grid { display: grid; gap: 18px; }
    .gallery-item {
      min-width: 0; margin: 0; border-radius: 14px; overflow: hidden; background: #fff;
      box-shadow: 0 8px 22px rgba(15, 23, 42, 0.08);
    }
    .gallery-item img { width: 100%; aspect-ratio: 16 / 10; height: auto; max-height: 240px; object-fit: cover; display: block; transition: transform 0.35s ease, filter 0.35s ease; }
    .gallery-item.hover-zoom:hover img { transform: scale(1.05); }
    .gallery-item.hover-lift { transition: transform 0.25s ease, box-shadow 0.25s ease; }
    .gallery-item.hover-lift:hover { transform: translateY(-6px); box-shadow: 0 16px 32px rgba(15, 23, 42, 0.14); }
    .gallery-item.hover-grayscale img { filter: grayscale(70%); }
    .gallery-item.hover-grayscale:hover img { filter: grayscale(0%); }
    .gallery-item.hover-none:hover img { transform: none; }
    .gallery-item figcaption { padding: 12px 16px; font-size: 0.9rem; font-weight: 500; color: #334155; }
  `]
})
export class GallerySectionComponent {
  content = input<Record<string, any>>({});
  style = input<SectionStyleConfig>({});
  animation = input<SectionAnimationConfig>({});
  responsive = input<SectionResponsiveConfig>({});
  viewport = input<PreviewViewport>('desktop');

  images = computed(() => Array.isArray(this.content()['images']) ? this.content()['images'] : []);
  cols = computed(() => resolveGridColumns(this.responsive(), this.viewport(), 4));
}
