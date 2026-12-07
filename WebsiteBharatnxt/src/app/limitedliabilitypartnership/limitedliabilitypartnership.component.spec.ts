import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LimitedliabilitypartnershipComponent } from './limitedliabilitypartnership.component';

describe('LimitedliabilitypartnershipComponent', () => {
  let component: LimitedliabilitypartnershipComponent;
  let fixture: ComponentFixture<LimitedliabilitypartnershipComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LimitedliabilitypartnershipComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LimitedliabilitypartnershipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
