import { FormControl } from '@angular/forms';
import { CmsValidators } from './cms-validators';

describe('CmsValidators', () => {
  it('should reject whitespace-only strings for trimmedRequired', () => {
    const ctrl = new FormControl('   ', [CmsValidators.trimmedRequired('Required')]);
    expect(ctrl.invalid).toBeTrue();
    ctrl.setValue('Valid Title');
    expect(ctrl.valid).toBeTrue();
  });

  it('should validate slug format and reject spaces or invalid characters', () => {
    const ctrl = new FormControl('Invalid Slug!', [CmsValidators.slugFormat()]);
    expect(ctrl.invalid).toBeTrue();
    ctrl.setValue('valid-page-slug-2');
    expect(ctrl.valid).toBeTrue();
  });

  it('should reject unsafe javascript URLs and malformed URLs', () => {
    const ctrl = new FormControl('javascript:alert(1)', [CmsValidators.urlOrPath()]);
    expect(ctrl.invalid).toBeTrue();
    ctrl.setValue('/contactus');
    expect(ctrl.valid).toBeTrue();
    ctrl.setValue('https://example.com/page');
    expect(ctrl.valid).toBeTrue();
  });

  it('should validate hex colors and CSS lengths', () => {
    const colorCtrl = new FormControl('not-a-color', [CmsValidators.hexColor()]);
    expect(colorCtrl.invalid).toBeTrue();
    colorCtrl.setValue('#3a1c91');
    expect(colorCtrl.valid).toBeTrue();

    const cssCtrl = new FormControl('16bad', [CmsValidators.cssLength()]);
    expect(cssCtrl.invalid).toBeTrue();
    cssCtrl.setValue('64px');
    expect(cssCtrl.valid).toBeTrue();
  });

  it('should validate gallery JSON array requires at least 1 image with url', () => {
    const ctrl = new FormControl('[]', [CmsValidators.jsonArray(1, 'url')]);
    expect(ctrl.invalid).toBeTrue();
    ctrl.setValue(JSON.stringify([{ url: '/assets/img1.jpg', caption: 'Office' }]));
    expect(ctrl.valid).toBeTrue();
  });

  it('should validate media file extension, MIME type, and size limits', () => {
    const evilFile = new File(['<svg></svg>'], 'evil.svg', { type: 'image/svg+xml' });
    expect(CmsValidators.validateMediaFile(evilFile)).toContain('not permitted');

    const emptyFile = new File([], 'empty.png', { type: 'image/png' });
    expect(CmsValidators.validateMediaFile(emptyFile)).toContain('empty');

    const validImg = new File([new Uint8Array([1, 2, 3, 4])], 'hero.png', { type: 'image/png' });
    expect(CmsValidators.validateMediaFile(validImg)).toBeNull();
  });
});
