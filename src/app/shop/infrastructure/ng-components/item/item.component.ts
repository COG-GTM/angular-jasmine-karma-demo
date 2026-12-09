import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { MatCard, MatCardHeader, MatCardTitle, MatCardContent } from '@angular/material/card';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';

@Component({
   selector: 'app-item',
   templateUrl: './item.component.html',
   styleUrls: ['./item.component.scss'],
   changeDetection: ChangeDetectionStrategy.Eager,
   imports: [MatCard, MatCardHeader, MatCardTitle, MatCardContent, MatIconButton, MatIcon]
})
export class ItemComponent {
   readonly name = input<string>();
   readonly description = input<string>();
   readonly price = input<string>();

   like() {
      console.info('like ' + this.name());
   }
}
