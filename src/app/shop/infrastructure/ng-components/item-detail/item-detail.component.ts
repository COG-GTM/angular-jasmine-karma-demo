import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { Item } from '../../../domain/item.model';

@Component({
   selector: 'app-item-detail',
   templateUrl: './item-detail.component.html',
   styleUrls: ['./item-detail.component.scss'],
   changeDetection: ChangeDetectionStrategy.Eager
})
export class ItemDetailComponent {
   readonly item = input<Item | null>();
}
