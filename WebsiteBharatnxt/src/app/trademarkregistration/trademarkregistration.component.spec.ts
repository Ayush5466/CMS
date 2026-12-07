import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrademarkregistrationComponent } from './trademarkregistration.component';

describe('TrademarkregistrationComponent', () => {
  let component: TrademarkregistrationComponent;
  let fixture: ComponentFixture<TrademarkregistrationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrademarkregistrationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TrademarkregistrationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
