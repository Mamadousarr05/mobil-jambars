import { Component, OnInit } from '@angular/core';
import { StatistiquedashboardService } from '../services/statistiquedashboard.service';
import { Incident } from '../models/incident';

@Component({
  selector: 'app-incident',
  templateUrl: './incident.component.html',
  styleUrls: ['./incident.component.scss'],
})
export class IncidentComponent implements OnInit {
  isMapReady = false;
  loading = false;

  kpis: any = {};

  plaquesincidents: Incident[] = []; // toujours un tableau

  constructor(private carteService: StatistiquedashboardService) {}

  ngOnInit() {
    // Active la carte après un petit délai
    setTimeout(() => {
      this.isMapReady = true;
    }, 500);

    const lon = 14.4974;
    const lat = -14.4524;
    this.loadPlaquesIncident(lat, lon);
    this.kpiIncident();
  }

   kpiIncident() {
    this.carteService.getAllKpiIncident().subscribe({
      next: (res: any) => {
        this.kpis = res;
        console.log('Données KPI Incident reçues:', res);
      },
      error: (err:any) => {
        console.error('Erreur lors de la récupération des KPI Incident:', err);
      },
    });
  }



  get incidentsNonResolus() {
    return this.plaquesincidents.filter(
      (i) => i.etat_incident === 'non resolue'
    );
  }

  get incidentsResolus() {
    return this.plaquesincidents.filter(
      (i) => i.etat_incident === 'resolue'
    );
  }

  loadPlaquesIncident(lon: number, lat: number): void {
    this.loading = true;

    this.carteService.getPlaquesIncidents(lat, lon).subscribe({
      next: (plaques: Incident[] | null) => {
        console.log('Plaques reçues:', plaques);
        this.plaquesincidents = plaques ?? [];

        const validPlaques = this.plaquesincidents.filter(
          (plaque) =>
            plaque.carte?.location?.lon != null &&
            plaque.carte?.location?.lat != null &&
            !isNaN(plaque.carte.location.lon) &&
            !isNaN(plaque.carte.location.lat)
        );

        console.log('Plaques valides:', validPlaques);

        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur lors de la récupération des plaques:', err);
        this.plaquesincidents = []; 
        this.loading = false;
      },
    });
  }
}
