import { Component, OnInit } from '@angular/core';
import {NavbarService} from "../../services/navbar.service";
import {Router} from "@angular/router";
import { ChatModule } from "../../shared/chat/chat.module";
import { ChatComponent } from "../../shared/chat/chat/chat.component";

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
 
  styleUrls: ['./home.page.scss'],
})

export class HomePage implements OnInit {
  showLoadingScreen: boolean = true;
  constructor(private navBarService:NavbarService,private router: Router) { }

   ngOnInit() {
    }
    descriptions = [
      { app: 'BYOS', description: 'Build Your Own Site' },
      { app: 'QOS Universe', description: 'Suivi Qos et plaintes réseau' },
      { app: 'SONIS', description: 'Network Inventory' },
      { app: 'NUR', description: 'Indisponibilités réseaux' },
      { app: 'SITE', description: 'Maintenance Préventive Site' },
    ];
  
    currentDescription: string = this.descriptions[0].description;
  
    // Méthode appelée lors du défilement
    onScroll(event: any) {
      const scrollPosition = event.target.scrollLeft;
      const cardWidth = 240 + 16; // Largeur de la carte + espace
      const index = Math.round(scrollPosition / cardWidth);
  
      // Mise à jour de la description
      if (index >= 0 && index < this.descriptions.length) {
        this.currentDescription = this.descriptions[index].description;
      }
    }
  
    // Méthode pour sélectionner une application
   
  
  selectApplication(appName: string) {
    this.navBarService.setApp(appName);
    
      switch (appName) {
        case "fibre":
          this.router.navigate([`/fibres/home`]);  
          break;
        case "site":
          this.router.navigate([`/mp-sites/home`]);  
          break;
        case "qos-universe":
          this.router.navigate([`/qos-universe/plaintes`]);  
          break;
        case "nur":
          this.router.navigate([`/nur/dashboard`]);  
          break;
        case "byos":
          this.router.navigate([`/welcome`]);  
          break;

         
      
        default:
          this.router.navigate([`/welcome`]);
          break;
      }
    }
    

   // this.router.navigate([`/${appName.toLowerCase()}`]); // Redirection selon l'application choisie
  
}
