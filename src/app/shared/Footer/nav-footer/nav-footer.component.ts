import { Component, Injectable, Input, OnInit } from '@angular/core';


@Component({
  selector: 'app-nav-footer',
  templateUrl: './nav-footer.component.html',
  styleUrls: ['./nav-footer.component.scss'],
  standalone: false
})
export class NavFooterComponent  implements OnInit {
  @Input() navMenu: any [] = [];
  constructor() { }

  ngOnInit() {
    setTimeout(() => {
      console.log('Nav Menu ready:', this.navMenu);
    }, 100);
  }
  

 /*  navigateAndReload(route: string) {
    window.location.href = route;  
    
  } */

}
