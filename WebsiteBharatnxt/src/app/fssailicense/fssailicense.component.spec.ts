import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FssailicenseComponent } from './fssailicense.component';

describe('FssailicenseComponent', () => {
  let component: FssailicenseComponent;
  let fixture: ComponentFixture<FssailicenseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FssailicenseComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FssailicenseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
