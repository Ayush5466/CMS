import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OnepersoncompanyComponent } from './onepersoncompany.component';

describe('OnepersoncompanyComponent', () => {
  let component: OnepersoncompanyComponent;
  let fixture: ComponentFixture<OnepersoncompanyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OnepersoncompanyComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OnepersoncompanyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
