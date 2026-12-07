import { TestBed } from '@angular/core/testing';
import { SafeHtmlPipe } from './safe-html.pipe';

describe('SafeHtmlPipe', () => {
  it('should sanitize script tags and inline event handlers while keeping safe markup', () => {
    const pipe = TestBed.runInInjectionContext(() => new SafeHtmlPipe());
    const result = pipe.transform('<p onclick="alert(1)">Hello <strong>World</strong></p><script>evil()</script>');
    expect(result).toContain('<strong>World</strong>');
    expect(result).not.toContain('<script>');
    expect(result).not.toContain('onclick');
  });
});
