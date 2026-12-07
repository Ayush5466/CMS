import { InputSignal } from '@angular/core';
import {
  PreviewViewport,
  SectionAnimationConfig,
  SectionResponsiveConfig,
  SectionStyleConfig
} from '../core/models/cms.models';

export interface CmsSectionComponentInputs {
  content: InputSignal<Record<string, any>>;
  style: InputSignal<SectionStyleConfig>;
  animation: InputSignal<SectionAnimationConfig>;
  responsive: InputSignal<SectionResponsiveConfig>;
  viewport: InputSignal<PreviewViewport>;
}
