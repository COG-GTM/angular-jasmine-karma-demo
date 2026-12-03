import { Component, OnInit } from '@angular/core';
import { UsersServices } from '../../../application/UsersServices';
import { MatButton } from '@angular/material/button';
import { NgFor, NgIf } from '@angular/common';

@Component({
    selector: 'app-users',
    templateUrl: './users.component.html',
    styleUrls: ['./users.component.scss'],
    imports: [MatButton, NgFor, NgIf]
})
export class UsersComponent implements OnInit {

   users:any = [];

   readonly roles = [
      { title: 'Head of Credit Research', division: 'S&P Global Ratings' },
      { title: 'Chief Economist', division: 'S&P Global Market Intelligence' },
      { title: 'Head of Index Governance', division: 'S&P Dow Jones Indices' },
      { title: 'Global Head of Oil Pricing, Platts', division: 'S&P Global Energy' },
      { title: 'Head of ESG Research', division: 'S&P Global Sustainable1' },
      { title: 'Head of Automotive Forecasting', division: 'S&P Global Mobility' },
      { title: 'Head of Capital IQ Pro', division: 'S&P Global Market Intelligence' },
      { title: 'Lead Analyst, Sovereign Ratings', division: 'S&P Global Ratings' },
      { title: 'Head of Big Picture Research', division: 'S&P Global Market Intelligence' },
      { title: 'Chief Index Strategist', division: 'S&P Dow Jones Indices' },
   ];

   constructor(public usersServices: UsersServices) { }

   ngOnInit(): void {
   }

   getUsers() {
      console.info('getUsers');
      this.usersServices.getUsers().subscribe(users => {this.users = users});
   }
}
