import { Injectable, signal } from '@angular/core';
import { TemplatePortal } from '@angular/cdk/portal';

@Injectable()
export class PanelHeaderPortalService {
  readonly portal = signal<TemplatePortal | null>(null);

  register(portal: TemplatePortal): void {
    this.portal.set(portal);
  }

  unregister(portal: TemplatePortal): void {
    if (this.portal() === portal) this.portal.set(null);
  }
}
