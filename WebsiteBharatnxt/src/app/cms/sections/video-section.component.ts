import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  PreviewViewport,
  SectionAnimationConfig,
  SectionResponsiveConfig,
  SectionStyleConfig
} from '../core/models/cms.models';

@Component({
  selector: 'app-cms-video-section',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="cms-sec-inner" [style.max-width]="style().maxWidth || '1100px'">
      <div class="sec-head">
        @if (content()['tag']) { <span class="sec-tag">{{ content()['tag'] }}</span> }
        <h2 [style.color]="style().headingColor">{{ content()['heading'] || 'Featured Video' }}</h2>
        @if (content()['subheading']) { <p class="sec-sub">{{ content()['subheading'] }}</p> }
      </div>

      @if (content()['videoUrl']) {
        <div class="video-frame">
          <video
            [src]="content()['videoUrl']"
            [poster]="content()['posterUrl'] || ''"
            [autoplay]="!!content()['autoplay']"
            [muted]="content()['muted'] !== false"
            [loop]="!!content()['loop']"
            [controls]="content()['controls'] !== false"
            playsinline>
          </video>
        </div>
      } @else {
        <div class="video-empty">No video URL configured yet.</div>
      }
    </div>
  `,
  styles: [`
    .cms-sec-inner { margin: 0 auto; width: 100%; }
    .sec-head { text-align: center; margin-bottom: 28px; }
    .sec-tag {
      display: inline-block; padding: 5px 14px; border-radius: 999px;
      background: rgba(58, 28, 145, 0.1); color: #3a1c91; font-weight: 600; font-size: 0.85rem; margin-bottom: 10px;
    }
    .sec-head h2 { font-size: clamp(1.75rem, 3vw, 2.35rem); font-weight: 700; margin: 0 0 10px; }
    .sec-sub { opacity: 0.8; max-width: 640px; margin: 0 auto; }
    .video-frame { border-radius: 20px; overflow: hidden; box-shadow: 0 24px 48px rgba(15, 23, 42, 0.18); background: #000; }
    video { width: 100%; height: auto; aspect-ratio: 16 / 9; max-height: 520px; display: block; object-fit: cover; }
    .video-empty { padding: 48px; text-align: center; border: 2px dashed #cbd5e1; border-radius: 16px; color: #64748b; }
  `]
})
export class VideoSectionComponent {
  content = input<Record<string, any>>({});
  style = input<SectionStyleConfig>({});
  animation = input<SectionAnimationConfig>({});
  responsive = input<SectionResponsiveConfig>({});
  viewport = input<PreviewViewport>('desktop');
}
