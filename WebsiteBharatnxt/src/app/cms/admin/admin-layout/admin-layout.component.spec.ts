import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AdminLayoutComponent } from './admin-layout.component';
import { CmsApiService } from '../../core/services/cms-api.service';
import { CmsAuthService } from '../../core/services/cms-auth.service';

describe('AdminLayoutComponent', () => {
  let apiSpy: jasmine.SpyObj<CmsApiService>;
  let authSpy: jasmine.SpyObj<CmsAuthService>;

  beforeEach(async () => {
    apiSpy = jasmine.createSpyObj<CmsApiService>('CmsApiService', ['getDashboardSummary', 'getPages', 'getMenus']);
    authSpy = jasmine.createSpyObj<CmsAuthService>('CmsAuthService', ['logout', 'currentUser']);
    authSpy.currentUser.and.returnValue({
      id: '1',
      username: 'admin',
      email: 'admin@bharatnxtwave.com',
      fullName: 'BharatNXT Admin',
      role: 'Admin'
    });

    apiSpy.getDashboardSummary.and.returnValue(
      of({
        success: true,
        message: '',
        statusCode: 200,
        timestamp: '',
        errors: [],
        data: {
          totalPages: 2,
          publishedPages: 2,
          draftPages: 0,
          totalSections: 5,
          totalTemplates: 15,
          totalMediaFiles: 0,
          totalMenus: 1,
          recentPages: [],
          recentPublishActivities: []
        }
      })
    );

    apiSpy.getPages.and.returnValue(
      of({
        success: true,
        message: '',
        statusCode: 200,
        timestamp: '',
        errors: [],
        data: {
          items: [
            {
              id: 'p-home',
              pageName: 'Home',
              slug: 'home',
              pageTitle: 'Home',
              status: 'Published',
              isPublished: true,
              currentVersionNumber: 1,
              sectionCount: 3,
              isActive: true,
              createdAt: ''
            }
          ],
          totalCount: 1,
          pageNumber: 1,
          pageSize: 50,
          totalPages: 1,
          hasPreviousPage: false,
          hasNextPage: false
        }
      })
    );

    apiSpy.getMenus.and.returnValue(
      of({
        success: true,
        message: '',
        statusCode: 200,
        timestamp: '',
        errors: [],
        data: [
          {
            id: 'm1',
            name: 'Header',
            code: 'main-header',
            location: 'Header',
            isActive: true,
            items: [
              {
                id: 'mi-home',
                menuId: 'm1',
                label: 'Home',
                pageSlug: 'home',
                target: '_self',
                isMegaMenu: false,
                sortOrder: 1,
                isActive: true,
                children: []
              },
              {
                id: 'mi-services',
                menuId: 'm1',
                label: 'Services',
                url: 'javascript:void(0)',
                target: '_self',
                isMegaMenu: true,
                sortOrder: 2,
                isActive: true,
                children: [
                  {
                    id: 'mi-web',
                    menuId: 'm1',
                    parentId: 'mi-services',
                    label: 'Web Development',
                    url: '/web-development',
                    target: '_self',
                    isMegaMenu: false,
                    sortOrder: 1,
                    isActive: true,
                    children: []
                  }
                ]
              }
            ]
          }
        ]
      })
    );

    await TestBed.configureTestingModule({
      imports: [AdminLayoutComponent],
      providers: [
        provideRouter([]),
        { provide: CmsApiService, useValue: apiSpy },
        { provide: CmsAuthService, useValue: authSpy }
      ]
    }).compileComponents();
  });

  it('should require confirmation modal before signing out', () => {
    const fixture: ComponentFixture<AdminLayoutComponent> = TestBed.createComponent(AdminLayoutComponent);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    comp.requestSignOut();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(comp.confirmSignOutOpen()).toBeTrue();
    expect(el.textContent).toContain('Confirm Sign Out?');
    expect(el.textContent).toContain('Are you sure you want to sign out of your account?');
    expect(authSpy.logout).not.toHaveBeenCalled();

    comp.cancelSignOut();
    fixture.detectChanges();
    expect(comp.confirmSignOutOpen()).toBeFalse();
    expect(authSpy.logout).not.toHaveBeenCalled();

    comp.requestSignOut();
    comp.confirmSignOut();
    expect(authSpy.logout).toHaveBeenCalledTimes(1);
  });

  it('should support individual expand/collapse, Expand All, and Collapse All in Pages sidebar tree', () => {
    const fixture: ComponentFixture<AdminLayoutComponent> = TestBed.createComponent(AdminLayoutComponent);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Services');

    // Expand All reveals nested Services -> Web Development
    comp.expandAllPages();
    fixture.detectChanges();
    expect(el.textContent).toContain('Web Development');
    expect(comp.isExpanded('pages')).toBeTrue();
    expect(comp.isExpanded('menu-mi-services')).toBeTrue();

    // Collapse All hides nested children while keeping Pages visible
    comp.collapseAllPages();
    fixture.detectChanges();
    expect(comp.isExpanded('pages')).toBeFalse();
    expect(comp.isExpanded('menu-mi-services')).toBeFalse();
    expect(el.textContent).toContain('Pages');
    expect(el.textContent).not.toContain('Web Development');

    // Individual toggle opens Pages again
    comp.toggleNode('pages');
    fixture.detectChanges();
    expect(comp.isExpanded('pages')).toBeTrue();
    expect(el.textContent).toContain('Services');
  });
});
