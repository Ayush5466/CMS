import { Component, ElementRef, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { Subscription } from 'rxjs';
import {
  MediaDto,
  MediaType,
  PageDetailDto,
  PreviewViewport,
  SectionAnimationConfig,
  SectionDto,
  SectionResponsiveConfig,
  SectionStyleConfig,
  SectionTemplateDto,
  SectionTypeDto
} from '../../core/models/cms.models';
import { CmsApiService } from '../../core/services/cms-api.service';
import { safeParseJson } from '../../core/utils/section-style.util';
import {
  CmsValidators,
  extractBackendErrors,
  focusFirstInvalidControl,
  markFormTreeTouched
} from '../../core/validators/cms-validators';
import { DynamicSectionHostComponent } from '../../sections/dynamic-section-host.component';
import { MediaPickerModalComponent } from '../media/media-picker-modal.component';
import { CmsFormFieldComponent } from '../shared/cms-form-field.component';
import { CmsIconComponent } from '../shared/cms-icon.component';

type InspectorMode = 'section' | 'page';
type SectionTab = 'content' | 'design' | 'motion';
type LeftTab = 'layers' | 'add';
type MobilePane = 'left' | 'canvas' | 'right';
type DesignGroup = 'background' | 'typography' | 'layout' | 'spacing' | 'effects';

@Component({
  selector: 'app-admin-page-builder',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    DragDropModule,
    DynamicSectionHostComponent,
    MediaPickerModalComponent,
    CmsIconComponent,
    CmsFormFieldComponent
  ],
  templateUrl: './admin-page-builder.component.html',
  styleUrl: './admin-page-builder.component.scss'
})
export class AdminPageBuilderComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(CmsApiService);
  private readonly elRef = inject(ElementRef<HTMLElement>);

  page = signal<PageDetailDto | null>(null);
  sections = signal<SectionDto[]>([]);
  sectionTypes = signal<SectionTypeDto[]>([]);
  templates = signal<SectionTemplateDto[]>([]);
  selectedSectionId = signal<string | null>(null);

  viewport = signal<PreviewViewport>('desktop');
  leftTab = signal<LeftTab>('layers');
  inspectorMode = signal<InspectorMode>('section');
  sectionTab = signal<SectionTab>('content');
  mobilePane = signal<MobilePane>('canvas');

  openGroups = signal<Record<DesignGroup | 'animation' | 'responsive', boolean>>({
    background: true,
    typography: false,
    layout: false,
    spacing: false,
    effects: false,
    animation: true,
    responsive: true
  });

  templateSearch = signal('');
  selectedCategory = signal<string>('All');

  saving = signal(false);
  publishing = signal(false);
  builderSubmitted = signal(false);
  notice = signal<string | null>(null);
  error = signal<string | null>(null);

  mediaPickerTarget = signal<{ field: string; type: MediaType | '' } | null>(null);
  slugMsg = signal('');
  slugAvailable = signal(true);

  // Save as Template modal state
  showTemplateModal = signal(false);
  templateSectionTarget = signal<SectionDto | null>(null);
  templateSubmitted = signal(false);
  savingTemplate = signal(false);
  templateError = signal<string | null>(null);

  // Undo / Redo history stack
  private undoStack = signal<string[]>([]);
  private redoStack = signal<string[]>([]);
  private lastSnapshot = '';
  readonly canUndo = computed(() => this.undoStack().length > 0);
  readonly canRedo = computed(() => this.redoStack().length > 0);

  // Current section parsed base object for preserving extra keys
  private rawContentObj: Record<string, any> = {};
  itemsArrayKey: string | null = null;
  private formSubs: Subscription[] = [];
  private isHydratingForm = false;

  readonly selectedSection = computed(
    () => this.sections().find((s) => s.id === this.selectedSectionId()) ?? null
  );

  // Reactive Forms
  pageForm = this.fb.nonNullable.group({
    pageName: ['', [CmsValidators.trimmedRequired('Page name is required.'), CmsValidators.trimmedMinLength(2), CmsValidators.trimmedMaxLength(150)]],
    slug: ['', [CmsValidators.trimmedRequired('Please enter page slug.'), CmsValidators.slugFormat(), CmsValidators.trimmedMaxLength(200)]],
    pageTitle: ['', [CmsValidators.trimmedRequired('Page title is required.'), CmsValidators.trimmedMinLength(2), CmsValidators.trimmedMaxLength(250)]],
    metaTitle: ['', [CmsValidators.trimmedMaxLength(250)]],
    metaDescription: ['', [CmsValidators.trimmedMaxLength(500)]],
    metaKeywords: ['', [CmsValidators.trimmedMaxLength(500)]],
    showHeader: [true],
    showFooter: [true]
  });

  contentForm = this.fb.nonNullable.group({
    sectionName: ['', [CmsValidators.trimmedRequired('Section name is required.'), CmsValidators.trimmedMinLength(2), CmsValidators.trimmedMaxLength(150)]],
    tag: ['', [CmsValidators.trimmedMaxLength(100)]],
    heading: [''],
    brandName: [''],
    highlightWord: ['', [CmsValidators.trimmedMaxLength(80)]],
    subheading: ['', [CmsValidators.trimmedMaxLength(500)]],
    richText: [''],
    imageUrl: ['', [CmsValidators.urlOrPath()]],
    videoUrl: ['', [CmsValidators.urlOrPath()]],
    buttonText: ['', [CmsValidators.trimmedMaxLength(80)]],
    buttonLink: ['', [CmsValidators.urlOrPath()]],
    secondaryButtonText: ['', [CmsValidators.trimmedMaxLength(80)]],
    secondaryButtonLink: ['', [CmsValidators.urlOrPath()]],
    enableEmailContact: [true],
    email: ['', [Validators.email]],
    phone: ['', [CmsValidators.phoneNumber()]],
    itemsJson: ['[]']
  });

  designForm = this.fb.nonNullable.group({
    backgroundType: ['solid' as 'solid' | 'gradient' | 'image' | 'video'],
    backgroundColor: ['#ffffff', [CmsValidators.hexColor()]],
    gradientFrom: ['#050816', [CmsValidators.hexColor()]],
    gradientTo: ['#3a1c91', [CmsValidators.hexColor()]],
    gradientAngle: [135, [Validators.min(0), Validators.max(360)]],
    backgroundImageUrl: ['', [CmsValidators.urlOrPath()]],
    backgroundVideoUrl: ['', [CmsValidators.urlOrPath()]],
    overlayColor: ['#050816', [CmsValidators.hexColor()]],
    overlayOpacity: [0.45, [Validators.min(0), Validators.max(1)]],
    fontFamily: ['Poppins', [CmsValidators.trimmedRequired('Font family is required.')]],
    fontSize: ['16px', [CmsValidators.cssLength()]],
    headingColor: ['#0f172a', [CmsValidators.hexColor()]],
    textColor: ['#334155', [CmsValidators.hexColor()]],
    textAlign: ['left' as 'left' | 'center' | 'right'],
    maxWidth: ['1280px', [CmsValidators.cssLength()]],
    minHeight: ['auto', [CmsValidators.cssLength()]],
    paddingTop: ['64px', [CmsValidators.cssLength()]],
    paddingBottom: ['64px', [CmsValidators.cssLength()]],
    paddingLeft: ['24px', [CmsValidators.cssLength()]],
    paddingRight: ['24px', [CmsValidators.cssLength()]],
    marginTop: ['0px', [CmsValidators.cssLength()]],
    marginBottom: ['0px', [CmsValidators.cssLength()]],
    borderRadius: ['0px', [CmsValidators.cssLength()]],
    boxShadow: ['none']
  });

  motionForm = this.fb.nonNullable.group({
    entranceAnimation: ['fade-up' as NonNullable<SectionAnimationConfig['entranceAnimation']>],
    hoverAnimation: ['none' as NonNullable<SectionAnimationConfig['hoverAnimation']>],
    durationMs: [700, [Validators.min(100), Validators.max(3000)]],
    delayMs: [0, [Validators.min(0), Validators.max(2000)]],
    desktopColumns: [3, [Validators.min(1), Validators.max(4)]],
    desktopHidden: [false],
    tabletColumns: [2, [Validators.min(1), Validators.max(3)]],
    tabletHidden: [false],
    mobileColumns: [1, [Validators.min(1), Validators.max(2)]],
    mobileHidden: [false]
  });

  templateForm = this.fb.nonNullable.group({
    name: ['', [CmsValidators.trimmedRequired('Template name is required.'), CmsValidators.trimmedMinLength(2), CmsValidators.trimmedMaxLength(150)]],
    category: ['Custom', [CmsValidators.trimmedRequired('Category is required.'), CmsValidators.trimmedMaxLength(80)]],
    description: ['', [CmsValidators.trimmedMaxLength(500)]]
  });

  readonly categories = computed(() => {
    const cats = new Set<string>(['All']);
    for (const st of this.sectionTypes()) {
      if (st.category) cats.add(st.category);
    }
    return Array.from(cats);
  });

  readonly filteredSectionTypes = computed(() => {
    const q = this.templateSearch().trim().toLowerCase();
    const cat = this.selectedCategory();
    return this.sectionTypes().filter((t) => {
      const catMatch = cat === 'All' || t.category === cat;
      const textMatch =
        !q ||
        t.displayName.toLowerCase().includes(q) ||
        t.typeKey.toLowerCase().includes(q) ||
        (t.description ?? '').toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  });

  readonly filteredTemplates = computed(() => {
    const q = this.templateSearch().trim().toLowerCase();
    const cat = this.selectedCategory();
    return this.templates().filter((t) => {
      if (t.isActive === false) return false;
      const catMatch = cat === 'All' || t.category === cat;
      const textMatch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.sectionTypeKey.toLowerCase().includes(q) ||
        (t.description ?? '').toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  });

  ngOnInit(): void {
    const pageId = this.route.snapshot.paramMap.get('id');
    if (pageId) {
      this.loadPage(pageId);
    }
    this.api.getSectionTypes().subscribe((res) => res.success && this.sectionTypes.set(res.data));
    this.api.getTemplates().subscribe((res) => res.success && this.templates.set(res.data));

    this.formSubs.push(
      this.contentForm.valueChanges.subscribe(() => {
        if (!this.isHydratingForm) {
          this.applyConditionalValidators(this.selectedSection()?.sectionType ?? 'custom');
          this.syncLivePreview();
        }
      }),
      this.designForm.valueChanges.subscribe(() => {
        if (!this.isHydratingForm) {
          this.applyDesignConditionalValidators();
          this.syncLivePreview();
        }
      }),
      this.motionForm.valueChanges.subscribe(() => {
        if (!this.isHydratingForm) {
          this.syncLivePreview();
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.formSubs.forEach((s) => s.unsubscribe());
  }

  hasField(key: string): boolean {
    return key in this.rawContentObj;
  }

  isFieldRequired(fieldName: string): boolean {
    const type = (this.selectedSection()?.sectionType ?? '').toLowerCase();
    switch (fieldName) {
      case 'sectionName':
      case 'fontFamily':
        return true;
      case 'heading':
        return type !== 'footer' && type !== 'custom';
      case 'brandName':
        return type === 'footer';
      case 'richText':
        return type === 'about';
      case 'videoUrl':
        return type === 'video';
      case 'buttonLink':
        return !!this.contentForm.controls.buttonText.value.trim();
      case 'secondaryButtonLink':
        return !!this.contentForm.controls.secondaryButtonText.value.trim();
      case 'email':
        return type === 'contact' && this.contentForm.controls.enableEmailContact.value;
      case 'itemsJson':
        return ['gallery', 'services', 'features', 'testimonials', 'statistics', 'team', 'pricing', 'faq'].includes(type);
      case 'backgroundImageUrl':
        return this.designForm.controls.backgroundType.value === 'image';
      case 'backgroundVideoUrl':
        return this.designForm.controls.backgroundType.value === 'video';
      default:
        return false;
    }
  }

  toggleGroup(group: DesignGroup | 'animation' | 'responsive'): void {
    this.openGroups.update((curr) => ({ ...curr, [group]: !curr[group] }));
  }

  loadPage(pageId: string): void {
    this.api.getPageById(pageId).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.page.set(res.data);
          this.pageForm.reset({
            pageName: res.data.pageName,
            slug: res.data.slug,
            pageTitle: res.data.pageTitle,
            metaTitle: res.data.metaTitle ?? '',
            metaDescription: res.data.metaDescription ?? '',
            metaKeywords: res.data.metaKeywords ?? '',
            showHeader: res.data.showHeader,
            showFooter: res.data.showFooter
          });
          this.slugAvailable.set(true);
          this.slugMsg.set('');

          const sorted = [...res.data.sections].sort((a, b) => a.sectionOrder - b.sectionOrder);
          this.sections.set(sorted);
          this.lastSnapshot = JSON.stringify(sorted);
          this.undoStack.set([]);
          this.redoStack.set([]);
          if (sorted.length > 0 && !this.selectedSectionId()) {
            this.selectSection(sorted[0]);
          }
        }
      },
      error: (err) => this.error.set(extractBackendErrors(err, 'Failed to load page.'))
    });
  }

  selectSection(sec: SectionDto): void {
    this.isHydratingForm = true;
    this.selectedSectionId.set(sec.id);
    this.inspectorMode.set('section');

    const content = safeParseJson<Record<string, any>>(sec.sectionContentJson, {});
    this.rawContentObj = { ...content };

    const arrayKey = ['items', 'plans', 'members', 'images', 'highlights'].find((k) =>
      Array.isArray(content[k])
    );
    this.itemsArrayKey = arrayKey ?? null;

    this.contentForm.reset({
      sectionName: sec.sectionName,
      tag: String(content['tag'] ?? content['badgeText'] ?? ''),
      heading: String(content['heading'] ?? ''),
      brandName: String(content['brandName'] ?? ''),
      highlightWord: String(content['highlightWord'] ?? ''),
      subheading: String(content['subheading'] ?? ''),
      richText: String(content['richText'] ?? ''),
      imageUrl: String(content['imageUrl'] ?? ''),
      videoUrl: String(content['videoUrl'] ?? ''),
      buttonText: String(content['primaryButtonText'] ?? content['buttonText'] ?? content['ctaText'] ?? ''),
      buttonLink: String(content['primaryButtonLink'] ?? content['buttonLink'] ?? content['ctaLink'] ?? ''),
      secondaryButtonText: String(content['secondaryButtonText'] ?? ''),
      secondaryButtonLink: String(content['secondaryButtonLink'] ?? ''),
      enableEmailContact: content['enableEmailContact'] !== false,
      email: String(content['email'] ?? ''),
      phone: String(content['phone'] ?? ''),
      itemsJson: arrayKey ? JSON.stringify(content[arrayKey], null, 2) : '[]'
    }, { emitEvent: false });

    const style = safeParseJson<SectionStyleConfig>(sec.sectionStyleJson, {
      backgroundType: 'solid',
      backgroundColor: '#ffffff',
      gradientFrom: '#050816',
      gradientTo: '#3a1c91',
      gradientAngle: 135,
      overlayColor: '#050816',
      overlayOpacity: 0.45,
      headingColor: '#0f172a',
      textColor: '#334155',
      fontFamily: 'Poppins',
      fontSize: '16px',
      paddingTop: '64px',
      paddingBottom: '64px',
      paddingLeft: '24px',
      paddingRight: '24px',
      marginTop: '0px',
      marginBottom: '0px',
      maxWidth: '1280px',
      minHeight: 'auto',
      borderRadius: '0px',
      boxShadow: 'none',
      textAlign: 'left'
    });

    this.designForm.reset({
      backgroundType: style.backgroundType ?? 'solid',
      backgroundColor: style.backgroundColor ?? '#ffffff',
      gradientFrom: style.gradientFrom ?? '#050816',
      gradientTo: style.gradientTo ?? '#3a1c91',
      gradientAngle: style.gradientAngle ?? 135,
      backgroundImageUrl: style.backgroundImageUrl ?? '',
      backgroundVideoUrl: style.backgroundVideoUrl ?? '',
      overlayColor: style.overlayColor ?? '#050816',
      overlayOpacity: style.overlayOpacity ?? 0.45,
      fontFamily: style.fontFamily ?? 'Poppins',
      fontSize: style.fontSize ?? '16px',
      headingColor: style.headingColor ?? '#0f172a',
      textColor: style.textColor ?? '#334155',
      textAlign: style.textAlign ?? 'left',
      maxWidth: style.maxWidth ?? '1280px',
      minHeight: style.minHeight ?? 'auto',
      paddingTop: style.paddingTop ?? '64px',
      paddingBottom: style.paddingBottom ?? '64px',
      paddingLeft: style.paddingLeft ?? '24px',
      paddingRight: style.paddingRight ?? '24px',
      marginTop: style.marginTop ?? '0px',
      marginBottom: style.marginBottom ?? '0px',
      borderRadius: style.borderRadius ?? '0px',
      boxShadow: style.boxShadow ?? 'none'
    }, { emitEvent: false });

    const anim = safeParseJson<SectionAnimationConfig>(sec.animationJson, {
      entranceAnimation: 'fade-up',
      hoverAnimation: 'none',
      durationMs: 700,
      delayMs: 0
    });
    const resp = safeParseJson<SectionResponsiveConfig>(sec.responsiveJson, {});

    this.motionForm.reset({
      entranceAnimation: anim.entranceAnimation ?? 'fade-up',
      hoverAnimation: anim.hoverAnimation ?? 'none',
      durationMs: anim.durationMs ?? 700,
      delayMs: anim.delayMs ?? 0,
      desktopColumns: resp.desktop?.columns ?? 3,
      desktopHidden: !!resp.desktop?.hidden,
      tabletColumns: resp.tablet?.columns ?? 2,
      tabletHidden: !!resp.tablet?.hidden,
      mobileColumns: resp.mobile?.columns ?? 1,
      mobileHidden: !!resp.mobile?.hidden
    }, { emitEvent: false });

    this.applyConditionalValidators(sec.sectionType);
    this.applyDesignConditionalValidators();
    this.isHydratingForm = false;
  }

  private applyConditionalValidators(sectionType: string): void {
    const type = (sectionType || 'custom').toLowerCase();
    const c = this.contentForm.controls;

    // Heading required for standard sections (not footer; custom requires heading or richText)
    if (type !== 'footer' && type !== 'custom') {
      c.heading.setValidators([CmsValidators.trimmedRequired('Section heading is required.'), CmsValidators.trimmedMaxLength(250)]);
    } else {
      c.heading.setValidators([CmsValidators.trimmedMaxLength(250)]);
    }

    // Footer brandName required
    if (type === 'footer') {
      c.brandName.setValidators([CmsValidators.trimmedRequired('Brand name is required.'), CmsValidators.trimmedMaxLength(150)]);
    } else {
      c.brandName.setValidators([CmsValidators.trimmedMaxLength(150)]);
    }

    // About richText description required
    if (type === 'about') {
      c.richText.setValidators([CmsValidators.richTextRequired('About description is required.')]);
    } else {
      c.richText.clearValidators();
    }

    // Video section requires videoUrl
    if (type === 'video') {
      c.videoUrl.setValidators([CmsValidators.trimmedRequired('Video URL is required.'), CmsValidators.urlOrPath()]);
    } else {
      c.videoUrl.setValidators([CmsValidators.urlOrPath()]);
    }

    // Conditional button URL validation when button label is filled
    if (c.buttonText.value.trim().length > 0) {
      c.buttonLink.setValidators([CmsValidators.trimmedRequired('Button link is required when button text is provided.'), CmsValidators.urlOrPath()]);
    } else {
      c.buttonLink.setValidators([CmsValidators.urlOrPath()]);
    }

    if (c.secondaryButtonText.value.trim().length > 0) {
      c.secondaryButtonLink.setValidators([CmsValidators.trimmedRequired('Secondary button link is required.'), CmsValidators.urlOrPath()]);
    } else {
      c.secondaryButtonLink.setValidators([CmsValidators.urlOrPath()]);
    }

    // Contact section email conditional required
    if (type === 'contact' && c.enableEmailContact.value) {
      c.email.setValidators([CmsValidators.trimmedRequired('Contact email is required.'), Validators.email]);
    } else {
      c.email.setValidators([Validators.email]);
    }

    // Gallery requires >= 1 image; structured list sections require >= 1 item
    if (type === 'gallery') {
      c.itemsJson.setValidators([CmsValidators.jsonArray(1, 'url', 'Gallery requires at least 1 image with a URL.')]);
    } else if (['services', 'features', 'testimonials', 'statistics', 'team', 'pricing', 'faq'].includes(type)) {
      c.itemsJson.setValidators([CmsValidators.jsonArray(1, undefined, 'Please include at least 1 item in this section.')]);
    } else if (this.itemsArrayKey) {
      c.itemsJson.setValidators([CmsValidators.jsonArray(0)]);
    } else {
      c.itemsJson.clearValidators();
    }

    Object.values(c).forEach((ctrl) => ctrl.updateValueAndValidity({ emitEvent: false }));
  }

  private applyDesignConditionalValidators(): void {
    const d = this.designForm.controls;
    const bgType = d.backgroundType.value;

    d.backgroundColor.setValidators(bgType === 'solid' ? [CmsValidators.trimmedRequired('Background color is required.'), CmsValidators.hexColor()] : [CmsValidators.hexColor()]);
    d.gradientFrom.setValidators(bgType === 'gradient' ? [CmsValidators.trimmedRequired('Gradient start color is required.'), CmsValidators.hexColor()] : [CmsValidators.hexColor()]);
    d.gradientTo.setValidators(bgType === 'gradient' ? [CmsValidators.trimmedRequired('Gradient end color is required.'), CmsValidators.hexColor()] : [CmsValidators.hexColor()]);
    d.backgroundImageUrl.setValidators(bgType === 'image' ? [CmsValidators.trimmedRequired('Please select a background image.'), CmsValidators.urlOrPath()] : [CmsValidators.urlOrPath()]);
    d.backgroundVideoUrl.setValidators(bgType === 'video' ? [CmsValidators.trimmedRequired('Please select a background video.'), CmsValidators.urlOrPath()] : [CmsValidators.urlOrPath()]);

    [d.backgroundColor, d.gradientFrom, d.gradientTo, d.backgroundImageUrl, d.backgroundVideoUrl].forEach((ctrl) =>
      ctrl.updateValueAndValidity({ emitEvent: false })
    );
  }

  syncLivePreview(): void {
    const id = this.selectedSectionId();
    if (!id) return;

    const c = this.contentForm.getRawValue();
    const updatedContent: Record<string, any> = { ...this.rawContentObj };

    if ('tag' in updatedContent) updatedContent['tag'] = c.tag;
    else if ('badgeText' in updatedContent || c.tag) updatedContent['badgeText'] = c.tag;

    updatedContent['heading'] = c.heading;
    if ('brandName' in updatedContent || c.brandName) updatedContent['brandName'] = c.brandName;
    if ('highlightWord' in updatedContent || c.highlightWord) updatedContent['highlightWord'] = c.highlightWord;
    updatedContent['subheading'] = c.subheading;
    updatedContent['richText'] = c.richText;
    updatedContent['imageUrl'] = c.imageUrl;
    updatedContent['videoUrl'] = c.videoUrl;

    if ('primaryButtonText' in updatedContent) {
      updatedContent['primaryButtonText'] = c.buttonText;
      updatedContent['primaryButtonLink'] = c.buttonLink;
    } else if ('ctaText' in updatedContent) {
      updatedContent['ctaText'] = c.buttonText;
      updatedContent['ctaLink'] = c.buttonLink;
    } else {
      updatedContent['buttonText'] = c.buttonText;
      updatedContent['buttonLink'] = c.buttonLink;
    }

    if ('secondaryButtonText' in updatedContent || c.secondaryButtonText) {
      updatedContent['secondaryButtonText'] = c.secondaryButtonText;
      updatedContent['secondaryButtonLink'] = c.secondaryButtonLink;
    }

    updatedContent['enableEmailContact'] = c.enableEmailContact;
    if ('email' in updatedContent || c.email) updatedContent['email'] = c.email;
    if ('phone' in updatedContent || c.phone) updatedContent['phone'] = c.phone;

    if (this.itemsArrayKey) {
      try {
        updatedContent[this.itemsArrayKey] = JSON.parse(c.itemsJson);
      } catch {
        // Keep last valid collection while editing JSON
      }
    }

    this.rawContentObj = updatedContent;

    const d = this.designForm.getRawValue();
    const styleObj: SectionStyleConfig = {
      backgroundType: d.backgroundType,
      backgroundColor: d.backgroundColor,
      gradientFrom: d.gradientFrom,
      gradientTo: d.gradientTo,
      gradientAngle: d.gradientAngle,
      backgroundImageUrl: d.backgroundImageUrl,
      backgroundVideoUrl: d.backgroundVideoUrl,
      overlayColor: d.overlayColor,
      overlayOpacity: d.overlayOpacity,
      fontFamily: d.fontFamily,
      fontSize: d.fontSize,
      headingColor: d.headingColor,
      textColor: d.textColor,
      textAlign: d.textAlign,
      maxWidth: d.maxWidth,
      minHeight: d.minHeight,
      paddingTop: d.paddingTop,
      paddingBottom: d.paddingBottom,
      paddingLeft: d.paddingLeft,
      paddingRight: d.paddingRight,
      marginTop: d.marginTop,
      marginBottom: d.marginBottom,
      borderRadius: d.borderRadius,
      boxShadow: d.boxShadow
    };

    const m = this.motionForm.getRawValue();
    const animObj: SectionAnimationConfig = {
      entranceAnimation: m.entranceAnimation,
      hoverAnimation: m.hoverAnimation,
      durationMs: m.durationMs,
      delayMs: m.delayMs
    };
    const respObj: SectionResponsiveConfig = {
      desktop: { columns: m.desktopColumns, hidden: m.desktopHidden, paddingScale: 1, fontSizeScale: 1 },
      tablet: { columns: m.tabletColumns, hidden: m.tabletHidden, paddingScale: 0.85, fontSizeScale: 0.95 },
      mobile: { columns: m.mobileColumns, hidden: m.mobileHidden, paddingScale: 0.7, fontSizeScale: 0.9 }
    };

    this.pushHistorySnapshot();

    this.sections.update((list) =>
      list.map((sec) =>
        sec.id === id
          ? {
              ...sec,
              sectionName: c.sectionName,
              sectionContentJson: JSON.stringify(updatedContent),
              sectionStyleJson: JSON.stringify(styleObj),
              animationJson: JSON.stringify(animObj),
              responsiveJson: JSON.stringify(respObj)
            }
          : sec
      )
    );
    this.lastSnapshot = JSON.stringify(this.sections());
  }

  undo(): void {
    const stack = this.undoStack();
    if (stack.length === 0) return;
    const prev = stack[stack.length - 1];
    this.redoStack.update((r) => [...r, JSON.stringify(this.sections())]);
    this.undoStack.set(stack.slice(0, -1));
    const parsed = JSON.parse(prev) as SectionDto[];
    this.sections.set(parsed);
    this.lastSnapshot = prev;
    const current = parsed.find((s) => s.id === this.selectedSectionId()) ?? parsed[0];
    if (current) this.selectSection(current);
  }

  redo(): void {
    const stack = this.redoStack();
    if (stack.length === 0) return;
    const next = stack[stack.length - 1];
    this.undoStack.update((u) => [...u, JSON.stringify(this.sections())]);
    this.redoStack.set(stack.slice(0, -1));
    const parsed = JSON.parse(next) as SectionDto[];
    this.sections.set(parsed);
    this.lastSnapshot = next;
    const current = parsed.find((s) => s.id === this.selectedSectionId()) ?? parsed[0];
    if (current) this.selectSection(current);
  }

  private pushHistorySnapshot(): void {
    if (!this.lastSnapshot) return;
    this.undoStack.update((u) => [...u.slice(-24), this.lastSnapshot]);
    this.redoStack.set([]);
  }

  setPxProp(key: 'paddingTop' | 'paddingBottom' | 'borderRadius', num: number): void {
    this.designForm.controls[key].setValue(`${num}px`);
  }

  parsePx(value: string | undefined, fallback: number): number {
    if (!value) return fallback;
    const n = parseInt(value, 10);
    return Number.isFinite(n) ? n : fallback;
  }

  insertRichTextTag(tag: 'b' | 'i' | 'h3' | 'ul' | 'a'): void {
    const curr = String(this.contentForm.controls.richText.value || '');
    const snippet =
      tag === 'b'
        ? '<strong>Bold text</strong>'
        : tag === 'i'
          ? '<em>Italic text</em>'
          : tag === 'h3'
            ? '<h3>Subheading</h3>'
            : tag === 'ul'
              ? '<ul><li>Point one</li><li>Point two</li></ul>'
              : '<a href="/contactus">Link text</a>';
    this.contentForm.controls.richText.setValue(`${curr}${curr ? '\n' : ''}${snippet}`);
  }

  onDropSection(event: CdkDragDrop<SectionDto[]>): void {
    if (event.previousIndex === event.currentIndex) return;
    this.pushHistorySnapshot();
    const list = [...this.sections()];
    moveItemInArray(list, event.previousIndex, event.currentIndex);
    const reordered = list.map((s, idx) => ({ ...s, sectionOrder: idx + 1 }));
    this.sections.set(reordered);
    this.lastSnapshot = JSON.stringify(reordered);

    const p = this.page();
    if (p) {
      this.api
        .reorderSections(
          p.id,
          reordered.map((s) => ({ sectionId: s.id, sectionOrder: s.sectionOrder }))
        )
        .subscribe();
    }
  }

  moveSectionBy(index: number, delta: number, event: Event): void {
    event.stopPropagation();
    const target = index + delta;
    const list = [...this.sections()];
    if (target < 0 || target >= list.length) return;
    this.pushHistorySnapshot();
    moveItemInArray(list, index, target);
    const reordered = list.map((s, idx) => ({ ...s, sectionOrder: idx + 1 }));
    this.sections.set(reordered);
    this.lastSnapshot = JSON.stringify(reordered);

    const p = this.page();
    if (p) {
      this.api
        .reorderSections(
          p.id,
          reordered.map((s) => ({ sectionId: s.id, sectionOrder: s.sectionOrder }))
        )
        .subscribe();
    }
  }

  addSectionFromType(type: SectionTypeDto): void {
    const p = this.page();
    if (!p) return;

    this.api
      .addSection({
        pageId: p.id,
        sectionType: type.typeKey,
        sectionName: type.displayName,
        sectionContentJson: type.defaultContentJson,
        sectionStyleJson: type.defaultStyleJson,
        animationJson: type.defaultAnimationJson,
        responsiveJson: type.defaultResponsiveJson,
        isVisible: true
      })
      .subscribe({
        next: (res) => {
          if (res.success && res.data) {
            this.pushHistorySnapshot();
            this.sections.update((curr) => [...curr, res.data]);
            this.lastSnapshot = JSON.stringify(this.sections());
            this.selectSection(res.data);
            this.leftTab.set('layers');
            this.mobilePane.set('canvas');
            this.flashNotice(`Added '${type.displayName}' section.`);
          }
        },
        error: (err) => this.error.set(extractBackendErrors(err, 'Failed to add section.'))
      });
  }

  addSectionFromTemplate(tpl: SectionTemplateDto): void {
    const p = this.page();
    if (!p) return;

    this.api
      .addSection({
        pageId: p.id,
        templateId: tpl.id,
        sectionType: tpl.sectionTypeKey,
        sectionName: tpl.name,
        sectionContentJson: tpl.contentJson,
        sectionStyleJson: tpl.styleJson,
        animationJson: tpl.animationJson,
        responsiveJson: tpl.responsiveJson,
        isVisible: true
      })
      .subscribe({
        next: (res) => {
          if (res.success && res.data) {
            this.pushHistorySnapshot();
            this.sections.update((curr) => [...curr, res.data]);
            this.lastSnapshot = JSON.stringify(this.sections());
            this.selectSection(res.data);
            this.leftTab.set('layers');
            this.mobilePane.set('canvas');
            this.flashNotice(`Added template '${tpl.name}'.`);
          }
        },
        error: (err) => this.error.set(extractBackendErrors(err, 'Failed to add template.'))
      });
  }

  duplicateSection(sec: SectionDto, event: Event): void {
    event.stopPropagation();
    this.api.duplicateSection(sec.id).subscribe((res) => {
      if (res.success && this.page()) {
        this.loadPage(this.page()!.id);
        this.flashNotice(`Duplicated '${sec.sectionName}'.`);
      }
    });
  }

  toggleVisibility(sec: SectionDto, event: Event): void {
    event.stopPropagation();
    const nextVisible = !sec.isVisible;
    this.sections.update((list) => list.map((s) => (s.id === sec.id ? { ...s, isVisible: nextVisible } : s)));
    this.api.toggleSectionVisibility(sec.id, nextVisible).subscribe();
  }

  openSaveTemplateModal(sec: SectionDto, event: Event): void {
    event.stopPropagation();
    this.templateSectionTarget.set(sec);
    this.templateSubmitted.set(false);
    this.templateError.set(null);
    this.templateForm.reset({
      name: `${sec.sectionName} Preset`,
      category: 'Custom',
      description: ''
    });
    this.showTemplateModal.set(true);
  }

  submitSaveTemplate(): void {
    this.templateSubmitted.set(true);
    this.templateError.set(null);
    const target = this.templateSectionTarget();
    if (!target) return;

    if (this.templateForm.invalid) {
      markFormTreeTouched(this.templateForm);
      focusFirstInvalidControl(this.elRef.nativeElement);
      return;
    }

    const val = this.templateForm.getRawValue();
    this.savingTemplate.set(true);
    this.api.saveSectionAsTemplate({
      sectionId: target.id,
      name: val.name.trim(),
      category: val.category.trim(),
      description: val.description.trim() || undefined
    }).subscribe({
      next: (res) => {
        this.savingTemplate.set(false);
        if (res.success) {
          this.templates.update((curr) => [res.data, ...curr]);
          this.showTemplateModal.set(false);
          this.flashNotice(`Saved '${res.data.name}' as reusable template.`);
        }
      },
      error: (err) => {
        this.savingTemplate.set(false);
        this.templateError.set(extractBackendErrors(err, 'Failed to save template.'));
      }
    });
  }

  deleteSection(sec: SectionDto, event: Event): void {
    event.stopPropagation();
    if (!confirm(`Remove section '${sec.sectionName}'?`)) return;
    this.api.deleteSection(sec.id).subscribe(() => {
      this.pushHistorySnapshot();
      this.sections.update((list) => list.filter((s) => s.id !== sec.id));
      this.lastSnapshot = JSON.stringify(this.sections());
      if (this.selectedSectionId() === sec.id) {
        const next = this.sections()[0] ?? null;
        this.selectedSectionId.set(next?.id ?? null);
        if (next) this.selectSection(next);
      }
      this.flashNotice(`Removed '${sec.sectionName}'.`);
    });
  }

  openMediaPicker(field: string, type: MediaType | '' = ''): void {
    this.mediaPickerTarget.set({ field, type });
  }

  onMediaSelected(media: MediaDto): void {
    const target = this.mediaPickerTarget();
    if (!target) return;

    if (target.field === 'style.backgroundImageUrl') {
      this.designForm.controls.backgroundType.setValue('image');
      this.designForm.controls.backgroundImageUrl.setValue(media.publicUrl);
    } else if (target.field === 'style.backgroundVideoUrl') {
      this.designForm.controls.backgroundType.setValue('video');
      this.designForm.controls.backgroundVideoUrl.setValue(media.publicUrl);
    } else if (target.field === 'imageUrl') {
      this.contentForm.controls.imageUrl.setValue(media.publicUrl);
    } else if (target.field === 'videoUrl') {
      this.contentForm.controls.videoUrl.setValue(media.publicUrl);
    }

    this.mediaPickerTarget.set(null);
  }

  checkPageSlug(): void {
    const p = this.page();
    const rawSlug = this.pageForm.controls.slug.value.trim();
    if (!p || !rawSlug) {
      this.slugMsg.set('');
      return;
    }
    this.api.checkSlug(rawSlug, p.id).subscribe((res) => {
      if (res.success && res.data) {
        this.slugAvailable.set(res.data.isAvailable);
        if (!res.data.isAvailable) {
          this.pageForm.controls.slug.setErrors({
            ...(this.pageForm.controls.slug.errors ?? {}),
            slugTaken: `Slug '/${res.data.normalizedSlug}' is already taken.`
          });
          this.slugMsg.set('');
        } else {
          const errs = this.pageForm.controls.slug.errors;
          if (errs && errs['slugTaken']) {
            const { slugTaken: _, ...rest } = errs;
            this.pageForm.controls.slug.setErrors(Object.keys(rest).length ? rest : null);
          }
          this.slugMsg.set(`✓ /${res.data.normalizedSlug} available`);
        }
      }
    });
  }

  private validateBuilderBeforeSave(): boolean {
    this.builderSubmitted.set(true);
    this.error.set(null);

    if (this.pageForm.invalid || !this.slugAvailable()) {
      markFormTreeTouched(this.pageForm);
      this.inspectorMode.set('page');
      this.mobilePane.set('right');
      this.error.set('Please fix invalid Page & SEO settings before saving.');
      focusFirstInvalidControl(this.elRef.nativeElement);
      return false;
    }

    if (this.selectedSection()) {
      this.applyConditionalValidators(this.selectedSection()!.sectionType);
      this.applyDesignConditionalValidators();

      if (this.contentForm.invalid) {
        markFormTreeTouched(this.contentForm);
        this.inspectorMode.set('section');
        this.sectionTab.set('content');
        this.mobilePane.set('right');
        this.error.set(`Please fix required content fields in '${this.selectedSection()!.sectionName}'.`);
        focusFirstInvalidControl(this.elRef.nativeElement);
        return false;
      }

      if (this.designForm.invalid) {
        markFormTreeTouched(this.designForm);
        this.inspectorMode.set('section');
        this.sectionTab.set('design');
        this.mobilePane.set('right');
        this.error.set(`Please fix invalid design settings in '${this.selectedSection()!.sectionName}'.`);
        focusFirstInvalidControl(this.elRef.nativeElement);
        return false;
      }

      if (this.motionForm.invalid) {
        markFormTreeTouched(this.motionForm);
        this.inspectorMode.set('section');
        this.sectionTab.set('motion');
        this.mobilePane.set('right');
        this.error.set(`Please fix invalid animation or responsive settings in '${this.selectedSection()!.sectionName}'.`);
        focusFirstInvalidControl(this.elRef.nativeElement);
        return false;
      }
    }

    // Validate all other sections in the page
    for (const sec of this.sections()) {
      if (sec.id === this.selectedSectionId()) continue;
      const errMsg = this.validateSectionSnapshot(sec);
      if (errMsg) {
        this.selectSection(sec);
        markFormTreeTouched(this.contentForm);
        markFormTreeTouched(this.designForm);
        this.sectionTab.set('content');
        this.mobilePane.set('right');
        this.error.set(errMsg);
        focusFirstInvalidControl(this.elRef.nativeElement);
        return false;
      }
    }

    return true;
  }

  private validateSectionSnapshot(sec: SectionDto): string | null {
    if (!sec.sectionName.trim()) return 'Every section must have a valid Section Name.';
    const content = safeParseJson<Record<string, any>>(sec.sectionContentJson, {});
    const type = sec.sectionType.toLowerCase();

    if (type !== 'footer' && type !== 'custom' && !String(content['heading'] ?? '').trim()) {
      return `Section '${sec.sectionName}' requires a Heading.`;
    }
    if (type === 'about') {
      const plain = String(content['richText'] ?? '').replace(/<[^>]*>/g, '').trim();
      if (!plain) return `About section '${sec.sectionName}' requires a description.`;
    }
    if (type === 'video' && !String(content['videoUrl'] ?? '').trim()) {
      return `Video section '${sec.sectionName}' requires a Video URL.`;
    }
    if (type === 'gallery' && (!Array.isArray(content['images']) || content['images'].length === 0)) {
      return `Gallery section '${sec.sectionName}' requires at least 1 image.`;
    }
    return null;
  }

  saveDraft(changeNote = 'Saved from Page Builder'): void {
    const p = this.page();
    if (!p || this.saving() || this.publishing()) return;
    if (!this.validateBuilderBeforeSave()) return;

    this.saving.set(true);
    const payload = this.buildDraftPayload(p.id, changeNote);

    this.api.saveDraft(p.id, payload).subscribe({
      next: (res) => {
        this.saving.set(false);
        if (res.success && res.data) {
          this.page.set(res.data);
          this.sections.set([...res.data.sections].sort((a, b) => a.sectionOrder - b.sectionOrder));
          this.lastSnapshot = JSON.stringify(this.sections());
          this.flashNotice(`Draft saved (v${res.data.currentVersionNumber}).`);
        }
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(extractBackendErrors(err, 'Failed to save draft.'));
      }
    });
  }

  publishPage(): void {
    const p = this.page();
    if (!p || this.saving() || this.publishing()) return;
    if (!this.validateBuilderBeforeSave()) return;

    this.publishing.set(true);
    const payload = this.buildDraftPayload(p.id, 'Pre-publish draft sync');

    this.api.saveDraft(p.id, payload).subscribe({
      next: () => {
        this.api.publishPage(p.id, 'Published via Page Builder').subscribe({
          next: (pubRes) => {
            this.publishing.set(false);
            if (pubRes.success && pubRes.data) {
              this.page.set(pubRes.data);
              this.flashNotice(`Published live at /${pubRes.data.slug}!`);
            }
          },
          error: (err) => {
            this.publishing.set(false);
            this.error.set(extractBackendErrors(err, 'Publish failed.'));
          }
        });
      },
      error: (err) => {
        this.publishing.set(false);
        this.error.set(extractBackendErrors(err, 'Could not save draft before publishing.'));
      }
    });
  }

  unpublishPage(): void {
    const p = this.page();
    if (!p) return;
    this.api.unpublishPage(p.id).subscribe((res) => {
      if (res.success) {
        this.page.set(res.data);
        this.flashNotice('Page unpublished.');
      }
    });
  }

  private buildDraftPayload(_pageId: string, changeNote: string) {
    const pVal = this.pageForm.getRawValue();
    return {
      pageName: pVal.pageName.trim(),
      slug: pVal.slug.trim().toLowerCase(),
      pageTitle: pVal.pageTitle.trim(),
      metaTitle: pVal.metaTitle.trim() || undefined,
      metaDescription: pVal.metaDescription.trim() || undefined,
      metaKeywords: pVal.metaKeywords.trim() || undefined,
      showHeader: pVal.showHeader,
      showFooter: pVal.showFooter,
      changeNote,
      sections: this.sections().map((s, idx) => ({
        id: s.id,
        templateId: s.templateId,
        sectionType: s.sectionType,
        sectionName: s.sectionName.trim(),
        sectionOrder: idx + 1,
        sectionContentJson: s.sectionContentJson,
        sectionStyleJson: s.sectionStyleJson,
        animationJson: s.animationJson,
        responsiveJson: s.responsiveJson,
        isVisible: s.isVisible
      }))
    };
  }

  private flashNotice(msg: string): void {
    this.notice.set(msg);
    setTimeout(() => {
      if (this.notice() === msg) this.notice.set(null);
    }, 3500);
  }
}
