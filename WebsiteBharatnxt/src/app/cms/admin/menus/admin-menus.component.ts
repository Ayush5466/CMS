import { Component, ElementRef, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MenuDto, MenuItemDto, MenuLocation } from '../../core/models/cms.models';
import { CmsApiService } from '../../core/services/cms-api.service';
import {
  CmsValidators,
  extractBackendErrors,
  focusFirstInvalidControl,
  markFormTreeTouched
} from '../../core/validators/cms-validators';
import { CmsFormFieldComponent } from '../shared/cms-form-field.component';
import { CmsIconComponent } from '../shared/cms-icon.component';

function menuDestinationValidator(group: AbstractControl): ValidationErrors | null {
  const url = String(group.get('url')?.value ?? '').trim();
  const slug = String(group.get('pageSlug')?.value ?? '').trim();
  if (!url && !slug) {
    return { missingDestination: 'Provide either a Custom URL or a CMS Page Slug.' };
  }
  return null;
}

@Component({
  selector: 'app-admin-menus',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CmsIconComponent, CmsFormFieldComponent],
  template: `
    <div class="cms-page-container">
      <div class="cms-page-hero">
        <div>
          <h1 class="cms-page-title">Menu Management</h1>
          <p class="cms-page-subtitle">Configure Header, Footer, and nested Mega-Menu links across your website.</p>
        </div>
        <button type="button" class="cms-btn cms-btn-primary" (click)="toggleNewMenuForm()">
          <app-cms-icon name="plus" [size]="16" /> {{ showNewMenu() ? 'Cancel' : 'New Menu' }}
        </button>
      </div>

      @if (notice()) {
        <div class="cms-alert is-success"><app-cms-icon name="check" [size]="16" /> <span>{{ notice() }}</span></div>
      }
      @if (error()) {
        <div class="cms-alert is-error" role="alert"><app-cms-icon name="alert" [size]="16" /> <span>{{ error() }}</span></div>
      }

      @if (showNewMenu()) {
        <form [formGroup]="menuForm" class="cms-card inline-form" [class.cms-submitted]="menuSubmitted()" (ngSubmit)="createMenu()" novalidate>
          <app-cms-form-field label="Menu Name" [required]="true" [control]="menuForm.controls.name" [submitted]="menuSubmitted()">
            <input class="cms-input" type="text" formControlName="name" placeholder="e.g. Header Navigation" />
          </app-cms-form-field>

          <app-cms-form-field label="Menu Code" [required]="true" [control]="menuForm.controls.code" [submitted]="menuSubmitted()">
            <input class="cms-input" type="text" formControlName="code" placeholder="e.g. main-header" />
          </app-cms-form-field>

          <app-cms-form-field label="Location" [required]="true" [control]="menuForm.controls.location" [submitted]="menuSubmitted()">
            <select class="cms-select" formControlName="location">
              <option value="Header">Header</option>
              <option value="Footer">Footer</option>
              <option value="Sidebar">Sidebar</option>
              <option value="Custom">Custom</option>
            </select>
          </app-cms-form-field>

          <button type="submit" class="cms-btn cms-btn-primary" style="align-self: end;" [disabled]="savingMenu()">
            {{ savingMenu() ? 'Creating...' : 'Create Menu' }}
          </button>
        </form>
      }

      <div class="menus-layout">
        <aside class="menu-list">
          @for (m of menus(); track m.id) {
            <button type="button" class="cms-card menu-tab" [class.active]="selectedMenu()?.id === m.id" (click)="selectMenu(m)">
              <div>
                <strong>{{ m.name }}</strong>
                <span>{{ m.location }} · <code>{{ m.code }}</code></span>
              </div>
              <app-cms-icon name="chevron-right" [size]="16" />
            </button>
          }
        </aside>

        @if (selectedMenu()) {
          <section class="cms-card menu-editor">
            <div class="editor-head">
              <div>
                <h2>{{ selectedMenu()!.name }}</h2>
                <small>Location: <strong>{{ selectedMenu()!.location }}</strong> · Code: <code>{{ selectedMenu()!.code }}</code></small>
              </div>
              <button type="button" class="cms-btn cms-btn-primary cms-btn-sm" (click)="startAddItem(null)">
                <app-cms-icon name="plus" [size]="14" /> Add Top Item
              </button>
            </div>

            @if (editingItemId() !== undefined) {
              <form [formGroup]="itemForm" class="item-form" [class.cms-submitted]="itemSubmitted()" (ngSubmit)="saveItem()" novalidate>
                <h4>{{ editingItemId() ? 'Edit Menu Item' : 'Add Menu Item' }}</h4>
                <div class="form-grid">
                  <app-cms-form-field label="Menu Item Label" [required]="true" [control]="itemForm.controls.label" [submitted]="itemSubmitted()">
                    <input class="cms-input" type="text" formControlName="label" placeholder="e.g. About Us" />
                  </app-cms-form-field>

                  <app-cms-form-field label="Custom URL" [showOptional]="true" [control]="itemForm.controls.url" [submitted]="itemSubmitted()">
                    <input class="cms-input" type="text" formControlName="url" placeholder="/aboutus or https://..." />
                  </app-cms-form-field>

                  <app-cms-form-field label="CMS Page Slug" [showOptional]="true" [control]="itemForm.controls.pageSlug" [submitted]="itemSubmitted()">
                    <input class="cms-input" type="text" formControlName="pageSlug" placeholder="aboutus" />
                  </app-cms-form-field>

                  <app-cms-form-field label="Mega-Menu Column" [showOptional]="true" [control]="itemForm.controls.columnGroup" [submitted]="itemSubmitted()">
                    <input class="cms-input" type="text" formControlName="columnGroup" placeholder="Optional group" />
                  </app-cms-form-field>

                  <app-cms-form-field label="Sort Order" [required]="true" [control]="itemForm.controls.sortOrder" [submitted]="itemSubmitted()">
                    <input class="cms-input" type="number" min="0" formControlName="sortOrder" />
                  </app-cms-form-field>

                  <app-cms-form-field label="Link Target" [required]="true" [control]="itemForm.controls.target" [submitted]="itemSubmitted()">
                    <select class="cms-select" formControlName="target">
                      <option value="_self">Same Tab (_self)</option>
                      <option value="_blank">New Tab (_blank)</option>
                    </select>
                  </app-cms-form-field>
                </div>

                @if (itemForm.errors?.['missingDestination'] && itemSubmitted()) {
                  <div class="cms-field-error" style="margin-bottom: 10px;" role="alert">
                    <app-cms-icon name="alert" [size]="13" />
                    <span>{{ itemForm.errors!['missingDestination'] }}</span>
                  </div>
                }

                <div class="form-actions">
                  <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" (click)="cancelItemEdit()">Cancel</button>
                  <button type="submit" class="cms-btn cms-btn-primary cms-btn-sm" [disabled]="savingItem()">
                    {{ savingItem() ? 'Saving...' : 'Save Item' }}
                  </button>
                </div>
              </form>
            }

            <div class="items-tree">
              @for (item of selectedMenu()!.items; track item.id; let idx = $index) {
                <div class="tree-node">
                  <div class="node-row">
                    <div>
                      <strong>{{ item.label }}</strong>
                      <small>{{ item.pageSlug ? '/' + item.pageSlug : item.url || '#' }} · Order {{ item.sortOrder }}</small>
                    </div>
                    <div class="node-actions">
                      <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" (click)="moveTopItem(idx, -1)" [disabled]="idx === 0">↑</button>
                      <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" (click)="moveTopItem(idx, 1)" [disabled]="idx === selectedMenu()!.items.length - 1">↓</button>
                      <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" (click)="startAddItem(item.id)">+ Sub-item</button>
                      <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" (click)="startEditItem(item)">Edit</button>
                      <button type="button" class="cms-btn cms-btn-danger cms-btn-sm" (click)="deleteItem(item.id)">
                        <app-cms-icon name="trash" [size]="13" />
                      </button>
                    </div>
                  </div>

                  @if (item.children.length > 0) {
                    <div class="children-list">
                      @for (child of item.children; track child.id) {
                        <div class="child-row">
                          <div>
                            <strong>↳ {{ child.label }}</strong>
                            <small>{{ child.columnGroup || 'General' }} · {{ child.pageSlug ? '/' + child.pageSlug : child.url }}</small>
                          </div>
                          <div class="node-actions">
                            <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" (click)="startEditItem(child)">Edit</button>
                            <button type="button" class="cms-btn cms-btn-danger cms-btn-sm" (click)="deleteItem(child.id)">
                              <app-cms-icon name="trash" [size]="13" />
                            </button>
                          </div>
                        </div>
                      }
                    </div>
                  }
                </div>
              } @empty {
                <div class="cms-empty-state">
                  <app-cms-icon name="menus" [size]="30" />
                  <p>No menu items yet. Click "+ Add Top Item" above.</p>
                </div>
              }
            </div>
          </section>
        }
      </div>
    </div>
  `,
  styles: [`
    .inline-form { padding: 16px; display: grid; grid-template-columns: 1fr 1fr 180px auto; gap: 12px; align-items: start; }
    .menus-layout { display: grid; grid-template-columns: 270px 1fr; gap: 20px; align-items: start; }
    .menu-list { display: flex; flex-direction: column; gap: 8px; }
    .menu-tab {
      text-align: left; padding: 13px 15px; display: flex; justify-content: space-between; align-items: center;
      cursor: pointer; background: var(--cms-surface);
      strong { display: block; font-size: 0.92rem; color: var(--cms-text); }
      span { font-size: 0.76rem; color: var(--cms-text-muted); }
      &.active { border-color: var(--cms-primary); background: rgba(79, 70, 229, 0.06); color: var(--cms-primary); }
    }
    .menu-editor { padding: 20px; }
    .editor-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 16px; }
    .editor-head h2 { margin: 0 0 2px; font-size: 1.15rem; }
    .editor-head small { color: var(--cms-text-muted); font-size: 0.8rem; }
    .item-form { background: var(--cms-surface-subtle); padding: 16px; border-radius: 12px; margin-bottom: 16px; border: 1px solid var(--cms-border); }
    .item-form h4 { margin: 0 0 12px; font-size: 0.95rem; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; margin-bottom: 14px; }
    .form-actions { display: flex; gap: 8px; justify-content: flex-end; }
    .tree-node { border: 1px solid var(--cms-border); border-radius: 12px; padding: 13px 15px; margin-bottom: 10px; }
    .node-row, .child-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
    .node-row small, .child-row small { display: block; color: var(--cms-text-muted); font-size: 0.77rem; }
    .children-list { margin-top: 10px; padding-left: 18px; border-left: 2px solid var(--cms-border); display: flex; flex-direction: column; gap: 8px; }
    .node-actions { display: flex; gap: 6px; flex-wrap: wrap; }
    @media (max-width: 900px) { .inline-form, .menus-layout { grid-template-columns: 1fr; } }
  `]
})
export class AdminMenusComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(CmsApiService);
  private readonly elRef = inject(ElementRef<HTMLElement>);

  menus = signal<MenuDto[]>([]);
  selectedMenu = signal<MenuDto | null>(null);
  editingItemId = signal<string | null | undefined>(undefined);
  editingParentId = signal<string | null>(null);

  showNewMenu = signal(false);
  menuSubmitted = signal(false);
  savingMenu = signal(false);

  itemSubmitted = signal(false);
  savingItem = signal(false);

  notice = signal<string | null>(null);
  error = signal<string | null>(null);

  menuForm = this.fb.nonNullable.group({
    name: ['', [CmsValidators.trimmedRequired('Menu name is required.'), CmsValidators.trimmedMinLength(2), CmsValidators.trimmedMaxLength(100)]],
    code: ['', [CmsValidators.trimmedRequired('Menu code is required.'), CmsValidators.slugFormat(), CmsValidators.trimmedMaxLength(60)]],
    location: ['Custom' as MenuLocation, [Validators.required]]
  });

  itemForm = this.fb.nonNullable.group(
    {
      label: ['', [CmsValidators.trimmedRequired('Menu item label is required.'), CmsValidators.trimmedMaxLength(120)]],
      url: ['', [CmsValidators.urlOrPath()]],
      pageSlug: ['', [CmsValidators.slugFormat()]],
      columnGroup: ['', [CmsValidators.trimmedMaxLength(120)]],
      sortOrder: [1, [Validators.required, Validators.min(0), Validators.max(9999)]],
      target: ['_self' as '_self' | '_blank', [Validators.required]]
    },
    { validators: [menuDestinationValidator] }
  );

  ngOnInit(): void {
    this.loadMenus();
  }

  toggleNewMenuForm(): void {
    this.showNewMenu.update((v) => !v);
    this.menuSubmitted.set(false);
    this.menuForm.reset({ name: '', code: '', location: 'Custom' });
  }

  loadMenus(keepId?: string): void {
    this.api.getMenus().subscribe((res) => {
      if (res.success) {
        this.menus.set(res.data);
        const target = keepId ? res.data.find((m) => m.id === keepId) : res.data[0];
        this.selectedMenu.set(target ?? null);
      }
    });
  }

  selectMenu(menu: MenuDto): void {
    this.selectedMenu.set(menu);
    this.editingItemId.set(undefined);
  }

  createMenu(): void {
    this.menuSubmitted.set(true);
    this.error.set(null);

    if (this.menuForm.invalid) {
      markFormTreeTouched(this.menuForm);
      focusFirstInvalidControl(this.elRef.nativeElement);
      return;
    }

    const v = this.menuForm.getRawValue();
    this.savingMenu.set(true);
    this.api.createMenu({ name: v.name.trim(), code: v.code.trim().toLowerCase(), location: v.location }).subscribe({
      next: (res) => {
        this.savingMenu.set(false);
        if (res.success) {
          this.showNewMenu.set(false);
          this.notice.set(`Menu '${res.data.name}' created.`);
          this.loadMenus(res.data.id);
        }
      },
      error: (err) => {
        this.savingMenu.set(false);
        this.error.set(extractBackendErrors(err, 'Failed to create menu.'));
      }
    });
  }

  startAddItem(parentId: string | null): void {
    const menu = this.selectedMenu();
    if (!menu) return;
    this.editingItemId.set(null);
    this.editingParentId.set(parentId);
    this.itemSubmitted.set(false);
    this.itemForm.reset({
      label: '',
      url: '',
      pageSlug: '',
      columnGroup: '',
      sortOrder: (menu.items.length || 0) + 1,
      target: '_self'
    });
  }

  startEditItem(item: MenuItemDto): void {
    this.editingItemId.set(item.id);
    this.editingParentId.set(item.parentId ?? null);
    this.itemSubmitted.set(false);
    this.itemForm.reset({
      label: item.label,
      url: item.url ?? '',
      pageSlug: item.pageSlug ?? '',
      columnGroup: item.columnGroup ?? '',
      sortOrder: item.sortOrder,
      target: item.target
    });
  }

  cancelItemEdit(): void {
    this.editingItemId.set(undefined);
  }

  saveItem(): void {
    const menu = this.selectedMenu();
    if (!menu) return;
    this.itemSubmitted.set(true);
    this.error.set(null);

    if (this.itemForm.invalid) {
      markFormTreeTouched(this.itemForm);
      focusFirstInvalidControl(this.elRef.nativeElement);
      return;
    }

    const v = this.itemForm.getRawValue();
    const payload = {
      menuId: menu.id,
      parentId: this.editingParentId(),
      label: v.label.trim(),
      url: v.url.trim() || undefined,
      pageSlug: v.pageSlug.trim().toLowerCase() || undefined,
      columnGroup: v.columnGroup.trim() || undefined,
      sortOrder: v.sortOrder,
      target: v.target,
      isActive: true
    };

    this.savingItem.set(true);
    const id = this.editingItemId();

    if (id) {
      this.api.updateMenuItem(id, payload).subscribe({
        next: () => {
          this.savingItem.set(false);
          this.editingItemId.set(undefined);
          this.notice.set('Menu item updated.');
          this.loadMenus(menu.id);
        },
        error: (err) => {
          this.savingItem.set(false);
          this.error.set(extractBackendErrors(err, 'Failed to update menu item.'));
        }
      });
    } else {
      this.api.addMenuItem(payload).subscribe({
        next: () => {
          this.savingItem.set(false);
          this.editingItemId.set(undefined);
          this.notice.set('Menu item added.');
          this.loadMenus(menu.id);
        },
        error: (err) => {
          this.savingItem.set(false);
          this.error.set(extractBackendErrors(err, 'Failed to add menu item.'));
        }
      });
    }
  }

  deleteItem(itemId: string): void {
    const menu = this.selectedMenu();
    if (!menu || !confirm('Delete this menu item?')) return;
    this.api.deleteMenuItem(itemId).subscribe({
      next: () => {
        this.notice.set('Menu item deleted.');
        this.loadMenus(menu.id);
      },
      error: (err) => this.error.set(extractBackendErrors(err, 'Delete failed.'))
    });
  }

  moveTopItem(index: number, delta: number): void {
    const menu = this.selectedMenu();
    if (!menu) return;
    const list = [...menu.items];
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    [list[index], list[targetIdx]] = [list[targetIdx], list[index]];
    const payload = list.map((item, i) => ({ menuItemId: item.id, parentId: null, sortOrder: i + 1 }));
    this.api.reorderMenuItems(menu.id, payload).subscribe((res) => {
      if (res.success) this.loadMenus(menu.id);
    });
  }
}
