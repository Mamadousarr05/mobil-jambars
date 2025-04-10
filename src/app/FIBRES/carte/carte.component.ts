import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-carte',
  templateUrl: './carte.component.html',
  styleUrls: ['./carte.component.scss'],
})
export class CarteComponent implements OnInit {
  isMapReady = false;

  constructor() { }

  ngOnInit() {
    // Simule un délai de chargement
    setTimeout(() => {
      this.isMapReady = true;
    }, 500);
  }
}
