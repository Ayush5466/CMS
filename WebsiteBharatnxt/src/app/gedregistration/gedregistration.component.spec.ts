import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GedregistrationComponent } from './gedregistration.component';

describe('GedregistrationComponent', () => {
  let component: GedregistrationComponent;
  let fixture: ComponentFixture<GedregistrationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GedregistrationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GedregistrationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
