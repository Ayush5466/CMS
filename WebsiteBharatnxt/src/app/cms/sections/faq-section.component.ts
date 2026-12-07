import { Component, computed, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  PreviewViewport,
  SectionAnimationConfig,
  SectionResponsiveConfig,
  SectionStyleConfig
} from '../core/models/cms.models';

@Component({
  selector: 'app-cms-faq-section',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="cms-sec-inner" [style.max-width]="style().maxWidth || '900px'">
      <div class="sec-head">
        @if (content()['tag']) { <span class="sec-tag">{{ content()['tag'] }}</span> }
        <h2 [style.color]="style().headingColor">{{ content()['heading'] || 'Frequently Asked Questions' }}</h2>
        @if (content()['subheading']) { <p class="sec-sub">{{ content()['subheading'] }}</p> }
      </div>

      <div class="faq-list">
        @for (item of items(); track item.question; let i = $index) {
          <div class="faq-item" [class.open]="openIndex() === i">
            <button type="button" class="faq-q" (click)="toggle(i)">
              <span>{{ item.question }}</span>
              <span class="chevron">{{ openIndex() === i ? '−' : '+' }}</span>
            </button>
            @if (openIndex() === i) {
              <div class="faq-a">{{ item.answer }}</div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .cms-sec-inner { margin: 0 auto; width: 100%; }
    .sec-head { text-align: center; margin-bottom: 32px; }
    .sec-tag {
      display: inline-block; padding: 5px 14px; border-radius: 999px;
      background: rgba(58, 28, 145, 0.1); color: #3a1c91; font-weight: 600; font-size: 0.85rem; margin-bottom: 10px;
    }
    .sec-head h2 { font-size: clamp(1.5rem, 3vw, 2.3rem); font-weight: 700; margin: 0 0 10px; overflow-wrap: break-word; }
    .sec-sub { opacity: 0.8; margin: 0 auto; }
    .faq-list { display: flex; flex-direction: column; gap: 12px; }
    .faq-item {
      min-width: 0; overflow-wrap: break-word;
      background: #fff; color: #1e293b; border: 1px solid #e2e8f0; border-radius: 14px; overflow: hidden;
    }
    .faq-q {
      width: 100%; min-height: 48px; background: transparent; border: none; padding: 18px 22px; text-align: left;
      font-size: 1rem; font-weight: 600; color: #0f172a; display: flex; justify-content: space-between;
      align-items: center; gap: 12px; cursor: pointer; line-height: 1.4;
    }
    .chevron { flex-shrink: 0; font-size: 1.35rem; color: #3a1c91; font-weight: 700; }
    .faq-a { padding: 0 22px 18px; color: #475569; line-height: 1.65; font-size: 0.95rem; }
    @media (max-width: 480px) {
      .sec-head { margin-bottom: 24px; }
      .faq-q { padding: 14px 16px; font-size: 0.94rem; }
      .faq-a { padding: 0 16px 14px; font-size: 0.88rem; }
    }
  `]
})
export class FaqSectionComponent {
  content = input<Record<string, any>>({});
  style = input<SectionStyleConfig>({});
  animation = input<SectionAnimationConfig>({});
  responsive = input<SectionResponsiveConfig>({});
  viewport = input<PreviewViewport>('desktop');

  openIndex = signal<number | null>(0);
  items = computed(() => Array.isArray(this.content()['items']) ? this.content()['items'] : []);

  toggle(index: number): void {
    this.openIndex.set(this.openIndex() === index ? null : index);
  }
}
