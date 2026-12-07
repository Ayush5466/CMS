import { Component, ElementRef, HostListener, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  ValidatorFn,
  Validators
} from '@angular/forms';
import { Subscription } from 'rxjs';
import {
  CreateSectionTemplateRequest,
  MediaDto,
  MediaType,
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
import { CmsConfirmModalComponent } from '../shared/cms-confirm-modal.component';
import { CmsFormFieldComponent } from '../shared/cms-form-field.component';
import { CmsIconComponent } from '../shared/cms-icon.component';
import {
  SECTION_TYPE_SCHEMAS,
  SectionTypeSchema,
  TEMPLATE_CATEGORIES,
  TemplateFieldDef,
  getSectionSchema
} from './section-template-schema';

export type TemplateSortOption = 'updatedDesc' | 'updatedAsc' | 'nameAsc' | 'nameDesc' | 'categoryAsc' | 'typeAsc';
export type DrawerTab = 'general' | 'content' | 'style' | 'motion' | 'preview';

interface MediaPickerTarget {
  target: 'thumbnail' | 'styleBgImage' | 'styleBgVideo' | 'contentField' | 'collectionField';
  fieldKey?: string;
  collectionIndex?: number;
  mediaType: MediaType | '';
}

@Component({
  selector: 'app-admin-templates',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    CmsIconComponent,
    CmsFormFieldComponent,
    CmsConfirmModalComponent,
    MediaPickerModalComponent,
    DynamicSectionHostComponent
  ],
  templateUrl: './admin-templates.component.html',
  styleUrl: './admin-templates.component.scss'
})
export class AdminTemplatesComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(CmsApiService);
  private readonly elRef = inject(ElementRef<HTMLElement>);

  // Listing state
  templates = signal<SectionTemplateDto[]>([]);
  sectionTypes = signal<SectionTypeDto[]>([]);
  loading = signal(true);
  notice = signal<string | null>(null);
  error = signal<string | null>(null);
  brokenThumbIds = signal<Record<string, boolean>>({});

  // Filters, sorting, pagination
  searchTerm = signal('');
  selectedCategory = signal('');
  selectedType = signal('');
  selectedStatus = signal<'all' | 'active' | 'inactive'>('all');
  sortBy = signal<TemplateSortOption>('updatedDesc');
  pageNumber = signal(1);
  pageSize = signal(9);

  // Create / Edit Drawer state
  drawerOpen = signal(false);
  drawerLoading = signal(false);
  editingTemplateId = signal<string | null>(null);
  editingIsSystem = signal(false);
  drawerTab = signal<DrawerTab>('general');
  drawerSubmitted = signal(false);
  saving = signal(false);
  drawerError = signal<string | null>(null);
  uploadingThumbnail = signal(false);
  thumbnailUploadError = signal<string | null>(null);
  showRawJson = signal(false);
  rawJsonError = signal<string | null>(null);

  // Preview Modal state
  previewModalOpen = signal(false);
  previewTemplate = signal<SectionTemplateDto | null>(null);
  previewViewport = signal<PreviewViewport>('desktop');
  previewAnimKey = signal(0);

  // Drawer Live Preview state
  drawerPreviewViewport = signal<PreviewViewport>('desktop');
  drawerPreviewAnimKey = signal(0);

  // Duplicate & Delete state
  duplicatingId = signal<string | null>(null);
  deleteTarget = signal<SectionTemplateDto | null>(null);
  deleting = signal(false);

  // Media Picker state
  mediaPicker = signal<MediaPickerTarget | null>(null);

  // Dynamic schema state
  activeSchema = signal<SectionTypeSchema>(SECTION_TYPE_SCHEMAS['hero']);
  private rawContentExtras: Record<string, any> = {};
  private formSubs: Subscription[] = [];
  private isHydrating = false;

  // Forms
  metaForm = this.fb.nonNullable.group({
    name: ['', [CmsValidators.trimmedRequired('Template name is required.'), CmsValidators.trimmedMinLength(2), CmsValidators.trimmedMaxLength(150)]],
    category: ['Hero', [CmsValidators.trimmedRequired('Category is required.'), CmsValidators.trimmedMaxLength(80)]],
    sectionTypeKey: ['', [CmsValidators.trimmedRequired('Section type is required.')]],
    description: ['', [CmsValidators.trimmedMaxLength(500)]],
    thumbnailUrl: ['', [CmsValidators.urlOrPath(), CmsValidators.trimmedMaxLength(500)]],
    isActive: [true]
  });

  contentFieldsForm = new FormGroup<Record<string, AbstractControl>>({});
  contentItemsArray = this.fb.array<FormGroup>([]);
  rawContentJsonControl = this.fb.nonNullable.control('{}');

  styleForm = this.fb.nonNullable.group({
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
    hoverAnimation: ['lift' as NonNullable<SectionAnimationConfig['hoverAnimation']>],
    durationMs: [700, [Validators.min(100), Validators.max(3000)]],
    delayMs: [0, [Validators.min(0), Validators.max(2000)]],
    desktopColumns: [3, [Validators.min(1), Validators.max(6)]],
    desktopHidden: [false],
    desktopPaddingScale: [1.0, [Validators.min(0.4), Validators.max(2)]],
    desktopFontScale: [1.0, [Validators.min(0.6), Validators.max(1.5)]],
    tabletColumns: [2, [Validators.min(1), Validators.max(4)]],
    tabletHidden: [false],
    tabletPaddingScale: [0.85, [Validators.min(0.4), Validators.max(2)]],
    tabletFontScale: [0.95, [Validators.min(0.6), Validators.max(1.5)]],
    mobileColumns: [1, [Validators.min(1), Validators.max(2)]],
    mobileHidden: [false],
    mobilePaddingScale: [0.7, [Validators.min(0.4), Validators.max(2)]],
    mobileFontScale: [0.9, [Validators.min(0.6), Validators.max(1.5)]]
  });

  // Live snapshot signal for drawer preview
  private draftVersion = signal(0);

  readonly availableCategories = computed(() => {
    const set = new Set<string>(TEMPLATE_CATEGORIES);
    for (const t of this.templates()) {
      if (t.category?.trim()) set.add(t.category.trim());
    }
    for (const st of this.sectionTypes()) {
      if (st.category?.trim()) set.add(st.category.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  });

  readonly stats = computed(() => {
    const all = this.templates();
    const active = all.filter((t) => t.isActive !== false).length;
    const system = all.filter((t) => t.isSystemTemplate).length;
    return { total: all.length, active, inactive: all.length - active, system };
  });

  readonly hasActiveFilters = computed(() =>
    !!this.searchTerm().trim() ||
    !!this.selectedCategory() ||
    !!this.selectedType() ||
    this.selectedStatus() !== 'all'
  );

  readonly filteredAndSortedTemplates = computed(() => {
    const q = this.searchTerm().trim().toLowerCase();
    const cat = this.selectedCategory().trim().toLowerCase();
    const type = this.selectedType().trim().toLowerCase();
    const status = this.selectedStatus();
    const sort = this.sortBy();

    const filtered = this.templates().filter((t) => {
      if (cat && t.category.toLowerCase() !== cat) return false;
      if (type && t.sectionTypeKey.toLowerCase() !== type) return false;
      const isActive = t.isActive !== false;
      if (status === 'active' && !isActive) return false;
      if (status === 'inactive' && isActive) return false;
      if (q) {
        const hay = `${t.name} ${t.description ?? ''} ${t.category} ${t.sectionTypeKey} ${this.getSectionTypeLabel(t.sectionTypeKey)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sort) {
        case 'nameAsc':
          return a.name.localeCompare(b.name);
        case 'nameDesc':
          return b.name.localeCompare(a.name);
        case 'categoryAsc':
          return a.category.localeCompare(b.category) || a.name.localeCompare(b.name);
        case 'typeAsc':
          return a.sectionTypeKey.localeCompare(b.sectionTypeKey) || a.name.localeCompare(b.name);
        case 'updatedAsc':
          return this.timestampOf(a) - this.timestampOf(b);
        case 'updatedDesc':
        default:
          return this.timestampOf(b) - this.timestampOf(a);
      }
    });
  });

  readonly totalFiltered = computed(() => this.filteredAndSortedTemplates().length);
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.totalFiltered() / this.pageSize())));

  readonly pagedTemplates = computed(() => {
    const page = Math.min(this.pageNumber(), this.totalPages());
    const size = this.pageSize();
    const start = (page - 1) * size;
    return this.filteredAndSortedTemplates().slice(start, start + size);
  });

  readonly pageRangeLabel = computed(() => {
    const total = this.totalFiltered();
    if (total === 0) return '0 results';
    const page = Math.min(this.pageNumber(), this.totalPages());
    const start = (page - 1) * this.pageSize() + 1;
    const end = Math.min(total, page * this.pageSize());
    return `Showing ${start}–${end} of ${total}`;
  });

  readonly pageNumbers = computed(() => {
    const total = this.totalPages();
    const current = Math.min(this.pageNumber(), total);
    const pages: number[] = [];
    const start = Math.max(1, current - 2);
    const end = Math.min(total, start + 4);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  });

  readonly previewModalSection = computed<SectionDto | null>(() => {
    const tpl = this.previewTemplate();
    this.previewAnimKey();
    if (!tpl) return null;
    return this.templateToSectionDto(tpl);
  });

  readonly drawerLiveSection = computed<SectionDto>(() => {
    this.draftVersion();
    this.drawerPreviewAnimKey();
    const meta = this.metaForm.getRawValue();
    return {
      id: this.editingTemplateId() ?? 'draft-preview',
      pageId: 'preview',
      sectionType: meta.sectionTypeKey || 'custom',
      sectionName: meta.name || 'Template Preview',
      sectionOrder: 1,
      sectionContentJson: this.serializeContentJson(),
      sectionStyleJson: this.serializeStyleJson(),
      animationJson: this.serializeAnimationJson(),
      responsiveJson: this.serializeResponsiveJson(),
      isVisible: true,
      isActive: meta.isActive,
      createdAt: new Date().toISOString()
    };
  });

  ngOnInit(): void {
    this.loadInitialData();

    this.formSubs.push(
      this.metaForm.valueChanges.subscribe(() => {
        if (!this.isHydrating) this.bumpDraftPreview();
      }),
      this.contentFieldsForm.valueChanges.subscribe(() => {
        if (!this.isHydrating) {
          this.syncContactEmailValidator();
          this.syncRawJsonFromForm();
          this.bumpDraftPreview();
        }
      }),
      this.contentItemsArray.valueChanges.subscribe(() => {
        if (!this.isHydrating) {
          this.syncRawJsonFromForm();
          this.bumpDraftPreview();
        }
      }),
      this.styleForm.valueChanges.subscribe(() => {
        if (!this.isHydrating) {
          this.applyStyleConditionalValidators();
          this.bumpDraftPreview();
        }
      }),
      this.motionForm.valueChanges.subscribe(() => {
        if (!this.isHydrating) this.bumpDraftPreview();
      })
    );
  }

  ngOnDestroy(): void {
    this.formSubs.forEach((s) => s.unsubscribe());
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.mediaPicker() || this.deleteTarget()) return;
    if (this.previewModalOpen()) {
      this.closePreviewModal();
    } else if (this.drawerOpen() && !this.saving()) {
      this.closeDrawer();
    }
  }

  loadInitialData(): void {
    this.loading.set(true);
    this.api.getSectionTypes().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.sectionTypes.set(res.data);
        }
      }
    });
    this.loadTemplates();
  }

  loadTemplates(): void {
    this.loading.set(true);
    this.api.getTemplates().subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success && res.data) {
          this.templates.set(res.data);
          this.brokenThumbIds.set({});
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(extractBackendErrors(err, 'Failed to load section templates.'));
      }
    });
  }

  // Filter & Pagination handlers
  onFilterChanged(): void {
    this.pageNumber.set(1);
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.selectedCategory.set('');
    this.selectedType.set('');
    this.selectedStatus.set('all');
    this.pageNumber.set(1);
  }

  setPage(page: number): void {
    const clamped = Math.max(1, Math.min(page, this.totalPages()));
    this.pageNumber.set(clamped);
  }

  onPageSizeChange(size: number): void {
    this.pageSize.set(Number(size) || 9);
    this.pageNumber.set(1);
  }

  // Card helpers
  getSectionTypeLabel(typeKey: string): string {
    const match = this.sectionTypes().find((t) => t.typeKey.toLowerCase() === (typeKey || '').toLowerCase());
    return match?.displayName ?? typeKey;
  }

  getCardPreviewStyle(tpl: SectionTemplateDto): Record<string, string> {
    const style = safeParseJson<SectionStyleConfig>(tpl.styleJson, {});
    if (style.backgroundType === 'gradient') {
      return {
        background: `linear-gradient(${style.gradientAngle ?? 135}deg, ${style.gradientFrom || '#050816'}, ${style.gradientTo || '#3a1c91'})`,
        color: style.headingColor || '#ffffff'
      };
    }
    if (style.backgroundType === 'image' && style.backgroundImageUrl) {
      return {
        backgroundImage: `linear-gradient(rgba(15,23,42,0.45), rgba(15,23,42,0.6)), url("${style.backgroundImageUrl}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: '#ffffff'
      };
    }
    const bg = style.backgroundColor && style.backgroundColor !== '#ffffff' ? style.backgroundColor : '#f8fafc';
    return {
      backgroundColor: bg,
      color: style.headingColor || '#0f172a'
    };
  }

  getCardHeadingSnippet(tpl: SectionTemplateDto): string {
    const content = safeParseJson<Record<string, any>>(tpl.contentJson, {});
    return String(content['heading'] || content['brandName'] || tpl.name);
  }

  getCardSubheadingSnippet(tpl: SectionTemplateDto): string {
    const content = safeParseJson<Record<string, any>>(tpl.contentJson, {});
    return String(content['subheading'] || content['tagline'] || tpl.description || '');
  }

  markThumbBroken(id: string): void {
    this.brokenThumbIds.update((curr) => ({ ...curr, [id]: true }));
  }

  // Create Drawer
  openCreateDrawer(): void {
    const types = this.sectionTypes();
    const defaultType = types.find((t) => t.typeKey === 'hero') ?? types[0];
    const typeKey = defaultType?.typeKey ?? 'hero';

    this.editingTemplateId.set(null);
    this.editingIsSystem.set(false);
    this.drawerTab.set('general');
    this.drawerSubmitted.set(false);
    this.drawerError.set(null);
    this.thumbnailUploadError.set(null);
    this.showRawJson.set(false);
    this.rawJsonError.set(null);
    this.drawerLoading.set(false);
    this.drawerOpen.set(true);

    this.isHydrating = true;
    this.metaForm.reset({
      name: '',
      category: defaultType?.category ?? 'Hero',
      sectionTypeKey: typeKey,
      description: '',
      thumbnailUrl: '',
      isActive: true
    }, { emitEvent: false });

    const contentObj = safeParseJson<Record<string, any>>(defaultType?.defaultContentJson, {});
    const styleObj = safeParseJson<SectionStyleConfig>(defaultType?.defaultStyleJson, {});
    const animObj = safeParseJson<SectionAnimationConfig>(defaultType?.defaultAnimationJson, {});
    const respObj = safeParseJson<SectionResponsiveConfig>(defaultType?.defaultResponsiveJson, {});

    this.rebuildDynamicContentForm(typeKey, contentObj);
    this.hydrateStyleAndMotion(styleObj, animObj, respObj, typeKey);
    this.isHydrating = false;
    this.bumpDraftPreview();
  }

  // Edit Drawer (always fetches latest record by ID)
  openEditDrawer(tpl: SectionTemplateDto): void {
    this.editingTemplateId.set(tpl.id);
    this.editingIsSystem.set(tpl.isSystemTemplate);
    this.drawerTab.set('general');
    this.drawerSubmitted.set(false);
    this.drawerError.set(null);
    this.thumbnailUploadError.set(null);
    this.showRawJson.set(false);
    this.rawJsonError.set(null);
    this.drawerLoading.set(true);
    this.drawerOpen.set(true);

    this.api.getTemplateById(tpl.id).subscribe({
      next: (res) => {
        this.drawerLoading.set(false);
        if (res.success && res.data) {
          this.hydrateFormFromTemplate(res.data);
        } else {
          this.hydrateFormFromTemplate(tpl);
        }
      },
      error: (err) => {
        this.drawerLoading.set(false);
        this.drawerError.set(extractBackendErrors(err, 'Could not fetch template details.'));
        this.hydrateFormFromTemplate(tpl);
      }
    });
  }

  private hydrateFormFromTemplate(tpl: SectionTemplateDto): void {
    this.isHydrating = true;
    this.editingIsSystem.set(tpl.isSystemTemplate);

    this.metaForm.reset({
      name: tpl.name,
      category: tpl.category,
      sectionTypeKey: tpl.sectionTypeKey,
      description: tpl.description ?? '',
      thumbnailUrl: tpl.thumbnailUrl ?? '',
      isActive: tpl.isActive !== false
    }, { emitEvent: false });

    const contentObj = safeParseJson<Record<string, any>>(tpl.contentJson, {});
    const styleObj = safeParseJson<SectionStyleConfig>(tpl.styleJson, {});
    const animObj = safeParseJson<SectionAnimationConfig>(tpl.animationJson, {});
    const respObj = safeParseJson<SectionResponsiveConfig>(tpl.responsiveJson, {});

    this.rebuildDynamicContentForm(tpl.sectionTypeKey, contentObj);
    this.hydrateStyleAndMotion(styleObj, animObj, respObj, tpl.sectionTypeKey);
    this.isHydrating = false;
    this.bumpDraftPreview();
  }

  onSectionTypeChanged(newTypeKey: string): void {
    if (!newTypeKey || this.isHydrating) return;
    const typeMeta = this.sectionTypes().find((t) => t.typeKey === newTypeKey);

    this.isHydrating = true;
    if (!this.editingTemplateId() && typeMeta?.category) {
      this.metaForm.controls.category.setValue(typeMeta.category, { emitEvent: false });
    }

    const currentSerialized = safeParseJson<Record<string, any>>(this.serializeContentJson(), {});
    const defaultContent = safeParseJson<Record<string, any>>(typeMeta?.defaultContentJson, {});

    if (this.editingTemplateId()) {
      // Preserve shared scalar fields (heading, subheading, tag) while adopting defaults for new type-specific fields
      const merged = { ...defaultContent };
      for (const key of ['heading', 'subheading', 'tag']) {
        if (typeof currentSerialized[key] === 'string' && currentSerialized[key].trim()) {
          merged[key] = currentSerialized[key];
        }
      }
      this.rebuildDynamicContentForm(newTypeKey, merged);
    } else {
      this.rebuildDynamicContentForm(newTypeKey, defaultContent);
      const styleObj = safeParseJson<SectionStyleConfig>(typeMeta?.defaultStyleJson, {});
      const animObj = safeParseJson<SectionAnimationConfig>(typeMeta?.defaultAnimationJson, {});
      const respObj = safeParseJson<SectionResponsiveConfig>(typeMeta?.defaultResponsiveJson, {});
      this.hydrateStyleAndMotion(styleObj, animObj, respObj, newTypeKey);
    }

    this.isHydrating = false;
    this.bumpDraftPreview();
  }

  resetContentToSectionDefaults(): void {
    const typeKey = this.metaForm.controls.sectionTypeKey.value;
    const typeMeta = this.sectionTypes().find((t) => t.typeKey === typeKey);
    const defaultContent = safeParseJson<Record<string, any>>(typeMeta?.defaultContentJson, {});
    this.isHydrating = true;
    this.rebuildDynamicContentForm(typeKey, defaultContent);
    this.isHydrating = false;
    this.rawJsonError.set(null);
    this.bumpDraftPreview();
  }

  closeDrawer(): void {
    if (this.saving()) return;
    this.drawerOpen.set(false);
  }

  // Dynamic Content Form Builder
  private rebuildDynamicContentForm(typeKey: string, contentObj: Record<string, any>): void {
    const schema = getSectionSchema(typeKey);
    this.activeSchema.set(schema);

    // Clear existing controls
    Object.keys(this.contentFieldsForm.controls).forEach((k) => {
      this.contentFieldsForm.removeControl(k, { emitEvent: false });
    });
    this.contentItemsArray.clear({ emitEvent: false });

    const knownKeys = new Set<string>(schema.fields.map((f) => f.key));
    if (schema.collection) knownKeys.add(schema.collection.key);

    // Preserve unknown keys so round-tripping never loses custom JSON properties
    const extras: Record<string, any> = {};
    for (const [k, v] of Object.entries(contentObj)) {
      if (!knownKeys.has(k)) extras[k] = v;
    }
    this.rawContentExtras = extras;

    for (const field of schema.fields) {
      let initialVal: any = contentObj[field.key];
      if (initialVal === undefined || initialVal === null) {
        if (field.type === 'toggle') {
          initialVal = field.key === 'muted' || field.key === 'controls' || field.key === 'enableEmailContact';
        } else if (field.type === 'select' && field.options?.length) {
          initialVal = field.options[0].value;
        } else {
          initialVal = '';
        }
      }
      const ctrl = new FormControl(initialVal, { nonNullable: false, validators: this.buildFieldValidators(field) });
      this.contentFieldsForm.addControl(field.key, ctrl, { emitEvent: false });
    }

    if (schema.collection) {
      const col = schema.collection;
      const arr = Array.isArray(contentObj[col.key]) ? contentObj[col.key] : [];
      for (const item of arr) {
        this.contentItemsArray.push(this.createCollectionItemGroup(col.fields, item), { emitEvent: false });
      }
      if ((col.minItems ?? 0) > 0) {
        this.contentItemsArray.setValidators(this.minItemsValidator(col.minItems!));
      } else {
        this.contentItemsArray.clearValidators();
      }
      this.contentItemsArray.updateValueAndValidity({ emitEvent: false });
    } else {
      this.contentItemsArray.clearValidators();
      this.contentItemsArray.updateValueAndValidity({ emitEvent: false });
    }

    this.syncContactEmailValidator();
    this.syncRawJsonFromForm();
  }

  private buildFieldValidators(field: TemplateFieldDef): ValidatorFn[] {
    const validators: ValidatorFn[] = [];
    if (field.required) {
      if (field.type === 'richtext') {
        validators.push(CmsValidators.richTextRequired(`${field.label} is required.`));
      } else if (field.type !== 'toggle') {
        validators.push(CmsValidators.trimmedRequired(`${field.label} is required.`));
      }
    }
    if (field.maxLength) {
      validators.push(CmsValidators.trimmedMaxLength(field.maxLength));
    }
    if (field.type === 'url' || field.type === 'media-image' || field.type === 'media-video') {
      validators.push(CmsValidators.urlOrPath());
    } else if (field.type === 'email') {
      validators.push(Validators.email);
    } else if (field.type === 'phone') {
      validators.push(CmsValidators.phoneNumber());
    } else if (field.type === 'color') {
      validators.push(CmsValidators.hexColor());
    } else if (field.type === 'number') {
      validators.push(Validators.min(1), Validators.max(5));
    }
    return validators;
  }

  private minItemsValidator(min: number): ValidatorFn {
    return (control: AbstractControl) => {
      const arr = control as FormArray;
      return arr.length < min ? { minItems: `At least ${min} item(s) required.` } : null;
    };
  }

  private createCollectionItemGroup(fields: TemplateFieldDef[], itemData: Record<string, any> = {}): FormGroup {
    const groupControls: Record<string, FormControl<any>> = {};
    for (const f of fields) {
      let val = itemData[f.key];
      if (f.type === 'tags') {
        val = Array.isArray(val) ? val.join('\n') : String(val ?? '');
      } else if (f.type === 'toggle') {
        val = !!val;
      } else if (f.type === 'number') {
        val = val ?? 5;
      } else if (f.type === 'color') {
        val = val || '#3a1c91';
      } else {
        val = val ?? '';
      }
      groupControls[f.key] = new FormControl(val, { nonNullable: false, validators: this.buildFieldValidators(f) });
    }
    return this.fb.group(groupControls);
  }

  private syncContactEmailValidator(): void {
    const schema = this.activeSchema();
    if (schema.sectionTypeKey !== 'contact') return;
    const emailCtrl = this.contentFieldsForm.get('email');
    const enableCtrl = this.contentFieldsForm.get('enableEmailContact');
    if (!emailCtrl) return;

    const requireEmail = enableCtrl ? enableCtrl.value !== false : true;
    emailCtrl.setValidators(
      requireEmail
        ? [CmsValidators.trimmedRequired('Contact email is required.'), Validators.email]
        : [Validators.email]
    );
    emailCtrl.updateValueAndValidity({ emitEvent: false });
  }

  addCollectionItem(): void {
    const col = this.activeSchema().collection;
    if (!col) return;
    const grp = this.createCollectionItemGroup(col.fields, col.defaultItem());
    this.contentItemsArray.push(grp);
    this.contentItemsArray.markAsDirty();
  }

  removeCollectionItem(index: number): void {
    this.contentItemsArray.removeAt(index);
    this.contentItemsArray.markAsDirty();
    this.contentItemsArray.markAsTouched();
  }

  moveCollectionItem(index: number, delta: number): void {
    const target = index + delta;
    if (target < 0 || target >= this.contentItemsArray.length) return;
    const ctrl = this.contentItemsArray.at(index);
    this.contentItemsArray.removeAt(index);
    this.contentItemsArray.insert(target, ctrl);
    this.contentItemsArray.markAsDirty();
  }

  insertRichTextSnippet(fieldKey: string, tag: 'b' | 'i' | 'h3' | 'ul' | 'a'): void {
    const ctrl = this.contentFieldsForm.get(fieldKey);
    if (!ctrl) return;
    const curr = String(ctrl.value ?? '');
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
    ctrl.setValue(`${curr}${curr ? '\n' : ''}${snippet}`);
    ctrl.markAsDirty();
  }

  getContentControl(key: string): FormControl<any> | null {
    return (this.contentFieldsForm.get(key) as FormControl<any>) ?? null;
  }

  getItemControl(itemGroup: AbstractControl, key: string): FormControl<any> | null {
    return ((itemGroup as FormGroup).get(key) as FormControl<any>) ?? null;
  }

  applyRawJsonToForm(): void {
    const raw = this.rawContentJsonControl.value.trim();
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        this.rawJsonError.set('Content JSON must be a valid JSON object ({ ... }).');
        return;
      }
      this.rawJsonError.set(null);
      this.isHydrating = true;
      this.rebuildDynamicContentForm(this.metaForm.controls.sectionTypeKey.value, parsed);
      this.isHydrating = false;
      this.bumpDraftPreview();
    } catch {
      this.rawJsonError.set('Invalid JSON syntax. Please check quotes and commas.');
    }
  }

  private syncRawJsonFromForm(): void {
    const pretty = JSON.stringify(JSON.parse(this.serializeContentJson()), null, 2);
    this.rawContentJsonControl.setValue(pretty, { emitEvent: false });
  }

  private hydrateStyleAndMotion(
    style: SectionStyleConfig,
    anim: SectionAnimationConfig,
    resp: SectionResponsiveConfig,
    typeKey: string
  ): void {
    const defaultCols = getSectionSchema(typeKey).defaultGridColumns ?? 3;
    this.styleForm.reset({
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

    this.motionForm.reset({
      entranceAnimation: anim.entranceAnimation ?? 'fade-up',
      hoverAnimation: anim.hoverAnimation ?? 'lift',
      durationMs: anim.durationMs ?? 700,
      delayMs: anim.delayMs ?? 0,
      desktopColumns: resp.desktop?.columns ?? defaultCols,
      desktopHidden: !!resp.desktop?.hidden,
      desktopPaddingScale: resp.desktop?.paddingScale ?? 1.0,
      desktopFontScale: resp.desktop?.fontSizeScale ?? 1.0,
      tabletColumns: resp.tablet?.columns ?? Math.min(2, defaultCols),
      tabletHidden: !!resp.tablet?.hidden,
      tabletPaddingScale: resp.tablet?.paddingScale ?? 0.85,
      tabletFontScale: resp.tablet?.fontSizeScale ?? 0.95,
      mobileColumns: resp.mobile?.columns ?? 1,
      mobileHidden: !!resp.mobile?.hidden,
      mobilePaddingScale: resp.mobile?.paddingScale ?? 0.7,
      mobileFontScale: resp.mobile?.fontSizeScale ?? 0.9
    }, { emitEvent: false });

    this.applyStyleConditionalValidators();
  }

  private applyStyleConditionalValidators(): void {
    const s = this.styleForm.controls;
    const bgType = s.backgroundType.value;

    s.backgroundColor.setValidators(bgType === 'solid' ? [CmsValidators.trimmedRequired('Background color is required.'), CmsValidators.hexColor()] : [CmsValidators.hexColor()]);
    s.gradientFrom.setValidators(bgType === 'gradient' ? [CmsValidators.trimmedRequired('Gradient start color is required.'), CmsValidators.hexColor()] : [CmsValidators.hexColor()]);
    s.gradientTo.setValidators(bgType === 'gradient' ? [CmsValidators.trimmedRequired('Gradient end color is required.'), CmsValidators.hexColor()] : [CmsValidators.hexColor()]);
    s.backgroundImageUrl.setValidators(bgType === 'image' ? [CmsValidators.trimmedRequired('Background image is required.'), CmsValidators.urlOrPath()] : [CmsValidators.urlOrPath()]);
    s.backgroundVideoUrl.setValidators(bgType === 'video' ? [CmsValidators.trimmedRequired('Background video is required.'), CmsValidators.urlOrPath()] : [CmsValidators.urlOrPath()]);

    [s.backgroundColor, s.gradientFrom, s.gradientTo, s.backgroundImageUrl, s.backgroundVideoUrl].forEach((c) =>
      c.updateValueAndValidity({ emitEvent: false })
    );
  }

  // Thumbnail & Media Picker
  onThumbnailFileSelected(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    inputEl.value = '';
    if (!file) return;

    const fileErr = CmsValidators.validateMediaFile(file);
    if (fileErr) {
      this.thumbnailUploadError.set(fileErr);
      return;
    }
    if (!file.type.startsWith('image/') && !/\.(jpg|jpeg|png|webp|gif|ico)$/i.test(file.name)) {
      this.thumbnailUploadError.set('Thumbnail must be an image file (jpg, jpeg, png, webp, gif, ico).');
      return;
    }

    this.thumbnailUploadError.set(null);
    this.uploadingThumbnail.set(true);
    this.api.uploadMedia(file, { title: this.metaForm.controls.name.value || 'Template Thumbnail' }).subscribe({
      next: (res) => {
        this.uploadingThumbnail.set(false);
        if (res.success && res.data) {
          this.metaForm.controls.thumbnailUrl.setValue(res.data.publicUrl);
          this.metaForm.controls.thumbnailUrl.markAsDirty();
        }
      },
      error: (err) => {
        this.uploadingThumbnail.set(false);
        this.thumbnailUploadError.set(extractBackendErrors(err, 'Failed to upload thumbnail image.'));
      }
    });
  }

  clearThumbnail(): void {
    this.metaForm.controls.thumbnailUrl.setValue('');
    this.thumbnailUploadError.set(null);
  }

  openMediaPicker(target: MediaPickerTarget): void {
    this.mediaPicker.set(target);
  }

  onMediaSelected(media: MediaDto): void {
    const picker = this.mediaPicker();
    if (!picker) return;

    if (picker.target === 'thumbnail') {
      this.metaForm.controls.thumbnailUrl.setValue(media.publicUrl);
      this.thumbnailUploadError.set(null);
    } else if (picker.target === 'styleBgImage') {
      this.styleForm.controls.backgroundType.setValue('image');
      this.styleForm.controls.backgroundImageUrl.setValue(media.publicUrl);
    } else if (picker.target === 'styleBgVideo') {
      this.styleForm.controls.backgroundType.setValue('video');
      this.styleForm.controls.backgroundVideoUrl.setValue(media.publicUrl);
    } else if (picker.target === 'contentField' && picker.fieldKey) {
      const ctrl = this.contentFieldsForm.get(picker.fieldKey);
      ctrl?.setValue(media.publicUrl);
      ctrl?.markAsDirty();
    } else if (picker.target === 'collectionField' && picker.fieldKey && picker.collectionIndex !== undefined) {
      const grp = this.contentItemsArray.at(picker.collectionIndex) as FormGroup | undefined;
      const ctrl = grp?.get(picker.fieldKey);
      ctrl?.setValue(media.publicUrl);
      ctrl?.markAsDirty();
    }

    this.mediaPicker.set(null);
  }

  // Validation & Save
  tabHasErrors(tab: DrawerTab): boolean {
    if (!this.drawerSubmitted()) return false;
    if (tab === 'general') return this.metaForm.invalid;
    if (tab === 'content') return this.contentFieldsForm.invalid || this.contentItemsArray.invalid || !!this.rawJsonError();
    if (tab === 'style') return this.styleForm.invalid;
    if (tab === 'motion') return this.motionForm.invalid;
    return false;
  }

  saveTemplate(): void {
    if (this.saving() || this.drawerLoading()) return;
    this.drawerSubmitted.set(true);
    this.drawerError.set(null);

    if (this.rawJsonError()) {
      this.drawerTab.set('content');
      this.drawerError.set('Please fix invalid JSON syntax in Content Configuration.');
      return;
    }

    this.syncContactEmailValidator();
    this.applyStyleConditionalValidators();

    if (this.metaForm.invalid) {
      markFormTreeTouched(this.metaForm);
      this.drawerTab.set('general');
      this.drawerError.set('Please complete all required Template Details fields.');
      focusFirstInvalidControl(this.elRef.nativeElement);
      return;
    }

    if (this.contentFieldsForm.invalid || this.contentItemsArray.invalid) {
      markFormTreeTouched(this.contentFieldsForm);
      this.contentItemsArray.controls.forEach((g) => markFormTreeTouched(g));
      this.contentItemsArray.markAllAsTouched();
      this.drawerTab.set('content');
      this.drawerError.set('Please fix invalid fields in Default Content Configuration.');
      focusFirstInvalidControl(this.elRef.nativeElement);
      return;
    }

    if (this.styleForm.invalid) {
      markFormTreeTouched(this.styleForm);
      this.drawerTab.set('style');
      this.drawerError.set('Please fix invalid fields in Style Configuration.');
      focusFirstInvalidControl(this.elRef.nativeElement);
      return;
    }

    if (this.motionForm.invalid) {
      markFormTreeTouched(this.motionForm);
      this.drawerTab.set('motion');
      this.drawerError.set('Please fix invalid fields in Animation & Responsive Configuration.');
      focusFirstInvalidControl(this.elRef.nativeElement);
      return;
    }

    const meta = this.metaForm.getRawValue();
    const payload: CreateSectionTemplateRequest = {
      name: meta.name.trim(),
      category: meta.category.trim(),
      sectionTypeKey: meta.sectionTypeKey.trim().toLowerCase(),
      description: meta.description.trim() || undefined,
      thumbnailUrl: meta.thumbnailUrl.trim() || undefined,
      contentJson: this.serializeContentJson(),
      styleJson: this.serializeStyleJson(),
      animationJson: this.serializeAnimationJson(),
      responsiveJson: this.serializeResponsiveJson(),
      isActive: meta.isActive
    };

    const editingId = this.editingTemplateId();
    this.saving.set(true);

    const request$ = editingId
      ? this.api.updateTemplate(editingId, payload)
      : this.api.createTemplate(payload);

    request$.subscribe({
      next: (res) => {
        this.saving.set(false);
        if (res.success && res.data) {
          this.drawerOpen.set(false);
          this.loadTemplates();
          this.flashNotice(
            editingId
              ? `Updated template '${res.data.name}'.`
              : `Created template '${res.data.name}'.`
          );
        }
      },
      error: (err) => {
        this.saving.set(false);
        this.drawerError.set(extractBackendErrors(err, editingId ? 'Failed to update template.' : 'Failed to create template.'));
      }
    });
  }

  // Preview Modal
  openPreviewModal(tpl: SectionTemplateDto): void {
    this.previewTemplate.set(tpl);
    this.previewViewport.set('desktop');
    this.previewAnimKey.update((n) => n + 1);
    this.previewModalOpen.set(true);
  }

  closePreviewModal(): void {
    this.previewModalOpen.set(false);
    this.previewTemplate.set(null);
  }

  replayPreviewAnimation(): void {
    this.previewAnimKey.update((n) => n + 1);
  }

  replayDrawerAnimation(): void {
    this.drawerPreviewAnimKey.update((n) => n + 1);
  }

  editFromPreview(): void {
    const tpl = this.previewTemplate();
    if (!tpl) return;
    this.closePreviewModal();
    this.openEditDrawer(tpl);
  }

  // Duplicate
  duplicateTemplate(tpl: SectionTemplateDto): void {
    if (this.duplicatingId()) return;
    this.duplicatingId.set(tpl.id);
    this.error.set(null);

    const copyName = this.buildCopyName(tpl.name);
    const payload: CreateSectionTemplateRequest = {
      sectionTypeKey: tpl.sectionTypeKey,
      name: copyName,
      description: tpl.description,
      category: tpl.category,
      thumbnailUrl: tpl.thumbnailUrl,
      contentJson: tpl.contentJson,
      styleJson: tpl.styleJson,
      animationJson: tpl.animationJson,
      responsiveJson: tpl.responsiveJson,
      isActive: tpl.isActive !== false
    };

    this.api.createTemplate(payload).subscribe({
      next: (res) => {
        this.duplicatingId.set(null);
        if (res.success && res.data) {
          this.loadTemplates();
          this.flashNotice(`Duplicated template as '${res.data.name}'.`);
        }
      },
      error: (err) => {
        this.duplicatingId.set(null);
        this.error.set(extractBackendErrors(err, 'Failed to duplicate template.'));
      }
    });
  }

  private buildCopyName(baseName: string): string {
    const trimmed = baseName.trim();
    const existingNames = new Set(this.templates().map((t) => t.name.toLowerCase()));
    const first = `${trimmed} Copy`;
    if (!existingNames.has(first.toLowerCase())) return first.slice(0, 150);
    let idx = 2;
    while (existingNames.has(`${trimmed} Copy ${idx}`.toLowerCase())) {
      idx++;
    }
    return `${trimmed} Copy ${idx}`.slice(0, 150);
  }

  // Delete
  requestDelete(tpl: SectionTemplateDto): void {
    if (tpl.isSystemTemplate) {
      this.error.set('System preset templates are protected and cannot be deleted. You can edit or duplicate them instead.');
      return;
    }
    this.deleteTarget.set(tpl);
  }

  confirmDelete(): void {
    const target = this.deleteTarget();
    if (!target || this.deleting()) return;
    this.deleting.set(true);

    this.api.deleteTemplate(target.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.loadTemplates();
        this.flashNotice(`Deleted template '${target.name}'. Associated page sections were preserved.`);
      },
      error: (err) => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.error.set(extractBackendErrors(err, 'Failed to delete template.'));
      }
    });
  }

  // Serialization helpers
  private serializeContentJson(): string {
    const schema = this.activeSchema();
    const result: Record<string, any> = { ...this.rawContentExtras };

    for (const field of schema.fields) {
      const val = this.contentFieldsForm.get(field.key)?.value;
      if (field.type === 'toggle') {
        result[field.key] = !!val;
      } else {
        result[field.key] = val ?? '';
      }
    }

    if (schema.collection) {
      const col = schema.collection;
      result[col.key] = this.contentItemsArray.controls.map((grp) => {
        const raw = grp.getRawValue();
        const item: Record<string, any> = {};
        for (const f of col.fields) {
          if (f.type === 'tags') {
            item[f.key] = String(raw[f.key] ?? '')
              .split(/\r?\n|,/)
              .map((s) => s.trim())
              .filter(Boolean);
          } else if (f.type === 'toggle') {
            item[f.key] = !!raw[f.key];
          } else if (f.type === 'number') {
            const num = Number(raw[f.key]);
            item[f.key] = Number.isFinite(num) ? num : 5;
          } else {
            item[f.key] = raw[f.key] ?? '';
          }
        }
        return item;
      });
    }

    return JSON.stringify(result);
  }

  private serializeStyleJson(): string {
    const s = this.styleForm.getRawValue();
    return JSON.stringify({
      backgroundType: s.backgroundType,
      backgroundColor: s.backgroundColor,
      gradientFrom: s.gradientFrom,
      gradientTo: s.gradientTo,
      gradientAngle: Number(s.gradientAngle),
      backgroundImageUrl: s.backgroundImageUrl,
      backgroundVideoUrl: s.backgroundVideoUrl,
      overlayColor: s.overlayColor,
      overlayOpacity: Number(s.overlayOpacity),
      fontFamily: s.fontFamily,
      fontSize: s.fontSize,
      headingColor: s.headingColor,
      textColor: s.textColor,
      textAlign: s.textAlign,
      maxWidth: s.maxWidth,
      minHeight: s.minHeight,
      paddingTop: s.paddingTop,
      paddingBottom: s.paddingBottom,
      paddingLeft: s.paddingLeft,
      paddingRight: s.paddingRight,
      marginTop: s.marginTop,
      marginBottom: s.marginBottom,
      borderRadius: s.borderRadius,
      boxShadow: s.boxShadow
    });
  }

  private serializeAnimationJson(): string {
    const m = this.motionForm.getRawValue();
    return JSON.stringify({
      entranceAnimation: m.entranceAnimation,
      hoverAnimation: m.hoverAnimation,
      durationMs: Number(m.durationMs),
      delayMs: Number(m.delayMs)
    });
  }

  private serializeResponsiveJson(): string {
    const m = this.motionForm.getRawValue();
    return JSON.stringify({
      desktop: {
        columns: Number(m.desktopColumns),
        hidden: m.desktopHidden,
        paddingScale: Number(m.desktopPaddingScale),
        fontSizeScale: Number(m.desktopFontScale)
      },
      tablet: {
        columns: Number(m.tabletColumns),
        hidden: m.tabletHidden,
        paddingScale: Number(m.tabletPaddingScale),
        fontSizeScale: Number(m.tabletFontScale)
      },
      mobile: {
        columns: Number(m.mobileColumns),
        hidden: m.mobileHidden,
        paddingScale: Number(m.mobilePaddingScale),
        fontSizeScale: Number(m.mobileFontScale)
      }
    });
  }

  private templateToSectionDto(tpl: SectionTemplateDto): SectionDto {
    return {
      id: tpl.id,
      pageId: 'template-preview',
      sectionTypeId: tpl.sectionTypeId,
      templateId: tpl.id,
      sectionType: tpl.sectionTypeKey,
      sectionName: tpl.name,
      sectionOrder: 1,
      sectionContentJson: tpl.contentJson,
      sectionStyleJson: tpl.styleJson,
      animationJson: tpl.animationJson,
      responsiveJson: tpl.responsiveJson,
      isVisible: true,
      isActive: tpl.isActive,
      createdAt: tpl.createdAt,
      updatedAt: tpl.updatedAt
    };
  }

  private timestampOf(tpl: SectionTemplateDto): number {
    return new Date(tpl.updatedAt || tpl.createdAt).getTime() || 0;
  }

  private bumpDraftPreview(): void {
    this.draftVersion.update((v) => v + 1);
  }

  private flashNotice(msg: string): void {
    this.error.set(null);
    this.notice.set(msg);
    setTimeout(() => {
      if (this.notice() === msg) this.notice.set(null);
    }, 4500);
  }
}
