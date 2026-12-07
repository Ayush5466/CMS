import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IeccodeComponent } from './ieccode.component';

describe('IeccodeComponent', () => {
  let component: IeccodeComponent;
  let fixture: ComponentFixture<IeccodeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IeccodeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IeccodeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
