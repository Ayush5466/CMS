import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RofComponent } from './rof.component';

describe('RofComponent', () => {
  let component: RofComponent;
  let fixture: ComponentFixture<RofComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RofComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RofComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
