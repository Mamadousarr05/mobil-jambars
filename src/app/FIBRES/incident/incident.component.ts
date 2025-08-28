import { Component, OnInit } from '@angular/core';
import { StatistiquedashboardService } from '../services/statistiquedashboard.service';
import { Incident } from '../models/incident';

@Component({
  selector: 'app-incident',
  templateUrl: './incident.component.html',
  styleUrls: ['./incident.component.scss'],
})
export class IncidentComponent  implements OnInit {
  isMapReady = false;

  plaquesincidents: Incident[] = [];

  constructor(
      private carteService: StatistiquedashboardService
    ) {}

    loading: boolean = false;

    ngOnInit() {
      setTimeout(() => {
        this.isMapReady = true;
      }, 500);

      const lon = 14.4974; 
      const lat = -14.4524;
      this.loadPlaquesIncident(lat, lon);
    }

    get incidentsNonResolus() {
      return this.plaquesincidents.filter(i => i.etat_incident === 'non resolue');
    }

   get incidentsResolus() {
      return this.plaquesincidents.filter(i => i.etat_incident === 'resolue');
    }


       
      pboResolus: number = 42;  // À remplacer par votre valeur réelle
      pboNonResolus: number = 18;  // À remplacer par votre valeur réelle
      totalPbo: number = this.pboResolus + this.pboNonResolus;


      loadPlaquesIncident(lon: number, lat: number): void {
        this.loading = true;
        this.carteService.getPlaquesIncidents(lat, lon).subscribe(
          (plaques: Incident[]) => {
            this.plaquesincidents = plaques;
            this.loading = false;
           // console.log('Plaques  reçues:', plaques);


            const validPlaques = plaques.filter(plaque => 
              plaque.carte?.location?.lon && 
              plaque.carte?.location?.lat &&
              !isNaN(plaque.carte.location.lon) && 
              !isNaN(plaque.carte.location.lat)
            );

            
          },
          (error) => {
            console.error('Erreur lors de la récupération des plaques:', error);
            this.loading = false;
          }
        );
      }

}
