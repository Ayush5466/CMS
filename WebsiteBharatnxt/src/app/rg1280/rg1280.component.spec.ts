import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Rg1280Component } from './rg1280.component';

describe('Rg1280Component', () => {
  let component: Rg1280Component;
  let fixture: ComponentFixture<Rg1280Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Rg1280Component]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Rg1280Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
