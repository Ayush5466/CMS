import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaxexemptioncertificateComponent } from './taxexemptioncertificate.component';

describe('TaxexemptioncertificateComponent', () => {
  let component: TaxexemptioncertificateComponent;
  let fixture: ComponentFixture<TaxexemptioncertificateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaxexemptioncertificateComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TaxexemptioncertificateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
