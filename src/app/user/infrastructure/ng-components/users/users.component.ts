import { Component, OnInit, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { EMPTY, Subject } from 'rxjs';
import { catchError, mergeMap } from 'rxjs/operators';
import { UsersServices } from '../../../application/UsersServices';
import { MatButton } from '@angular/material/button';

@Component({
    selector: 'app-users',
    templateUrl: './users.component.html',
    styleUrls: ['./users.component.scss'],
    imports: [NgFor, NgIf, MatButton]
})
export class UsersComponent implements OnInit {
   usersServices = inject(UsersServices);

   private readonly loadUsers$ = new Subject<void>();

   readonly users = toSignal<any, any[]>(
      this.loadUsers$.pipe(
         mergeMap(() => this.usersServices.getUsers().pipe(
            catchError(error => { console.error(error); return EMPTY; })
         ))
      ),
      { initialValue: [] }
   );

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

   ngOnInit(): void {
   }

   getUsers() {
      console.info('getUsers');
      this.loadUsers$.next();
   }
}
