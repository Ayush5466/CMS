import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { DynamicPageComponent } from './dynamic-page.component';
import { CmsApiService } from '../../core/services/cms-api.service';

describe('DynamicPageComponent', () => {
  it('should load published page from API by route slug and render sections in order', async () => {
    const apiSpy = jasmine.createSpyObj<CmsApiService>('CmsApiService', ['getPublicPage']);
    apiSpy.getPublicPage.and.returnValue(
      of({
        success: true,
        message: 'OK',
        statusCode: 200,
        timestamp: new Date().toISOString(),
        errors: [],
        data: {
          id: 'p1',
          pageName: 'Custom Services',
          slug: 'custom-services',
          pageTitle: 'Custom Services',
          seo: { metaTitle: 'Custom Services SEO' },
          showHeader: true,
          showFooter: true,
          menus: [],
          sections: [
            {
              id: 's1',
              sectionType: 'statistics',
              sectionName: 'Stats',
              sectionOrder: 1,
              sectionContentJson: JSON.stringify({ heading: 'Live Stats Heading', items: [{ value: '99%', label: 'Success' }] }),
              sectionStyleJson: '{}',
              animationJson: '{}',
              responsiveJson: '{}'
            }
          ]
        }
      })
    );

    await TestBed.configureTestingModule({
      imports: [DynamicPageComponent],
      providers: [
        provideRouter([]),
        { provide: CmsApiService, useValue: apiSpy },
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ slug: 'custom-services' })),
            snapshot: { data: {} }
          }
        }
      ]
    }).compileComponents();

    const fixture: ComponentFixture<DynamicPageComponent> = TestBed.createComponent(DynamicPageComponent);
    fixture.detectChanges();

    expect(apiSpy.getPublicPage).toHaveBeenCalledWith('custom-services');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Live Stats Heading');
  });
});
