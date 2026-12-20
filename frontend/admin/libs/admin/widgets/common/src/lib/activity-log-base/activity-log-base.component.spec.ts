import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivityLogBaseComponent } from './activity-log-base.component';

describe('ActivityLogBaseComponent', () => {
  let component: ActivityLogBaseComponent;
  let fixture: ComponentFixture<ActivityLogBaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActivityLogBaseComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ActivityLogBaseComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
