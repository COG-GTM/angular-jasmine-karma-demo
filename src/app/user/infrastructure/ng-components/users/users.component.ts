import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { UsersServices } from '../../../application/UsersServices';
import { User } from '../../../domain/user.model';

@Component({
   selector: 'app-users',
   templateUrl: './users.component.html',
   styleUrls: ['./users.component.scss'],
   changeDetection: ChangeDetectionStrategy.Eager,
   imports: [MatButton]
})
export class UsersComponent {
   usersServices = inject(UsersServices);

   readonly users = signal<User[]>([]);

   getUsers() {
      console.info('getUsers');
      this.usersServices.getUsers().subscribe(users => this.users.set(users));
   }
}
