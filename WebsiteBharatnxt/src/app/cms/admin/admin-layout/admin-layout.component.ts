import { Component, HostListener, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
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

interface QuickSearchEntry {
  id: string;
  label: string;
  category: string;
  route?: string;
  externalUrl?: string;
  icon: CmsIconName;
  badge?: string;
}

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, CmsIconComponent, CmsConfirmModalComponent],
  template: `
    <div
      class="cms-admin-root admin-shell"
      [class.sidebar-collapsed]="sidebarCollapsed()"
      [class.mobile-open]="mobileDrawerOpen()">

      <!-- Mobile Drawer Overlay -->
      @if (mobileDrawerOpen()) {
        <div
          class="mobile-backdrop"
          (click)="mobileDrawerOpen.set(false)"
          aria-hidden="true"></div>
      }

      <!-- Sidebar -->
      <aside class="admin-sidebar" aria-label="CMS Navigation">
        <!-- Sidebar Top: Brand + Collapse Control -->
        <div class="sidebar-top">
          <a
            routerLink="/admin/dashboard"
            class="brand-link"
            (mouseenter)="showTooltip($event, 'BharatNXT CMS')"
            (mouseleave)="hideTooltip()">
            <div class="brand-logo-wrap">
              <img src="/assets/logo.jpg" alt="Bharat NXT Wave" />
            </div>
            @if (!sidebarCollapsed()) {
              <div class="brand-copy">
                <strong>BharatNXT CMS</strong>
                <span>Enterprise Studio</span>
              </div>
            }
          </a>

          <button
            type="button"
            class="collapse-btn desktop-only"
            (click)="toggleSidebar()"
            [title]="sidebarCollapsed() ? 'Expand sidebar' : 'Collapse sidebar'"
            [attr.aria-label]="sidebarCollapsed() ? 'Expand sidebar' : 'Collapse sidebar'"
            [attr.aria-expanded]="!sidebarCollapsed()">
            <app-cms-icon [name]="sidebarCollapsed() ? 'chevron-right' : 'chevron-left'" [size]="15" />
          </button>

          <button
            type="button"
            class="collapse-btn mobile-only"
            (click)="mobileDrawerOpen.set(false)"
            aria-label="Close navigation menu">
            <app-cms-icon name="close" [size]="17" />
          </button>
        </div>

        <!-- Sidebar Middle: Navigation & Nested Menu Tree -->
        <nav class="sidebar-nav" aria-label="Sidebar Menu">
          @for (group of navGroups(); track group.label) {
            <div class="nav-group">
              @if (!sidebarCollapsed()) {
                <div class="nav-group-header">
                  <span class="nav-group-label">{{ group.label }}</span>
                  @if (group.label === 'Workspace') {
                    <div class="tree-bulk-actions" role="group" aria-label="Pages tree controls">
                      <button
                        type="button"
                        class="bulk-btn"
                        (click)="expandAllPages()"
                        title="Expand all nested items">
                        <app-cms-icon name="chevrons-down" [size]="12" />
                        <span>Expand All</span>
                      </button>
                      <button
                        type="button"
                        class="bulk-btn"
                        (click)="collapseAllPages()"
                        title="Collapse all nested items">
                        <app-cms-icon name="chevrons-up" [size]="12" />
                        <span>Collapse All</span>
                      </button>
                    </div>
                  }
                </div>
              } @else {
                <div class="nav-divider" aria-hidden="true"></div>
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
                      } @else if (level > 0) {
                        <span class="tree-bullet" aria-hidden="true"></span>
                      }
                      <span class="nav-text">{{ node.label }}</span>
                      @if (node.badge) {
                        <span class="nav-mini-badge" [class.is-live]="node.badge === 'Live'" [class.is-draft]="node.badge === 'Draft'">{{ node.badge }}</span>
                      }
                    </a>
                  } @else {
                    <button type="button" class="nav-item-link" (click)="toggleNode(node.id)">
                      @if (node.icon) {
                        <span class="nav-icon"><app-cms-icon [name]="node.icon" [size]="level === 0 ? 18 : 15" /></span>
                      } @else if (level > 0) {
                        <span class="tree-bullet" aria-hidden="true"></span>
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
                  <div class="nav-children-wrap" [style.--guide-left.px]="19 + level * 14">
                    <ng-container *ngTemplateOutlet="navTreeTpl; context: { nodes: node.children, level: level + 1 }"></ng-container>
                  </div>
                }
              </div>
            } @else if (node.route) {
              <a
                [routerLink]="node.route"
                [class.is-active]="isNodeActive(node)"
                [class.is-ancestor-active]="sidebarCollapsed() && hasActiveDescendant(node)"
                class="nav-item"
                [class.is-child-link]="level > 0 && !sidebarCollapsed()"
                [style.padding-left.px]="sidebarCollapsed() ? 12 : 12 + level * 14"
                [attr.aria-label]="node.label"
                [title]="sidebarCollapsed() ? node.label : ''"
                (mouseenter)="showTooltip($event, node.label)"
                (mouseleave)="hideTooltip()">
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
                    <span class="nav-mini-badge" [class.is-live]="node.badge === 'Live'" [class.is-draft]="node.badge === 'Draft'">{{ node.badge }}</span>
                  }
                }
              </a>
            } @else if (node.externalUrl) {
              <a
                [href]="node.externalUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="nav-item"
                [class.is-child-link]="level > 0 && !sidebarCollapsed()"
                [style.padding-left.px]="sidebarCollapsed() ? 12 : 12 + level * 14"
                [attr.aria-label]="node.label"
                [title]="sidebarCollapsed() ? node.label : ''"
                (mouseenter)="showTooltip($event, node.label)"
                (mouseleave)="hideTooltip()">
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

        <!-- Sidebar Bottom: Profile Summary & Quick Actions -->
        <div class="sidebar-bottom">
          <div
            class="sidebar-user-card"
            [title]="sidebarCollapsed() ? (auth.currentUser()?.fullName || 'CMS Admin') + ' (' + (auth.currentUser()?.role || 'Admin') + ')' : ''"
            (mouseenter)="showTooltip($event, (auth.currentUser()?.fullName || 'CMS Admin') + ' · ' + (auth.currentUser()?.role || 'Admin'))"
            (mouseleave)="hideTooltip()">
            <span class="sidebar-avatar">
              {{ userInitials() }}
              <span class="status-dot" aria-hidden="true"></span>
            </span>
            @if (!sidebarCollapsed()) {
              <div class="sidebar-user-meta">
                <strong>{{ auth.currentUser()?.fullName || auth.currentUser()?.username || 'CMS Admin' }}</strong>
                <small>{{ auth.currentUser()?.role || 'Administrator' }}</small>
              </div>
            }
          </div>

          <div class="sidebar-bottom-actions">
            <a
              routerLink="/"
              target="_blank"
              class="live-site-btn"
              [title]="sidebarCollapsed() ? 'View Live Site' : ''"
              (mouseenter)="showTooltip($event, 'View Live Site')"
              (mouseleave)="hideTooltip()">
              <app-cms-icon name="globe" [size]="16" />
              @if (!sidebarCollapsed()) {
                <span>View Live Site</span>
                <app-cms-icon name="external" [size]="13" />
              }
            </a>

            <button
              type="button"
              class="sidebar-signout-btn"
              (click)="requestSignOut()"
              [title]="sidebarCollapsed() ? 'Sign Out' : ''"
              aria-label="Sign Out"
              (mouseenter)="showTooltip($event, 'Sign Out')"
              (mouseleave)="hideTooltip()">
              <app-cms-icon name="logout" [size]="16" />
              @if (!sidebarCollapsed()) {
                <span>Sign Out</span>
              }
            </button>
          </div>
        </div>
      </aside>

      <!-- Floating Collapsed Tooltip -->
      @if (sidebarCollapsed() && hoveredTooltip()) {
        <div
          class="collapsed-floating-tooltip"
          [style.top.px]="hoveredTooltip()!.top"
          role="tooltip">
          {{ hoveredTooltip()!.label }}
        </div>
      }

      <!-- Main Workspace Column -->
      <div class="admin-workspace">
        <!-- Top Header -->
        <header class="admin-topbar">
          <div class="topbar-left">
            <!-- Mobile Hamburger -->
            <button
              type="button"
              class="topbar-toggle-btn mobile-menu-trigger"
              (click)="mobileDrawerOpen.set(true)"
              aria-label="Open navigation menu"
              [attr.aria-expanded]="mobileDrawerOpen()">
              <app-cms-icon name="menu" [size]="19" />
            </button>

            <!-- Desktop Sidebar Collapse/Expand Toggle -->
            <button
              type="button"
              class="topbar-toggle-btn desktop-sidebar-toggle"
              (click)="toggleSidebar()"
              [title]="sidebarCollapsed() ? 'Expand sidebar' : 'Collapse sidebar'"
              [attr.aria-label]="sidebarCollapsed() ? 'Expand sidebar' : 'Collapse sidebar'"
              [attr.aria-expanded]="!sidebarCollapsed()">
              <app-cms-icon name="layout" [size]="18" />
            </button>

            <div class="header-divider desktop-only" aria-hidden="true"></div>

            <div class="header-context">
              <nav class="breadcrumbs" aria-label="Breadcrumb">
                <a routerLink="/admin/dashboard" class="crumb-root">CMS</a>
                @for (crumb of breadcrumbs(); track crumb.label; let last = $last) {
                  <span class="crumb-sep" aria-hidden="true">
                    <app-cms-icon name="chevron-right" [size]="12" />
                  </span>
                  @if (crumb.route && !last) {
                    <a [routerLink]="crumb.route" class="crumb-link">{{ crumb.label }}</a>
                  } @else {
                    <span class="crumb-current">{{ crumb.label }}</span>
                  }
                }
              </nav>
              <h1 class="topbar-page-title">{{ currentPageTitle() }}</h1>
            </div>
          </div>

          <div class="topbar-right">
            <!-- Quick Find / Search Control -->
            <div class="dropdown-wrap search-wrap" (click)="$event.stopPropagation()">
              <div class="search-trigger-box" [class.is-open]="searchOpen()">
                <app-cms-icon name="search" [size]="15" class="search-lead-icon" />
                <input
                  type="search"
                  class="topbar-search-input hide-sm"
                  [value]="searchQuery()"
                  (focus)="openSearch()"
                  (input)="onSearchInput($event)"
                  (keydown.enter)="onSearchEnter()"
                  placeholder="Quick find page or section..."
                  aria-label="Quick find page or menu item" />
                <button
                  type="button"
                  class="icon-btn mobile-search-btn"
                  (click)="toggleSearchMobile()"
                  aria-label="Quick find page">
                  <app-cms-icon name="search" [size]="17" />
                </button>
              </div>

              @if (searchOpen()) {
                <div class="dropdown-menu search-menu" role="listbox" aria-label="Quick search results">
                  <div class="search-menu-input-row show-sm-only">
                    <app-cms-icon name="search" [size]="15" />
                    <input
                      type="search"
                      [value]="searchQuery()"
                      (input)="onSearchInput($event)"
                      (keydown.enter)="onSearchEnter()"
                      placeholder="Quick find page..."
                      aria-label="Filter pages and sections" />
                  </div>
                  <div class="dropdown-head">
                    <strong>Quick Navigation</strong>
                    <a routerLink="/admin/pages" class="head-link" (click)="searchOpen.set(false)">All Pages →</a>
                  </div>
                  <div class="search-results-list">
                    @for (item of filteredSearchItems(); track item.id) {
                      @if (item.route) {
                        <a [routerLink]="item.route" class="search-result-item" (click)="onSelectSearchResult()">
                          <span class="sr-icon"><app-cms-icon [name]="item.icon" [size]="15" /></span>
                          <span class="sr-copy">
                            <strong>{{ item.label }}</strong>
                            <small>{{ item.category }}</small>
                          </span>
                          @if (item.badge) {
                            <span class="cms-badge" [class.is-published]="item.badge === 'Live'" [class.is-draft]="item.badge === 'Draft'">{{ item.badge }}</span>
                          }
                        </a>
                      } @else if (item.externalUrl) {
                        <a [href]="item.externalUrl" target="_blank" rel="noopener noreferrer" class="search-result-item" (click)="onSelectSearchResult()">
                          <span class="sr-icon"><app-cms-icon [name]="item.icon" [size]="15" /></span>
                          <span class="sr-copy">
                            <strong>{{ item.label }}</strong>
                            <small>{{ item.category }}</small>
                          </span>
                          <app-cms-icon name="external" [size]="13" />
                        </a>
                      }
                    } @empty {
                      <div class="notif-empty">No matching pages or navigation items.</div>
                    }
                  </div>
                </div>
              }
            </div>

            <!-- Notifications Dropdown -->
            <div class="dropdown-wrap" (click)="$event.stopPropagation()">
              <button
                type="button"
                class="icon-btn"
                [class.is-open]="notificationsOpen()"
                (click)="toggleNotifications()"
                aria-label="Recent publish activity"
                [attr.aria-expanded]="notificationsOpen()">
                <app-cms-icon name="bell" [size]="18" />
                @if (recentActivity().length > 0) {
                  <span class="notif-dot" aria-hidden="true"></span>
                }
              </button>

              @if (notificationsOpen()) {
                <div class="dropdown-menu notif-menu" role="region" aria-label="Recent Publish Events">
                  <div class="dropdown-head">
                    <div class="head-title-group">
                      <strong>Publish Activity</strong>
                      @if (recentActivity().length > 0) {
                        <span class="count-pill">{{ recentActivity().length }}</span>
                      }
                    </div>
                    <button type="button" class="close-popover-btn" (click)="notificationsOpen.set(false)" aria-label="Close notifications">
                      <app-cms-icon name="close" [size]="14" />
                    </button>
                  </div>
                  <div class="notif-list">
                    @for (act of recentActivity(); track act.id) {
                      <a [routerLink]="['/admin/pages', act.pageId, 'versions']" class="notif-item" (click)="notificationsOpen.set(false)">
                        <span class="cms-badge" [class.is-published]="act.action === 'Published'">{{ act.action }}</span>
                        <div class="notif-copy">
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
            <div class="dropdown-wrap" (click)="$event.stopPropagation()">
              <button
                type="button"
                class="profile-trigger"
                [class.is-open]="profileMenuOpen()"
                (click)="toggleProfileMenu()"
                [attr.aria-expanded]="profileMenuOpen()"
                aria-label="Admin profile menu">
                <span class="avatar-circle">
                  {{ userInitials() }}
                  <span class="avatar-status" aria-hidden="true"></span>
                </span>
                <span class="profile-meta hide-sm">
                  <strong>{{ auth.currentUser()?.fullName || auth.currentUser()?.username || 'Admin' }}</strong>
                  <small>{{ auth.currentUser()?.role || 'Administrator' }}</small>
                </span>
                <span class="profile-chevron" [class.is-rotated]="profileMenuOpen()">
                  <app-cms-icon name="chevron-down" [size]="15" />
                </span>
              </button>

              @if (profileMenuOpen()) {
                <div class="dropdown-menu profile-menu" role="menu">
                  <div class="profile-header">
                    <span class="avatar-circle lg">{{ userInitials() }}</span>
                    <div class="profile-header-info">
                      <strong>{{ auth.currentUser()?.fullName || 'CMS Admin' }}</strong>
                      <span>{{ auth.currentUser()?.email || auth.currentUser()?.username }}</span>
                      <span class="role-chip">{{ auth.currentUser()?.role || 'Administrator' }}</span>
                    </div>
                  </div>
                  <div class="profile-menu-list">
                    <a routerLink="/admin/settings" role="menuitem" (click)="profileMenuOpen.set(false)">
                      <app-cms-icon name="settings" [size]="16" />
                      <span>Website Settings</span>
                    </a>
                    <a routerLink="/" target="_blank" role="menuitem" (click)="profileMenuOpen.set(false)">
                      <app-cms-icon name="globe" [size]="16" />
                      <span>View Live Website</span>
                    </a>
                  </div>
                  <div class="profile-menu-footer">
                    <button type="button" class="danger-item" role="menuitem" (click)="requestSignOut()">
                      <app-cms-icon name="logout" [size]="16" />
                      <span>Sign Out</span>
                    </button>
                  </div>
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
      overflow-x: clip;
    }

    /* ========================================================================
       SIDEBAR (Enterprise Dark SaaS Navigation)
       ======================================================================== */
    .admin-sidebar {
      width: 272px;
      flex-shrink: 0;
      background:
        radial-gradient(circle at 12% 0%, rgba(99, 102, 241, 0.16) 0%, transparent 42%),
        linear-gradient(180deg, #0b1120 0%, #0f172a 100%);
      color: #e2e8f0;
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 0;
      height: 100vh;
      z-index: 40;
      border-right: 1px solid rgba(148, 163, 184, 0.14);
      box-shadow: 4px 0 24px rgba(15, 23, 42, 0.08);
      transition: width 240ms cubic-bezier(0.4, 0, 0.2, 1), transform 240ms cubic-bezier(0.4, 0, 0.2, 1);
    }

    .sidebar-collapsed .admin-sidebar {
      width: 76px;
    }

    .sidebar-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 15px 14px;
      border-bottom: 1px solid rgba(148, 163, 184, 0.12);
      min-height: 68px;
    }

    .sidebar-collapsed .sidebar-top {
      justify-content: center;
      padding: 15px 10px;
      gap: 6px;
    }

    .brand-link {
      display: flex;
      align-items: center;
      gap: 11px;
      text-decoration: none;
      color: #fff;
      min-width: 0;
      border-radius: 10px;

      &:focus-visible {
        outline: 2px solid #818cf8;
        outline-offset: 2px;
      }
    }

    .brand-logo-wrap {
      width: 38px;
      height: 38px;
      border-radius: 11px;
      overflow: hidden;
      flex-shrink: 0;
      border: 1px solid rgba(255, 255, 255, 0.18);
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35), 0 0 0 2px rgba(99, 102, 241, 0.2);

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
    }

    .brand-copy {
      display: flex;
      flex-direction: column;
      white-space: nowrap;
      overflow: hidden;

      strong {
        font-size: 0.94rem;
        font-weight: 700;
        letter-spacing: -0.02em;
        color: #f8fafc;
      }
      span {
        font-size: 0.7rem;
        font-weight: 500;
        color: #94a3b8;
        letter-spacing: 0.02em;
      }
    }

    .collapse-btn {
      width: 28px;
      height: 28px;
      border-radius: 8px;
      border: 1px solid rgba(148, 163, 184, 0.2);
      background: rgba(255, 255, 255, 0.05);
      color: #cbd5e1;
      display: grid;
      place-items: center;
      cursor: pointer;
      flex-shrink: 0;
      transition: background var(--cms-transition), color var(--cms-transition), border-color var(--cms-transition);

      &:hover {
        background: rgba(99, 102, 241, 0.24);
        border-color: rgba(129, 140, 248, 0.45);
        color: #fff;
      }

      &:focus-visible {
        outline: 2px solid #818cf8;
        outline-offset: 2px;
      }
    }

    .sidebar-collapsed .collapse-btn.desktop-only {
      width: 22px;
      height: 28px;
    }

    .sidebar-nav {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
      padding: 14px 10px 16px;
      display: flex;
      flex-direction: column;
      gap: 20px;
      scrollbar-width: thin;
      scrollbar-color: rgba(148, 163, 184, 0.25) transparent;

      &::-webkit-scrollbar {
        width: 5px;
      }
      &::-webkit-scrollbar-track {
        background: transparent;
      }
      &::-webkit-scrollbar-thumb {
        background: rgba(148, 163, 184, 0.22);
        border-radius: 999px;
      }
    }

    .nav-group {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .nav-group-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 0 8px 6px;
      flex-wrap: wrap;
    }

    .nav-group-label {
      font-size: 0.68rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.09em;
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
      border: 1px solid rgba(148, 163, 184, 0.18);
      background: rgba(255, 255, 255, 0.04);
      color: #94a3b8;
      padding: 3px 7px;
      border-radius: 6px;
      font-size: 0.65rem;
      font-weight: 600;
      cursor: pointer;
      transition: background var(--cms-transition), color var(--cms-transition), border-color var(--cms-transition);

      &:hover {
        background: rgba(99, 102, 241, 0.22);
        border-color: rgba(129, 140, 248, 0.45);
        color: #f1f5f9;
      }

      &:focus-visible {
        outline: 2px solid #818cf8;
        outline-offset: 1px;
      }
    }

    .nav-divider {
      height: 1px;
      background: rgba(148, 163, 184, 0.14);
      margin: 4px 10px;
    }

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
      animation: cmsTreeReveal 180ms cubic-bezier(0.16, 1, 0.3, 1) both;

      &::before {
        content: '';
        position: absolute;
        left: var(--guide-left, 19px);
        top: 4px;
        bottom: 6px;
        width: 1px;
        background: rgba(148, 163, 184, 0.18);
      }
    }

    @keyframes cmsTreeReveal {
      from {
        opacity: 0;
        transform: translateY(-4px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .nav-item {
      position: relative;
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 38px;
      padding: 8px 12px;
      border-radius: 10px;
      color: #94a3b8;
      text-decoration: none;
      font-size: 0.86rem;
      font-weight: 500;
      transition: background var(--cms-transition), color var(--cms-transition), transform var(--cms-transition), box-shadow var(--cms-transition);

      &:hover {
        background: rgba(255, 255, 255, 0.065);
        color: #f8fafc;
      }

      &:focus-visible {
        outline: 2px solid #818cf8;
        outline-offset: 1px;
      }

      &.is-active {
        background: linear-gradient(135deg, rgba(79, 70, 229, 0.96), rgba(99, 102, 241, 0.92));
        color: #ffffff;
        font-weight: 600;
        box-shadow: 0 6px 18px rgba(79, 70, 229, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.18);

        &::before {
          content: '';
          position: absolute;
          left: -10px;
          top: 7px;
          bottom: 7px;
          width: 3.5px;
          border-radius: 0 4px 4px 0;
          background: var(--cms-secondary);
        }

        .nav-icon {
          color: #ffffff;
        }
      }

      &.is-ancestor-active:not(.is-active) {
        color: #e2e8f0;
        background: rgba(99, 102, 241, 0.16);
        box-shadow: inset 0 0 0 1px rgba(129, 140, 248, 0.2);

        .nav-icon {
          color: #a5b4fc;
        }
      }

      &.has-children {
        padding-right: 6px;
        justify-content: space-between;
      }

      &.is-child-link {
        font-size: 0.82rem;
        min-height: 34px;
        padding-top: 6px;
        padding-bottom: 6px;
      }
    }

    .nav-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      color: inherit;
      transition: transform var(--cms-transition);
    }

    .nav-item:hover .nav-icon {
      transform: scale(1.06);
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

      &:focus-visible {
        outline: none;
      }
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

      &:hover {
        background: rgba(255, 255, 255, 0.14);
      }

      &.is-expanded {
        transform: rotate(90deg);
      }
    }

    .tree-bullet {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: currentColor;
      opacity: 0.65;
      flex-shrink: 0;
    }

    .nav-mini-badge {
      padding: 1px 7px;
      border-radius: 999px;
      font-size: 0.64rem;
      font-weight: 700;
      background: rgba(255, 255, 255, 0.12);
      color: #cbd5e1;
      flex-shrink: 0;

      &.is-live {
        background: rgba(22, 163, 74, 0.22);
        color: #86efac;
        border: 1px solid rgba(74, 222, 128, 0.28);
      }

      &.is-draft {
        background: rgba(245, 158, 11, 0.2);
        color: #fcd34d;
        border: 1px solid rgba(251, 191, 36, 0.28);
      }
    }

    .sidebar-collapsed .nav-item {
      justify-content: center;
      padding: 10px !important;
      width: 48px;
      margin: 0 auto;
    }

    .sidebar-collapsed .nav-item.is-active::before {
      left: -14px;
    }

    .collapsed-floating-tooltip {
      position: fixed;
      left: 84px;
      transform: translateY(-50%);
      background: #0f172a;
      color: #f8fafc;
      padding: 6px 12px;
      border-radius: 8px;
      font-size: 0.78rem;
      font-weight: 600;
      white-space: nowrap;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.32);
      border: 1px solid rgba(148, 163, 184, 0.24);
      z-index: 120;
      pointer-events: none;
      animation: cmsTooltipFade 120ms ease both;
    }

    @keyframes cmsTooltipFade {
      from {
        opacity: 0;
        transform: translateY(-50%) translateX(-4px);
      }
      to {
        opacity: 1;
        transform: translateY(-50%) translateX(0);
      }
    }

    .sidebar-bottom {
      padding: 12px 10px 14px;
      border-top: 1px solid rgba(148, 163, 184, 0.14);
      background: rgba(11, 17, 32, 0.6);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .sidebar-user-card {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 10px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.045);
      border: 1px solid rgba(148, 163, 184, 0.14);
    }

    .sidebar-collapsed .sidebar-user-card {
      justify-content: center;
      padding: 6px;
      background: transparent;
      border-color: transparent;
    }

    .sidebar-avatar {
      position: relative;
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: linear-gradient(135deg, #4f46e5, #818cf8);
      color: #fff;
      font-size: 0.78rem;
      font-weight: 700;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .status-dot {
      position: absolute;
      right: -2px;
      bottom: -2px;
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: #22c55e;
      border: 2px solid #0b1120;
    }

    .sidebar-user-meta {
      min-width: 0;
      display: flex;
      flex-direction: column;
      line-height: 1.25;

      strong {
        font-size: 0.82rem;
        font-weight: 600;
        color: #f8fafc;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      small {
        font-size: 0.7rem;
        color: #94a3b8;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }

    .sidebar-bottom-actions {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .live-site-btn,
    .sidebar-signout-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 38px;
      padding: 8px 12px;
      border-radius: 10px;
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
      transition: background var(--cms-transition), border-color var(--cms-transition), transform var(--cms-transition);

      &:focus-visible {
        outline: 2px solid #818cf8;
        outline-offset: 2px;
      }
    }

    .sidebar-collapsed .live-site-btn,
    .sidebar-collapsed .sidebar-signout-btn {
      width: 46px;
      margin: 0 auto;
      padding: 8px;
    }

    .live-site-btn {
      background: rgba(255, 153, 51, 0.13);
      border: 1px solid rgba(255, 153, 51, 0.28);
      color: #fdba74;
      text-decoration: none;

      &:hover {
        background: rgba(255, 153, 51, 0.22);
        border-color: rgba(255, 153, 51, 0.45);
      }
    }

    .sidebar-signout-btn {
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.24);
      color: #fca5a5;

      &:hover {
        background: rgba(239, 68, 68, 0.2);
        border-color: rgba(239, 68, 68, 0.42);
      }
    }

    /* ========================================================================
       HEADER / TOPBAR (Enterprise Light SaaS Header)
       ======================================================================== */
    .admin-workspace {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }

    .admin-topbar {
      height: 68px;
      background: rgba(255, 255, 255, 0.94);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--cms-border);
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
      padding: 0 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      position: sticky;
      top: 0;
      z-index: 30;
    }

    .topbar-left {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }

    .topbar-toggle-btn {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      border: 1px solid var(--cms-border);
      background: var(--cms-surface);
      color: var(--cms-text-secondary);
      display: grid;
      place-items: center;
      cursor: pointer;
      flex-shrink: 0;
      transition: background var(--cms-transition), border-color var(--cms-transition), color var(--cms-transition);

      &:hover {
        background: var(--cms-surface-hover);
        border-color: var(--cms-border-strong);
        color: var(--cms-text);
      }

      &:focus-visible {
        outline: 2px solid var(--cms-primary);
        outline-offset: 2px;
      }
    }

    .mobile-menu-trigger {
      display: none;
    }

    .header-divider {
      width: 1px;
      height: 26px;
      background: var(--cms-border);
      flex-shrink: 0;
    }

    .header-context {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 1px;
    }

    .breadcrumbs {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 0.74rem;
      color: var(--cms-text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;

      a {
        color: var(--cms-text-muted);
        text-decoration: none;
        font-weight: 500;
        transition: color var(--cms-transition);

        &:hover {
          color: var(--cms-primary);
        }
      }

      .crumb-sep {
        display: inline-flex;
        align-items: center;
        opacity: 0.55;
      }

      .crumb-current {
        color: var(--cms-primary);
        font-weight: 600;
      }
    }

    .topbar-page-title {
      margin: 0;
      font-size: 1.02rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--cms-text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      line-height: 1.25;
    }

    .topbar-right {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }

    /* Quick Search Control */
    .search-trigger-box {
      position: relative;
      display: flex;
      align-items: center;
      gap: 8px;
      height: 38px;
      padding: 0 12px;
      border-radius: 10px;
      border: 1px solid var(--cms-border);
      background: var(--cms-surface-subtle);
      color: var(--cms-text-muted);
      transition: border-color var(--cms-transition), background var(--cms-transition), box-shadow var(--cms-transition);

      &:hover {
        border-color: var(--cms-border-strong);
        background: var(--cms-surface);
      }

      &.is-open,
      &:focus-within {
        border-color: var(--cms-primary);
        background: var(--cms-surface);
        box-shadow: 0 0 0 3px var(--cms-primary-soft);
      }
    }

    .topbar-search-input {
      border: none;
      background: transparent;
      color: var(--cms-text);
      font-size: 0.83rem;
      width: 200px;
      outline: none;

      &::placeholder {
        color: var(--cms-text-muted);
      }
    }

    .show-sm-only {
      display: none;
    }

    .dropdown-wrap {
      position: relative;
    }

    .icon-btn {
      position: relative;
      width: 38px;
      height: 38px;
      border-radius: 10px;
      border: 1px solid var(--cms-border);
      background: var(--cms-surface);
      color: var(--cms-text-secondary);
      display: grid;
      place-items: center;
      cursor: pointer;
      transition: background var(--cms-transition), border-color var(--cms-transition), color var(--cms-transition);

      &:hover,
      &.is-open {
        background: var(--cms-surface-hover);
        border-color: var(--cms-border-strong);
        color: var(--cms-text);
      }

      &:focus-visible {
        outline: 2px solid var(--cms-primary);
        outline-offset: 2px;
      }
    }

    .icon-btn.mobile-search-btn {
      display: none;
    }

    .notif-dot {
      position: absolute;
      top: 7px;
      right: 8px;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--cms-secondary);
      border: 1.5px solid #fff;
      box-shadow: 0 0 0 2px rgba(255, 153, 51, 0.2);
    }

    .profile-trigger {
      display: flex;
      align-items: center;
      gap: 9px;
      padding: 4px 10px 4px 5px;
      border-radius: 999px;
      border: 1px solid var(--cms-border);
      background: var(--cms-surface);
      cursor: pointer;
      transition: background var(--cms-transition), border-color var(--cms-transition), box-shadow var(--cms-transition);

      &:hover,
      &.is-open {
        background: var(--cms-surface-subtle);
        border-color: var(--cms-border-strong);
        box-shadow: var(--cms-shadow-xs);
      }

      &:focus-visible {
        outline: 2px solid var(--cms-primary);
        outline-offset: 2px;
      }
    }

    .avatar-circle {
      position: relative;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--cms-primary), #6366f1);
      color: #fff;
      font-size: 0.76rem;
      font-weight: 700;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      box-shadow: 0 2px 8px rgba(79, 70, 229, 0.25);

      &.lg {
        width: 40px;
        height: 40px;
        font-size: 0.9rem;
      }
    }

    .avatar-status {
      position: absolute;
      right: -1px;
      bottom: -1px;
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: #22c55e;
      border: 2px solid #fff;
    }

    .profile-meta {
      text-align: left;
      line-height: 1.18;
      max-width: 185px;

      strong {
        display: block;
        font-size: 0.82rem;
        font-weight: 600;
        color: var(--cms-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      small {
        display: block;
        font-size: 0.7rem;
        color: var(--cms-text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }

    .profile-chevron {
      display: inline-flex;
      color: var(--cms-text-muted);
      transition: transform 180ms ease;

      &.is-rotated {
        transform: rotate(180deg);
      }
    }

    .dropdown-menu {
      position: absolute;
      right: 0;
      top: calc(100% + 8px);
      background: var(--cms-surface);
      border: 1px solid var(--cms-border);
      border-radius: 14px;
      box-shadow: 0 18px 42px rgba(15, 23, 42, 0.14), 0 4px 12px rgba(15, 23, 42, 0.05);
      z-index: 60;
      animation: cmsPanelEnter 160ms cubic-bezier(0.16, 1, 0.3, 1) both;
      overflow: hidden;
    }

    .search-menu {
      width: 330px;
      max-width: calc(100vw - 24px);
    }

    .search-menu-input-row {
      display: none;
      align-items: center;
      gap: 8px;
      padding: 10px 12px;
      border-bottom: 1px solid var(--cms-border);
      color: var(--cms-text-muted);

      input {
        flex: 1;
        min-width: 0;
        border: none;
        outline: none;
        font-size: 0.86rem;
        color: var(--cms-text);
        background: transparent;
      }
    }

    .search-results-list {
      max-height: 300px;
      overflow-y: auto;
      padding: 6px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .search-result-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 9px 10px;
      border-radius: 9px;
      text-decoration: none;
      color: var(--cms-text);
      transition: background var(--cms-transition);

      &:hover {
        background: var(--cms-surface-hover);
      }

      .sr-icon {
        width: 30px;
        height: 30px;
        border-radius: 8px;
        background: var(--cms-primary-soft);
        color: var(--cms-primary);
        display: grid;
        place-items: center;
        flex-shrink: 0;
      }

      .sr-copy {
        flex: 1;
        min-width: 0;

        strong {
          display: block;
          font-size: 0.84rem;
          font-weight: 600;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        small {
          display: block;
          font-size: 0.72rem;
          color: var(--cms-text-muted);
        }
      }
    }

    .notif-menu {
      width: 330px;
      max-width: calc(100vw - 24px);
    }

    .dropdown-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 14px;
      border-bottom: 1px solid var(--cms-border);
      font-size: 0.84rem;
      background: var(--cms-surface-subtle);

      .head-title-group {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .count-pill {
        padding: 1px 7px;
        border-radius: 999px;
        background: var(--cms-primary-soft);
        color: var(--cms-primary);
        font-size: 0.72rem;
        font-weight: 700;
      }

      .head-link {
        font-size: 0.76rem;
        font-weight: 600;
        color: var(--cms-primary);
        text-decoration: none;

        &:hover {
          text-decoration: underline;
        }
      }

      .close-popover-btn {
        width: 26px;
        height: 26px;
        border-radius: 7px;
        border: none;
        background: transparent;
        cursor: pointer;
        color: var(--cms-text-muted);
        display: grid;
        place-items: center;

        &:hover {
          background: var(--cms-surface-hover);
          color: var(--cms-text);
        }
      }
    }

    .notif-list {
      max-height: 300px;
      overflow-y: auto;
    }

    .notif-item {
      display: flex;
      gap: 10px;
      align-items: flex-start;
      padding: 11px 14px;
      text-decoration: none;
      color: inherit;
      border-bottom: 1px solid #f1f5f9;
      transition: background var(--cms-transition);

      &:last-child {
        border-bottom: none;
      }

      &:hover {
        background: var(--cms-surface-subtle);
      }

      .notif-copy {
        min-width: 0;
        flex: 1;
      }

      strong {
        display: block;
        font-size: 0.82rem;
        color: var(--cms-text);
      }

      small {
        color: var(--cms-text-muted);
        font-size: 0.73rem;
      }
    }

    .notif-empty {
      padding: 22px 16px;
      text-align: center;
      color: var(--cms-text-muted);
      font-size: 0.84rem;
    }

    .profile-menu {
      width: 256px;
      max-width: calc(100vw - 24px);
    }

    .profile-header {
      display: flex;
      align-items: center;
      gap: 11px;
      padding: 14px;
      border-bottom: 1px solid var(--cms-border);
      background: var(--cms-surface-subtle);
    }

    .profile-header-info {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;

      strong {
        display: block;
        font-size: 0.86rem;
        font-weight: 700;
        color: var(--cms-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      > span {
        font-size: 0.74rem;
        color: var(--cms-text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .role-chip {
        align-self: flex-start;
        margin-top: 3px;
        padding: 1px 8px;
        border-radius: 999px;
        background: var(--cms-primary-soft);
        color: var(--cms-primary);
        font-size: 0.68rem;
        font-weight: 700;
      }
    }

    .profile-menu-list,
    .profile-menu-footer {
      padding: 6px;
      display: flex;
      flex-direction: column;
      gap: 2px;

      a,
      button {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 9px 10px;
        border-radius: 9px;
        border: none;
        background: transparent;
        color: var(--cms-text-secondary);
        text-decoration: none;
        font-size: 0.84rem;
        font-weight: 500;
        cursor: pointer;
        text-align: left;
        transition: background var(--cms-transition), color var(--cms-transition);

        &:hover {
          background: var(--cms-surface-hover);
          color: var(--cms-text);
        }

        &:focus-visible {
          outline: 2px solid var(--cms-primary);
          outline-offset: -2px;
        }
      }

      .danger-item {
        color: var(--cms-danger);

        &:hover {
          background: var(--cms-danger-soft);
          color: #b91c1c;
        }
      }
    }

    .profile-menu-footer {
      border-top: 1px solid var(--cms-border);
    }

    .admin-main {
      flex: 1;
      padding: 24px;
      min-width: 0;
    }

    .mobile-only {
      display: none;
    }
    .mobile-backdrop {
      display: none;
    }

    /* ========================================================================
       RESPONSIVE BREAKPOINTS (Tablet & Mobile Drawer)
       ======================================================================== */
    @media (max-width: 1100px) {
      .topbar-search-input {
        width: 150px;
      }
    }

    @media (max-width: 960px) {
      .desktop-only,
      .desktop-sidebar-toggle,
      .hide-sm {
        display: none;
      }

      .mobile-only {
        display: grid;
      }

      .mobile-menu-trigger {
        display: grid;
      }

      .search-trigger-box {
        padding: 0;
        border: none;
        background: transparent;

        .search-lead-icon {
          display: none;
        }
      }

      .icon-btn.mobile-search-btn {
        display: grid;
      }

      .show-sm-only {
        display: flex;
      }

      .mobile-backdrop {
        display: block;
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.56);
        backdrop-filter: blur(3px);
        z-index: 45;
        animation: cmsFadeIn 180ms ease both;
      }

      .admin-sidebar {
        position: fixed;
        left: 0;
        top: 0;
        bottom: 0;
        width: 280px !important;
        max-width: 85vw;
        z-index: 50;
        transform: translateX(-100%);
      }

      .mobile-open .admin-sidebar {
        transform: translateX(0);
      }

      .admin-topbar {
        height: 62px;
        padding: 0 14px;
        gap: 10px;
      }

      .topbar-left {
        gap: 10px;
      }

      .topbar-page-title {
        font-size: 0.96rem;
      }

      .topbar-right {
        gap: 8px;
      }

      .profile-trigger {
        padding: 3px;
        gap: 4px;
      }

      .search-menu,
      .notif-menu {
        position: fixed;
        left: 12px;
        right: 12px;
        top: 68px;
        width: auto;
        max-width: none;
      }

      .admin-main {
        padding: 16px;
      }
    }

    @media (max-width: 420px) {
      .breadcrumbs {
        display: none;
      }

      .profile-chevron {
        display: none;
      }
    }

    @keyframes cmsFadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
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
  searchOpen = signal(false);
  searchQuery = signal('');
  confirmSignOutOpen = signal(false);
  currentUrl = signal(this.router.url);
  recentActivity = signal<PagePublishHistoryDto[]>([]);
  hoveredTooltip = signal<{ label: string; top: number } | null>(null);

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

  readonly quickSearchItems = computed<QuickSearchEntry[]>(() => {
    const entries: QuickSearchEntry[] = [];
    const collect = (nodes: SidebarNavNode[], category: string, fallbackIcon: CmsIconName) => {
      for (const node of nodes) {
        if (node.route || node.externalUrl) {
          entries.push({
            id: node.id,
            label: node.label,
            category,
            route: node.route,
            externalUrl: node.externalUrl,
            icon: node.icon || fallbackIcon,
            badge: node.badge
          });
        }
        if (node.children?.length) {
          collect(node.children, node.id === 'pages' ? 'CMS Page' : node.label, 'pages');
        }
      }
    };

    for (const grp of this.navGroups()) {
      collect(grp.items, grp.label, 'pages');
    }
    return entries;
  });

  readonly filteredSearchItems = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const all = this.quickSearchItems();
    if (!q) return all.slice(0, 8);
    return all
      .filter((item) => item.label.toLowerCase().includes(q) || item.category.toLowerCase().includes(q))
      .slice(0, 10);
  });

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

  @HostListener('document:click')
  onDocumentClick(): void {
    this.closePopovers();
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.closePopovers();
    this.mobileDrawerOpen.set(false);
  }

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
        const selfMatch =
          !!n.route &&
          (url === n.route ||
            (n.id === 'pages' && (url.startsWith('/admin/pages') || url.startsWith('/admin/builder'))));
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

  showTooltip(event: Event, label: string): void {
    if (!this.sidebarCollapsed()) return;
    const el = event.currentTarget as HTMLElement | null;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    this.hoveredTooltip.set({
      label,
      top: rect.top + rect.height / 2
    });
  }

  hideTooltip(): void {
    this.hoveredTooltip.set(null);
  }

  openSearch(): void {
    this.notificationsOpen.set(false);
    this.profileMenuOpen.set(false);
    this.searchOpen.set(true);
  }

  toggleSearchMobile(): void {
    this.notificationsOpen.set(false);
    this.profileMenuOpen.set(false);
    this.searchOpen.update((v) => !v);
  }

  onSearchInput(event: Event): void {
    const val = (event.target as HTMLInputElement | null)?.value ?? '';
    this.searchQuery.set(val);
    this.searchOpen.set(true);
  }

  onSearchEnter(): void {
    const first = this.filteredSearchItems()[0];
    if (first?.route) {
      this.router.navigateByUrl(first.route);
      this.onSelectSearchResult();
    } else {
      this.router.navigateByUrl('/admin/pages');
      this.onSelectSearchResult();
    }
  }

  onSelectSearchResult(): void {
    this.searchOpen.set(false);
    this.searchQuery.set('');
  }

  requestSignOut(): void {
    this.closePopovers();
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
    this.hoveredTooltip.set(null);
    this.sidebarCollapsed.update((v) => !v);
  }

  toggleNotifications(): void {
    this.profileMenuOpen.set(false);
    this.searchOpen.set(false);
    this.notificationsOpen.update((v) => !v);
  }

  toggleProfileMenu(): void {
    this.notificationsOpen.set(false);
    this.searchOpen.set(false);
    this.profileMenuOpen.update((v) => !v);
  }

  closePopovers(): void {
    this.notificationsOpen.set(false);
    this.profileMenuOpen.set(false);
    this.searchOpen.set(false);
  }
}
