import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  PreviewViewport,
  SectionAnimationConfig,
  SectionResponsiveConfig,
  SectionStyleConfig
} from '../core/models/cms.models';

@Component({
  selector: 'app-cms-footer-section',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="cms-sec-inner footer-cta" [style.max-width]="style().maxWidth || '1280px'">
      <div class="brand">{{ content()['brandName'] || 'BHARAT NXT WAVE' }}</div>
      <p>{{ content()['tagline'] || 'Empowering startups and MSMEs across India.' }}</p>
      <div class="meta">
        @if (content()['phone']) { <span>📞 {{ content()['phone'] }}</span> }
        @if (content()['email']) { <span>✉ {{ content()['email'] }}</span> }
      </div>
      @if (content()['copyright']) { <small>{{ content()['copyright'] }}</small> }
    </div>
  `,
  styles: [`
    .cms-sec-inner { margin: 0 auto; width: 100%; }
    .footer-cta { text-align: center; display: flex; flex-direction: column; gap: 12px; align-items: center; }
    .brand { font-size: 1.6rem; font-weight: 800; letter-spacing: 0.08em; }
    p { max-width: 680px; margin: 0; opacity: 0.88; }
    .meta { display: flex; flex-wrap: wrap; gap: 20px; font-size: 0.92rem; opacity: 0.9; }
    small { opacity: 0.72; }
  `]
})
export class FooterSectionComponent {
  content = input<Record<string, any>>({});
  style = input<SectionStyleConfig>({});
  animation = input<SectionAnimationConfig>({});
  responsive = input<SectionResponsiveConfig>({});
  viewport = input<PreviewViewport>('desktop');
}
