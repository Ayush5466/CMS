import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AdminPageBuilderComponent } from './admin-page-builder.component';
import { CmsApiService } from '../../core/services/cms-api.service';

describe('AdminPageBuilderComponent', () => {
  let apiSpy: jasmine.SpyObj<CmsApiService>;

  beforeEach(async () => {
    apiSpy = jasmine.createSpyObj<CmsApiService>('CmsApiService', [
      'getPageById',
      'getSectionTypes',
      'getTemplates',
      'saveDraft',
      'publishPage'
    ]);

    apiSpy.getPageById.and.returnValue(
      of({
        success: true,
        message: 'OK',
        statusCode: 200,
        timestamp: new Date().toISOString(),
        errors: [],
        data: {
          id: 'page-1',
          pageName: 'Home',
          slug: 'home',
          pageTitle: 'Home Page',
          status: 'Draft',
          isPublished: false,
          currentVersionNumber: 1,
          sectionCount: 1,
          isActive: true,
          showHeader: true,
          showFooter: true,
          createdAt: new Date().toISOString(),
          sections: [
            {
              id: 'sec-1',
              pageId: 'page-1',
              sectionType: 'hero',
              sectionName: 'Hero Banner',
              sectionOrder: 1,
              sectionContentJson: JSON.stringify({ heading: 'Initial Heading', subheading: 'Sub' }),
              sectionStyleJson: '{}',
              animationJson: '{}',
              responsiveJson: '{}',
              isVisible: true,
              isActive: true,
              createdAt: new Date().toISOString()
            }
          ]
        }
      })
    );
    apiSpy.getSectionTypes.and.returnValue(of({ success: true, message: '', statusCode: 200, timestamp: '', errors: [], data: [] }));
    apiSpy.getTemplates.and.returnValue(of({ success: true, message: '', statusCode: 200, timestamp: '', errors: [], data: [] }));

    await TestBed.configureTestingModule({
      imports: [AdminPageBuilderComponent],
      providers: [
        provideRouter([]),
        { provide: CmsApiService, useValue: apiSpy },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: 'page-1' }) } } }
      ]
    }).compileComponents();
  });

  it('should update live preview immediately when section content changes, support undo, and switch viewports', () => {
    const fixture: ComponentFixture<AdminPageBuilderComponent> = TestBed.createComponent(AdminPageBuilderComponent);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Initial Heading');

    comp.contentForm.controls.heading.setValue('Updated Live Heading');
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Updated Live Heading');
    expect(comp.canUndo()).toBeTrue();

    comp.undo();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Initial Heading');

    comp.viewport.set('mobile');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('.vp-mobile')).not.toBeNull();
  });

  it('should enforce conditional section validation and block saveDraft API call when invalid', () => {
    const fixture: ComponentFixture<AdminPageBuilderComponent> = TestBed.createComponent(AdminPageBuilderComponent);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    // Whitespace-only heading must fail Hero heading validation
    comp.contentForm.controls.heading.setValue('   ');
    comp.saveDraft();
    fixture.detectChanges();

    expect(apiSpy.saveDraft).not.toHaveBeenCalled();
    expect(comp.error()).toContain('Hero Banner');

    // Valid heading + button text without buttonLink must fail conditional button URL validation
    comp.contentForm.controls.heading.setValue('Valid Hero Heading');
    comp.contentForm.controls.buttonText.setValue('Talk to Us');
    comp.contentForm.controls.buttonLink.setValue('');
    comp.saveDraft();
    fixture.detectChanges();

    expect(apiSpy.saveDraft).not.toHaveBeenCalled();
    expect(comp.contentForm.controls.buttonLink.invalid).toBeTrue();

    // Image background type requires backgroundImageUrl
    comp.contentForm.controls.buttonLink.setValue('/contactus');
    comp.designForm.controls.backgroundType.setValue('image');
    comp.designForm.controls.backgroundImageUrl.setValue('');
    comp.saveDraft();
    fixture.detectChanges();

    expect(apiSpy.saveDraft).not.toHaveBeenCalled();
    expect(comp.designForm.controls.backgroundImageUrl.invalid).toBeTrue();
  });
});
