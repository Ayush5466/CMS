import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DashboardSummaryDto } from '../../core/models/cms.models';
import { CmsApiService } from '../../core/services/cms-api.service';
import { CmsIconComponent } from '../shared/cms-icon.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, CmsIconComponent],
  template: `
    <div class="cms-page-container">
      <!-- Top Hero -->
      <div class="cms-page-hero">
        <div>
          <h1 class="cms-page-title">CMS Overview</h1>
          <p class="cms-page-subtitle">Monitor published pages, active sections, media assets, and recent site updates.</p>
        </div>
        <div class="hero-actions">
          <a routerLink="/admin/media" class="cms-btn cms-btn-secondary">
            <app-cms-icon name="upload" [size]="16" /> Upload Media
          </a>
          <a routerLink="/admin/pages" class="cms-btn cms-btn-primary">
            <app-cms-icon name="plus" [size]="16" /> Manage Pages
          </a>
        </div>
      </div>

      @if (loading()) {
        <div class="kpi-grid">
          @for (item of [1, 2, 3, 4, 5, 6]; track item) {
            <div class="cms-card kpi-skeleton">
              <div class="cms-skeleton" style="width: 44%; height: 14px;"></div>
              <div class="cms-skeleton" style="width: 32%; height: 32px;"></div>
            </div>
          }
        </div>
      } @else if (summary()) {
        <!-- KPI Cards -->
        <div class="kpi-grid">
          <div class="cms-card cms-card-hover kpi-card">
            <div class="kpi-icon is-indigo"><app-cms-icon name="pages" [size]="20" /></div>
            <div class="kpi-body">
              <span>Total Pages</span>
              <strong>{{ summary()!.totalPages }}</strong>
            </div>
          </div>

          <div class="cms-card cms-card-hover kpi-card">
            <div class="kpi-icon is-green"><app-cms-icon name="rocket" [size]="20" /></div>
            <div class="kpi-body">
              <span>Published</span>
              <strong>{{ summary()!.publishedPages }}</strong>
            </div>
          </div>

          <div class="cms-card cms-card-hover kpi-card">
            <div class="kpi-icon is-amber"><app-cms-icon name="edit" [size]="20" /></div>
            <div class="kpi-body">
              <span>Drafts</span>
              <strong>{{ summary()!.draftPages }}</strong>
            </div>
          </div>

          <div class="cms-card cms-card-hover kpi-card">
            <div class="kpi-icon is-purple"><app-cms-icon name="layers" [size]="20" /></div>
            <div class="kpi-body">
              <span>Total Sections</span>
              <strong>{{ summary()!.totalSections }}</strong>
            </div>
          </div>

          <div class="cms-card cms-card-hover kpi-card">
            <div class="kpi-icon is-orange"><app-cms-icon name="templates" [size]="20" /></div>
            <div class="kpi-body">
              <span>Templates</span>
              <strong>{{ summary()!.totalTemplates }}</strong>
            </div>
          </div>

          <div class="cms-card cms-card-hover kpi-card">
            <div class="kpi-icon is-blue"><app-cms-icon name="media" [size]="20" /></div>
            <div class="kpi-body">
              <span>Media Files</span>
              <strong>{{ summary()!.totalMediaFiles }}</strong>
            </div>
          </div>
        </div>

        <!-- Quick Shortcuts -->
        <div class="quick-grid">
          <a routerLink="/admin/pages" class="cms-card cms-card-hover quick-tile">
            <span class="quick-badge"><app-cms-icon name="builder" [size]="18" /></span>
            <div>
              <strong>Page Builder</strong>
              <small>Create or edit dynamic sections</small>
            </div>
          </a>
          <a routerLink="/admin/templates" class="cms-card cms-card-hover quick-tile">
            <span class="quick-badge"><app-cms-icon name="templates" [size]="18" /></span>
            <div>
              <strong>Section Templates</strong>
              <small>Browse reusable presets</small>
            </div>
          </a>
          <a routerLink="/admin/menus" class="cms-card cms-card-hover quick-tile">
            <span class="quick-badge"><app-cms-icon name="menus" [size]="18" /></span>
            <div>
              <strong>Navigation Menus</strong>
              <small>{{ summary()!.totalMenus }} active menus</small>
            </div>
          </a>
          <a routerLink="/admin/settings" class="cms-card cms-card-hover quick-tile">
            <span class="quick-badge"><app-cms-icon name="palette" [size]="18" /></span>
            <div>
              <strong>Brand &amp; Theme</strong>
              <small>Logo, colors &amp; global SEO</small>
            </div>
          </a>
        </div>

        <!-- Main Panels -->
        <div class="panels-grid">
          <section class="cms-card panel-card">
            <div class="panel-head">
              <div>
                <h2>Recent Pages</h2>
                <p>Jump directly into the visual builder or version history.</p>
              </div>
              <a routerLink="/admin/pages" class="link-more">View all →</a>
            </div>

            <div class="responsive-table-wrap">
              <table class="cms-table">
                <thead>
                  <tr>
                    <th>Page</th>
                    <th>Slug</th>
                    <th>Status</th>
                    <th>Sections</th>
                    <th class="align-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (p of summary()!.recentPages; track p.id) {
                    <tr>
                      <td data-label="Page">
                        <strong>{{ p.pageName }}</strong>
                        <small class="sub-line">v{{ p.currentVersionNumber }}</small>
                      </td>
                      <td data-label="Slug"><code class="slug-code">/{{ p.slug }}</code></td>
                      <td data-label="Status">
                        <span class="cms-badge" [class.is-published]="p.isPublished" [class.is-draft]="!p.isPublished">
                          {{ p.isPublished ? 'Published' : 'Draft' }}
                        </span>
                      </td>
                      <td data-label="Sections">{{ p.sectionCount }}</td>
                      <td data-label="Actions" class="align-right">
                        <div class="row-actions">
                          <a [routerLink]="['/admin/builder', p.id]" class="cms-btn cms-btn-primary cms-btn-sm">
                            <app-cms-icon name="builder" [size]="14" /> Builder
                          </a>
                          <a [routerLink]="['/admin/pages', p.id, 'versions']" class="cms-btn cms-btn-secondary cms-btn-sm">
                            <app-cms-icon name="history" [size]="14" /> History
                          </a>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>

          <section class="cms-card panel-card">
            <div class="panel-head">
              <div>
                <h2>Publishing Timeline</h2>
                <p>Latest publish, unpublish, and restore actions.</p>
              </div>
            </div>

            <div class="timeline-list">
              @for (act of summary()!.recentPublishActivities; track act.id) {
                <div class="timeline-item">
                  <div class="timeline-dot" [class.is-pub]="act.action === 'Published'"></div>
                  <div class="timeline-body">
                    <div class="timeline-top">
                      <strong>{{ act.pageName || 'Page' }} <span class="ver-tag">v{{ act.versionNumber }}</span></strong>
                      <span class="cms-badge" [class.is-published]="act.action === 'Published'" [class.is-warning]="act.action !== 'Published'">
                        {{ act.action }}
                      </span>
                    </div>
                    <span class="timeline-meta">{{ act.performedBy }} · {{ act.actionAt | date:'medium' }}</span>
                    @if (act.notes) { <p class="timeline-note">{{ act.notes }}</p> }
                  </div>
                </div>
              } @empty {
                <div class="cms-empty-state">
                  <app-cms-icon name="clock" [size]="28" />
                  <p>No publishing events recorded yet.</p>
                </div>
              }
            </div>
          </section>
        </div>
      }
    </div>
  `,
  styles: [`
    .hero-actions { display: flex; gap: 10px; flex-wrap: wrap; }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 16px;
    }

    .kpi-skeleton {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .kpi-card {
      padding: 18px 20px;
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .kpi-icon {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      display: grid;
      place-items: center;
      flex-shrink: 0;

      &.is-indigo { background: rgba(79, 70, 229, 0.12); color: #4f46e5; }
      &.is-green { background: #dcfce7; color: #16a34a; }
      &.is-amber { background: #fef3c7; color: #d97706; }
      &.is-purple { background: #f3e8ff; color: #7e22ce; }
      &.is-orange { background: #ffedd5; color: #ea580c; }
      &.is-blue { background: #dbeafe; color: #2563eb; }
    }

    .kpi-body {
      span { display: block; font-size: 0.8rem; font-weight: 500; color: var(--cms-text-muted); }
      strong { font-size: 1.65rem; font-weight: 800; color: var(--cms-text); line-height: 1.15; }
    }

    .quick-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 14px;
    }

    .quick-tile {
      padding: 14px 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      color: inherit;

      strong { display: block; font-size: 0.9rem; color: var(--cms-text); }
      small { font-size: 0.78rem; color: var(--cms-text-muted); }
    }

    .quick-badge {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: var(--cms-surface-subtle);
      border: 1px solid var(--cms-border);
      color: var(--cms-primary);
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .panels-grid {
      display: grid;
      grid-template-columns: 1.35fr 1fr;
      gap: 20px;
      align-items: start;
    }

    .panel-card { padding: 20px; }

    .panel-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 16px;

      h2 { margin: 0 0 2px; font-size: 1.05rem; font-weight: 700; }
      p { margin: 0; font-size: 0.82rem; color: var(--cms-text-muted); }
    }

    .link-more { color: var(--cms-primary); text-decoration: none; font-size: 0.84rem; font-weight: 600; white-space: nowrap; }

    .cms-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.875rem;

      th {
        text-align: left;
        padding: 10px 10px;
        color: var(--cms-text-muted);
        font-size: 0.74rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        border-bottom: 1px solid var(--cms-border);
      }

      td {
        padding: 12px 10px;
        border-bottom: 1px solid #f1f5f9;
        vertical-align: middle;
      }

      .align-right { text-align: right; }
    }

    .sub-line { display: block; font-size: 0.74rem; color: var(--cms-text-muted); }
    .slug-code { background: var(--cms-surface-hover); padding: 3px 8px; border-radius: 6px; font-size: 0.78rem; color: var(--cms-text-secondary); }
    .row-actions { display: inline-flex; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }

    .timeline-list { display: flex; flex-direction: column; gap: 14px; }
    .timeline-item { display: flex; gap: 12px; align-items: flex-start; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .timeline-item:last-child { border-bottom: none; padding-bottom: 0; }
    .timeline-dot { width: 10px; height: 10px; border-radius: 50%; margin-top: 6px; background: var(--cms-warning); flex-shrink: 0; }
    .timeline-dot.is-pub { background: var(--cms-success); }
    .timeline-body { flex: 1; min-width: 0; }
    .timeline-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }
    .ver-tag { font-weight: 600; font-size: 0.78rem; color: var(--cms-text-muted); }
    .timeline-meta { display: block; font-size: 0.76rem; color: var(--cms-text-muted); margin-top: 2px; }
    .timeline-note { margin: 5px 0 0; font-size: 0.82rem; color: var(--cms-text-secondary); }

    @media (max-width: 1100px) {
      .panels-grid { grid-template-columns: 1fr; }
    }

    @media (max-width: 720px) {
      .cms-table thead { display: none; }
      .cms-table tr {
        display: block;
        border: 1px solid var(--cms-border);
        border-radius: 12px;
        padding: 12px;
        margin-bottom: 10px;
      }
      .cms-table td {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 6px 0;
        border-bottom: none;
        text-align: right;
      }
      .cms-table td::before {
        content: attr(data-label);
        font-weight: 600;
        font-size: 0.76rem;
        color: var(--cms-text-muted);
        text-align: left;
      }
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  private readonly api = inject(CmsApiService);

  summary = signal<DashboardSummaryDto | null>(null);
  loading = signal(true);

  ngOnInit(): void {
    this.api.getDashboardSummary().subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success) this.summary.set(res.data);
      },
      error: () => this.loading.set(false)
    });
  }
}
