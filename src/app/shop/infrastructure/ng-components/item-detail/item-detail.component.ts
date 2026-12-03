import { Component, input } from '@angular/core';
import { Item } from '../../../domain/item.model';

@Component({
    selector: 'app-item-detail',
    templateUrl: './item-detail.component.html',
    styleUrls: ['./item-detail.component.scss']
})
export class ItemDetailComponent {

   readonly item = input.required<Item>();

}
