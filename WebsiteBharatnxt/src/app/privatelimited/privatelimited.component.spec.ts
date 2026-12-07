import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PrivatelimitedComponent } from './privatelimited.component';

describe('PrivatelimitedComponent', () => {
  let component: PrivatelimitedComponent;
  let fixture: ComponentFixture<PrivatelimitedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PrivatelimitedComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PrivatelimitedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
