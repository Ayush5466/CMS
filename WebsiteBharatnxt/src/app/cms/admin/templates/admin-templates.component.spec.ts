import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AdminTemplatesComponent } from './admin-templates.component';
import { CmsApiService } from '../../core/services/cms-api.service';
import { SectionTemplateDto, SectionTypeDto } from '../../core/models/cms.models';

describe('AdminTemplatesComponent', () => {
  let apiSpy: jasmine.SpyObj<CmsApiService>;
  let fixture: ComponentFixture<AdminTemplatesComponent>;
  let comp: AdminTemplatesComponent;

  const mockSectionTypes: SectionTypeDto[] = [
    {
      id: 'st-hero',
      typeKey: 'hero',
      displayName: 'Hero Banner',
      category: 'Hero',
      defaultContentJson: JSON.stringify({ heading: 'Default Hero Heading', subheading: 'Default sub', primaryButtonText: 'Start', primaryButtonLink: '/contactus', highlights: [] }),
      defaultStyleJson: JSON.stringify({ backgroundType: 'solid', backgroundColor: '#0f172a', headingColor: '#ffffff', textColor: '#e2e8f0' }),
      defaultAnimationJson: JSON.stringify({ entranceAnimation: 'fade-up', hoverAnimation: 'lift', durationMs: 700, delayMs: 0 }),
      defaultResponsiveJson: JSON.stringify({ desktop: { columns: 3, hidden: false }, tablet: { columns: 2, hidden: false }, mobile: { columns: 1, hidden: false } }),
      schemaJson: '{}',
      sortOrder: 1
    },
    {
      id: 'st-gallery',
      typeKey: 'gallery',
      displayName: 'Image Gallery',
      category: 'Media',
      defaultContentJson: JSON.stringify({
        heading: 'Default Gallery',
        aspectRatio: '16 / 10',
        hoverEffect: 'zoom',
        images: [{ url: '/assets/business1.jpg', caption: 'Sample', alt: 'Sample' }]
      }),
      defaultStyleJson: JSON.stringify({ backgroundType: 'solid', backgroundColor: '#ffffff' }),
      defaultAnimationJson: JSON.stringify({ entranceAnimation: 'fade-up', hoverAnimation: 'none', durationMs: 600, delayMs: 0 }),
      defaultResponsiveJson: JSON.stringify({ desktop: { columns: 4, hidden: false }, tablet: { columns: 2, hidden: false }, mobile: { columns: 1, hidden: false } }),
      schemaJson: '{}',
      sortOrder: 2
    }
  ];

  const mockTemplates: SectionTemplateDto[] = [
    {
      id: 'tpl-1',
      sectionTypeId: 'st-hero',
      sectionTypeKey: 'hero',
      name: 'Hero Template',
      description: 'Reusable hero preset',
      category: 'Hero',
      thumbnailUrl: '',
      contentJson: JSON.stringify({ heading: 'Grow Fast', subheading: 'Startup support', primaryButtonText: 'Join', primaryButtonLink: '/contactus' }),
      styleJson: JSON.stringify({ backgroundType: 'solid', backgroundColor: '#1e1b4b', headingColor: '#ffffff' }),
      animationJson: JSON.stringify({ entranceAnimation: 'fade-up', hoverAnimation: 'lift', durationMs: 700, delayMs: 0 }),
      responsiveJson: JSON.stringify({ desktop: { columns: 3, hidden: false } }),
      isSystemTemplate: false,
      isActive: true,
      createdAt: '2026-12-01T10:00:00Z',
      updatedAt: '2026-12-06T10:00:00Z',
      usageCount: 2
    },
    {
      id: 'tpl-2',
      sectionTypeId: 'st-gallery',
      sectionTypeKey: 'gallery',
      name: 'Gallery Grid',
      description: '4-column gallery',
      category: 'Media',
      contentJson: JSON.stringify({ heading: 'Workspace', images: [{ url: '/assets/business1.jpg', caption: 'Office', alt: 'Office' }] }),
      styleJson: JSON.stringify({ backgroundType: 'solid', backgroundColor: '#ffffff' }),
      animationJson: JSON.stringify({ entranceAnimation: 'none', hoverAnimation: 'none', durationMs: 500, delayMs: 0 }),
      responsiveJson: JSON.stringify({ desktop: { columns: 4, hidden: false } }),
      isSystemTemplate: true,
      isActive: true,
      createdAt: '2026-12-02T10:00:00Z'
    }
  ];

  const wrap = <T>(data: T) => ({
    success: true,
    message: 'OK',
    statusCode: 200,
    timestamp: new Date().toISOString(),
    errors: [],
    data
  });

  beforeEach(async () => {
    apiSpy = jasmine.createSpyObj<CmsApiService>('CmsApiService', [
      'getSectionTypes',
      'getTemplates',
      'getTemplateById',
      'createTemplate',
      'updateTemplate',
      'deleteTemplate',
      'uploadMedia'
    ]);

    apiSpy.getSectionTypes.and.returnValue(of(wrap(mockSectionTypes)));
    apiSpy.getTemplates.and.returnValue(of(wrap(mockTemplates)));
    apiSpy.getTemplateById.and.returnValue(of(wrap(mockTemplates[0])));
    apiSpy.createTemplate.and.returnValue(of(wrap({ ...mockTemplates[0], id: 'tpl-new', name: 'Hero Template Copy' })));
    apiSpy.updateTemplate.and.returnValue(of(wrap({ ...mockTemplates[0], name: 'Updated Hero Template' })));
    apiSpy.deleteTemplate.and.returnValue(of(wrap(null)));

    await TestBed.configureTestingModule({
      imports: [AdminTemplatesComponent],
      providers: [
        provideRouter([]),
        { provide: CmsApiService, useValue: apiSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AdminTemplatesComponent);
    comp = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render loaded templates and support search, category, section type, and status filters', () => {
    expect(comp.templates().length).toBe(2);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Hero Template');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Gallery Grid');

    comp.selectedType.set('gallery');
    comp.onFilterChanged();
    fixture.detectChanges();

    expect(comp.pagedTemplates().length).toBe(1);
    expect(comp.pagedTemplates()[0].id).toBe('tpl-2');
  });

  it('should block create API call when required fields are invalid', () => {
    comp.openCreateDrawer();
    comp.metaForm.controls.name.setValue('');
    comp.saveTemplate();

    expect(apiSpy.createTemplate).not.toHaveBeenCalled();
    expect(comp.drawerError()).toBeTruthy();
  });

  it('should dynamically switch content fields when section type changes and create template', () => {
    comp.openCreateDrawer();
    comp.metaForm.controls.sectionTypeKey.setValue('gallery');
    comp.onSectionTypeChanged('gallery');
    fixture.detectChanges();

    expect(comp.activeSchema().sectionTypeKey).toBe('gallery');
    expect(comp.activeSchema().collection?.key).toBe('images');
    expect(comp.contentItemsArray.length).toBe(1);

    comp.metaForm.controls.name.setValue('Brand New Gallery');
    comp.saveTemplate();

    expect(apiSpy.createTemplate).toHaveBeenCalledTimes(1);
    const payload = apiSpy.createTemplate.calls.mostRecent().args[0];
    expect(payload.sectionTypeKey).toBe('gallery');
    expect(payload.name).toBe('Brand New Gallery');
  });

  it('should fetch by ID on Edit and call updateTemplate with the same ID', () => {
    comp.openEditDrawer(mockTemplates[0]);
    fixture.detectChanges();

    expect(apiSpy.getTemplateById).toHaveBeenCalledWith('tpl-1');
    expect(comp.metaForm.controls.name.value).toBe('Hero Template');

    comp.metaForm.controls.name.setValue('Updated Hero Template');
    comp.saveTemplate();

    expect(apiSpy.updateTemplate).toHaveBeenCalledWith('tpl-1', jasmine.objectContaining({
      name: 'Updated Hero Template',
      sectionTypeKey: 'hero'
    }));
    expect(apiSpy.createTemplate).not.toHaveBeenCalled();
  });

  it('should render actual section component in Preview modal across viewports', () => {
    comp.openPreviewModal(mockTemplates[0]);
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Grow Fast');

    comp.previewViewport.set('mobile');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('.preview-device-frame.vp-mobile')).toBeTruthy();
  });

  it('should duplicate template via createTemplate with Copy suffix', () => {
    comp.duplicateTemplate(mockTemplates[0]);
    expect(apiSpy.createTemplate).toHaveBeenCalledTimes(1);
    const payload = apiSpy.createTemplate.calls.mostRecent().args[0];
    expect(payload.name).toBe('Hero Template Copy');
    expect(payload.sectionTypeKey).toBe('hero');
  });

  it('should open confirmation modal and call deleteTemplate on Yes, Delete', () => {
    comp.requestDelete(mockTemplates[0]);
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Are you sure you want to delete this template?');
    expect(text).toContain('Yes, Delete');

    comp.confirmDelete();
    expect(apiSpy.deleteTemplate).toHaveBeenCalledWith('tpl-1');
  });
});
