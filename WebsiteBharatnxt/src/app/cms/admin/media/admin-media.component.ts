import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpEventType } from '@angular/common/http';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MediaDto, MediaType } from '../../core/models/cms.models';
import { CmsApiService } from '../../core/services/cms-api.service';
import { CmsValidators, extractBackendErrors } from '../../core/validators/cms-validators';
import { CmsFormFieldComponent } from '../shared/cms-form-field.component';
import { CmsIconComponent } from '../shared/cms-icon.component';

@Component({
  selector: 'app-admin-media',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, CmsIconComponent, CmsFormFieldComponent],
  template: `
    <div class="cms-page-container">
      <div class="cms-page-hero">
        <div>
          <h1 class="cms-page-title">Media Library</h1>
          <p class="cms-page-subtitle">Upload, preview, search, and reuse images and videos across CMS sections.</p>
        </div>

        <label class="cms-btn cms-btn-primary">
          <app-cms-icon name="upload" [size]="16" />
          <span>{{ uploading() ? 'Uploading ' + uploadProgress() + '%' : 'Upload Image / Video' }}</span>
          <input type="file" hidden accept=".jpg,.jpeg,.png,.webp,.gif,.ico,.mp4,.webm,.mov" (change)="onUpload($event)" />
        </label>
      </div>

      <!-- Drag and Drop Dropzone + Optional Upload Metadata -->
      <div
        class="cms-card dropzone-wrap"
        [class.is-dragging]="isDragging()"
        (dragover)="onDragOver($event)"
        (dragleave)="isDragging.set(false)"
        (drop)="onDrop($event)">
        <div class="dropzone-top">
          <div class="dropzone-icon"><app-cms-icon name="upload" [size]="24" /></div>
          <div style="flex:1;">
            <strong>Drag &amp; drop images or videos here</strong>
            <small>Allowed: JPG, PNG, WebP, GIF, ICO (max 10 MB) · MP4, WebM, MOV (max 100 MB)</small>
          </div>
          <label class="cms-btn cms-btn-secondary cms-btn-sm">
            Browse Files
            <input type="file" hidden accept=".jpg,.jpeg,.png,.webp,.gif,.ico,.mp4,.webm,.mov" (change)="onUpload($event)" />
          </label>
        </div>

        <form [formGroup]="uploadMetaForm" class="meta-grid">
          <app-cms-form-field label="Title" [showOptional]="true" [control]="uploadMetaForm.controls.title">
            <input class="cms-input" type="text" formControlName="title" placeholder="e.g. Hero Banner Photo" />
          </app-cms-form-field>
          <app-cms-form-field label="Alt Text" [showOptional]="true" [control]="uploadMetaForm.controls.altText">
            <input class="cms-input" type="text" formControlName="altText" placeholder="Accessible image description" />
          </app-cms-form-field>
          <app-cms-form-field label="Tags" [showOptional]="true" [control]="uploadMetaForm.controls.tags">
            <input class="cms-input" type="text" formControlName="tags" placeholder="hero, team, banner" />
          </app-cms-form-field>
        </form>
      </div>

      @if (uploading()) {
        <div class="cms-card progress-card">
          <div class="progress-info">
            <span>Uploading file...</span>
            <strong>{{ uploadProgress() }}%</strong>
          </div>
          <div class="progress-track"><div class="progress-fill" [style.width.%]="uploadProgress()"></div></div>
        </div>
      }

      <!-- Filters -->
      <div class="cms-card filters-bar">
        <div class="search-wrap">
          <app-cms-icon name="search" [size]="16" />
          <input type="text" [(ngModel)]="searchTerm" (ngModelChange)="load(1)" placeholder="Search by filename, title, or tags..." />
        </div>

        <div class="type-pills">
          <button type="button" [class.active]="mediaType === ''" (click)="setMediaType('')">All</button>
          <button type="button" [class.active]="mediaType === 'Image'" (click)="setMediaType('Image')">
            <app-cms-icon name="image" [size]="14" /> Images
          </button>
          <button type="button" [class.active]="mediaType === 'Video'" (click)="setMediaType('Video')">
            <app-cms-icon name="video" [size]="14" /> Videos
          </button>
        </div>
      </div>

      @if (message()) {
        <div class="cms-alert is-success"><app-cms-icon name="check" [size]="16" /> <span>{{ message() }}</span></div>
      }
      @if (error()) {
        <div class="cms-alert is-error" role="alert"><app-cms-icon name="alert" [size]="16" /> <span>{{ error() }}</span></div>
      }

      @if (loading()) {
        <div class="media-grid">
          @for (sk of [1, 2, 3, 4, 5, 6]; track sk) {
            <div class="cms-card" style="padding: 12px; display:flex; flex-direction:column; gap:10px;">
              <div class="cms-skeleton" style="height: 150px;"></div>
              <div class="cms-skeleton" style="height: 14px; width: 70%;"></div>
            </div>
          }
        </div>
      } @else {
        <div class="media-grid">
          @for (item of items(); track item.id) {
            <article class="cms-card cms-card-hover media-card">
              <div class="thumb" (click)="previewItem.set(item)">
                @if (item.mediaType === 'Video') {
                  <video [src]="item.publicUrl" muted></video>
                } @else {
                  <img [src]="item.publicUrl" [alt]="item.altText || item.fileName" />
                }
                <span class="type-pill">{{ item.mediaType }}</span>
                <div class="thumb-hover-overlay">Preview</div>
              </div>
              <div class="card-meta">
                <strong [title]="item.fileName">{{ item.title || item.fileName }}</strong>
                <div class="meta-sub">
                  <small>{{ (item.fileSizeBytes / 1024).toFixed(1) }} KB</small>
                  <span class="cms-badge" [class.is-primary]="item.isInUse">{{ item.isInUse ? 'In Use' : 'Unused' }}</span>
                </div>
                <div class="card-actions">
                  <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" (click)="copyUrl(item.publicUrl)">
                    <app-cms-icon name="copy" [size]="13" /> Copy URL
                  </button>
                  <button
                    type="button"
                    class="cms-btn cms-btn-danger cms-btn-sm"
                    [disabled]="item.isInUse"
                    [title]="item.isInUse ? 'Referenced in a page or setting' : 'Delete file'"
                    (click)="deleteItem(item)">
                    <app-cms-icon name="trash" [size]="13" />
                  </button>
                </div>
              </div>
            </article>
          } @empty {
            <div class="cms-card cms-empty-state" style="grid-column: 1 / -1;">
              <app-cms-icon name="media" [size]="38" />
              <h3>No media assets found</h3>
              <p>Upload images or videos using the dropzone above to reuse them across your CMS pages.</p>
            </div>
          }
        </div>
      }

      @if (previewItem()) {
        <div class="cms-modal-root lightbox" (click)="previewItem.set(null)">
          <div class="lightbox-card" (click)="$event.stopPropagation()">
            <div class="lb-head">
              <div>
                <strong>{{ previewItem()!.title || previewItem()!.fileName }}</strong>
                <small>{{ previewItem()!.mimeType }} · {{ (previewItem()!.fileSizeBytes / 1024).toFixed(1) }} KB</small>
              </div>
              <button type="button" class="close-btn" (click)="previewItem.set(null)">
                <app-cms-icon name="close" [size]="18" />
              </button>
            </div>
            <div class="lb-media">
              @if (previewItem()!.mediaType === 'Video') {
                <video [src]="previewItem()!.publicUrl" controls autoplay></video>
              } @else {
                <img [src]="previewItem()!.publicUrl" [alt]="previewItem()!.altText || ''" />
              }
            </div>
            <div class="lb-footer">
              <code>{{ previewItem()!.publicUrl }}</code>
              <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" (click)="copyUrl(previewItem()!.publicUrl)">
                <app-cms-icon name="copy" [size]="14" /> Copy URL
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .dropzone-wrap {
      padding: 18px 22px; border: 2px dashed var(--cms-border-strong);
      background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
      display: flex; flex-direction: column; gap: 14px;
      &.is-dragging { border-color: var(--cms-primary); background: var(--cms-primary-soft); }
    }
    .dropzone-top { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; strong { display: block; font-size: 0.94rem; } small { color: var(--cms-text-muted); font-size: 0.8rem; } }
    .dropzone-icon { width: 46px; height: 46px; border-radius: 12px; background: var(--cms-primary-soft); color: var(--cms-primary); display: grid; place-items: center; flex-shrink: 0; }
    .meta-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding-top: 12px; border-top: 1px solid var(--cms-border); }
    .progress-card { padding: 14px 18px; display: flex; flex-direction: column; gap: 8px; }
    .progress-info { display: flex; justify-content: space-between; font-size: 0.84rem; }
    .progress-track { height: 7px; border-radius: 999px; background: #e2e8f0; overflow: hidden; }
    .progress-fill { height: 100%; background: linear-gradient(90deg, var(--cms-primary), #6366f1); transition: width 150ms ease; }
    .filters-bar { padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
    .search-wrap { flex: 1; min-width: 220px; display: flex; align-items: center; gap: 8px; padding: 0 12px; border: 1px solid var(--cms-border-strong); border-radius: var(--cms-radius-sm); background: var(--cms-surface-subtle); color: var(--cms-text-muted); input { border: none; background: transparent; padding: 8px 0; width: 100%; outline: none; font-size: 0.875rem; color: var(--cms-text); } }
    .type-pills { display: flex; gap: 6px; background: var(--cms-surface-hover); padding: 3px; border-radius: 9px; button { display: inline-flex; align-items: center; gap: 6px; border: none; background: transparent; padding: 6px 12px; border-radius: 7px; font-size: 0.8rem; font-weight: 600; color: var(--cms-text-muted); cursor: pointer; &.active { background: var(--cms-surface); color: var(--cms-text); box-shadow: var(--cms-shadow-xs); } } }
    .media-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; }
    .media-card { overflow: hidden; display: flex; flex-direction: column; }
    .thumb { position: relative; height: 160px; background: #0f172a; cursor: pointer; img, video { width: 100%; height: 100%; object-fit: cover; display: block; } }
    .type-pill { position: absolute; top: 8px; right: 8px; background: rgba(15, 23, 42, 0.78); color: #fff; padding: 2px 8px; border-radius: 999px; font-size: 0.72rem; font-weight: 600; }
    .thumb-hover-overlay { position: absolute; inset: 0; background: rgba(15, 23, 42, 0.45); color: #fff; display: grid; place-items: center; font-weight: 600; font-size: 0.86rem; opacity: 0; transition: opacity var(--cms-transition); }
    .thumb:hover .thumb-hover-overlay { opacity: 1; }
    .card-meta { padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; }
    .card-meta strong { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 0.9rem; }
    .meta-sub { display: flex; justify-content: space-between; align-items: center; }
    .meta-sub small { color: var(--cms-text-muted); font-size: 0.76rem; }
    .card-actions { display: flex; gap: 6px; }
    .card-actions .cms-btn:first-child { flex: 1; }
    .lightbox { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.78); backdrop-filter: blur(3px); z-index: 10000; display: grid; place-items: center; padding: 16px; }
    .lightbox-card { background: var(--cms-surface); border-radius: var(--cms-radius-xl); max-width: 820px; width: 100%; padding: 20px; box-shadow: var(--cms-shadow-lg); }
    .lb-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px; strong { display: block; font-size: 1rem; } small { color: var(--cms-text-muted); font-size: 0.78rem; } }
    .close-btn { border: 1px solid var(--cms-border); background: var(--cms-surface-subtle); width: 32px; height: 32px; border-radius: 8px; display: grid; place-items: center; cursor: pointer; }
    .lb-media { background: #000; border-radius: 12px; overflow: hidden; img, video { width: 100%; max-height: 60vh; object-fit: contain; display: block; } }
    .lb-footer { margin-top: 14px; display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; code { background: var(--cms-surface-hover); padding: 6px 10px; border-radius: 8px; font-size: 0.8rem; word-break: break-all; } }
    @media (max-width: 820px) { .meta-grid { grid-template-columns: 1fr; } }
  `]
})
export class AdminMediaComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(CmsApiService);

  items = signal<MediaDto[]>([]);
  loading = signal(true);
  uploading = signal(false);
  uploadProgress = signal(0);
  isDragging = signal(false);
  message = signal<string | null>(null);
  error = signal<string | null>(null);
  previewItem = signal<MediaDto | null>(null);

  searchTerm = '';
  mediaType: MediaType | '' = '';

  uploadMetaForm = this.fb.nonNullable.group({
    title: ['', [CmsValidators.trimmedMaxLength(250)]],
    altText: ['', [CmsValidators.trimmedMaxLength(250)]],
    tags: ['', [CmsValidators.trimmedMaxLength(500)]]
  });

  ngOnInit(): void {
    this.load(1);
  }

  setMediaType(type: MediaType | ''): void {
    this.mediaType = type;
    this.load(1);
  }

  load(page = 1): void {
    this.loading.set(true);
    this.api.getMediaLibrary({ pageNumber: page, pageSize: 36, searchTerm: this.searchTerm, mediaType: this.mediaType }).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success && res.data) this.items.set(res.data.items);
      },
      error: () => this.loading.set(false)
    });
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(true);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) this.uploadFile(file);
  }

  onUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.uploadFile(file);
    input.value = '';
  }

  private uploadFile(file: File): void {
    const fileError = CmsValidators.validateMediaFile(file);
    if (fileError) {
      this.error.set(fileError);
      return;
    }

    if (this.uploadMetaForm.invalid) {
      this.uploadMetaForm.markAllAsTouched();
      this.error.set('Please fix invalid metadata fields before uploading.');
      return;
    }

    const meta = this.uploadMetaForm.getRawValue();
    this.uploading.set(true);
    this.uploadProgress.set(0);
    this.error.set(null);
    this.message.set(null);

    this.api.uploadMediaWithProgress(file, {
      title: meta.title.trim() || undefined,
      altText: meta.altText.trim() || undefined,
      tags: meta.tags.trim() || undefined
    }).subscribe({
      next: (ev) => {
        if (ev.type === HttpEventType.UploadProgress && ev.total) {
          this.uploadProgress.set(Math.round((ev.loaded / ev.total) * 100));
        } else if (ev.type === HttpEventType.Response) {
          this.uploading.set(false);
          const res = ev.body;
          if (res?.success && res.data) {
            this.message.set(`Uploaded '${res.data.fileName}' successfully.`);
            this.uploadMetaForm.reset({ title: '', altText: '', tags: '' });
            this.load(1);
          }
        }
      },
      error: (err) => {
        this.uploading.set(false);
        this.error.set(extractBackendErrors(err, 'Upload failed.'));
      }
    });
  }

  copyUrl(url: string): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(url);
      this.message.set(`Copied URL: ${url}`);
    }
  }

  deleteItem(item: MediaDto): void {
    if (!confirm(`Delete '${item.fileName}'?`)) return;
    this.error.set(null);
    this.api.deleteMedia(item.id).subscribe({
      next: () => {
        this.message.set(`Deleted '${item.fileName}'.`);
        this.load(1);
      },
      error: (err) => this.error.set(extractBackendErrors(err, 'Could not delete media.'))
    });
  }
}
