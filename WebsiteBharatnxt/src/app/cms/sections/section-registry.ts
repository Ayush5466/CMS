import { Type } from '@angular/core';
import { AboutSectionComponent } from './about-section.component';
import { ContactSectionComponent } from './contact-section.component';
import { CustomContentSectionComponent } from './custom-content-section.component';
import { FaqSectionComponent } from './faq-section.component';
import { FeaturesSectionComponent } from './features-section.component';
import { FooterSectionComponent } from './footer-section.component';
import { GallerySectionComponent } from './gallery-section.component';
import { HeaderSectionComponent } from './header-section.component';
import { HeroSectionComponent } from './hero-section.component';
import { PricingSectionComponent } from './pricing-section.component';
import { ServicesSectionComponent } from './services-section.component';
import { StatisticsSectionComponent } from './statistics-section.component';
import { TeamSectionComponent } from './team-section.component';
import { TestimonialsSectionComponent } from './testimonials-section.component';
import { VideoSectionComponent } from './video-section.component';

export const SECTION_COMPONENT_REGISTRY: Record<string, Type<any>> = {
  header: HeaderSectionComponent,
  hero: HeroSectionComponent,
  about: AboutSectionComponent,
  services: ServicesSectionComponent,
  features: FeaturesSectionComponent,
  gallery: GallerySectionComponent,
  video: VideoSectionComponent,
  testimonials: TestimonialsSectionComponent,
  statistics: StatisticsSectionComponent,
  team: TeamSectionComponent,
  pricing: PricingSectionComponent,
  faq: FaqSectionComponent,
  contact: ContactSectionComponent,
  footer: FooterSectionComponent,
  custom: CustomContentSectionComponent
};

export function resolveSectionComponent(sectionType: string): Type<any> {
  const key = (sectionType || 'custom').trim().toLowerCase();
  return SECTION_COMPONENT_REGISTRY[key] ?? CustomContentSectionComponent;
}
