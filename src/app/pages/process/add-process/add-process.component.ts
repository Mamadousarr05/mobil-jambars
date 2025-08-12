import { Component, OnInit } from '@angular/core';
import { Equipe } from 'src/app/_models/equipe';
import { Process } from 'src/app/_models/process';
import { Site } from 'src/app/_models/site';
import { ProcessService } from 'src/app/services/process.service';
import { SiteService } from 'src/app/services/site.service';

 interface AutoCompleteCompleteEvent {
  originalEvent: Event;
  query: string;
}

@Component({
  selector: 'app-add-process',
  templateUrl: './add-process.component.html',
  styleUrls: ['./add-process.component.scss'],
})
export class AddProcessComponent  implements OnInit {

  filteredSites: Site[] = [];

  selectedSite: any = null;

  operations: Process[] = [];

  event: any = null;

  equipes : Equipe[] = [];

  constructor(private operationService:ProcessService, private siteService:SiteService) { }

  ngOnInit() {
    this.getOperations();
    this.getEquipes();
  }

  getOperations(): void {
    this.operationService.getTypeOperation().subscribe(
      (res: any) => {
        this.operations = res.data;
        console.log('Operations récupérées :', this.operations);
      },
      error => {
        console.error('Erreur lors de la récupération des Opérations :', error);
      }
    );
  }

  getEquipes(): void {
    this.operationService.getEquipe().subscribe(
      (res: any) => {
        this.equipes = res.data;
        console.log('Equipes récupérées :', this.operations);
      },
      error => {
        console.error('Erreur lors de la récupération des Equipes :', error);
      }
    );
  }

  filterSiteAuto(event: Event): void {
  const input = event.target as HTMLInputElement;
  const query = input.value;
  
  if (query && query.length >= 3) {
    this.siteService.autocomplete(query).subscribe({
      next: (apiResponse: any) => {
        this.filteredSites = Array.isArray(apiResponse.data) ? apiResponse.data : [];
      },
      error: (error) => console.error('Erreur lors du filtrage des sites', error),
    });
  } else {
    this.filteredSites = [];
  }
}

selectSite(site: any): void {
  this.selectedSite = site;
  this.filteredSites = [];

  const input = document.getElementById('site') as HTMLInputElement;
  if (input) {
    input.value = site.nomSite; 
  }
  
  console.log('Site sélectionné:', site);
}

}
