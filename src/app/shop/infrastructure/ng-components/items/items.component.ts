import { Component, signal } from '@angular/core';
import { Item } from '../../../domain/item.model';
import { ItemComponent } from '../item/item.component';

@Component({
    selector: 'app-items',
    templateUrl: './items.component.html',
    styleUrls: ['./items.component.scss'],
    imports: [ItemComponent]
})
export class ItemsComponent {
  readonly items = signal<Item[]>([
    { name: 'Capital IQ Pro', description: 'Market Intelligence', price: '24000' },
    { name: 'RatingsDirect', description: 'Ratings', price: '18500' },
    { name: 'S&P 500 Index Data', description: 'Dow Jones Indices', price: '9900' },
    { name: 'Platts Dated Brent', description: 'Commodity Insights', price: '32000' },
    { name: 'ESG Scores', description: 'Market Intelligence', price: '4500' }
  ]);

  readonly sortBy = signal('name');
  readonly sortOrder = signal<'asc' | 'desc'>('asc');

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
    const field = this.sortBy() as keyof Item;
    const order = this.sortOrder();
    this.items.update(items => [...items].sort((a, b) => {
      let comparison = 0;
      const aValue = a[field];
      const bValue = b[field];

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        comparison = aValue.localeCompare(bValue);
      } else {
        comparison = aValue > bValue ? 1 : -1;
      }

      return order === 'asc' ? comparison : -comparison;
    }));
  }

}
