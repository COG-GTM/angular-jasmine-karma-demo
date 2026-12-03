import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { User } from '../domain/user.model';

@Injectable({
    providedIn: 'root'
})

export class UsersServices {
   private httpClient = inject(HttpClient);

   private url = "https://jsonplaceholder.typicode.com/users";

   getUsers() {
      return this.httpClient.get<User[]>(this.url);
   }

}
