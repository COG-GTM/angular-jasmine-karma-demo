import { Component, OnInit } from '@angular/core';
import { UsersServices } from '../../../application/UsersServices';

@Component({
    selector: 'app-users',
    templateUrl: './users.component.html',
    styleUrls: ['./users.component.scss'],
    standalone: false
})
export class UsersComponent implements OnInit {

   users:any = [];

   constructor(public usersServices: UsersServices) { }

   ngOnInit(): void {
   }

   getUsers() {
      console.info('getUsers');
      this.usersServices.getUsers().subscribe((users: any) => {this.users = users});
   }
}
