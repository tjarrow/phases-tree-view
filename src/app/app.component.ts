import { Component } from '@angular/core';
import data from './fixtures/data.json';
import { PhaseCollection } from './models/phase.model';

@Component({
  standalone: false,
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  data = data as PhaseCollection;
}
