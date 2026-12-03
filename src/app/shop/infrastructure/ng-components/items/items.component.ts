import { Component, OnInit } from '@angular/core';
import { Item } from '../../../domain/item.model';
import { NgFor } from '@angular/common';
import { ItemComponent } from '../item/item.component';

@Component({
    selector: 'app-items',
    templateUrl: './items.component.html',
    styleUrls: ['./items.component.scss'],
    imports: [NgFor, ItemComponent]
})
export class ItemsComponent implements OnInit {
  items: Item[] = [
    { name: 'Capital IQ Pro', description: 'Market Intelligence', price: '24000' },
    { name: 'RatingsDirect', description: 'Ratings', price: '18500' },
    { name: 'S&P 500 Index Data', description: 'Dow Jones Indices', price: '9900' },
    { name: 'Platts Dated Brent', description: 'Commodity Insights', price: '32000' },
    { name: 'ESG Scores', description: 'Market Intelligence', price: '4500' }
  ];

  sortBy: string = 'name';
  sortOrder: 'asc' | 'desc' = 'asc';

  constructor() { }

  ngOnInit(): void {
  }

  sortItems(field: string): void {
    if (this.sortBy === field) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = field;
      this.sortOrder = 'asc';
    }
    this.applySort();
  }

  private applySort(): void {
    this.items.sort((a, b) => {
      let comparison = 0;
      const aValue = a[this.sortBy as keyof Item];
      const bValue = b[this.sortBy as keyof Item];

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        comparison = aValue.localeCompare(bValue);
      } else {
        comparison = aValue > bValue ? 1 : -1;
      }

      return this.sortOrder === 'asc' ? comparison : -comparison;
    });
  }

}
