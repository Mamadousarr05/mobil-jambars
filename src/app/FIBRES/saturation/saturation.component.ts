import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-saturation',
  templateUrl: './saturation.component.html',
  styleUrls: ['./saturation.component.scss'],
})
export class SaturationComponent  implements OnInit {

  isMapReady = false;
  loading = false;


  constructor() { }


    ngOnInit() {
     
        setTimeout(() => {
          this.isMapReady = true;
        }, 500);
      }

}
