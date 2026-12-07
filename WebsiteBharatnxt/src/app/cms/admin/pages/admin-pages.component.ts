import { Component, ElementRef, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { PageStatus, PageSummaryDto } from '../../core/models/cms.models';
import { CmsApiService } from '../../core/services/cms-api.service';
import {
  CmsValidators,
  extractBackendErrors,
  focusFirstInvalidControl,
  markFormTreeTouched
} from '../../core/validators/cms-validators';
import { CmsFormFieldComponent } from '../shared/cms-form-field.component';
import { CmsIconComponent } from '../shared/cms-icon.component';

@Component({
  selector: 'app-admin-pages',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, CmsIconComponent, CmsFormFieldComponent],
  template: `
    <div class="cms-page-container">
      <div class="cms-page-hero">
        <div>
          <h1 class="cms-page-title">Page Management</h1>
          <p class="cms-page-subtitle">Create, edit metadata, manage drafts, and publish dynamic website pages.</p>
        </div>
        <button type="button" class="cms-btn cms-btn-primary" (click)="openCreateModal()">
          <app-cms-icon name="plus" [size]="16" /> Create New Page
        </button>
      </div>

      <!-- Filter Bar -->
      <div class="cms-card toolbar-card">
        <div class="search-box">
          <app-cms-icon name="search" [size]="16" />
          <input
            type="text"
            [(ngModel)]="searchTerm"
            (ngModelChange)="loadPages(1)"
            placeholder="Search pages by name, slug, or title..." />
        </div>

        <div class="toolbar-controls">
          <select class="cms-select status-select" [(ngModel)]="statusFilter" (ngModelChange)="loadPages(1)">
            <option value="">All Statuses</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
            <option value="Archived">Archived</option>
          </select>

          <div class="view-toggle" role="group" aria-label="View mode">
            <button type="button" [class.active]="viewMode() === 'table'" (click)="viewMode.set('table')">Table</button>
            <button type="button" [class.active]="viewMode() === 'cards'" (click)="viewMode.set('cards')">Cards</button>
          </div>
        </div>
      </div>

      @if (notice()) {
        <div class="cms-alert is-success">
          <app-cms-icon name="check" [size]="16" /> <span>{{ notice() }}</span>
        </div>
      }
      @if (error()) {
        <div class="cms-alert is-error">
          <app-cms-icon name="alert" [size]="16" /> <span>{{ error() }}</span>
        </div>
      }

      @if (loading()) {
        <div class="cards-grid">
          @for (sk of [1, 2, 3, 4]; track sk) {
            <div class="cms-card" style="padding: 20px; display:flex; flex-direction:column; gap:12px;">
              <div class="cms-skeleton" style="height:18px; width:60%;"></div>
              <div class="cms-skeleton" style="height:14px; width:40%;"></div>
              <div class="cms-skeleton" style="height:36px; width:100%;"></div>
            </div>
          }
        </div>
      } @else if (viewMode() === 'cards') {
        <div class="cards-grid">
          @for (page of pages(); track page.id) {
            <article class="cms-card cms-card-hover page-card">
              <div class="page-thumb">
                <div class="thumb-chrome"><span></span><span></span><span></span></div>
                <div class="thumb-preview">
                  <strong>{{ page.pageName }}</strong>
                  <small>/{{ page.slug }}</small>
                  <span>{{ page.sectionCount }} sections · v{{ page.currentVersionNumber }}</span>
                </div>
                <span class="cms-badge thumb-status" [class.is-published]="page.isPublished" [class.is-draft]="!page.isPublished">
                  {{ page.isPublished ? 'Published' : page.status }}
                </span>
              </div>

              <div class="card-body">
                <h3>{{ page.pageName }}</h3>
                <p class="card-title-sub">{{ page.pageTitle }}</p>
                <div class="card-meta">
                  <code>/{{ page.slug }}</code>
                  <span>Updated {{ (page.updatedAt || page.createdAt) | date:'mediumDate' }}</span>
                </div>
              </div>

              <div class="card-actions">
                <a class="cms-btn cms-btn-primary cms-btn-sm" [routerLink]="['/admin/builder', page.id]">
                  <app-cms-icon name="builder" [size]="14" /> Edit in Builder
                </a>
                <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" (click)="openEditModal(page)">
                  <app-cms-icon name="edit" [size]="14" /> Info
                </button>
                <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" (click)="togglePublish(page)">
                  {{ page.isPublished ? 'Unpublish' : 'Publish' }}
                </button>
                <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" (click)="duplicate(page)" title="Duplicate">
                  <app-cms-icon name="copy" [size]="14" />
                </button>
                @if (page.isPublished) {
                  <a class="cms-btn cms-btn-secondary cms-btn-sm" [routerLink]="page.slug === 'home' ? '/' : '/' + page.slug" target="_blank" title="Preview Live">
                    <app-cms-icon name="external" [size]="14" />
                  </a>
                }
                <button type="button" class="cms-btn cms-btn-danger cms-btn-sm" (click)="deletePage(page)" title="Delete">
                  <app-cms-icon name="trash" [size]="14" />
                </button>
              </div>
            </article>
          } @empty {
            <div class="cms-card cms-empty-state" style="grid-column: 1 / -1;">
              <app-cms-icon name="pages" [size]="34" />
              <h3>No pages match your filter</h3>
              <p>Create a new dynamic page or clear your search query.</p>
            </div>
          }
        </div>
      } @else {
        <div class="cms-card table-card">
          <table class="pages-table">
            <thead>
              <tr>
                <th>Page</th>
                <th>Slug</th>
                <th>Status</th>
                <th>Version</th>
                <th>Sections</th>
                <th>Updated</th>
                <th class="align-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (page of pages(); track page.id) {
                <tr>
                  <td data-label="Page">
                    <strong>{{ page.pageName }}</strong>
                    <small class="sub-title">{{ page.pageTitle }}</small>
                  </td>
                  <td data-label="Slug"><code class="slug-pill">/{{ page.slug }}</code></td>
                  <td data-label="Status">
                    <span class="cms-badge" [class.is-published]="page.isPublished" [class.is-draft]="!page.isPublished">
                      {{ page.isPublished ? 'Published' : page.status }}
                    </span>
                  </td>
                  <td data-label="Version">v{{ page.currentVersionNumber }}</td>
                  <td data-label="Sections">{{ page.sectionCount }}</td>
                  <td data-label="Updated">{{ (page.updatedAt || page.createdAt) | date:'short' }}</td>
                  <td data-label="Actions" class="align-right">
                    <div class="table-actions">
                      <a class="cms-btn cms-btn-primary cms-btn-sm" [routerLink]="['/admin/builder', page.id]">
                        <app-cms-icon name="builder" [size]="14" /> Builder
                      </a>
                      <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" (click)="openEditModal(page)" title="Edit Page Metadata">
                        <app-cms-icon name="edit" [size]="14" />
                      </button>
                      <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" (click)="togglePublish(page)">
                        {{ page.isPublished ? 'Unpublish' : 'Publish' }}
                      </button>
                      <a class="cms-btn cms-btn-secondary cms-btn-sm" [routerLink]="['/admin/pages', page.id, 'versions']" title="Version History">
                        <app-cms-icon name="history" [size]="14" />
                      </a>
                      <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" (click)="duplicate(page)" title="Duplicate Page">
                        <app-cms-icon name="copy" [size]="14" />
                      </button>
                      @if (page.isPublished) {
                        <a class="cms-btn cms-btn-secondary cms-btn-sm" [routerLink]="page.slug === 'home' ? '/' : '/' + page.slug" target="_blank" title="View Live Page">
                          <app-cms-icon name="external" [size]="14" />
                        </a>
                      }
                      <button type="button" class="cms-btn cms-btn-danger cms-btn-sm" (click)="deletePage(page)" title="Delete Page">
                        <app-cms-icon name="trash" [size]="14" />
                      </button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7">
                    <div class="cms-empty-state">
                      <app-cms-icon name="pages" [size]="34" />
                      <h3>No pages found</h3>
                      <p>Click "Create New Page" to start building your first dynamic page.</p>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      @if (totalPages() > 1) {
        <div class="pager">
          <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" [disabled]="pageNumber() <= 1" (click)="loadPages(pageNumber() - 1)">
            ← Previous
          </button>
          <span>Page {{ pageNumber() }} of {{ totalPages() }} · {{ totalCount() }} pages</span>
          <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" [disabled]="pageNumber() >= totalPages()" (click)="loadPages(pageNumber() + 1)">
            Next →
          </button>
        </div>
      }

      <!-- Create / Edit Metadata Modal -->
      @if (showModal()) {
        <div class="cms-modal-root modal-backdrop" (click)="showModal.set(false)">
          <div class="modal-card" (click)="$event.stopPropagation()">
            <div class="modal-head">
              <div>
                <h3>{{ editingId() ? 'Edit Page Metadata' : 'Create New CMS Page' }}</h3>
                <p>{{ editingId() ? 'Update URL slug, browser title, and SEO details.' : 'Configure basic page properties before opening the builder.' }}</p>
              </div>
              <button type="button" class="close-btn" (click)="showModal.set(false)">
                <app-cms-icon name="close" [size]="18" />
              </button>
            </div>

            <form [formGroup]="pageForm" (ngSubmit)="submitModal()" [class.cms-submitted]="modalSubmitted()" novalidate>
              <app-cms-form-field
                label="Page Name"
                forId="pm-name"
                [required]="true"
                [control]="pageForm.controls.pageName"
                [submitted]="modalSubmitted()">
                <input
                  id="pm-name"
                  class="cms-input"
                  type="text"
                  formControlName="pageName"
                  (input)="!editingId() && autoGenerateSlug()"
                  placeholder="e.g. Startup India Services" />
              </app-cms-form-field>

              <app-cms-form-field
                label="Page Slug"
                forId="pm-slug"
                [required]="true"
                [control]="pageForm.controls.slug"
                [submitted]="modalSubmitted()"
                [hint]="slugCheckMsg()">
                <div class="slug-input-group" [class.has-err]="pageForm.controls.slug.invalid && (pageForm.controls.slug.touched || modalSubmitted())">
                  <span>/</span>
                  <input
                    id="pm-slug"
                    type="text"
                    formControlName="slug"
                    (input)="verifySlug()"
                    placeholder="startup-india-services" />
                </div>
              </app-cms-form-field>

              <app-cms-form-field
                label="Page Title"
                forId="pm-title"
                [required]="true"
                [control]="pageForm.controls.pageTitle"
                [submitted]="modalSubmitted()">
                <input
                  id="pm-title"
                  class="cms-input"
                  type="text"
                  formControlName="pageTitle"
                  placeholder="Startup India Registration & Advisory" />
              </app-cms-form-field>

              <app-cms-form-field
                label="Meta Title"
                forId="pm-mtitle"
                [showOptional]="true"
                [control]="pageForm.controls.metaTitle"
                [submitted]="modalSubmitted()">
                <input id="pm-mtitle" class="cms-input" type="text" formControlName="metaTitle" placeholder="SEO browser title" />
              </app-cms-form-field>

              <app-cms-form-field
                label="Meta Description"
                forId="pm-mdesc"
                [showOptional]="true"
                [control]="pageForm.controls.metaDescription"
                [submitted]="modalSubmitted()">
                <textarea id="pm-mdesc" class="cms-textarea" rows="2" formControlName="metaDescription" placeholder="Brief summary for search engines..."></textarea>
              </app-cms-form-field>

              <app-cms-form-field
                label="Meta Keywords"
                forId="pm-mkeys"
                [showOptional]="true"
                [control]="pageForm.controls.metaKeywords"
                [submitted]="modalSubmitted()">
                <input id="pm-mkeys" class="cms-input" type="text" formControlName="metaKeywords" placeholder="startup, msme, funding" />
              </app-cms-form-field>

              @if (modalError()) {
                <div class="cms-alert is-error" role="alert">
                  <app-cms-icon name="alert" [size]="15" /> <span>{{ modalError() }}</span>
                </div>
              }

              <div class="modal-actions">
                <button type="button" class="cms-btn cms-btn-secondary" (click)="showModal.set(false)">Cancel</button>
                <button type="submit" class="cms-btn cms-btn-primary" [disabled]="submitting()">
                  {{ submitting() ? 'Saving...' : (editingId() ? 'Save Changes' : 'Create & Open Builder') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .toolbar-card { padding: 14px 16px; display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
    .search-box {
      flex: 1; min-width: 240px; display: flex; align-items: center; gap: 10px; padding: 0 12px;
      border: 1px solid var(--cms-border-strong); border-radius: var(--cms-radius-sm); background: var(--cms-surface-subtle); color: var(--cms-text-muted);
      input { border: none; background: transparent; padding: 9px 0; width: 100%; font-size: 0.875rem; color: var(--cms-text); &:focus { outline: none; } }
    }
    .toolbar-controls { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
    .status-select { width: auto; min-width: 150px; }
    .view-toggle {
      display: inline-flex; background: var(--cms-surface-hover); padding: 3px; border-radius: 9px;
      button {
        border: none; background: transparent; padding: 6px 12px; border-radius: 7px; font-size: 0.8rem; font-weight: 600; color: var(--cms-text-muted); cursor: pointer;
        &.active { background: var(--cms-surface); color: var(--cms-text); box-shadow: var(--cms-shadow-xs); }
      }
    }
    .cards-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 18px; }
    .page-card { overflow: hidden; display: flex; flex-direction: column; }
    .page-thumb {
      position: relative; height: 126px; background: linear-gradient(135deg, #0f172a 0%, #312e81 100%);
      color: #fff; padding: 12px 16px; display: flex; flex-direction: column; justify-content: space-between;
    }
    .thumb-chrome { display: flex; gap: 5px; span { width: 8px; height: 8px; border-radius: 50%; background: rgba(255, 255, 255, 0.3); } }
    .thumb-preview { strong { display: block; font-size: 1rem; } small { display: block; color: #fdba74; font-size: 0.78rem; margin-bottom: 4px; } span { font-size: 0.72rem; color: #cbd5e1; } }
    .thumb-status { position: absolute; top: 12px; right: 12px; }
    .card-body { padding: 16px; flex: 1; h3 { margin: 0 0 4px; font-size: 1rem; font-weight: 700; } .card-title-sub { margin: 0 0 12px; font-size: 0.82rem; color: var(--cms-text-muted); } }
    .card-meta { display: flex; justify-content: space-between; align-items: center; font-size: 0.76rem; color: var(--cms-text-muted); code { background: var(--cms-surface-hover); padding: 2px 7px; border-radius: 6px; color: var(--cms-text-secondary); } }
    .card-actions { padding: 12px 16px; border-top: 1px solid var(--cms-border); background: var(--cms-surface-subtle); display: flex; gap: 6px; flex-wrap: wrap; }
    .table-card { overflow-x: auto; }
    .pages-table {
      width: 100%; border-collapse: collapse; font-size: 0.875rem;
      th { text-align: left; padding: 13px 16px; background: var(--cms-surface-subtle); color: var(--cms-text-muted); font-size: 0.74rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; border-bottom: 1px solid var(--cms-border); }
      td { padding: 14px 16px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
      tr:hover td { background: #fafbff; }
      .align-right { text-align: right; }
    }
    .sub-title { display: block; color: var(--cms-text-muted); font-size: 0.77rem; margin-top: 2px; }
    .slug-pill { background: var(--cms-surface-hover); padding: 3px 8px; border-radius: 6px; font-size: 0.8rem; color: var(--cms-text-secondary); }
    .table-actions { display: inline-flex; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
    .pager { display: flex; justify-content: center; align-items: center; gap: 14px; font-size: 0.84rem; color: var(--cms-text-muted); }
    .modal-backdrop { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(3px); z-index: 10000; display: grid; place-items: center; padding: 16px; }
    .modal-card { width: 100%; max-width: 540px; max-height: 90vh; overflow-y: auto; background: var(--cms-surface); border-radius: var(--cms-radius-xl); padding: 24px; box-shadow: var(--cms-shadow-lg); animation: cmsPanelEnter 180ms ease both; }
    .modal-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 18px; h3 { margin: 0 0 3px; font-size: 1.15rem; } p { margin: 0; font-size: 0.82rem; color: var(--cms-text-muted); } }
    .close-btn { border: 1px solid var(--cms-border); background: var(--cms-surface-subtle); width: 32px; height: 32px; border-radius: 8px; display: grid; place-items: center; cursor: pointer; }
    form { display: flex; flex-direction: column; gap: 14px; }
    .slug-input-group {
      display: flex; align-items: center; border: 1px solid var(--cms-border-strong); border-radius: var(--cms-radius-sm); overflow: hidden;
      &.has-err { border-color: var(--cms-danger); background: #fffafb; }
      span { padding: 9px 12px; background: var(--cms-surface-subtle); color: var(--cms-text-muted); border-right: 1px solid var(--cms-border); font-weight: 600; }
      input { border: none; padding: 9px 12px; flex: 1; font-size: 0.875rem; outline: none; background: transparent; }
    }
    .modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 6px; }

    @media (max-width: 820px) {
      .pages-table thead { display: none; }
      .pages-table tr { display: block; border-bottom: 1px solid var(--cms-border); padding: 12px 14px; }
      .pages-table td { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 6px 0; border-bottom: none; text-align: right; }
      .pages-table td::before { content: attr(data-label); font-weight: 600; font-size: 0.76rem; color: var(--cms-text-muted); text-align: left; }
    }
  `]
})
export class AdminPagesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(CmsApiService);
  private readonly router = inject(Router);
  private readonly elRef = inject(ElementRef<HTMLElement>);

  pages = signal<PageSummaryDto[]>([]);
  loading = signal(true);
  viewMode = signal<'table' | 'cards'>('table');
  pageNumber = signal(1);
  totalPages = signal(1);
  totalCount = signal(0);
  notice = signal<string | null>(null);
  error = signal<string | null>(null);

  showModal = signal(false);
  editingId = signal<string | null>(null);
  submitting = signal(false);
  modalSubmitted = signal(false);
  modalError = signal<string | null>(null);
  slugAvailable = signal(true);
  slugCheckMsg = signal('');

  searchTerm = '';
  statusFilter: PageStatus | '' = '';

  pageForm = this.fb.nonNullable.group({
    pageName: ['', [CmsValidators.trimmedRequired('Page name is required.'), CmsValidators.trimmedMinLength(2), CmsValidators.trimmedMaxLength(150)]],
    slug: ['', [CmsValidators.trimmedRequired('Please enter page slug.'), CmsValidators.slugFormat(), CmsValidators.trimmedMaxLength(200)]],
    pageTitle: ['', [CmsValidators.trimmedRequired('Page title is required.'), CmsValidators.trimmedMinLength(2), CmsValidators.trimmedMaxLength(250)]],
    metaTitle: ['', [CmsValidators.trimmedMaxLength(250)]],
    metaDescription: ['', [CmsValidators.trimmedMaxLength(500)]],
    metaKeywords: ['', [CmsValidators.trimmedMaxLength(500)]]
  });

  ngOnInit(): void {
    this.loadPages(1);
  }

  loadPages(page = 1): void {
    this.loading.set(true);
    this.api.getPages({ pageNumber: page, pageSize: 12, searchTerm: this.searchTerm, status: this.statusFilter }).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success && res.data) {
          this.pages.set(res.data.items);
          this.pageNumber.set(res.data.pageNumber);
          this.totalPages.set(res.data.totalPages);
          this.totalCount.set(res.data.totalCount);
        }
      },
      error: () => this.loading.set(false)
    });
  }

  openCreateModal(): void {
    this.editingId.set(null);
    this.modalSubmitted.set(false);
    this.modalError.set(null);
    this.pageForm.reset({ pageName: '', slug: '', pageTitle: '', metaTitle: '', metaDescription: '', metaKeywords: '' });
    this.slugCheckMsg.set('');
    this.slugAvailable.set(true);
    this.showModal.set(true);
  }

  openEditModal(page: PageSummaryDto): void {
    this.editingId.set(page.id);
    this.modalSubmitted.set(false);
    this.modalError.set(null);
    this.slugCheckMsg.set('');
    this.slugAvailable.set(true);

    this.api.getPageById(page.id).subscribe((res) => {
      if (res.success && res.data) {
        this.pageForm.reset({
          pageName: res.data.pageName,
          slug: res.data.slug,
          pageTitle: res.data.pageTitle,
          metaTitle: res.data.metaTitle ?? '',
          metaDescription: res.data.metaDescription ?? '',
          metaKeywords: res.data.metaKeywords ?? ''
        });
        this.showModal.set(true);
      }
    });
  }

  autoGenerateSlug(): void {
    const name = this.pageForm.controls.pageName.value;
    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    this.pageForm.controls.slug.setValue(slug);
    if (!this.pageForm.controls.pageTitle.dirty && !this.pageForm.controls.pageTitle.value) {
      this.pageForm.controls.pageTitle.setValue(name.trim());
    }
    this.verifySlug();
  }

  verifySlug(): void {
    const rawSlug = this.pageForm.controls.slug.value.trim();
    if (!rawSlug) {
      this.slugCheckMsg.set('');
      return;
    }
    this.api.checkSlug(rawSlug, this.editingId() ?? undefined).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.slugAvailable.set(res.data.isAvailable);
          if (!res.data.isAvailable) {
            this.pageForm.controls.slug.setErrors({
              ...(this.pageForm.controls.slug.errors ?? {}),
              slugTaken: `Slug '/${res.data.normalizedSlug}' is already in use.`
            });
            this.slugCheckMsg.set('');
          } else {
            const errs = this.pageForm.controls.slug.errors;
            if (errs && errs['slugTaken']) {
              const { slugTaken: _, ...rest } = errs;
              this.pageForm.controls.slug.setErrors(Object.keys(rest).length ? rest : null);
            }
            this.slugCheckMsg.set(`✓ /${res.data.normalizedSlug} is available`);
          }
        }
      }
    });
  }

  submitModal(): void {
    this.modalSubmitted.set(true);
    this.modalError.set(null);

    if (this.pageForm.invalid || !this.slugAvailable()) {
      markFormTreeTouched(this.pageForm);
      focusFirstInvalidControl(this.elRef.nativeElement);
      return;
    }

    const raw = this.pageForm.getRawValue();
    const payload = {
      pageName: raw.pageName.trim(),
      slug: raw.slug.trim().toLowerCase(),
      pageTitle: raw.pageTitle.trim(),
      metaTitle: raw.metaTitle.trim() || undefined,
      metaDescription: raw.metaDescription.trim() || undefined,
      metaKeywords: raw.metaKeywords.trim() || undefined
    };

    this.submitting.set(true);
    const id = this.editingId();

    if (id) {
      this.api.updatePage(id, payload).subscribe({
        next: (res) => {
          this.submitting.set(false);
          if (res.success) {
            this.showModal.set(false);
            this.notice.set(`Updated '${res.data.pageName}'.`);
            this.loadPages(this.pageNumber());
          }
        },
        error: (err) => {
          this.submitting.set(false);
          this.modalError.set(extractBackendErrors(err, 'Failed to update page.'));
        }
      });
      return;
    }

    this.api.createPage(payload).subscribe({
      next: (res) => {
        this.submitting.set(false);
        if (res.success && res.data) {
          this.showModal.set(false);
          this.router.navigate(['/admin/builder', res.data.id]);
        }
      },
      error: (err) => {
        this.submitting.set(false);
        this.modalError.set(extractBackendErrors(err, 'Failed to create page.'));
      }
    });
  }

  togglePublish(page: PageSummaryDto): void {
    const call = page.isPublished ? this.api.unpublishPage(page.id) : this.api.publishPage(page.id);
    call.subscribe({
      next: (res) => {
        if (res.success) {
          this.notice.set(`Page '${page.pageName}' ${page.isPublished ? 'unpublished' : 'published'}.`);
          this.loadPages(this.pageNumber());
        }
      },
      error: (err) => this.error.set(extractBackendErrors(err, 'Action failed.'))
    });
  }

  duplicate(page: PageSummaryDto): void {
    this.api.duplicatePage(page.id).subscribe({
      next: (res) => {
        if (res.success) {
          this.notice.set(`Duplicated '${page.pageName}'.`);
          this.loadPages(this.pageNumber());
        }
      },
      error: (err) => this.error.set(extractBackendErrors(err, 'Duplicate failed.'))
    });
  }

  deletePage(page: PageSummaryDto): void {
    if (!confirm(`Delete page '${page.pageName}'?`)) return;
    this.api.deletePage(page.id).subscribe({
      next: () => {
        this.notice.set(`Deleted '${page.pageName}'.`);
        this.loadPages(this.pageNumber());
      },
      error: (err) => this.error.set(extractBackendErrors(err, 'Delete failed.'))
    });
  }
}
