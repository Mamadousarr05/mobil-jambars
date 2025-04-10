import { Component, OnInit } from '@angular/core';
import { FibreDataService } from '../services/fibre-data.service';
import { GlobalFioo } from '../models/globalFioo';
import { PlaqueRetard } from '../models/plaqueRetard';
import { PlaqueNonDeployee } from '../models/plaqueNonDeployee';
import { PlaqueOuvertes } from '../models/plaqueOuvertes';

@Component({
  selector: 'app-data',
  templateUrl: './data.component.html',
  styleUrls: ['./data.component.scss'],
})
export class DataComponent  implements OnInit {

   globals: GlobalFioo[] = [];
   plaqueretards: PlaqueRetard[] = [];
   plaquenondeployes: PlaqueNonDeployee[] = [];
   plaqueouvertes: PlaqueOuvertes[] = [];
   navMenu: any [] = [
    {
      title: 'Accueil',
      icon: 'home-outline',
      route: '/home'
    },{
    title: 'Dashboard',
    icon: 'stats-chart-outline',
    route: '/fibre/home'
  },
  {
    title: 'Plaques',
    icon: 'grid-outline',
    route: '/fibre/data'
  },
  {
    title: 'Carte',
    icon: 'map-outline',
    route: '/fibre/carte'
  }
  
  
  ];
  
  
  

  constructor(private fibreService:FibreDataService) { }

  ngOnInit() {
    this.getGlobalFioo();
    this.getPlaquedeployee();
    this.getPlaqueNonDeployee();
    this.getplaqueOuvertes();
  }


  getGlobalFioo(): void {
    this.fibreService.getGlobalFIOO().subscribe(
      (res: any) => {
        this.globals = res;
        //console.log(this.statistiquenro);
        }, (error) => {
        console.error('Erreur lors de la récupération des statistiques ', error);
        }
      );
  }

  getPlaquedeployee(): void {
    this.fibreService.getPlaqueRetard().subscribe(
      (res: any) => {
        this.plaqueretards = res;
        //console.log(this.statistiquenro);
        }, (error) => {
        console.error('Erreur lors de la récupération des statistiques ', error);
        }
      );
  }

  getPlaqueNonDeployee(): void {
    this.fibreService.getPlaqueNonDeployees().subscribe(
      (res: any) => {
        this.plaquenondeployes = res;
        //console.log(this.statistiquenro);
        }, (error) => {
        console.error('Erreur lors de la récupération des statistiques ', error);
        }
      );
  }

  getplaqueOuvertes(): void {
    this.fibreService.getPlaqueOuvertes().subscribe(
      (res: any) => {
        this.plaqueouvertes = res;
        //console.log(this.statistiquenro);
        }, (error) => {
        console.error('Erreur lors de la récupération des statistiques ', error);
        }
      );
  }

}
