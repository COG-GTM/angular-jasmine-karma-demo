import { Component, OnInit, computed, signal } from '@angular/core';
import { NgFor } from '@angular/common';
import { Item } from '../../../domain/item.model';
import { ItemComponent } from '../item/item.component';

@Component({
    selector: 'app-items',
    templateUrl: './items.component.html',
    styleUrls: ['./items.component.scss'],
    imports: [NgFor, ItemComponent]
})
export class ItemsComponent implements OnInit {
  readonly items = signal<Item[]>([
    { name: 'Capital IQ Pro', description: 'Market Intelligence', price: '24000' },
    { name: 'RatingsDirect', description: 'Ratings', price: '18500' },
    { name: 'S&P 500 Index Data', description: 'Dow Jones Indices', price: '9900' },
    { name: 'Platts Dated Brent', description: 'Commodity Insights', price: '32000' },
    { name: 'ESG Scores', description: 'Sustainable1', price: '4500' }
  ]);

  readonly sortBy = signal('name');
  readonly sortOrder = signal<'asc' | 'desc'>('asc');
  readonly sortArrow = computed(() => this.sortOrder() === 'asc' ? '↑' : '↓');

  constructor() { }

  ngOnInit(): void {
  }

  sortItems(field: string): void {
    if (this.sortBy() === field) {
      this.sortOrder.update(order => order === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortBy.set(field);
      this.sortOrder.set('asc');
    }
    this.applySort();
  }

  private applySort(): void {
    const sortBy = this.sortBy() as keyof Item;
    const sortOrder = this.sortOrder();
    this.items.update(items => [...items].sort((a, b) => {
      let comparison = 0;
      const aValue = a[sortBy];
      const bValue = b[sortBy];

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        comparison = aValue.localeCompare(bValue);
      } else {
        comparison = aValue > bValue ? 1 : -1;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    }));
  }

}
