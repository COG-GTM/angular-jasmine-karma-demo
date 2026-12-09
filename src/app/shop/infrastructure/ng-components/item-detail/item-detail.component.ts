import { Component, OnInit, Input, ChangeDetectionStrategy } from '@angular/core';
import { Item } from '../../../domain/item.model';

@Component({
    selector: 'app-item-detail',
    templateUrl: './item-detail.component.html',
    styleUrls: ['./item-detail.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ItemDetailComponent implements OnInit {

   @Input() item: Item;

   constructor() { }

   ngOnInit(): void {
   }

}
