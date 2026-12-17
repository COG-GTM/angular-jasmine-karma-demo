import { Component, OnInit } from '@angular/core';
import { UsersServices } from '../../application/UsersServices';

interface User {
   name: string;
}

@Component({
   selector: 'app-users',
   templateUrl: './users.component.html',
   styleUrls: ['./users.component.scss']
})
export class UsersComponent implements OnInit {

   users: User[] = [];

   constructor(public usersServices: UsersServices) { }

   ngOnInit(): void {
   }

   getUsers() {
      console.info('getUsers');
      this.usersServices.getUsers().subscribe(users => {this.users = users as User[]});
   }
}
