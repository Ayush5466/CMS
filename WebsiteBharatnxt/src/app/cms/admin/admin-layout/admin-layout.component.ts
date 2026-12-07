import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { Subscription, catchError, filter, forkJoin, of } from 'rxjs';
import { CmsAuthService } from '../../core/services/cms-auth.service';
import { CmsApiService } from '../../core/services/cms-api.service';
import { MenuItemDto, PagePublishHistoryDto, PageSummaryDto } from '../../core/models/cms.models';
import { CmsConfirmModalComponent } from '../shared/cms-confirm-modal.component';
import { CmsIconComponent, CmsIconName } from '../shared/cms-icon.component';

export interface SidebarNavNode {
  id: string;
  label: string;
  route?: string;
  externalUrl?: string;
  icon?: CmsIconName;
  badge?: string;
  children?: SidebarNavNode[];
}

interface NavGroup {
  label: string;
  items: SidebarNavNode[];
}

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, CmsIconComponent, CmsConfirmModalComponent],
  template: `
    <div class="cms-admin-root admin-shell" [class.sidebar-collapsed]="sidebarCollapsed()" [class.mobile-open]="mobileDrawerOpen()">
      <!-- Mobile backdrop -->
      @if (mobileDrawerOpen()) {
        <div class="mobile-backdrop" (click)="mobileDrawerOpen.set(false)" aria-hidden="true"></div>
      }

      <!-- Sidebar -->
      <aside class="admin-sidebar" aria-label="CMS Navigation">
        <div class="sidebar-top">
          <a routerLink="/admin/dashboard" class="brand-link">
            <div class="brand-logo-wrap">
              <img src="/assets/logo.jpg" alt="Bharat NXT Wave" />
            </div>
            @if (!sidebarCollapsed()) {
              <div class="brand-copy">
                <strong>BharatNXT CMS</strong>
                <span>Dynamic Studio</span>
              </div>
            }
          </a>
          <button
            type="button"
            class="collapse-btn desktop-only"
            (click)="toggleSidebar()"
            [title]="sidebarCollapsed() ? 'Expand sidebar' : 'Collapse sidebar'"
            [attr.aria-label]="sidebarCollapsed() ? 'Expand sidebar' : 'Collapse sidebar'">
            <app-cms-icon [name]="sidebarCollapsed() ? 'chevron-right' : 'chevron-left'" [size]="16" />
          </button>
          <button
            type="button"
            class="collapse-btn mobile-only"
            (click)="mobileDrawerOpen.set(false)"
            aria-label="Close navigation menu">
            <app-cms-icon name="close" [size]="18" />
          </button>
        </div>

        <nav class="sidebar-nav">
          @for (group of navGroups(); track group.label) {
            <div class="nav-group">
              @if (!sidebarCollapsed()) {
                <div class="nav-group-header">
                  <span class="nav-group-label">{{ group.label }}</span>
                  @if (group.label === 'Workspace') {
                    <div class="tree-bulk-actions">
                      <button
                        type="button"
                        class="bulk-btn"
                        (click)="expandAllPages()"
                        title="Expand all nested pages">
                        <app-cms-icon name="chevrons-down" [size]="12" />
                        <span>Expand All</span>
                      </button>
                      <button
                        type="button"
                        class="bulk-btn"
                        (click)="collapseAllPages()"
                        title="Collapse all nested pages">
                        <app-cms-icon name="chevrons-up" [size]="12" />
                        <span>Collapse All</span>
                      </button>
                    </div>
                  }
                </div>
              } @else {
                <div class="nav-divider"></div>
              }

              <ng-container *ngTemplateOutlet="navTreeTpl; context: { nodes: group.items, level: 0 }"></ng-container>
            </div>
          }
        </nav>

        <!-- Recursive Multi-Level Nav Tree Template -->
        <ng-template #navTreeTpl let-nodes="nodes" let-level="level">
          @for (node of nodes; track node.id) {
            @if (node.children && node.children.length > 0 && !sidebarCollapsed()) {
              <div class="nav-tree-branch" [class.is-nested]="level > 0">
                <div
                  class="nav-item has-children"
                  [class.is-active]="isNodeActive(node)"
                  [class.is-ancestor-active]="hasActiveDescendant(node)"
                  [style.padding-left.px]="12 + level * 14">
                  @if (node.route) {
                    <a
                      [routerLink]="node.route"
                      class="nav-item-link"
                      (click)="onParentLinkClick(node)">
                      @if (node.icon) {
                        <span class="nav-icon"><app-cms-icon [name]="node.icon" [size]="level === 0 ? 18 : 15" /></span>
                      }
                      <span class="nav-text">{{ node.label }}</span>
                    </a>
                  } @else {
                    <button type="button" class="nav-item-link" (click)="toggleNode(node.id)">
                      @if (node.icon) {
                        <span class="nav-icon"><app-cms-icon [name]="node.icon" [size]="level === 0 ? 18 : 15" /></span>
                      }
                      <span class="nav-text">{{ node.label }}</span>
                    </button>
                  }

                  <button
                    type="button"
                    class="nav-chevron-btn"
                    [class.is-expanded]="isExpanded(node.id)"
                    (click)="toggleNode(node.id, $event)"
                    [attr.aria-expanded]="isExpanded(node.id)"
                    [attr.aria-label]="'Toggle ' + node.label">
                    <app-cms-icon name="chevron-right" [size]="14" />
                  </button>
                </div>

                @if (isExpanded(node.id)) {
                  <div class="nav-children-wrap">
                    <ng-container *ngTemplateOutlet="navTreeTpl; context: { nodes: node.children, level: level + 1 }"></ng-container>
                  </div>
                }
              </div>
            } @else if (node.route) {
              <a
                [routerLink]="node.route"
                [class.is-active]="isNodeActive(node)"
                class="nav-item"
                [class.is-child-link]="level > 0 && !sidebarCollapsed()"
                [style.padding-left.px]="sidebarCollapsed() ? 11 : 12 + level * 14"
                [attr.data-tooltip]="node.label"
                [title]="sidebarCollapsed() ? node.label : ''">
                @if (node.icon) {
                  <span class="nav-icon">
                    <app-cms-icon [name]="node.icon" [size]="level === 0 ? 18 : 14" />
                  </span>
                } @else if (level > 0 && !sidebarCollapsed()) {
                  <span class="tree-bullet" aria-hidden="true"></span>
                }
                @if (!sidebarCollapsed()) {
                  <span class="nav-text">{{ node.label }}</span>
                  @if (node.badge) {
                    <span class="nav-mini-badge">{{ node.badge }}</span>
                  }
                }
              </a>
            } @else if (node.externalUrl) {
              <a
                [href]="node.externalUrl"
                target="_blank"
                class="nav-item"
                [class.is-child-link]="level > 0 && !sidebarCollapsed()"
                [style.padding-left.px]="sidebarCollapsed() ? 11 : 12 + level * 14"
                [attr.data-tooltip]="node.label"
                [title]="sidebarCollapsed() ? node.label : ''">
                @if (level > 0 && !sidebarCollapsed()) {
                  <span class="tree-bullet" aria-hidden="true"></span>
                }
                @if (!sidebarCollapsed()) {
                  <span class="nav-text">{{ node.label }}</span>
                  <app-cms-icon name="external" [size]="12" />
                }
              </a>
            }
          }
        </ng-template>

        <div class="sidebar-bottom">
          <a routerLink="/" target="_blank" class="live-site-btn" [title]="sidebarCollapsed() ? 'View Public Website' : ''">
            <app-cms-icon name="globe" [size]="17" />
            @if (!sidebarCollapsed()) {
              <span>View Live Site</span>
              <app-cms-icon name="external" [size]="14" />
            }
          </a>
          <button
            type="button"
            class="sidebar-signout-btn"
            (click)="requestSignOut()"
            [title]="sidebarCollapsed() ? 'Sign Out' : ''">
            <app-cms-icon name="logout" [size]="17" />
            @if (!sidebarCollapsed()) {
              <span>Sign Out</span>
            }
          </button>
        </div>
      </aside>

      <!-- Main Column -->
      <div class="admin-workspace">
        <!-- Top Header -->
        <header class="admin-topbar">
          <div class="topbar-left">
            <button
              type="button"
              class="mobile-menu-trigger"
              (click)="mobileDrawerOpen.set(true)"
              aria-label="Open navigation menu">
              <app-cms-icon name="menu" [size]="20" />
            </button>

            <div class="header-context">
              <nav class="breadcrumbs" aria-label="Breadcrumb">
                <a routerLink="/admin/dashboard">CMS</a>
                @for (crumb of breadcrumbs(); track crumb.label; let last = $last) {
                  <span class="crumb-sep">/</span>
                  @if (crumb.route && !last) {
                    <a [routerLink]="crumb.route">{{ crumb.label }}</a>
                  } @else {
                    <span class="crumb-current">{{ crumb.label }}</span>
                  }
                }
              </nav>
              <div class="topbar-page-title">{{ currentPageTitle() }}</div>
            </div>
          </div>

          <div class="topbar-right">
            <a routerLink="/admin/pages" class="topbar-quick-btn" title="Browse or search pages">
              <app-cms-icon name="search" [size]="16" />
              <span class="hide-sm">Quick Find Page</span>
            </a>

            <!-- Notifications Dropdown -->
            <div class="dropdown-wrap">
              <button
                type="button"
                class="icon-btn"
                (click)="toggleNotifications()"
                aria-label="Recent publish activity">
                <app-cms-icon name="bell" [size]="18" />
                @if (recentActivity().length > 0) {
                  <span class="notif-dot"></span>
                }
              </button>

              @if (notificationsOpen()) {
                <div class="dropdown-menu notif-menu">
                  <div class="dropdown-head">
                    <strong>Recent Publish Events</strong>
                    <button type="button" (click)="notificationsOpen.set(false)">
                      <app-cms-icon name="close" [size]="14" />
                    </button>
                  </div>
                  <div class="notif-list">
                    @for (act of recentActivity(); track act.id) {
                      <a [routerLink]="['/admin/pages', act.pageId, 'versions']" class="notif-item" (click)="notificationsOpen.set(false)">
                        <span class="cms-badge" [class.is-published]="act.action === 'Published'">{{ act.action }}</span>
                        <div>
                          <strong>{{ act.pageName || 'Page' }} (v{{ act.versionNumber }})</strong>
                          <small>{{ act.performedBy }} · {{ act.actionAt | date:'short' }}</small>
                        </div>
                      </a>
                    } @empty {
                      <div class="notif-empty">No recent publish events.</div>
                    }
                  </div>
                </div>
              }
            </div>

            <!-- Admin Profile Dropdown -->
            <div class="dropdown-wrap">
              <button
                type="button"
                class="profile-trigger"
                (click)="profileMenuOpen.set(!profileMenuOpen()); notificationsOpen.set(false)">
                <span class="avatar-circle">{{ userInitials() }}</span>
                <span class="profile-meta hide-sm">
                  <strong>{{ auth.currentUser()?.fullName || auth.currentUser()?.username || 'Admin' }}</strong>
                  <small>{{ auth.currentUser()?.role || 'Administrator' }}</small>
                </span>
                <app-cms-icon name="chevron-down" [size]="15" />
              </button>

              @if (profileMenuOpen()) {
                <div class="dropdown-menu profile-menu">
                  <div class="profile-header">
                    <strong>{{ auth.currentUser()?.fullName || 'CMS Admin' }}</strong>
                    <span>{{ auth.currentUser()?.email || auth.currentUser()?.username }}</span>
                  </div>
                  <a routerLink="/admin/settings" (click)="profileMenuOpen.set(false)">
                    <app-cms-icon name="settings" [size]="16" /> Website Settings
                  </a>
                  <a routerLink="/" target="_blank" (click)="profileMenuOpen.set(false)">
                    <app-cms-icon name="globe" [size]="16" /> Live Website
                  </a>
                  <button type="button" class="danger-item" (click)="requestSignOut()">
                    <app-cms-icon name="logout" [size]="16" /> Sign Out
                  </button>
                </div>
              }
            </div>
          </div>
        </header>

        <!-- Main Content -->
        <main class="admin-main" (click)="closePopovers()">
          <router-outlet></router-outlet>
        </main>
      </div>

      <!-- Sign Out Confirmation Modal -->
      <app-cms-confirm-modal
        [open]="confirmSignOutOpen()"
        title="Confirm Sign Out?"
        message="Are you sure you want to sign out of your account?"
        cancelText="Cancel"
        confirmText="Yes, Sign Out"
        icon="logout"
        tone="warning"
        (cancelled)="cancelSignOut()"
        (confirmed)="confirmSignOut()" />
    </div>
  `,
  styles: [`
    .admin-shell {
      display: flex;
      min-height: 100vh;
      background: var(--cms-bg);
      color: var(--cms-text);
      overflow-x: hidden;
    }

    /* Sidebar */
    .admin-sidebar {
      width: 268px;
      flex-shrink: 0;
      background: var(--cms-sidebar-bg);
      color: #e2e8f0;
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 0;
      height: 100vh;
      z-index: 40;
      border-right: 1px solid var(--cms-sidebar-border);
      transition: width 220ms cubic-bezier(0.4, 0, 0.2, 1), transform 240ms cubic-bezier(0.4, 0, 0.2, 1);
    }

    .sidebar-collapsed .admin-sidebar {
      width: 78px;
    }

    .sidebar-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 16px 14px;
      border-bottom: 1px solid var(--cms-sidebar-border);
      min-height: 68px;
    }

    .brand-link {
      display: flex;
      align-items: center;
      gap: 11px;
      text-decoration: none;
      color: #fff;
      min-width: 0;
    }

    .brand-logo-wrap {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      overflow: hidden;
      flex-shrink: 0;
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);

      img { width: 100%; height: 100%; object-fit: cover; display: block; }
    }

    .brand-copy {
      display: flex;
      flex-direction: column;
      white-space: nowrap;
      overflow: hidden;

      strong { font-size: 0.95rem; font-weight: 700; letter-spacing: -0.01em; }
      span { font-size: 0.72rem; color: #94a3b8; }
    }

    .collapse-btn {
      width: 28px;
      height: 28px;
      border-radius: 8px;
      border: 1px solid var(--cms-sidebar-border);
      background: var(--cms-sidebar-surface);
      color: #cbd5e1;
      display: grid;
      place-items: center;
      cursor: pointer;
      flex-shrink: 0;
      transition: background var(--cms-transition), color var(--cms-transition);

      &:hover { background: rgba(255, 255, 255, 0.1); color: #fff; }
    }

    .sidebar-nav {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
      padding: 14px 10px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .nav-group { display: flex; flex-direction: column; gap: 4px; }

    .nav-group-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 0 8px 6px;
      flex-wrap: wrap;
    }

    .nav-group-label {
      font-size: 0.69rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #64748b;
    }

    .tree-bulk-actions {
      display: inline-flex;
      gap: 4px;
    }

    .bulk-btn {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      border: 1px solid rgba(148, 163, 184, 0.2);
      background: rgba(255, 255, 255, 0.04);
      color: #94a3b8;
      padding: 2px 6px;
      border-radius: 6px;
      font-size: 0.66rem;
      font-weight: 600;
      cursor: pointer;
      transition: background var(--cms-transition), color var(--cms-transition), border-color var(--cms-transition);

      &:hover {
        background: rgba(99, 102, 241, 0.2);
        border-color: rgba(99, 102, 241, 0.45);
        color: #e2e8f0;
      }
    }

    .nav-divider { height: 1px; background: var(--cms-sidebar-border); margin: 4px 8px; }

    .nav-tree-branch {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .nav-children-wrap {
      display: flex;
      flex-direction: column;
      gap: 2px;
      position: relative;
      animation: cmsTreeReveal 170ms ease both;

      &::before {
        content: '';
        position: absolute;
        left: 20px;
        top: 4px;
        bottom: 6px;
        width: 1px;
        background: rgba(148, 163, 184, 0.16);
      }
    }

    @keyframes cmsTreeReveal {
      from { opacity: 0; transform: translateY(-4px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .nav-item {
      position: relative;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 9px 12px;
      border-radius: 10px;
      color: #94a3b8;
      text-decoration: none;
      font-size: 0.87rem;
      font-weight: 500;
      transition: background var(--cms-transition), color var(--cms-transition);

      &:hover { background: rgba(255, 255, 255, 0.06); color: #f8fafc; }

      &.is-active {
        background: linear-gradient(135deg, rgba(79, 70, 229, 0.92), rgba(99, 102, 241, 0.92));
        color: #fff;
        box-shadow: 0 6px 18px rgba(79, 70, 229, 0.35);

        &::before {
          content: '';
          position: absolute;
          left: -10px;
          top: 8px;
          bottom: 8px;
          width: 3px;
          border-radius: 0 3px 3px 0;
          background: var(--cms-secondary);
        }
      }

      &.is-ancestor-active:not(.is-active) {
        color: #e2e8f0;
        background: rgba(79, 70, 229, 0.16);
      }

      &.has-children {
        padding-right: 6px;
        justify-content: space-between;
      }

      &.is-child-link {
        font-size: 0.82rem;
        padding-top: 7px;
        padding-bottom: 7px;
      }
    }

    .nav-item-link {
      flex: 1;
      min-width: 0;
      display: flex;
      align-items: center;
      gap: 10px;
      color: inherit;
      text-decoration: none;
      border: none;
      background: transparent;
      font: inherit;
      text-align: left;
      cursor: pointer;
      padding: 0;
    }

    .nav-text {
      flex: 1;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .nav-chevron-btn {
      width: 24px;
      height: 24px;
      border: none;
      border-radius: 6px;
      background: transparent;
      color: inherit;
      display: grid;
      place-items: center;
      cursor: pointer;
      flex-shrink: 0;
      transition: transform 200ms cubic-bezier(0.4, 0, 0.2, 1), background var(--cms-transition);

      &:hover { background: rgba(255, 255, 255, 0.12); }
      &.is-expanded { transform: rotate(90deg); }
    }

    .tree-bullet {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
      opacity: 0.65;
      flex-shrink: 0;
    }

    .nav-mini-badge {
      padding: 1px 6px;
      border-radius: 999px;
      font-size: 0.65rem;
      font-weight: 700;
      background: rgba(255, 255, 255, 0.12);
      color: #cbd5e1;
    }

    .sidebar-collapsed .nav-item {
      justify-content: center;
      padding: 11px;
    }

    .sidebar-collapsed .nav-item:hover::after {
      content: attr(data-tooltip);
      position: fixed;
      left: 84px;
      background: #0f172a;
      color: #fff;
      padding: 6px 10px;
      border-radius: 7px;
      font-size: 0.78rem;
      font-weight: 600;
      white-space: nowrap;
      box-shadow: var(--cms-shadow-md);
      border: 1px solid rgba(255, 255, 255, 0.1);
      z-index: 90;
      pointer-events: none;
    }

    .sidebar-bottom {
      padding: 12px 10px;
      border-top: 1px solid var(--cms-sidebar-border);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .live-site-btn,
    .sidebar-signout-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 9px 12px;
      border-radius: 10px;
      font-size: 0.84rem;
      font-weight: 600;
      cursor: pointer;
      transition: background var(--cms-transition), border-color var(--cms-transition);
    }

    .live-site-btn {
      background: rgba(255, 153, 51, 0.14);
      border: 1px solid rgba(255, 153, 51, 0.25);
      color: #fdba74;
      text-decoration: none;

      &:hover { background: rgba(255, 153, 51, 0.22); }
    }

    .sidebar-signout-btn {
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.24);
      color: #fca5a5;

      &:hover { background: rgba(239, 68, 68, 0.2); }
    }

    /* Main Column */
    .admin-workspace { flex: 1; min-width: 0; display: flex; flex-direction: column; }

    .admin-topbar {
      height: 68px;
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--cms-border);
      padding: 0 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      position: sticky;
      top: 0;
      z-index: 30;
    }

    .topbar-left { display: flex; align-items: center; gap: 14px; min-width: 0; }
    .mobile-menu-trigger {
      display: none; width: 38px; height: 38px; border-radius: 10px; border: 1px solid var(--cms-border);
      background: var(--cms-surface); color: var(--cms-text); place-items: center; cursor: pointer;
    }
    .header-context { min-width: 0; }
    .breadcrumbs {
      display: flex; align-items: center; gap: 6px; font-size: 0.75rem; color: var(--cms-text-muted);
      a { color: var(--cms-text-muted); text-decoration: none; &:hover { color: var(--cms-primary); } }
      .crumb-current { color: var(--cms-text-secondary); font-weight: 600; }
    }
    .topbar-page-title { font-size: 1.02rem; font-weight: 700; color: var(--cms-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .topbar-right { display: flex; align-items: center; gap: 10px; }
    .topbar-quick-btn {
      display: inline-flex; align-items: center; gap: 7px; padding: 7px 12px; border-radius: 9px;
      border: 1px solid var(--cms-border); background: var(--cms-surface-subtle); color: var(--cms-text-secondary);
      text-decoration: none; font-size: 0.82rem; font-weight: 600;
      &:hover { border-color: var(--cms-border-strong); background: var(--cms-surface); }
    }
    .dropdown-wrap { position: relative; }
    .icon-btn {
      position: relative; width: 38px; height: 38px; border-radius: 10px; border: 1px solid var(--cms-border);
      background: var(--cms-surface); color: var(--cms-text-secondary); display: grid; place-items: center; cursor: pointer;
      &:hover { background: var(--cms-surface-hover); color: var(--cms-text); }
    }
    .notif-dot { position: absolute; top: 8px; right: 8px; width: 7px; height: 7px; border-radius: 50%; background: var(--cms-secondary); border: 1.5px solid #fff; }
    .profile-trigger {
      display: flex; align-items: center; gap: 10px; padding: 4px 10px 4px 5px; border-radius: 999px;
      border: 1px solid var(--cms-border); background: var(--cms-surface); cursor: pointer;
      &:hover { background: var(--cms-surface-subtle); border-color: var(--cms-border-strong); }
    }
    .avatar-circle { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, var(--cms-primary), #6366f1); color: #fff; font-size: 0.78rem; font-weight: 700; display: grid; place-items: center; }
    .profile-meta { text-align: left; line-height: 1.15; strong { display: block; font-size: 0.82rem; color: var(--cms-text); } small { font-size: 0.71rem; color: var(--cms-text-muted); } }
    .dropdown-menu { position: absolute; right: 0; top: calc(100% + 8px); background: var(--cms-surface); border: 1px solid var(--cms-border); border-radius: var(--cms-radius-md); box-shadow: var(--cms-shadow-lg); z-index: 60; animation: cmsPanelEnter 160ms ease both; }
    .notif-menu { width: 320px; max-width: calc(100vw - 32px); overflow: hidden; }
    .dropdown-head { display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; border-bottom: 1px solid var(--cms-border); font-size: 0.85rem; button { border: none; background: transparent; cursor: pointer; color: var(--cms-text-muted); } }
    .notif-list { max-height: 290px; overflow-y: auto; }
    .notif-item { display: flex; gap: 10px; align-items: flex-start; padding: 10px 14px; text-decoration: none; color: inherit; border-bottom: 1px solid #f1f5f9; &:hover { background: var(--cms-surface-subtle); } strong { display: block; font-size: 0.82rem; } small { color: var(--cms-text-muted); font-size: 0.74rem; } }
    .notif-empty { padding: 20px; text-align: center; color: var(--cms-text-muted); font-size: 0.84rem; }
    .profile-menu {
      width: 220px; padding: 6px; display: flex; flex-direction: column; gap: 2px;
      a, button { display: flex; align-items: center; gap: 9px; padding: 9px 10px; border-radius: 8px; border: none; background: transparent; color: var(--cms-text-secondary); text-decoration: none; font-size: 0.84rem; font-weight: 500; cursor: pointer; text-align: left; &:hover { background: var(--cms-surface-hover); color: var(--cms-text); } }
      .danger-item { color: var(--cms-danger); &:hover { background: var(--cms-danger-soft); } }
    }
    .profile-header { padding: 8px 10px 10px; border-bottom: 1px solid var(--cms-border); margin-bottom: 4px; strong { display: block; font-size: 0.84rem; } span { font-size: 0.74rem; color: var(--cms-text-muted); } }
    .admin-main { flex: 1; padding: 24px; min-width: 0; }
    .mobile-only { display: none; }
    .mobile-backdrop { display: none; }

    @media (max-width: 960px) {
      .desktop-only, .hide-sm { display: none; }
      .mobile-only { display: grid; }
      .mobile-menu-trigger { display: grid; }
      .mobile-backdrop { display: block; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.55); backdrop-filter: blur(2px); z-index: 45; }
      .admin-sidebar { position: fixed; left: 0; top: 0; bottom: 0; width: 278px !important; z-index: 50; transform: translateX(-100%); }
      .mobile-open .admin-sidebar { transform: translateX(0); }
      .admin-topbar { padding: 0 14px; }
      .admin-main { padding: 16px; }
    }
  `]
})
export class AdminLayoutComponent implements OnInit, OnDestroy {
  readonly auth = inject(CmsAuthService);
  private readonly api = inject(CmsApiService);
  private readonly router = inject(Router);

  sidebarCollapsed = signal(false);
  mobileDrawerOpen = signal(false);
  notificationsOpen = signal(false);
  profileMenuOpen = signal(false);
  confirmSignOutOpen = signal(false);
  currentUrl = signal(this.router.url);
  recentActivity = signal<PagePublishHistoryDto[]>([]);

  private pagesTreeChildren = signal<SidebarNavNode[]>([
    { id: 'pages-all', label: 'All Pages', route: '/admin/pages' }
  ]);
  expandedNodes = signal<Set<string>>(new Set(['pages']));

  private navSub?: Subscription;

  readonly navGroups = computed<NavGroup[]>(() => [
    {
      label: 'Workspace',
      items: [
        { id: 'dashboard', label: 'Dashboard', route: '/admin/dashboard', icon: 'dashboard' },
        {
          id: 'pages',
          label: 'Pages',
          route: '/admin/pages',
          icon: 'pages',
          children: this.pagesTreeChildren()
        },
        { id: 'templates', label: 'Section Templates', route: '/admin/templates', icon: 'templates' }
      ]
    },
    {
      label: 'Assets & Navigation',
      items: [
        { id: 'media', label: 'Media Library', route: '/admin/media', icon: 'media' },
        { id: 'menus', label: 'Menus', route: '/admin/menus', icon: 'menus' }
      ]
    },
    {
      label: 'Configuration',
      items: [{ id: 'settings', label: 'Website Settings', route: '/admin/settings', icon: 'settings' }]
    }
  ]);

  readonly userInitials = computed(() => {
    const name = this.auth.currentUser()?.fullName || this.auth.currentUser()?.username || 'A';
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');
  });

  readonly currentPageTitle = computed(() => {
    const url = this.currentUrl();
    if (url.includes('/admin/builder/')) return 'Visual Page Builder';
    if (url.includes('/versions')) return 'Version & Publish History';
    if (url.includes('/admin/pages')) return 'Page Management';
    if (url.includes('/admin/templates')) return 'Section Templates';
    if (url.includes('/admin/media')) return 'Media Library';
    if (url.includes('/admin/menus')) return 'Menu Management';
    if (url.includes('/admin/settings')) return 'Website Settings';
    return 'Admin Dashboard';
  });

  readonly breadcrumbs = computed(() => {
    const url = this.currentUrl();
    if (url.includes('/admin/builder/')) {
      return [
        { label: 'Pages', route: '/admin/pages' },
        { label: 'Page Builder' }
      ];
    }
    if (url.includes('/versions')) {
      return [
        { label: 'Pages', route: '/admin/pages' },
        { label: 'Version History' }
      ];
    }
    if (url.includes('/admin/pages')) return [{ label: 'Pages' }];
    if (url.includes('/admin/templates')) return [{ label: 'Section Templates' }];
    if (url.includes('/admin/media')) return [{ label: 'Media Library' }];
    if (url.includes('/admin/menus')) return [{ label: 'Menus' }];
    if (url.includes('/admin/settings')) return [{ label: 'Website Settings' }];
    return [{ label: 'Dashboard' }];
  });

  ngOnInit(): void {
    this.navSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => {
        this.currentUrl.set(e.urlAfterRedirects);
        this.mobileDrawerOpen.set(false);
        this.closePopovers();
        this.autoExpandForActiveRoute();
      });

    this.loadNavigationData();
  }

  ngOnDestroy(): void {
    this.navSub?.unsubscribe();
  }

  private loadNavigationData(): void {
    forkJoin({
      summary: this.api.getDashboardSummary().pipe(catchError(() => of(null))),
      pages: this.api.getPages({ pageNumber: 1, pageSize: 50 }).pipe(catchError(() => of(null))),
      menus: this.api.getMenus().pipe(catchError(() => of(null)))
    }).subscribe(({ summary, pages, menus }) => {
      if (summary?.success && summary.data) {
        this.recentActivity.set(summary.data.recentPublishActivities.slice(0, 6));
      }

      const cmsPages = pages?.success && pages.data ? pages.data.items : [];
      const headerMenu =
        menus?.success && menus.data
          ? menus.data.find((m) => m.location === 'Header' || m.code === 'main-header') ?? menus.data[0]
          : null;

      const tree = this.buildPagesTree(cmsPages, headerMenu?.items ?? []);
      this.pagesTreeChildren.set(tree);
      this.autoExpandForActiveRoute();
    });
  }

  private buildPagesTree(cmsPages: PageSummaryDto[], menuItems: MenuItemDto[]): SidebarNavNode[] {
    const pagesBySlug = new Map<string, PageSummaryDto>();
    for (const p of cmsPages) {
      pagesBySlug.set(p.slug.toLowerCase(), p);
    }

    const nodes: SidebarNavNode[] = [
      { id: 'pages-all', label: 'All Pages', route: '/admin/pages' }
    ];
    const seenKeys = new Set<string>();

    // First map hierarchical menu items (e.g. Home, About Us, Services -> nested children, Contact Us)
    const mapMenuItem = (item: MenuItemDto, prefix: string): SidebarNavNode => {
      const slug = (item.pageSlug || item.url || '').replace(/^\/+/, '').toLowerCase();
      const matchedPage = slug ? pagesBySlug.get(slug) : undefined;
      if (matchedPage) seenKeys.add(matchedPage.slug.toLowerCase());
      seenKeys.add(item.label.trim().toLowerCase());

      const children = (item.children ?? [])
        .filter((c) => c.isActive)
        .map((c) => mapMenuItem(c, `${prefix}-${item.id}`));

      const route = matchedPage
        ? `/admin/builder/${matchedPage.id}`
        : item.url && !item.url.startsWith('javascript') && !item.url.startsWith('http')
          ? item.url
          : undefined;

      return {
        id: `${prefix}-${item.id}`,
        label: item.label,
        route,
        externalUrl: item.url && item.url.startsWith('http') ? item.url : undefined,
        badge: matchedPage ? (matchedPage.isPublished ? 'Live' : 'Draft') : undefined,
        children: children.length > 0 ? children : undefined
      };
    };

    for (const item of menuItems.filter((i) => i.isActive)) {
      nodes.push(mapMenuItem(item, 'menu'));
    }

    // Append any CMS pages not already covered in the menu tree
    for (const p of cmsPages) {
      const key = p.slug.toLowerCase();
      if (!seenKeys.has(key) && !seenKeys.has(p.pageName.trim().toLowerCase())) {
        nodes.push({
          id: `cms-page-${p.id}`,
          label: p.pageName,
          route: `/admin/builder/${p.id}`,
          badge: p.isPublished ? 'Live' : 'Draft'
        });
      }
    }

    return nodes;
  }

  isExpanded(nodeId: string): boolean {
    return this.expandedNodes().has(nodeId);
  }

  toggleNode(nodeId: string, event?: Event): void {
    event?.stopPropagation();
    event?.preventDefault();
    this.expandedNodes.update((curr) => {
      const next = new Set(curr);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  }

  onParentLinkClick(node: SidebarNavNode): void {
    this.expandedNodes.update((curr) => {
      const next = new Set(curr);
      next.add(node.id);
      return next;
    });
  }

  expandAllPages(): void {
    const ids = new Set(this.expandedNodes());
    ids.add('pages');
    const collectExpandable = (nodes: SidebarNavNode[]) => {
      for (const n of nodes) {
        if (n.children && n.children.length > 0) {
          ids.add(n.id);
          collectExpandable(n.children);
        }
      }
    };
    collectExpandable(this.pagesTreeChildren());
    this.expandedNodes.set(ids);
  }

  collapseAllPages(): void {
    const pagesIds = new Set<string>(['pages']);
    const collectIds = (nodes: SidebarNavNode[]) => {
      for (const n of nodes) {
        pagesIds.add(n.id);
        if (n.children) collectIds(n.children);
      }
    };
    collectIds(this.pagesTreeChildren());

    this.expandedNodes.update((curr) => {
      const next = new Set(curr);
      for (const id of pagesIds) {
        next.delete(id);
      }
      return next;
    });
  }

  isNodeActive(node: SidebarNavNode): boolean {
    if (!node.route) return false;
    const url = this.currentUrl().split('?')[0];
    return url === node.route;
  }

  hasActiveDescendant(node: SidebarNavNode): boolean {
    if (!node.children || node.children.length === 0) return false;
    return node.children.some((c) => this.isNodeActive(c) || this.hasActiveDescendant(c));
  }

  private autoExpandForActiveRoute(): void {
    const url = this.currentUrl().split('?')[0];
    const toExpand: string[] = [];

    const walk = (nodes: SidebarNavNode[], ancestors: string[]): boolean => {
      let matched = false;
      for (const n of nodes) {
        const selfMatch = !!n.route && (url === n.route || (n.id === 'pages' && (url.startsWith('/admin/pages') || url.startsWith('/admin/builder'))));
        const childMatch = n.children ? walk(n.children, [...ancestors, n.id]) : false;
        if (selfMatch || childMatch) {
          matched = true;
          for (const anc of ancestors) toExpand.push(anc);
          if (n.children?.length) toExpand.push(n.id);
        }
      }
      return matched;
    };

    for (const grp of this.navGroups()) {
      walk(grp.items, []);
    }

    if (toExpand.length > 0) {
      this.expandedNodes.update((curr) => {
        const next = new Set(curr);
        for (const id of toExpand) next.add(id);
        return next;
      });
    }
  }

  requestSignOut(): void {
    this.profileMenuOpen.set(false);
    this.notificationsOpen.set(false);
    this.confirmSignOutOpen.set(true);
  }

  cancelSignOut(): void {
    this.confirmSignOutOpen.set(false);
  }

  confirmSignOut(): void {
    this.confirmSignOutOpen.set(false);
    this.auth.logout();
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update((v) => !v);
  }

  toggleNotifications(): void {
    this.profileMenuOpen.set(false);
    this.notificationsOpen.update((v) => !v);
  }

  closePopovers(): void {
    this.notificationsOpen.set(false);
    this.profileMenuOpen.set(false);
  }
}
