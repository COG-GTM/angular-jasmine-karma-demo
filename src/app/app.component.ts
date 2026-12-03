import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatIcon } from '@angular/material/icon';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    imports: [RouterLink, MatIcon, RouterLinkActive, RouterOutlet]
})
export class AppComponent {
  title = 'angular-jasmine-karma-demo';
}
