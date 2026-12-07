import { AbstractControl, FormGroup, ValidationErrors, ValidatorFn } from '@angular/forms';

export const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.ico'];
export const ALLOWED_VIDEO_EXTENSIONS = ['.mp4', '.webm', '.mov'];
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_VIDEO_SIZE_BYTES = 100 * 1024 * 1024;

const ALLOWED_MIME_MAP: Record<string, string[]> = {
  '.jpg': ['image/jpeg'],
  '.jpeg': ['image/jpeg'],
  '.png': ['image/png'],
  '.webp': ['image/webp'],
  '.gif': ['image/gif'],
  '.ico': ['image/x-icon', 'image/vnd.microsoft.icon'],
  '.mp4': ['video/mp4'],
  '.webm': ['video/webm'],
  '.mov': ['video/quicktime']
};

export class CmsValidators {
  static trimmedRequired(message = 'This field is required.'): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const val = control.value;
      if (val === null || val === undefined) return { required: message };
      if (typeof val === 'string' && val.trim().length === 0) return { required: message };
      return null;
    };
  }

  static trimmedMinLength(min: number, message?: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const val = control.value;
      if (val === null || val === undefined || typeof val !== 'string') return null;
      const trimmed = val.trim();
      if (trimmed.length === 0) return null;
      return trimmed.length < min
        ? { minlength: { requiredLength: min, actualLength: trimmed.length, message: message ?? `Minimum ${min} characters required.` } }
        : null;
    };
  }

  static trimmedMaxLength(max: number, message?: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const val = control.value;
      if (val === null || val === undefined || typeof val !== 'string') return null;
      const trimmed = val.trim();
      return trimmed.length > max
        ? { maxlength: { requiredLength: max, actualLength: trimmed.length, message: message ?? `Maximum ${max} characters allowed.` } }
        : null;
    };
  }

  static slugFormat(message = 'Slug may only contain lowercase letters, numbers, and hyphens.'): ValidatorFn {
    const regex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    return (control: AbstractControl): ValidationErrors | null => {
      const raw = typeof control.value === 'string' ? control.value.trim().toLowerCase() : '';
      if (!raw) return null;
      const cleaned = raw.replace(/^\/+|\/+$/g, '');
      if (!cleaned) return { slugFormat: message };
      return regex.test(cleaned) ? null : { slugFormat: message };
    };
  }

  static urlOrPath(message = 'Enter a valid URL (https://...) or site path (/page).'): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const raw = typeof control.value === 'string' ? control.value.trim() : '';
      if (!raw) return null;
      if (/^(javascript|vbscript|data:text\/html):/i.test(raw) && raw.toLowerCase() !== 'javascript:void(0)') {
        return { urlFormat: 'Unsafe URL scheme is not allowed.' };
      }
      if (raw === '#' || raw === 'javascript:void(0)' || raw.startsWith('/') || raw.startsWith('assets/')) {
        return null;
      }
      try {
        const parsed = new URL(raw);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? null : { urlFormat: message };
      } catch {
        return { urlFormat: message };
      }
    };
  }

  static httpUrl(message = 'Please enter a valid http:// or https:// URL.'): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const raw = typeof control.value === 'string' ? control.value.trim() : '';
      if (!raw) return null;
      try {
        const parsed = new URL(raw);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? null : { urlFormat: message };
      } catch {
        return { urlFormat: message };
      }
    };
  }

  static hexColor(message = 'Enter a valid hex color (e.g. #3a1c91).'): ValidatorFn {
    const regex = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
    return (control: AbstractControl): ValidationErrors | null => {
      const raw = typeof control.value === 'string' ? control.value.trim() : '';
      if (!raw) return null;
      return regex.test(raw) ? null : { hexColor: message };
    };
  }

  static cssLength(message = 'Use a valid CSS size (e.g. 16px, 2rem, 100%, auto).'): ValidatorFn {
    const regex = /^(auto|0|\d+(?:\.\d+)?(px|rem|em|%|vh|vw))$/i;
    return (control: AbstractControl): ValidationErrors | null => {
      const raw = typeof control.value === 'string' ? control.value.trim() : '';
      if (!raw) return null;
      return regex.test(raw) ? null : { cssLength: message };
    };
  }

  static phoneNumber(message = 'Enter a valid phone number (7 to 20 digits).'): ValidatorFn {
    const regex = /^[+]?[\d\s\-()]{7,20}$/;
    return (control: AbstractControl): ValidationErrors | null => {
      const raw = typeof control.value === 'string' ? control.value.trim() : '';
      if (!raw) return null;
      return regex.test(raw) ? null : { phoneNumber: message };
    };
  }

  static richTextRequired(message = 'Description content is required.'): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const raw = typeof control.value === 'string' ? control.value : '';
      const plain = raw.replace(/<[^>]*>/g, '').replace(/&nbsp;/gi, ' ').trim();
      return plain.length === 0 ? { required: message } : null;
    };
  }

  static jsonArray(minItems = 0, itemRequiredKey?: string, message?: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const raw = typeof control.value === 'string' ? control.value.trim() : '';
      if (!raw) {
        return minItems > 0 ? { jsonArray: message ?? `At least ${minItems} item(s) required.` } : null;
      }
      try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
          return { jsonArray: 'Must be a valid JSON array.' };
        }
        if (parsed.length < minItems) {
          return { jsonArray: message ?? `Please provide at least ${minItems} item(s).` };
        }
        if (itemRequiredKey) {
          const invalidItem = parsed.some((item) => !item || typeof item !== 'object' || !String(item[itemRequiredKey] ?? '').trim());
          if (invalidItem) {
            return { jsonArray: `Each entry must include a valid '${itemRequiredKey}'.` };
          }
        }
        return null;
      } catch {
        return { jsonArray: 'Invalid JSON syntax.' };
      }
    };
  }

  static validateMediaFile(file: File): string | null {
    if (!file || file.size <= 0) {
      return 'Uploaded file cannot be empty.';
    }
    const name = file.name.trim();
    const dotIdx = name.lastIndexOf('.');
    const ext = dotIdx >= 0 ? name.slice(dotIdx).toLowerCase() : '';

    if (ALLOWED_IMAGE_EXTENSIONS.includes(ext)) {
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        return `Image file exceeds maximum allowed size of ${MAX_IMAGE_SIZE_BYTES / (1024 * 1024)} MB.`;
      }
    } else if (ALLOWED_VIDEO_EXTENSIONS.includes(ext)) {
      if (file.size > MAX_VIDEO_SIZE_BYTES) {
        return `Video file exceeds maximum allowed size of ${MAX_VIDEO_SIZE_BYTES / (1024 * 1024)} MB.`;
      }
    } else {
      return `File extension '${ext || 'unknown'}' is not permitted. Allowed images: jpg, jpeg, png, webp, gif, ico; allowed videos: mp4, webm, mov.`;
    }

    const expectedMimes = ALLOWED_MIME_MAP[ext];
    if (file.type && expectedMimes && !expectedMimes.includes(file.type.toLowerCase())) {
      return `File MIME type '${file.type}' does not match extension '${ext}'.`;
    }

    return null;
  }
}

export function getControlErrorMessage(
  control: AbstractControl | null | undefined,
  fieldLabel: string,
  customMessages?: Record<string, string>
): string | null {
  if (!control || !control.errors) return null;

  const errors = control.errors;
  for (const key of Object.keys(errors)) {
    if (customMessages && customMessages[key]) {
      return customMessages[key];
    }
    const errVal = errors[key];
    if (typeof errVal === 'string') return errVal;
    if (errVal && typeof errVal === 'object' && typeof errVal.message === 'string') {
      return errVal.message;
    }
    switch (key) {
      case 'required':
        return `${fieldLabel} is required.`;
      case 'email':
        return 'Please enter a valid email address.';
      case 'minlength':
        return `Minimum ${errVal.requiredLength} characters required.`;
      case 'maxlength':
        return `Maximum ${errVal.requiredLength} characters allowed.`;
      case 'min':
        return `Minimum value is ${errVal.min}.`;
      case 'max':
        return `Maximum value is ${errVal.max}.`;
      case 'pattern':
        return `${fieldLabel} format is invalid.`;
    }
  }
  return `${fieldLabel} is invalid.`;
}

export function focusFirstInvalidControl(root?: HTMLElement | null): void {
  const scope = root ?? (typeof document !== 'undefined' ? document : null);
  if (!scope) return;

  setTimeout(() => {
    const el = scope.querySelector(
      '.ng-invalid[formControlName], .ng-invalid input, .ng-invalid select, .ng-invalid textarea'
    ) as HTMLElement | null;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.focus?.();
    }
  }, 40);
}

export function markFormTreeTouched(group: FormGroup): void {
  group.markAllAsTouched();
  Object.values(group.controls).forEach((ctrl) => {
    if (ctrl instanceof FormGroup) {
      markFormTreeTouched(ctrl);
    } else {
      ctrl.markAsDirty();
      ctrl.updateValueAndValidity({ emitEvent: false });
    }
  });
}

export function extractBackendErrors(err: any, fallback = 'Operation failed.'): string {
  const apiErrors = err?.error?.errors;
  if (Array.isArray(apiErrors) && apiErrors.length > 0) {
    return apiErrors.join(' ');
  }
  return err?.error?.message || fallback;
}
