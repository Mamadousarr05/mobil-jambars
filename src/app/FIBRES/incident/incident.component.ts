import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-incident',
  templateUrl: './incident.component.html',
  styleUrls: ['./incident.component.scss'],
})
export class IncidentComponent  implements OnInit {
  isMapReady = false;

  constructor() { }

  ngOnInit() {
    setTimeout(() => {
      this.isMapReady = true;
    }, 500);
  }

}
