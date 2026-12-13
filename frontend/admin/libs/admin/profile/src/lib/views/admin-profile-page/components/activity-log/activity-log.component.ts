import { Component, input } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { ActivityLogBaseComponent, ActivityLogs, AdminsInfo } from '@ombro/admin/widgets/common';
import { CardComponent } from '@ombro/shared/ui/ui-primitives';

@Component({
  selector: 'profile-page-activity-log',
  imports: [ActivityLogBaseComponent, CardComponent, TranslocoDirective],
  providers: [provideTranslocoScope({ scope: 'panel/profile', alias: 'profile' })],
  templateUrl: './activity-log.component.html',
  styleUrl: './activity-log.component.scss',
})
export class ActivityLogComponent {
  logs = input.required<ActivityLogs>();
  adminsInfo = input<AdminsInfo>();
  titleId = input<string>();
}
