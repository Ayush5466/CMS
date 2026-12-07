import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NsicregistrationComponent } from './nsicregistration.component';

describe('NsicregistrationComponent', () => {
  let component: NsicregistrationComponent;
  let fixture: ComponentFixture<NsicregistrationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NsicregistrationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NsicregistrationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
