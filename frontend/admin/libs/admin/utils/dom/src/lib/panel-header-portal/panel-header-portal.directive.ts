import {
  DestroyRef,
  Directive,
  inject,
  OnInit,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import { PanelHeaderPortalService } from './panel-header-portal.service';
import { TemplatePortal } from '@angular/cdk/portal';

@Directive({
  selector: 'ng-template[appPanelHeaderPortal]',
})
export class PanelHeaderPortalDirective implements OnInit {
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly headerPortal = inject(PanelHeaderPortalService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly portal = new TemplatePortal(this.templateRef, this.viewContainerRef);

  constructor() {
    this.destroyRef.onDestroy(() => this.headerPortal.unregister(this.portal));
  }

  ngOnInit(): void {
    this.headerPortal.register(this.portal);
  }
}
