import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StartupindiacertificateComponent } from './startupindiacertificate.component';

describe('StartupindiacertificateComponent', () => {
  let component: StartupindiacertificateComponent;
  let fixture: ComponentFixture<StartupindiacertificateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StartupindiacertificateComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StartupindiacertificateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
