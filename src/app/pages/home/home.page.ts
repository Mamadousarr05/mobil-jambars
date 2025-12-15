import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { Component, OnInit } from '@angular/core';
import {NavbarService} from "../../services/navbar.service";
import {Router} from "@angular/router";
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})

export class HomePage implements OnInit {
  showLoadingScreen: boolean = true;
  currentUser:any
  constructor(private navBarService:NavbarService,private router: Router ,private authService:AuthenticationService) { }
  publicApps = ['FIBRE', 'NUR','QOS UNIVERSE', 'SITE'];
   ngOnInit() {
    this.getCurrentUser()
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
   
    hasAccess(appName: string): boolean {

    if (this.isFibrePrestataire()) {
      return appName.toUpperCase().trim() === 'FIBRE';
    }
  
    // Normalise le nom de l'application (majuscules + suppression des espaces)
    const normalizedApp = appName.toUpperCase().trim();

    // Récupère les applications associées à l'utilisateur actuel (ou un tableau vide par défaut)
    const userApps = this.currentUser?.applications || [];

    // Vérifie si l'application est publique (accessible à tous)
    const isPublic = this.publicApps.includes(normalizedApp);

    // Vérifie si l'application figure dans la liste des applications de l'utilisateur
    const hasUserAccess = userApps.some((app: any) =>
      app.name?.toUpperCase().trim() === normalizedApp
    );

    return isPublic || hasUserAccess;
    

    // TODO: Supprimer ce retour forcé lorsque la logique d'accès sera réactivée
    return true;
}
    
    
    appCards = [
      { key: 'BYOS', title: 'BYOS', description: 'Déploiement Radio', icon: 'build-outline', gradient: 'linear-gradient(to bottom right, #38b2ac, #319795)' },
      { key: 'QOS UNIVERSE', title: 'QOS Universe', description: 'Suivi Qos et plaintes réseau', icon: 'sunny-outline', gradient: 'linear-gradient(to bottom right, #f6ad55, #ed8936)' },
      { key: 'FIBRE', title: 'Fibre', description: 'Dashboard Fibre', icon: 'color-wand-outline', gradient: 'linear-gradient(to bottom right, #9f7aea, #805ad5)'},
      { key: 'NUR', title: 'NUR', description: 'Indisponibilités réseaux', icon: 'cash-outline', gradient: 'linear-gradient(to bottom right, #f97316, #ea580c)' },
      { key: 'QoS Ambassadors', title: 'QoS Ambassadors', description: 'Tests de débit', icon: 'wifi-outline', gradient: 'linear-gradient(to bottom right, #fb7185, #f43f5e)' },
      { key: 'EDF', title: 'EDF', description: 'Ecole de la fibre', icon: 'ribbon-outline', gradient: 'linear-gradient(to bottom right, #facc15, #eab308)' },
     // { key: 'SITE', title: 'Maintenance Préventive', description: 'Sites Stratégiques', icon: 'location-outline', gradient: 'linear-gradient(to bottom right, #4ade80, #3b82f6)' },

    ];
    
    getCurrentUser() {
      this.currentUser = this.authService.getUser();
      console.log('current user',this.currentUser);
      
    }
    // Méthode pour sélectionner une application
   
  
    selectApplication(appName: string) {
      this.navBarService.setApp(appName);
    
      const normalized = appName.trim().toUpperCase();
    
      switch (normalized) {
        case 'FIBRE':
          this.router.navigate(['/fibres/home']);
          break;
        case "SITE":
          this.router.navigate([`/process`]);  
          break;
        case "QOS UNIVERSE":
          this.router.navigate([`/qos-universe/plaintes`]);  
          break;
        case 'NUR':
          this.router.navigate(['/nur/dashboard']);
          break;
        case 'BYOS':
          this.router.navigate(['/welcome']);
          break;
        case 'QOS AMBASSADORS':
          this.router.navigate(['/ambassadors']);
          break;
        case 'EDF':
          this.router.navigate(['/edf']);
          break;
        default:
          this.router.navigate(['/welcome']);
          break;
      }
    }
    

    isFibrePrestataire(): boolean {
      const result = this.authService.isFibrePrestataire();
      return result;
    }
    
    

   // this.router.navigate([`/${appName.toLowerCase()}`]); // Redirection selon l'application choisie
  
}
