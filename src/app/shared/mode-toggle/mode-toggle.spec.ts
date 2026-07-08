import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModeToggleComponent } from './mode-toggle';

describe('ModeToggle', () => {
  let component: ModeToggleComponent;
  let fixture: ComponentFixture<ModeToggleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModeToggleComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ModeToggleComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
