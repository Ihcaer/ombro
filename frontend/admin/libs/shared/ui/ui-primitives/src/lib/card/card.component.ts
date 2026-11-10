import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { Component, contentChild, input, TemplateRef } from '@angular/core';

@Component({
  selector: 'ombro-primitive-card',
  imports: [NgTemplateOutlet, CommonModule],
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss',
  host: { '[class.show-before]': 'highlight()' },
})
export class CardComponent {
  highlight = input<boolean>(false);

  header = contentChild<TemplateRef<unknown>>('header');
  footer = contentChild<TemplateRef<unknown>>('footer');
}
