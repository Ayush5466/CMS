import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GemcertificateComponent } from './gemcertificate.component';

describe('GemcertificateComponent', () => {
  let component: GemcertificateComponent;
  let fixture: ComponentFixture<GemcertificateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GemcertificateComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GemcertificateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
