import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { By } from '@angular/platform-browser';

import { UsersComponent } from './users.component';
import { User } from '../../../domain/user.model';

describe('UsersComponent: testing calling a service from a component.', () => {
   let component: UsersComponent;
   let fixture: ComponentFixture<UsersComponent>;

   beforeEach(async () => {
      await TestBed.configureTestingModule({
    imports: [UsersComponent],
    providers: [provideHttpClient(withInterceptorsFromDi())]
})
         .compileComponents();
   });

   beforeEach(() => {
      fixture = TestBed.createComponent(UsersComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
   });

   it('should create', () => {
      expect(component).toBeTruthy();
   });

   it('getUsers() should return a list of users', () => {
      // 1º Arrange: we doubled the service
      /* The array to be returned by the service.
      It mirrors the shape returned by jsonplaceholder /users (id + name).
       */
      const users = [{id: 1, name: 'Leanne Graham'}, {id: 2, name: 'Ervin Howell'}, {id: 3, name: 'Clementine Bauch'}];
      /* params:
      1 service to spy
      2 method to replace with the spy */
      spyOn(component.usersServices, 'getUsers').and.returnValue(of(users));
      
      // 2º act: call the service
      component.getUsers();

       //3º assert: we expect to receive the array of users
      expect(component.users()).toEqual(users);
   });

   it('getUsers() should handle empty user list', () => {
      const users: User[] = [];
      spyOn(component.usersServices, 'getUsers').and.returnValue(of(users));
      
      component.getUsers();
      expect(component.users()).toEqual(users);
   });

   it('getUsers() should log to console when called', () => {
      spyOn(console, 'info');
      const users = [{id: 1, name: 'Leanne Graham'}, {id: 2, name: 'Ervin Howell'}];
      spyOn(component.usersServices, 'getUsers').and.returnValue(of(users));
      
      component.getUsers();
      expect(console.info).toHaveBeenCalledWith('getUsers');
   });

   it('should render the Leaders heading', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.querySelector('h2')?.textContent).toContain('Leaders');
   });

   it('should have a Get Leaders button', () => {
      const button = fixture.debugElement.query(By.css('button')).nativeElement;
      expect(button).toBeTruthy();
      expect(button.textContent).toContain('Get Leaders');
   });

   it('should call getUsers when button is clicked', () => {
      spyOn(component, 'getUsers');
      const button = fixture.debugElement.query(By.css('button')).nativeElement;
      button.click();
      expect(component.getUsers).toHaveBeenCalledTimes(1);
   });

   it('should initialize with empty users array', () => {
      expect(component.users()).toEqual([]);
   });

   it('should render user list when users are loaded', () => {
      const users = [{id: 1, name: 'Leanne Graham'}, {id: 2, name: 'Ervin Howell'}];
      spyOn(component.usersServices, 'getUsers').and.returnValue(of(users));
      
      component.getUsers();
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('Leanne Graham');
      expect(compiled.textContent).toContain('Ervin Howell');
   });
});