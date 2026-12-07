import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GstcertificateComponent } from './gstcertificate.component';

describe('GstcertificateComponent', () => {
  let component: GstcertificateComponent;
  let fixture: ComponentFixture<GstcertificateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GstcertificateComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GstcertificateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
