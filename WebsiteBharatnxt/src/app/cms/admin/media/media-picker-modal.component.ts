import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpEventType } from '@angular/common/http';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MediaDto, MediaType } from '../../core/models/cms.models';
import { CmsApiService } from '../../core/services/cms-api.service';
import { CmsValidators, extractBackendErrors } from '../../core/validators/cms-validators';
import { CmsFormFieldComponent } from '../shared/cms-form-field.component';
import { CmsIconComponent } from '../shared/cms-icon.component';

@Component({
  selector: 'app-media-picker-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, CmsIconComponent, CmsFormFieldComponent],
  template: `
    <div class="cms-modal-root modal-backdrop" (click)="closed.emit()">
      <div class="modal-card" (click)="$event.stopPropagation()">
        <header class="modal-head">
          <div>
            <h3>Media Library Picker</h3>
            <p>Upload new assets or preview &amp; select an existing file.</p>
          </div>
          <button type="button" class="close-btn" (click)="closed.emit()" aria-label="Close">
            <app-cms-icon name="close" [size]="18" />
          </button>
        </header>

        <div class="toolbar">
          <div class="search-wrap">
            <app-cms-icon name="search" [size]="15" />
            <input type="text" [(ngModel)]="searchTerm" (ngModelChange)="loadMedia()" placeholder="Search media..." />
          </div>
          <select class="cms-select type-select" [(ngModel)]="filterType" (ngModelChange)="loadMedia()">
            <option value="">All Types</option>
            <option value="Image">Images</option>
            <option value="Video">Videos</option>
          </select>
          <label class="cms-btn cms-btn-primary upload-btn">
            <app-cms-icon name="upload" [size]="15" />
            <span>{{ uploading() ? 'Uploading ' + uploadProgress() + '%' : 'Upload File' }}</span>
            <input type="file" hidden accept=".jpg,.jpeg,.png,.webp,.gif,.ico,.mp4,.webm,.mov" (change)="onFileSelected($event)" />
          </label>
        </div>

        <form [formGroup]="metaForm" class="meta-bar">
          <app-cms-form-field label="Title" [showOptional]="true" [control]="metaForm.controls.title">
            <input class="cms-input" type="text" formControlName="title" placeholder="Optional media title" />
          </app-cms-form-field>
          <app-cms-form-field label="Alt Text" [showOptional]="true" [control]="metaForm.controls.altText">
            <input class="cms-input" type="text" formControlName="altText" placeholder="Optional alt description" />
          </app-cms-form-field>
        </form>

        @if (uploading()) {
          <div class="progress-track"><div class="progress-bar" [style.width.%]="uploadProgress()"></div></div>
        }

        @if (error()) {
          <div class="cms-alert is-error" style="margin: 12px 20px 0;" role="alert">
            <app-cms-icon name="alert" [size]="15" /> <span>{{ error() }}</span>
          </div>
        }

        <div class="picker-body" [class.has-preview]="!!focusedItem()">
          <div
            class="media-grid"
            [class.drag-active]="isDragging()"
            (dragover)="onDragOver($event)"
            (dragleave)="isDragging.set(false)"
            (drop)="onDrop($event)">
            @for (item of items(); track item.id) {
              <button
                type="button"
                class="media-tile"
                [class.is-focused]="focusedItem()?.id === item.id"
                (click)="focusedItem.set(item)"
                (dblclick)="selected.emit(item)">
                <div class="tile-thumb">
                  @if (item.mediaType === 'Video') {
                    <video [src]="item.publicUrl" muted></video>
                  } @else {
                    <img [src]="item.publicUrl" [alt]="item.altText || item.fileName" />
                  }
                  <span class="tile-badge">{{ item.mediaType }}</span>
                </div>
                <span class="tile-name">{{ item.title || item.fileName }}</span>
              </button>
            } @empty {
              <div class="cms-empty-state" style="grid-column: 1 / -1;">
                <app-cms-icon name="media" [size]="34" />
                <h3>No media files found</h3>
                <p>Drag &amp; drop an image (max 10 MB) or video (max 100 MB) here, or click Upload File above.</p>
              </div>
            }
          </div>

          @if (focusedItem()) {
            <aside class="preview-pane">
              <h4>Preview</h4>
              <div class="preview-media-box">
                @if (focusedItem()!.mediaType === 'Video') {
                  <video [src]="focusedItem()!.publicUrl" controls></video>
                } @else {
                  <img [src]="focusedItem()!.publicUrl" [alt]="focusedItem()!.altText || ''" />
                }
              </div>
              <div class="preview-meta">
                <strong>{{ focusedItem()!.title || focusedItem()!.fileName }}</strong>
                <small>{{ (focusedItem()!.fileSizeBytes / 1024).toFixed(1) }} KB · {{ focusedItem()!.mimeType }}</small>
                <code>{{ focusedItem()!.publicUrl }}</code>
              </div>
              <button type="button" class="cms-btn cms-btn-primary" (click)="selected.emit(focusedItem()!)">
                <app-cms-icon name="check" [size]="15" /> Use Selected Media
              </button>
            </aside>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-backdrop { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.65); backdrop-filter: blur(3px); z-index: 10000; display: grid; place-items: center; padding: 16px; }
    .modal-card { width: 100%; max-width: 960px; max-height: 88vh; background: var(--cms-surface); border-radius: var(--cms-radius-xl); display: flex; flex-direction: column; overflow: hidden; box-shadow: var(--cms-shadow-lg); }
    .modal-head { display: flex; justify-content: space-between; align-items: flex-start; padding: 16px 20px; border-bottom: 1px solid var(--cms-border); h3 { margin: 0 0 2px; font-size: 1.08rem; } p { margin: 0; font-size: 0.8rem; color: var(--cms-text-muted); } }
    .close-btn { border: 1px solid var(--cms-border); background: var(--cms-surface-subtle); width: 32px; height: 32px; border-radius: 8px; display: grid; place-items: center; cursor: pointer; }
    .toolbar { display: flex; gap: 10px; padding: 12px 20px; border-bottom: 1px solid var(--cms-border); flex-wrap: wrap; }
    .meta-bar { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 10px 20px; background: var(--cms-surface-subtle); border-bottom: 1px solid var(--cms-border); }
    .search-wrap { flex: 1; min-width: 180px; display: flex; align-items: center; gap: 8px; padding: 0 10px; border: 1px solid var(--cms-border-strong); border-radius: var(--cms-radius-sm); background: var(--cms-surface-subtle); input { border: none; background: transparent; padding: 8px 0; width: 100%; outline: none; font-size: 0.85rem; } }
    .type-select { width: auto; min-width: 120px; }
    .progress-track { height: 4px; background: #e2e8f0; width: 100%; }
    .progress-bar { height: 100%; background: var(--cms-primary); transition: width 150ms ease; }
    .picker-body { display: grid; grid-template-columns: 1fr; flex: 1; min-height: 0; overflow: hidden; }
    .picker-body.has-preview { grid-template-columns: 1fr 270px; }
    .media-grid { padding: 16px 20px; overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(145px, 1fr)); gap: 12px; align-content: start; border: 2px dashed transparent; }
    .media-grid.drag-active { border-color: var(--cms-primary); background: var(--cms-primary-soft); }
    .media-tile { border: 2px solid var(--cms-border); border-radius: 12px; overflow: hidden; padding: 0; background: var(--cms-surface-subtle); cursor: pointer; text-align: left; transition: border-color var(--cms-transition), transform var(--cms-transition); &:hover { border-color: var(--cms-border-strong); transform: translateY(-2px); } &.is-focused { border-color: var(--cms-primary); box-shadow: 0 0 0 3px var(--cms-primary-soft); } }
    .tile-thumb { position: relative; height: 110px; background: #0f172a; img, video { width: 100%; height: 100%; object-fit: cover; display: block; } }
    .tile-badge { position: absolute; top: 6px; right: 6px; background: rgba(15, 23, 42, 0.78); color: #fff; font-size: 0.68rem; font-weight: 600; padding: 2px 7px; border-radius: 999px; }
    .tile-name { display: block; padding: 8px; font-size: 0.77rem; font-weight: 600; color: var(--cms-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .preview-pane { border-left: 1px solid var(--cms-border); background: var(--cms-surface-subtle); padding: 16px; display: flex; flex-direction: column; gap: 12px; overflow-y: auto; h4 { margin: 0; font-size: 0.9rem; } }
    .preview-media-box { background: #0f172a; border-radius: 10px; overflow: hidden; img, video { width: 100%; max-height: 190px; object-fit: contain; display: block; } }
    .preview-meta { display: flex; flex-direction: column; gap: 4px; strong { font-size: 0.85rem; word-break: break-word; } small { font-size: 0.75rem; color: var(--cms-text-muted); } code { font-size: 0.72rem; background: #fff; padding: 6px; border-radius: 6px; border: 1px solid var(--cms-border); word-break: break-all; } }
    @media (max-width: 760px) {
      .meta-bar { grid-template-columns: 1fr; }
      .picker-body.has-preview { grid-template-columns: 1fr; }
      .preview-pane { border-left: none; border-top: 1px solid var(--cms-border); max-height: 250px; }
    }
  `]
})
export class MediaPickerModalComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(CmsApiService);

  initialType = input<MediaType | ''>('');
  selected = output<MediaDto>();
  closed = output<void>();

  items = signal<MediaDto[]>([]);
  focusedItem = signal<MediaDto | null>(null);
  uploading = signal(false);
  uploadProgress = signal(0);
  isDragging = signal(false);
  error = signal<string | null>(null);
  searchTerm = '';
  filterType: MediaType | '' = '';

  metaForm = this.fb.nonNullable.group({
    title: ['', [CmsValidators.trimmedMaxLength(250)]],
    altText: ['', [CmsValidators.trimmedMaxLength(250)]]
  });

  ngOnInit(): void {
    this.filterType = this.initialType();
    this.loadMedia();
  }

  loadMedia(): void {
    this.api.getMediaLibrary({ pageNumber: 1, pageSize: 40, searchTerm: this.searchTerm, mediaType: this.filterType }).subscribe({
      next: (res) => {
        if (res.success && res.data) this.items.set(res.data.items);
      }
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

  onFileSelected(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    if (file) this.uploadFile(file);
    inputEl.value = '';
  }

  private uploadFile(file: File): void {
    const fileErr = CmsValidators.validateMediaFile(file);
    if (fileErr) {
      this.error.set(fileErr);
      return;
    }

    if (this.metaForm.invalid) {
      this.metaForm.markAllAsTouched();
      this.error.set('Please fix invalid media metadata fields before uploading.');
      return;
    }

    const meta = this.metaForm.getRawValue();
    this.uploading.set(true);
    this.uploadProgress.set(0);
    this.error.set(null);

    this.api.uploadMediaWithProgress(file, {
      title: meta.title.trim() || undefined,
      altText: meta.altText.trim() || undefined
    }).subscribe({
      next: (ev) => {
        if (ev.type === HttpEventType.UploadProgress && ev.total) {
          this.uploadProgress.set(Math.round((ev.loaded / ev.total) * 100));
        } else if (ev.type === HttpEventType.Response) {
          this.uploading.set(false);
          const res = ev.body;
          if (res?.success && res.data) {
            this.items.update((curr) => [res.data, ...curr]);
            this.focusedItem.set(res.data);
            this.metaForm.reset({ title: '', altText: '' });
          }
        }
      },
      error: (err) => {
        this.uploading.set(false);
        this.error.set(extractBackendErrors(err, 'Upload failed.'));
      }
    });
  }
}
