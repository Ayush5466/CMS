import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SectionTemplateDto, SectionTypeDto } from '../../core/models/cms.models';
import { CmsApiService } from '../../core/services/cms-api.service';
import { CmsIconComponent } from '../shared/cms-icon.component';

@Component({
  selector: 'app-admin-templates',
  standalone: true,
  imports: [CommonModule, FormsModule, CmsIconComponent],
  template: `
    <div class="cms-page-container">
      <div class="cms-page-hero">
        <div>
          <h1 class="cms-page-title">Section Templates</h1>
          <p class="cms-page-subtitle">Reusable system presets and custom templates saved from the Page Builder.</p>
        </div>
      </div>

      <div class="cms-card toolbar">
        <div class="search-wrap">
          <app-cms-icon name="search" [size]="15" />
          <input type="text" [(ngModel)]="searchTerm" placeholder="Filter templates by name..." />
        </div>

        <select class="cms-select type-select" [(ngModel)]="selectedType" (ngModelChange)="loadTemplates()">
          <option value="">All Section Types</option>
          @for (t of sectionTypes(); track t.typeKey) {
            <option [value]="t.typeKey">{{ t.displayName }}</option>
          }
        </select>
      </div>

      @if (notice()) {
        <div class="cms-alert is-success"><app-cms-icon name="check" [size]="16" /> <span>{{ notice() }}</span></div>
      }

      @if (loading()) {
        <div class="tpl-grid">
          @for (sk of [1, 2, 3, 4]; track sk) {
            <div class="cms-card" style="padding: 18px; display:flex; flex-direction:column; gap:10px;">
              <div class="cms-skeleton" style="height: 16px; width: 45%;"></div>
              <div class="cms-skeleton" style="height: 20px; width: 75%;"></div>
              <div class="cms-skeleton" style="height: 14px; width: 90%;"></div>
            </div>
          }
        </div>
      } @else {
        <div class="tpl-grid">
          @for (tpl of filteredTemplates(); track tpl.id) {
            <article class="cms-card cms-card-hover tpl-card">
              <div class="tpl-preview-bar">
                <span class="cms-badge is-primary">{{ tpl.sectionTypeKey }}</span>
                <span class="cms-badge">{{ tpl.category }}</span>
              </div>
              <h3>{{ tpl.name }}</h3>
              <p>{{ tpl.description || 'Pre-configured reusable CMS section preset.' }}</p>
              <div class="tpl-foot">
                <small>{{ tpl.isSystemTemplate ? 'System Preset' : 'Custom Saved' }}</small>
                @if (!tpl.isSystemTemplate) {
                  <button type="button" class="cms-btn cms-btn-danger cms-btn-sm" (click)="deleteTemplate(tpl)">
                    <app-cms-icon name="trash" [size]="13" /> Delete
                  </button>
                }
              </div>
            </article>
          } @empty {
            <div class="cms-card cms-empty-state" style="grid-column: 1 / -1;">
              <app-cms-icon name="templates" [size]="34" />
              <h3>No matching templates</h3>
              <p>Try clearing your filter or save a customized section as a template inside the Page Builder.</p>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .toolbar {
      padding: 12px 16px;
      display: flex;
      gap: 12px;
      align-items: center;
      flex-wrap: wrap;
    }
    .search-wrap {
      flex: 1;
      min-width: 220px;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 12px;
      border: 1px solid var(--cms-border-strong);
      border-radius: var(--cms-radius-sm);
      background: var(--cms-surface-subtle);
      color: var(--cms-text-muted);

      input { border: none; background: transparent; padding: 8px 0; width: 100%; outline: none; font-size: 0.875rem; }
    }
    .type-select { width: auto; min-width: 210px; }
    .tpl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: 16px; }
    .tpl-card { padding: 18px; display: flex; flex-direction: column; gap: 10px; }
    .tpl-preview-bar { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
    h3 { margin: 4px 0 0; font-size: 1.02rem; font-weight: 700; }
    p { margin: 0; font-size: 0.85rem; color: var(--cms-text-muted); flex: 1; line-height: 1.5; }
    .tpl-foot {
      display: flex; justify-content: space-between; align-items: center;
      border-top: 1px solid var(--cms-border); padding-top: 12px; margin-top: 4px;
      small { color: var(--cms-text-muted); font-size: 0.76rem; font-weight: 600; }
    }
  `]
})
export class AdminTemplatesComponent implements OnInit {
  private readonly api = inject(CmsApiService);

  templates = signal<SectionTemplateDto[]>([]);
  sectionTypes = signal<SectionTypeDto[]>([]);
  loading = signal(true);
  notice = signal<string | null>(null);
  selectedType = '';
  searchTerm = '';

  readonly filteredTemplates = computed(() => {
    const q = this.searchTerm.trim().toLowerCase();
    if (!q) return this.templates();
    return this.templates().filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.sectionTypeKey.toLowerCase().includes(q) ||
        (t.description ?? '').toLowerCase().includes(q)
    );
  });

  ngOnInit(): void {
    this.api.getSectionTypes().subscribe((res) => {
      if (res.success) this.sectionTypes.set(res.data);
    });
    this.loadTemplates();
  }

  loadTemplates(): void {
    this.loading.set(true);
    this.api.getTemplates(this.selectedType || undefined).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success) this.templates.set(res.data);
      },
      error: () => this.loading.set(false)
    });
  }

  deleteTemplate(tpl: SectionTemplateDto): void {
    if (!confirm(`Delete template '${tpl.name}'?`)) return;
    this.api.deleteTemplate(tpl.id).subscribe(() => {
      this.notice.set(`Deleted '${tpl.name}'.`);
      this.loadTemplates();
    });
  }
}
