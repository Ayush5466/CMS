import { Component, HostListener, Inject, OnInit, PLATFORM_ID, computed, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { CmsPublicStateService } from '../cms/core/services/cms-public-state.service';
import { MenuItemDto } from '../cms/core/models/cms.models';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent implements OnInit {
  private readonly publicState = inject(CmsPublicStateService);

  menuOpen = false;
  megaMenuOpen = false;
  isScrolled = false;
  lastScrollTop = 0;
  scrollDirection: 'up' | 'down' = 'up';
  activeMobileColumn: string | null = null;

  readonly settings = this.publicState.settings;
  readonly headerMenu = this.publicState.headerMenu;
  readonly cmsMenuItems = computed(() => (this.headerMenu()?.items ?? []).filter((i) => i.isActive));

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  ngOnInit(): void {
    this.publicState.loadBootstrap();
  }

  groupChildrenByColumn(children: MenuItemDto[]): { column: string; items: MenuItemDto[] }[] {
    const groups = new Map<string, MenuItemDto[]>();
    for (const child of children.filter((c) => c.isActive)) {
      const key = child.columnGroup || 'Links';
      const arr = groups.get(key) ?? [];
      arr.push(child);
      groups.set(key, arr);
    }
    return Array.from(groups.entries()).map(([column, items]) => ({ column, items }));
  }

  resolveItemRoute(item: MenuItemDto): string {
    if (item.pageSlug) {
      return item.pageSlug === 'home' ? '/' : `/${item.pageSlug}`;
    }
    return item.url || '/';
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
    // Close mega menu when mobile menu toggles
    if (this.menuOpen) {
      this.megaMenuOpen = false;
    }
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    if (isPlatformBrowser(this.platformId)) {
      const currentScroll = window.scrollY;
      
      // Determine scroll direction
      if (currentScroll > this.lastScrollTop) {
        this.scrollDirection = 'down';
      } else {
        this.scrollDirection = 'up';
      }
      
      this.lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
      this.isScrolled = currentScroll > 50;
    }
  }

  @HostListener('window:resize', [])
  onResize() {
    if (!isPlatformBrowser(this.platformId)) return;
    // Close mobile menu on resize to desktop
    if (window.innerWidth > 992) {
      this.menuOpen = false;
      this.megaMenuOpen = false;
      this.activeMobileColumn = null;
    }
  }

  // Close mobile menu when clicking outside
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.navbar')) {
      this.megaMenuOpen = false;
    }
  }

  closeMenu() {
    this.menuOpen = false;
    this.megaMenuOpen = false;
    this.activeMobileColumn = null;
  }

  toggleMegaMenu(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.megaMenuOpen = !this.megaMenuOpen;
    this.activeMobileColumn = null;
  }

  toggleMobileColumn(event: Event, columnName: string) {
    if (!isPlatformBrowser(this.platformId) || window.innerWidth <= 992) {
      event.preventDefault();
      event.stopPropagation();
      this.activeMobileColumn = this.activeMobileColumn === columnName ? null : columnName;
    }
  }
}