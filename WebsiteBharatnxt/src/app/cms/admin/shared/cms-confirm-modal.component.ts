import { Component, HostListener, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CmsIconComponent, CmsIconName } from './cms-icon.component';

@Component({
  selector: 'app-cms-confirm-modal',
  standalone: true,
  imports: [CommonModule, CmsIconComponent],
  template: `
    @if (open()) {
      <div
        class="cms-modal-root confirm-backdrop"
        role="dialog"
        aria-modal="true"
        [attr.aria-labelledby]="titleId"
        (click)="onBackdropClick()">
        <div class="confirm-card" (click)="$event.stopPropagation()">
          <div class="confirm-icon-wrap" [ngClass]="'tone-' + tone()">
            <app-cms-icon [name]="icon()" [size]="24" />
          </div>

          <h3 [id]="titleId" class="confirm-title">{{ title() }}</h3>
          <p class="confirm-message">{{ message() }}</p>

          <div class="confirm-actions">
            <button
              type="button"
              class="cms-btn cms-btn-secondary"
              [disabled]="busy()"
              (click)="cancelled.emit()">
              {{ cancelText() }}
            </button>
            <button
              type="button"
              class="cms-btn"
              [ngClass]="tone() === 'danger' ? 'cms-btn-danger-solid' : 'cms-btn-accent'"
              [disabled]="busy()"
              (click)="confirmed.emit()">
              {{ confirmText() }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .confirm-backdrop {
      position: fixed;
      inset: 0;
      z-index: 10500;
      background: rgba(11, 17, 32, 0.68);
      backdrop-filter: blur(4px);
      display: grid;
      place-items: center;
      padding: 16px;
      animation: cmsFadeIn 160ms ease both;
    }

    .confirm-card {
      width: 100%;
      max-width: 420px;
      background: var(--cms-surface);
      border: 1px solid var(--cms-border);
      border-radius: 20px;
      padding: 28px 24px 22px;
      text-align: center;
      box-shadow: 0 28px 64px rgba(11, 17, 32, 0.32);
      animation: cmsScaleIn 180ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
    }

    .confirm-icon-wrap {
      width: 56px;
      height: 56px;
      margin: 0 auto 16px;
      border-radius: 16px;
      display: grid;
      place-items: center;

      &.tone-warning {
        background: #fff7ed;
        color: #ea580c;
        border: 1px solid #fed7aa;
      }

      &.tone-danger {
        background: #fef2f2;
        color: #dc2626;
        border: 1px solid #fecaca;
      }

      &.tone-neutral {
        background: var(--cms-primary-soft);
        color: var(--cms-primary);
        border: 1px solid rgba(79, 70, 229, 0.2);
      }
    }

    .confirm-title {
      margin: 0 0 8px;
      font-size: 1.2rem;
      font-weight: 700;
      color: var(--cms-text);
    }

    .confirm-message {
      margin: 0 0 24px;
      font-size: 0.92rem;
      line-height: 1.55;
      color: var(--cms-text-secondary);
    }

    .confirm-actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .cms-btn-danger-solid {
      background: linear-gradient(135deg, #dc2626, #b91c1c);
      color: #fff;
      box-shadow: 0 4px 14px rgba(220, 38, 38, 0.28);

      &:hover:not(:disabled) {
        box-shadow: 0 6px 18px rgba(220, 38, 38, 0.38);
      }
    }

    @keyframes cmsFadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes cmsScaleIn {
      from { opacity: 0; transform: scale(0.95) translateY(8px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }

    @media (max-width: 440px) {
      .confirm-actions {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class CmsConfirmModalComponent {
  open = input<boolean>(false);
  title = input<string>('Confirm Action');
  message = input<string>('Are you sure you want to proceed?');
  confirmText = input<string>('Confirm');
  cancelText = input<string>('Cancel');
  icon = input<CmsIconName>('alert');
  tone = input<'warning' | 'danger' | 'neutral'>('warning');
  busy = input<boolean>(false);
  closeOnBackdrop = input<boolean>(false);

  confirmed = output<void>();
  cancelled = output<void>();

  readonly titleId = `confirm-title-${Math.random().toString(36).slice(2, 8)}`;

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open() && !this.busy()) {
      this.cancelled.emit();
    }
  }

  onBackdropClick(): void {
    if (this.closeOnBackdrop() && !this.busy()) {
      this.cancelled.emit();
    }
  }
}
