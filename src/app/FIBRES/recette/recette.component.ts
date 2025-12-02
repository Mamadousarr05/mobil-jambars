import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-recette',
  templateUrl: './recette.component.html',
  styleUrls: ['./recette.component.scss'],
})
export class RecetteComponent  implements OnInit {

   isMapReady = false;

  constructor() { }

  ngOnInit() {
    setTimeout(() => {
      this.isMapReady = true;
    }, 500);
  }

}
