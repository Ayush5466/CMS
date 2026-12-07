import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AdminLoginComponent } from './admin-login.component';
import { CmsAuthService } from '../../core/services/cms-auth.service';

describe('AdminLoginComponent', () => {
  let authSpy: jasmine.SpyObj<CmsAuthService>;

  beforeEach(async () => {
    authSpy = jasmine.createSpyObj<CmsAuthService>('CmsAuthService', ['login']);

    await TestBed.configureTestingModule({
      imports: [AdminLoginComponent],
      providers: [provideRouter([]), { provide: CmsAuthService, useValue: authSpy }]
    }).compileComponents();
  });

  it('should toggle password visibility and block empty submission', () => {
    const fixture: ComponentFixture<AdminLoginComponent> = TestBed.createComponent(AdminLoginComponent);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const passInput = el.querySelector('#login-pass') as HTMLInputElement;
    expect(passInput.type).toBe('password');

    const toggleBtn = el.querySelector('.toggle-pass') as HTMLButtonElement;
    toggleBtn.click();
    fixture.detectChanges();
    expect(passInput.type).toBe('text');

    comp.form.controls.usernameOrEmail.setValue('   ');
    comp.submit();
    expect(authSpy.login).not.toHaveBeenCalled();
  });

  it('should call CmsAuthService.login on valid submit and show error on invalid credentials', () => {
    const fixture: ComponentFixture<AdminLoginComponent> = TestBed.createComponent(AdminLoginComponent);
    const comp = fixture.componentInstance;
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');

    authSpy.login.and.returnValue(throwError(() => ({ error: { message: 'Invalid credentials.' } })));

    comp.form.controls.usernameOrEmail.setValue('admin');
    comp.form.controls.password.setValue('wrongpass');
    comp.submit();
    fixture.detectChanges();

    expect(authSpy.login).toHaveBeenCalledWith('admin', 'wrongpass');
    expect(comp.error()).toContain('Invalid credentials.');

    authSpy.login.and.returnValue(
      of({
        success: true,
        message: 'OK',
        statusCode: 200,
        timestamp: '',
        errors: [],
        data: {
          accessToken: 'jwt',
          expiresAt: '',
          user: { id: '1', username: 'admin', email: 'a@b.com', fullName: 'Admin', role: 'Admin' }
        }
      })
    );

    comp.form.controls.password.setValue('Admin@123!');
    comp.submit();
    expect(router.navigate).toHaveBeenCalledWith(['/admin/dashboard']);
  });
});
