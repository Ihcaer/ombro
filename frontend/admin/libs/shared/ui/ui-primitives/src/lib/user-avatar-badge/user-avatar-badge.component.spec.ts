import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserAvatarBadgeComponent } from './user-avatar-badge.component';

describe('AdminUserBadgeComponent', () => {
  let component: UserAvatarBadgeComponent;
  let fixture: ComponentFixture<UserAvatarBadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserAvatarBadgeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UserAvatarBadgeComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('avatarUrl', null);
    fixture.componentRef.setInput('profileLink', null);

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
