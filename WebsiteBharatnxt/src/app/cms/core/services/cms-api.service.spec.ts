import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { CmsApiService } from './cms-api.service';

describe('CmsApiService', () => {
  let service: CmsApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(CmsApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should call public page endpoint with normalized slug', () => {
    service.getPublicPage('home').subscribe((res) => {
      expect(res.success).toBeTrue();
      expect(res.data.slug).toBe('home');
    });

    const req = httpMock.expectOne('/api/cms/public/pages/home');
    expect(req.request.method).toBe('GET');
    req.flush({
      success: true,
      message: 'OK',
      statusCode: 200,
      timestamp: new Date().toISOString(),
      errors: [],
      data: {
        id: '1',
        pageName: 'Home',
        slug: 'home',
        pageTitle: 'Home',
        seo: {},
        showHeader: true,
        showFooter: true,
        sections: [],
        menus: []
      }
    });
  });

  it('should call check-slug endpoint', () => {
    service.checkSlug('my-page').subscribe((res) => {
      expect(res.data.isAvailable).toBeTrue();
    });

    const req = httpMock.expectOne('/api/cms/pages/check-slug?slug=my-page');
    expect(req.request.method).toBe('GET');
    req.flush({
      success: true,
      message: 'OK',
      statusCode: 200,
      timestamp: new Date().toISOString(),
      errors: [],
      data: { slug: 'my-page', normalizedSlug: 'my-page', isAvailable: true }
    });
  });
});
