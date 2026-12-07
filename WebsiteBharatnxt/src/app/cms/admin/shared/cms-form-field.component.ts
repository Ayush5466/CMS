import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl } from '@angular/forms';
import { getControlErrorMessage } from '../../core/validators/cms-validators';
import { CmsIconComponent } from './cms-icon.component';

@Component({
  selector: 'app-cms-form-field',
  standalone: true,
  imports: [CommonModule, CmsIconComponent],
  template: `
    <div class="cms-field" [class.has-error]="showError()">
      <label [attr.for]="forId() || null" class="cms-field-label">
        <span>{{ label() }}</span>
        @if (required()) {
          <span class="cms-req-star" aria-label="required">*</span>
        } @else if (showOptional()) {
          <span class="cms-opt-tag">(Optional)</span>
        }
      </label>

      <div class="cms-field-control">
        <ng-content></ng-content>
      </div>

      @if (showError()) {
        <div class="cms-field-error" role="alert">
          <app-cms-icon name="alert" [size]="13" />
          <span>{{ errorMessage() }}</span>
        </div>
      } @else if (hint()) {
        <span class="cms-field-hint">{{ hint() }}</span>
      }
    </div>
  `,
  styles: [`
    :host { display: block; width: 100%; }
    .cms-field-control { width: 100%; }
  `]
})
export class CmsFormFieldComponent {
  label = input.required<string>();
  required = input<boolean>(false);
  showOptional = input<boolean>(false);
  control = input<AbstractControl | null>(null);
  submitted = input<boolean>(false);
  hint = input<string>('');
  forId = input<string>('');
  customErrors = input<Record<string, string>>({});

  showError(): boolean {
    const ctrl = this.control();
    if (!ctrl || !ctrl.invalid) return false;
    return ctrl.touched || ctrl.dirty || this.submitted();
  }

  errorMessage(): string {
    return getControlErrorMessage(this.control(), this.label(), this.customErrors()) ?? '';
  }
}
