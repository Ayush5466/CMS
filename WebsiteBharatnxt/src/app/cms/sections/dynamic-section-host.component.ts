import { Component, computed, input } from '@angular/core';
import { CommonModule, NgComponentOutlet } from '@angular/common';
import {
  PreviewViewport,
  PublicSectionDto,
  SectionAnimationConfig,
  SectionDto,
  SectionResponsiveConfig,
  SectionStyleConfig
} from '../core/models/cms.models';
import {
  buildSectionAnimationStyles,
  buildSectionWrapperStyles,
  isHiddenForViewport,
  safeParseJson
} from '../core/utils/section-style.util';
import { resolveSectionComponent } from './section-registry';

@Component({
  selector: 'app-dynamic-section-host',
  standalone: true,
  imports: [CommonModule, NgComponentOutlet],
  template: `
    @if (!isHidden()) {
      <section
        class="cms-section-shell"
        [ngClass]="animationClasses()"
        [ngStyle]="combinedStyles()">
        @if (styleConfig().backgroundType === 'video' && styleConfig().backgroundVideoUrl) {
          <video class="bg-video-layer" [src]="styleConfig().backgroundVideoUrl" autoplay muted loop playsinline></video>
        }

        @if ((styleConfig().overlayOpacity ?? 0) > 0 && (styleConfig().backgroundType === 'image' || styleConfig().backgroundType === 'video')) {
          <div
            class="bg-overlay-layer"
            [style.background-color]="styleConfig().overlayColor || '#050816'"
            [style.opacity]="styleConfig().overlayOpacity">
          </div>
        }

        <div class="cms-section-content-layer">
          <ng-container
            *ngComponentOutlet="componentType(); inputs: componentInputs()">
          </ng-container>
        </div>
      </section>
    }
  `,
  styles: [`
    .cms-section-shell {
      position: relative;
      overflow: hidden;
      width: 100%;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }
    .bg-video-layer {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      z-index: 0;
      pointer-events: none;
    }
    .bg-overlay-layer {
      position: absolute;
      inset: 0;
      z-index: 1;
      pointer-events: none;
    }
    .cms-section-content-layer {
      position: relative;
      z-index: 2;
      width: 100%;
    }
    .anim-fade-up { animation: cmsFadeUp var(--cms-anim-duration, 700ms) ease var(--cms-anim-delay, 0ms) both; }
    .anim-fade-down { animation: cmsFadeDown var(--cms-anim-duration, 700ms) ease var(--cms-anim-delay, 0ms) both; }
    .anim-fade-left { animation: cmsFadeLeft var(--cms-anim-duration, 700ms) ease var(--cms-anim-delay, 0ms) both; }
    .anim-fade-right { animation: cmsFadeRight var(--cms-anim-duration, 700ms) ease var(--cms-anim-delay, 0ms) both; }
    .anim-zoom-in { animation: cmsZoomIn var(--cms-anim-duration, 700ms) ease var(--cms-anim-delay, 0ms) both; }
    .anim-slide-up { animation: cmsSlideUp var(--cms-anim-duration, 700ms) ease var(--cms-anim-delay, 0ms) both; }

    .hover-lift:hover { transform: translateY(-4px); }
    .hover-scale:hover { transform: scale(1.01); }
    .hover-glow:hover { box-shadow: 0 0 36px rgba(58, 28, 145, 0.28) !important; }

    @keyframes cmsFadeUp {
      from { opacity: 0; transform: translateY(24px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes cmsFadeDown {
      from { opacity: 0; transform: translateY(-24px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes cmsFadeLeft {
      from { opacity: 0; transform: translateX(24px); }
      to { opacity: 1; transform: translateX(0); }
    }
    @keyframes cmsFadeRight {
      from { opacity: 0; transform: translateX(-24px); }
      to { opacity: 1; transform: translateX(0); }
    }
    @keyframes cmsZoomIn {
      from { opacity: 0; transform: scale(0.94); }
      to { opacity: 1; transform: scale(1); }
    }
    @keyframes cmsSlideUp {
      from { opacity: 0; transform: translateY(36px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class DynamicSectionHostComponent {
  section = input.required<PublicSectionDto | SectionDto>();
  viewport = input<PreviewViewport>('desktop');
  previewMode = input<boolean>(false);

  contentConfig = computed(() => safeParseJson<Record<string, any>>(this.section().sectionContentJson, {}));
  styleConfig = computed(() => safeParseJson<SectionStyleConfig>(this.section().sectionStyleJson, {}));
  animationConfig = computed(() => safeParseJson<SectionAnimationConfig>(this.section().animationJson, {}));
  responsiveConfig = computed(() => safeParseJson<SectionResponsiveConfig>(this.section().responsiveJson, {}));

  isHidden = computed(() => {
    const s = this.section() as SectionDto;
    if (s.isVisible === false && !this.previewMode()) return true;
    return isHiddenForViewport(this.responsiveConfig(), this.viewport());
  });

  componentType = computed(() => resolveSectionComponent(this.section().sectionType));

  componentInputs = computed(() => ({
    content: this.contentConfig(),
    style: this.styleConfig(),
    animation: this.animationConfig(),
    responsive: this.responsiveConfig(),
    viewport: this.viewport()
  }));

  combinedStyles = computed(() => ({
    ...buildSectionWrapperStyles(this.styleConfig(), this.responsiveConfig(), this.viewport()),
    ...buildSectionAnimationStyles(this.animationConfig())
  }));

  animationClasses = computed(() => {
    const anim = this.animationConfig();
    const classes: string[] = [];
    if (anim.entranceAnimation && anim.entranceAnimation !== 'none') {
      classes.push(`anim-${anim.entranceAnimation}`);
    }
    if (anim.hoverAnimation && anim.hoverAnimation !== 'none') {
      classes.push(`hover-${anim.hoverAnimation}`);
    }
    return classes;
  });
}
