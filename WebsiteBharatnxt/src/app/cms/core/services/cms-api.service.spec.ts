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

  it('should fetch, create, and update section templates via section-templates endpoints', () => {
    service.getTemplateById('tpl-1').subscribe((res) => {
      expect(res.data.id).toBe('tpl-1');
    });
    const getReq = httpMock.expectOne('/api/cms/section-templates/tpl-1');
    expect(getReq.request.method).toBe('GET');
    getReq.flush({ success: true, message: 'OK', statusCode: 200, timestamp: '', errors: [], data: { id: 'tpl-1' } });

    const payload = {
      sectionTypeKey: 'hero',
      name: 'Hero V1',
      category: 'Hero',
      contentJson: '{}',
      styleJson: '{}',
      animationJson: '{}',
      responsiveJson: '{}',
      isActive: true
    };
    service.createTemplate(payload).subscribe();
    const postReq = httpMock.expectOne('/api/cms/section-templates');
    expect(postReq.request.method).toBe('POST');
    postReq.flush({ success: true, message: 'Created', statusCode: 201, timestamp: '', errors: [], data: { id: 'tpl-2' } });

    service.updateTemplate('tpl-1', payload).subscribe();
    const putReq = httpMock.expectOne('/api/cms/section-templates/tpl-1');
    expect(putReq.request.method).toBe('PUT');
    putReq.flush({ success: true, message: 'Updated', statusCode: 200, timestamp: '', errors: [], data: { id: 'tpl-1' } });
  });
});
