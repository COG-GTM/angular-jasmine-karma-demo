import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { routes } from './app.routes';
import { ItemsComponent } from './shop/infrastructure/ng-components/items/items.component';
import { UsersComponent } from './user/infrastructure/ng-components/users/users.component';

describe('App routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(withXhr()), provideHttpClientTesting()]
    });
  });

  it('should redirect the empty path to /shop and lazy-load ItemsComponent', async () => {
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/', ItemsComponent);
    expect(TestBed.inject(Router).url).toBe('/shop');
    expect(component).toBeInstanceOf(ItemsComponent);
  });

  it('should lazy-load UsersComponent on /users', async () => {
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/users', UsersComponent);
    expect(component).toBeInstanceOf(UsersComponent);
  });
});
