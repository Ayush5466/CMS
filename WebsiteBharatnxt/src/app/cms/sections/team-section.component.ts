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
  selector: 'app-cms-team-section',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="cms-sec-inner" [style.max-width]="style().maxWidth || '1280px'">
      <div class="sec-head">
        @if (content()['tag']) { <span class="sec-tag">{{ content()['tag'] }}</span> }
        <h2 [style.color]="style().headingColor">{{ content()['heading'] || 'Meet Our Team' }}</h2>
        @if (content()['subheading']) { <p class="sec-sub">{{ content()['subheading'] }}</p> }
      </div>

      <div class="team-grid" [style.grid-template-columns]="'repeat(' + cols() + ', minmax(0, 1fr))'">
        @for (member of members(); track member.name) {
          <article class="team-card">
            @if (member.photoUrl) {
              <img [src]="member.photoUrl" [alt]="member.name" />
            }
            <div class="team-info">
              <h3>{{ member.name }}</h3>
              <span class="role">{{ member.role }}</span>
              @if (member.bio) { <p>{{ member.bio }}</p> }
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
    .sec-head h2 { font-size: clamp(1.75rem, 3vw, 2.35rem); font-weight: 700; margin: 0 0 10px; }
    .sec-sub { opacity: 0.8; max-width: 640px; margin: 0 auto; }
    .team-grid { display: grid; gap: 22px; }
    .team-card {
      min-width: 0; overflow-wrap: break-word;
      background: #fff; color: #1e293b; border-radius: 16px; overflow: hidden;
      box-shadow: 0 10px 26px rgba(15, 23, 42, 0.08); text-align: center;
    }
    .team-card img { display: block; width: 100%; aspect-ratio: 4 / 3; height: auto; max-height: 260px; object-fit: cover; object-position: top; }
    .team-info { padding: 18px; }
    .team-info h3 { margin: 0 0 4px; font-size: 1.1rem; font-weight: 700; color: #0f172a; }
    .role { display: block; color: #ff9933; font-weight: 600; font-size: 0.86rem; margin-bottom: 8px; }
    .team-info p { margin: 0; font-size: 0.88rem; color: #475569; line-height: 1.5; }
  `]
})
export class TeamSectionComponent {
  content = input<Record<string, any>>({});
  style = input<SectionStyleConfig>({});
  animation = input<SectionAnimationConfig>({});
  responsive = input<SectionResponsiveConfig>({});
  viewport = input<PreviewViewport>('desktop');

  members = computed(() => Array.isArray(this.content()['members']) ? this.content()['members'] : []);
  cols = computed(() => resolveGridColumns(this.responsive(), this.viewport(), 4));
}
