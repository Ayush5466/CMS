import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Section8ngoComponent } from './section8ngo.component';

describe('Section8ngoComponent', () => {
  let component: Section8ngoComponent;
  let fixture: ComponentFixture<Section8ngoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Section8ngoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Section8ngoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
