import {
  PreviewViewport,
  SectionAnimationConfig,
  SectionResponsiveConfig,
  SectionStyleConfig
} from '../models/cms.models';

export function safeParseJson<T extends Record<string, any>>(json: string | null | undefined, fallback: T): T {
  if (!json) return { ...fallback };
  try {
    const parsed = JSON.parse(json);
    return parsed && typeof parsed === 'object' ? { ...fallback, ...parsed } : { ...fallback };
  } catch {
    return { ...fallback };
  }
}

export function buildSectionWrapperStyles(
  style: SectionStyleConfig,
  responsive: SectionResponsiveConfig,
  viewport?: PreviewViewport
): Record<string, string> {
  const styles: Record<string, string> = {};

  if (style.backgroundType === 'gradient') {
    const angle = style.gradientAngle ?? 135;
    const from = style.gradientFrom || '#050816';
    const to = style.gradientTo || '#3a1c91';
    styles['background'] = `linear-gradient(${angle}deg, ${from} 0%, ${to} 100%)`;
  } else if (style.backgroundType === 'image' && style.backgroundImageUrl) {
    styles['backgroundImage'] = `url("${style.backgroundImageUrl}")`;
    styles['backgroundSize'] = 'cover';
    styles['backgroundPosition'] = 'center';
  } else if (style.backgroundColor) {
    styles['backgroundColor'] = style.backgroundColor;
  }

  if (style.fontFamily) styles['fontFamily'] = style.fontFamily;
  if (style.textColor) styles['color'] = style.textColor;
  if (style.borderRadius) styles['borderRadius'] = style.borderRadius;
  if (style.boxShadow && style.boxShadow !== 'none') styles['boxShadow'] = style.boxShadow;
  if (style.minHeight && style.minHeight !== 'auto') styles['minHeight'] = style.minHeight;
  if (style.marginTop) styles['marginTop'] = style.marginTop;
  if (style.marginBottom) styles['marginBottom'] = style.marginBottom;
  if (style.textAlign) styles['textAlign'] = style.textAlign;

  const scale =
    viewport === 'mobile'
      ? (responsive.mobile?.paddingScale ?? 0.7)
      : viewport === 'tablet'
        ? (responsive.tablet?.paddingScale ?? 0.85)
        : (responsive.desktop?.paddingScale ?? 1);

  const fontScale =
    viewport === 'mobile'
      ? (responsive.mobile?.fontSizeScale ?? 0.9)
      : viewport === 'tablet'
        ? (responsive.tablet?.fontSizeScale ?? 0.95)
        : (responsive.desktop?.fontSizeScale ?? 1);

  styles['boxSizing'] = 'border-box';
  styles['paddingTop'] = scaleCssPx(style.paddingTop || '64px', scale);
  styles['paddingBottom'] = scaleCssPx(style.paddingBottom || '64px', scale);
  styles['paddingLeft'] = scaleCssPx(style.paddingLeft || '24px', scale);
  styles['paddingRight'] = scaleCssPx(style.paddingRight || '24px', scale);

  const baseFontPx = parseFloat(style.fontSize || '16') || 16;
  styles['fontSize'] = `${Math.round(baseFontPx * fontScale * 10) / 10}px`;

  if (style.headingColor) styles['--sec-heading-color'] = style.headingColor;
  if (style.textColor) styles['--sec-text-color'] = style.textColor;

  return styles;
}

export function buildSectionAnimationStyles(anim: SectionAnimationConfig): Record<string, string> {
  return {
    '--cms-anim-duration': `${anim.durationMs ?? 700}ms`,
    '--cms-anim-delay': `${anim.delayMs ?? 0}ms`
  };
}

export function isHiddenForViewport(responsive: SectionResponsiveConfig, viewport?: PreviewViewport): boolean {
  if (!viewport) return false;
  if (viewport === 'desktop') return !!responsive.desktop?.hidden;
  if (viewport === 'tablet') return !!responsive.tablet?.hidden;
  return !!responsive.mobile?.hidden;
}

export function resolveGridColumns(responsive: SectionResponsiveConfig, viewport?: PreviewViewport, defaultDesktop = 3): number {
  if (viewport === 'mobile') return responsive.mobile?.columns ?? 1;
  if (viewport === 'tablet') return responsive.tablet?.columns ?? 2;
  return responsive.desktop?.columns ?? defaultDesktop;
}

function scaleCssPx(val: string, scale: number): string {
  const match = /^(\d+(?:\.\d+)?)px$/i.exec(val.trim());
  if (!match) return val;
  return `${Math.round(parseFloat(match[1]) * scale)}px`;
}
