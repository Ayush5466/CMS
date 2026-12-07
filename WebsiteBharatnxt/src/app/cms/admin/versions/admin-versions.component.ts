import { Component, ElementRef, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import {
  PageDetailDto,
  PagePublishHistoryDto,
  PageVersionComparisonDto,
  PageVersionDto
} from '../../core/models/cms.models';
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
  selector: 'app-admin-versions',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, CmsIconComponent, CmsFormFieldComponent],
  template: `
    <div class="cms-page-container">
      <div class="cms-page-hero">
        <div>
          <a routerLink="/admin/pages" class="back-link">
            <app-cms-icon name="chevron-left" [size]="15" /> Back to Pages
          </a>
          <h1 class="cms-page-title">Version History: {{ page()?.pageName }}</h1>
          <p class="cms-page-subtitle">Compare snapshots side by side, restore earlier drafts, and review publishing logs.</p>
        </div>
        <div class="hero-actions">
          <button type="button" class="cms-btn cms-btn-secondary" (click)="openSnapshotModal()">
            <app-cms-icon name="plus" [size]="15" /> Save Snapshot
          </button>
          @if (page()) {
            <a [routerLink]="['/admin/builder', page()!.id]" class="cms-btn cms-btn-primary">
              <app-cms-icon name="builder" [size]="15" /> Open Builder
            </a>
          }
        </div>
      </div>

      @if (notice()) {
        <div class="cms-alert is-success"><app-cms-icon name="check" [size]="16" /> <span>{{ notice() }}</span></div>
      }
      @if (error()) {
        <div class="cms-alert is-error" role="alert"><app-cms-icon name="alert" [size]="16" /> <span>{{ error() }}</span></div>
      }

      <div class="cms-card compare-bar">
        <div class="cms-field">
          <label>Source Version</label>
          <select class="cms-select" [(ngModel)]="sourceVer">
            @for (v of versions(); track v.id) {
              <option [ngValue]="v.versionNumber">v{{ v.versionNumber }} ({{ v.changeNote || 'Snapshot' }})</option>
            }
          </select>
        </div>
        <div class="cms-field">
          <label>Target Version</label>
          <select class="cms-select" [(ngModel)]="targetVer">
            @for (v of versions(); track v.id) {
              <option [ngValue]="v.versionNumber">v{{ v.versionNumber }} ({{ v.changeNote || 'Snapshot' }})</option>
            }
          </select>
        </div>
        <button type="button" class="cms-btn cms-btn-primary" (click)="compare()" [disabled]="versions().length === 0">
          Compare Versions
        </button>
      </div>

      @if (comparison()) {
        <section class="cms-card compare-panel">
          <h3>Comparison: v{{ comparison()!.sourceVersion.versionNumber }} vs v{{ comparison()!.targetVersion.versionNumber }}</h3>
          @if (comparison()!.metadataDifferences.length) {
            <ul class="meta-diffs">
              @for (diff of comparison()!.metadataDifferences; track diff) { <li>{{ diff }}</li> }
            </ul>
          } @else {
            <p class="no-diff">No metadata differences between selected versions.</p>
          }
          <div class="diff-grid">
            @for (sd of comparison()!.sectionDiffs; track sd.sectionName + sd.changeType) {
              <div class="diff-chip" [class]="sd.changeType.toLowerCase()">
                <strong>{{ sd.sectionName }}</strong> ({{ sd.sectionType }}) — <span>{{ sd.changeType }}</span>
              </div>
            }
          </div>
        </section>
      }

      <div class="split-panels">
        <section class="cms-card panel-card">
          <h2>Version Snapshots</h2>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Ver</th><th>Note</th><th>Status</th><th>Created</th><th>Action</th></tr></thead>
              <tbody>
                @for (v of versions(); track v.id) {
                  <tr>
                    <td><strong>v{{ v.versionNumber }}</strong></td>
                    <td>{{ v.changeNote || '-' }}</td>
                    <td><span class="cms-badge" [class.is-published]="v.status === 'Published'">{{ v.status }}</span></td>
                    <td>{{ v.createdAt | date:'short' }}</td>
                    <td><button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" (click)="restore(v.versionNumber)">Restore</button></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>

        <section class="cms-card panel-card">
          <h2>Publish Audit Log</h2>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Action</th><th>Ver</th><th>By</th><th>When</th><th>Notes</th></tr></thead>
              <tbody>
                @for (h of history(); track h.id) {
                  <tr>
                    <td><span class="cms-badge" [class.is-published]="h.action === 'Published'">{{ h.action }}</span></td>
                    <td>v{{ h.versionNumber }}</td>
                    <td>{{ h.performedBy }}</td>
                    <td>{{ h.actionAt | date:'short' }}</td>
                    <td>{{ h.notes || '-' }}</td>
                  </tr>
                } @empty {
                  <tr><td colspan="5" class="empty-td">No publish events recorded yet.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      </div>

      @if (showSnapshotModal()) {
        <div class="cms-modal-root modal-backdrop" (click)="showSnapshotModal.set(false)">
          <div class="modal-card" (click)="$event.stopPropagation()">
            <div class="modal-head">
              <div>
                <h3>Create Version Snapshot</h3>
                <p>Save a manual checkpoint of the current page layout and SEO.</p>
              </div>
              <button type="button" class="close-btn" (click)="showSnapshotModal.set(false)">
                <app-cms-icon name="close" [size]="18" />
              </button>
            </div>

            <form [formGroup]="snapshotForm" (ngSubmit)="submitSnapshot()" [class.cms-submitted]="snapshotSubmitted()" novalidate>
              <app-cms-form-field label="Change Note" [required]="true" [control]="snapshotForm.controls.changeNote" [submitted]="snapshotSubmitted()">
                <input class="cms-input" type="text" formControlName="changeNote" placeholder="e.g. Updated Hero CTA before campaign" />
              </app-cms-form-field>

              <div class="modal-actions">
                <button type="button" class="cms-btn cms-btn-secondary" (click)="showSnapshotModal.set(false)">Cancel</button>
                <button type="submit" class="cms-btn cms-btn-primary" [disabled]="savingSnapshot()">
                  {{ savingSnapshot() ? 'Saving...' : 'Save Snapshot' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .back-link { display: inline-flex; align-items: center; gap: 4px; color: var(--cms-primary); text-decoration: none; font-weight: 600; font-size: 0.84rem; margin-bottom: 4px; }
    .hero-actions { display: flex; gap: 10px; flex-wrap: wrap; }
    .compare-bar { padding: 16px; display: grid; grid-template-columns: 1fr 1fr auto; gap: 14px; align-items: end; }
    .compare-panel { padding: 20px; h3 { margin: 0 0 10px; font-size: 1.05rem; } }
    .meta-diffs { margin: 0 0 12px; padding-left: 18px; font-size: 0.86rem; color: var(--cms-text-secondary); }
    .no-diff { margin: 0 0 10px; color: var(--cms-success); font-size: 0.86rem; font-weight: 600; }
    .diff-grid { display: flex; flex-wrap: wrap; gap: 8px; }
    .diff-chip { padding: 6px 12px; border-radius: 8px; font-size: 0.82rem; border: 1px solid var(--cms-border); }
    .diff-chip.added { background: #dcfce7; border-color: #86efac; }
    .diff-chip.removed { background: #fee2e2; border-color: #fca5a5; }
    .diff-chip.modified { background: #fef3c7; border-color: #fcd34d; }
    .split-panels { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
    .panel-card { padding: 20px; h2 { margin: 0 0 14px; font-size: 1.05rem; } }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
    th, td { padding: 10px 8px; border-bottom: 1px solid #f1f5f9; text-align: left; }
    th { color: var(--cms-text-muted); font-size: 0.74rem; text-transform: uppercase; }
    .empty-td { text-align: center; padding: 24px; color: var(--cms-text-muted); }
    .modal-backdrop { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(3px); z-index: 10000; display: grid; place-items: center; padding: 16px; }
    .modal-card { width: 100%; max-width: 460px; background: var(--cms-surface); border-radius: var(--cms-radius-xl); padding: 24px; box-shadow: var(--cms-shadow-lg); }
    .modal-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 16px; h3 { margin: 0 0 3px; font-size: 1.1rem; } p { margin: 0; font-size: 0.82rem; color: var(--cms-text-muted); } }
    .close-btn { border: 1px solid var(--cms-border); background: var(--cms-surface-subtle); width: 32px; height: 32px; border-radius: 8px; display: grid; place-items: center; cursor: pointer; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 14px; }
    @media (max-width: 1000px) { .compare-bar, .split-panels { grid-template-columns: 1fr; } }
  `]
})
export class AdminVersionsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(CmsApiService);
  private readonly elRef = inject(ElementRef<HTMLElement>);

  page = signal<PageDetailDto | null>(null);
  versions = signal<PageVersionDto[]>([]);
  history = signal<PagePublishHistoryDto[]>([]);
  comparison = signal<PageVersionComparisonDto | null>(null);
  notice = signal<string | null>(null);
  error = signal<string | null>(null);

  showSnapshotModal = signal(false);
  snapshotSubmitted = signal(false);
  savingSnapshot = signal(false);

  pageId = '';
  sourceVer = 1;
  targetVer = 1;

  snapshotForm = this.fb.nonNullable.group({
    changeNote: ['', [CmsValidators.trimmedRequired('Change note is required.'), CmsValidators.trimmedMinLength(3), CmsValidators.trimmedMaxLength(300)]]
  });

  ngOnInit(): void {
    this.pageId = this.route.snapshot.paramMap.get('id') ?? '';
    this.loadAll();
  }

  loadAll(): void {
    this.api.getPageById(this.pageId).subscribe((r) => r.success && this.page.set(r.data));
    this.api.getPageVersions(this.pageId).subscribe((r) => {
      if (r.success) {
        this.versions.set(r.data);
        if (r.data.length >= 2) {
          this.targetVer = r.data[0].versionNumber;
          this.sourceVer = r.data[1].versionNumber;
        } else if (r.data.length === 1) {
          this.sourceVer = r.data[0].versionNumber;
          this.targetVer = r.data[0].versionNumber;
        }
      }
    });
    this.api.getPublishHistory(this.pageId).subscribe((r) => r.success && this.history.set(r.data));
  }

  openSnapshotModal(): void {
    this.snapshotSubmitted.set(false);
    this.snapshotForm.reset({ changeNote: '' });
    this.showSnapshotModal.set(true);
  }

  submitSnapshot(): void {
    this.snapshotSubmitted.set(true);
    this.error.set(null);

    if (this.snapshotForm.invalid) {
      markFormTreeTouched(this.snapshotForm);
      focusFirstInvalidControl(this.elRef.nativeElement);
      return;
    }

    this.savingSnapshot.set(true);
    const note = this.snapshotForm.controls.changeNote.value.trim();
    this.api.createPageVersion(this.pageId, note).subscribe({
      next: () => {
        this.savingSnapshot.set(false);
        this.showSnapshotModal.set(false);
        this.notice.set('Version snapshot created.');
        this.loadAll();
      },
      error: (err) => {
        this.savingSnapshot.set(false);
        this.error.set(extractBackendErrors(err, 'Failed to create snapshot.'));
      }
    });
  }

  compare(): void {
    this.error.set(null);
    this.api.comparePageVersions(this.pageId, this.sourceVer, this.targetVer).subscribe({
      next: (r) => r.success && this.comparison.set(r.data),
      error: (err) => this.error.set(extractBackendErrors(err, 'Could not compare versions.'))
    });
  }

  restore(versionNumber: number): void {
    if (!confirm(`Restore page to v${versionNumber}?`)) return;
    this.api.restorePageVersion(this.pageId, versionNumber).subscribe({
      next: () => {
        this.notice.set(`Restored page to v${versionNumber}.`);
        this.loadAll();
      },
      error: (err) => this.error.set(extractBackendErrors(err, 'Restore failed.'))
    });
  }
}
