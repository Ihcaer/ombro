import { NgTemplateOutlet } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvatarComponent } from '../avatar/avatar.component';
import { SkeletonModule } from 'primeng/skeleton';

@Component({
  selector: 'ombro-primitive-user-avatar-badge',
  imports: [NgTemplateOutlet, RouterLink, AvatarComponent, SkeletonModule],
  templateUrl: './user-avatar-badge.component.html',
  styleUrl: './user-avatar-badge.component.scss',
})
export class UserAvatarBadgeComponent {
  avatarUrl = input.required<string | null>();
  /**
   * The destination link for the router.
   *
   * Compatible with Angular's `routerLink` directive or `null` for loading purpose.
   * It can be provided as:
   * - A string path (e.g., `'/dashboard'` or `'./settings'`)
   * - An array of route segments and parameters (e.g., `['/users', userId, 'profile']`)
   * - `null` to toggle loading
   *
   * @example
   * // String usage
   * [profileLink]="'/home'"
   *
   * @example
   * // Array usage with parameters
   * [profileLink]="['/profile', userId]"
   */
  profileLink = input.required<string | null>();
  name = input<string | null>(null);
  onlyAvatar = input<boolean>(false);
}
