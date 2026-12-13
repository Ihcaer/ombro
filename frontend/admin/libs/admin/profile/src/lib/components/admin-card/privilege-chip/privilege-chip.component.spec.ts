import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PrivilegeChipComponent } from './privilege-chip.component';

describe('PrivilegeChipComponent', () => {
  let component: PrivilegeChipComponent;
  let fixture: ComponentFixture<PrivilegeChipComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PrivilegeChipComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PrivilegeChipComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
