import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IsocertificationComponent } from './isocertification.component';

describe('IsocertificationComponent', () => {
  let component: IsocertificationComponent;
  let fixture: ComponentFixture<IsocertificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IsocertificationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IsocertificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
