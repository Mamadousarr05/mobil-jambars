import { Component, OnInit } from '@angular/core';
import { NAV_MENU_FIBRE } from 'src/app/constantes/cons';

@Component({
  selector: 'app-carte',
  templateUrl: './carte.component.html',
  styleUrls: ['./carte.component.scss'],
})
export class CarteComponent implements OnInit {
  isMapReady = false;
  navMenu: any [] = NAV_MENU_FIBRE

  constructor() { }

  ngOnInit() {
    // Simule un délai de chargement
    setTimeout(() => {
      this.isMapReady = true;
    }, 500);
  }
}
