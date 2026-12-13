import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule
      ],
      declarations: [
        AppComponent
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'angular-jasmine-karma-demo'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('angular-jasmine-karma-demo');
  });

  // Test for rendering the title in the template
  it('should render title', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.sp-footer__demo')?.textContent).toContain('Build: angular-jasmine-karma-demo');
  });

  // Test for the S&P Global shell
  it('should render the S&P Global header and footer', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.sp-header__logo img')?.getAttribute('alt')).toBe('S&P Global');
    expect(compiled.querySelector('.sp-header__nav')?.textContent).toContain('Find Products');
    expect(compiled.querySelector('.sp-header__nav')?.textContent).toContain('Contact Us');
    expect(compiled.querySelector('.sp-footer')?.textContent).toContain('© 2026 S&P Global. Essential Intelligence.');
  });

  // Test for verifying router-outlet is present
  it('should have router-outlet', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('router-outlet')).toBeTruthy();
  });

  // Test for verifying the title can be changed
  it('should allow title to be changed', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    app.title = 'new-title';
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.sp-footer__demo')?.textContent).toContain('Build: new-title');
  });
});