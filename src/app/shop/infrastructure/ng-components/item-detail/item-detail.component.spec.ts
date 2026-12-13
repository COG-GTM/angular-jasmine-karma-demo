import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Item } from 'src/app/shop/domain/item.model';
import { ItemDetailComponent } from './item-detail.component';

describe('ItemDetailComponent: testing @Input from parent', () => {
   let component: ItemDetailComponent;
   let fixture: ComponentFixture<ItemDetailComponent>;
   let itemInput: Item;

   beforeEach(async () => {
      await TestBed.configureTestingModule({
    imports: [ItemDetailComponent]
})
         .compileComponents();
   });

   beforeEach(() => {
      fixture = TestBed.createComponent(ItemDetailComponent);
      component = fixture.componentInstance;

      // pretend that it was wired to something that supplied an Item
      itemInput = { 'name': 'Capital IQ Pro', 'description': 'Market Intelligence', 'price': '24000' };
      fixture.componentRef.setInput('item', itemInput);

      // trigger initial data binding
      fixture.detectChanges();
   });

   it('should create', () => {
      expect(component).toBeTruthy();
   });

   it('should get the name param value from @Input', () => {
      expect(component.item()!.name).toContain(itemInput.name);
   });

   it('should get the description param value from @Input', () => {
      expect(component.item()!.description).toContain(itemInput.description);
   });

   it('should get the price param value from @Input', () => {
      expect(component.item()!.price).toContain(itemInput.price);
   });

   it('should handle null item input', () => {
      fixture.componentRef.setInput('item', null);
      fixture.detectChanges();
      expect(component.item()).toBeNull();
   });

   it('should handle undefined item input', () => {
      fixture.componentRef.setInput('item', undefined);
      fixture.detectChanges();
      expect(component.item()).toBeUndefined();
   });

   it('should accept item with different values', () => {
      const newItem = { 'name': 'Platts Dated Brent', 'description': 'Commodity Insights', 'price': '32000' };
      fixture.componentRef.setInput('item', newItem);
      fixture.detectChanges();
      expect(component.item()!.name).toEqual('Platts Dated Brent');
      expect(component.item()!.description).toEqual('Commodity Insights');
      expect(component.item()!.price).toEqual('32000');
   });

   it('should render the product details label', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('Product details');
   });
});