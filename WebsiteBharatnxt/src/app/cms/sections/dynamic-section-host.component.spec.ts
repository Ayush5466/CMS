import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DynamicSectionHostComponent } from './dynamic-section-host.component';
import { PublicSectionDto } from '../core/models/cms.models';

describe('DynamicSectionHostComponent', () => {
  let fixture: ComponentFixture<DynamicSectionHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DynamicSectionHostComponent],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(DynamicSectionHostComponent);
  });

  it('should dynamically render hero section and sanitize script tags', () => {
    const heroSection: PublicSectionDto = {
      id: 'sec-1',
      sectionType: 'hero',
      sectionName: 'Hero Banner',
      sectionOrder: 1,
      sectionContentJson: JSON.stringify({
        heading: 'Dynamic Hero Heading',
        richText: '<p>Trusted CMS</p><script>alert(1)</script>'
      }),
      sectionStyleJson: JSON.stringify({
        backgroundType: 'solid',
        backgroundColor: '#050816',
        textColor: '#ffffff'
      }),
      animationJson: JSON.stringify({ entranceAnimation: 'fade-up', durationMs: 500 }),
      responsiveJson: JSON.stringify({
        desktop: { hidden: false },
        mobile: { hidden: false }
      })
    };

    fixture.componentRef.setInput('section', heroSection);
    fixture.componentRef.setInput('viewport', 'desktop');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Dynamic Hero Heading');
    expect(el.innerHTML).not.toContain('<script>');
  });

  it('should hide section in preview mode when hidden for mobile viewport', () => {
    const faqSection: PublicSectionDto = {
      id: 'sec-2',
      sectionType: 'faq',
      sectionName: 'FAQ',
      sectionOrder: 2,
      sectionContentJson: JSON.stringify({ heading: 'Hidden On Mobile', items: [] }),
      sectionStyleJson: '{}',
      animationJson: '{}',
      responsiveJson: JSON.stringify({ mobile: { hidden: true } })
    };

    fixture.componentRef.setInput('section', faqSection);
    fixture.componentRef.setInput('viewport', 'mobile');
    fixture.componentRef.setInput('previewMode', true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.cms-section-shell')).toBeNull();
  });
});
