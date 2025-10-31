import { Component, OnInit } from '@angular/core';
import { FibreDataService } from '../services/fibre-data.service';
import { GlobalFioo } from '../models/globalFioo';
import { PlaqueRetard } from '../models/plaqueRetard';
import { PlaqueNonDeployee } from '../models/plaqueNonDeployee';
import { PlaqueOuvertes } from '../models/plaqueOuvertes';
import { ActivatedRoute } from '@angular/router';
import { Densification } from '../models/densif';
import { PlaqueSaturee } from '../models/plaqueSaturee';
import { DemandeFibre } from '../models/demandeFibre';
declare var bootstrap: any;

@Component({
  selector: 'app-fibredatatable',
  templateUrl: './fibredatatable.component.html',
  styleUrls: ['./fibredatatable.component.scss'],
})
export class FibredatatableComponent implements OnInit {
  // Données brutes
  globalFioos: GlobalFioo[] = [];
  plaqueRetards: PlaqueRetard[] = [];
  plaqueNonDeployees: PlaqueNonDeployee[] = [];
  plaqueOuvertes: PlaqueOuvertes[] = [];
  plaqueDensifiees: Densification[] = [];
  plaqueEnTravauxDensifs: Densification[] = [];
  plaqueEnDesignDensifs: Densification[] = [];
  plaqueSaturee: PlaqueSaturee[] = [];
  demandes: DemandeFibre[] = [];

  // Données filtrées
  filteredFIOO: GlobalFioo[] = [];
  filteredRetard: PlaqueRetard[] = [];
  filteredNonDeployee: PlaqueNonDeployee[] = [];
  filteredOuvertes: PlaqueOuvertes[] = [];
  filteredDensifiees: Densification[] = [];
  filteredTravauxDensif: Densification[] = [];
  filteredDesignDensif: Densification[] = [];
  filteredPlaqueSaturee: PlaqueSaturee[] = [];
  filteredDemandes: DemandeFibre[] = [];

  selectedPbos: any[] = [];

  
  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  activeTab = 'plaqueadeployee';

  constructor(private fibreData: FibreDataService,private route : ActivatedRoute) {}

  ngOnInit() {
    this.loadAllData();
    const tabParam = this.route.snapshot.queryParamMap.get('tab');
    this.setActiveTab(tabParam || 'plaqueadeployee');
  }

  private loadAllData(): void {
    this.getPlaqueFioo();
    this.getPlaqueRetard();
    this.getPlaqueNonDeployee();
    this.getPlaqueOuvertes();
    this.getPlaqueDensifiees();
    this.getPlaqueEnTravauxDensifs();
    this.getPlaqueEnDesignDensifs();
    this.getPlaqueSaturee();
    this.getDemandeFibre();
  }

  showModal = false;

  openPboModal(numeroDemande: string | undefined): void {
    const demande = this.paginatedDemandes.find(d => d.NUMERO_DE_DEMANDE === numeroDemande);
    this.selectedPbos = demande?.pbo_proche || [];
    this.showModal = true;
  }

  closePboModal(): void {
    this.showModal = false;
  }

  setActiveTab(tabId: string) {
    this.activeTab = tabId;
    this.currentPage = 1;
  }

  // Récupération des données FIOO
  getPlaqueFioo(): void {
    this.fibreData.getGlobalFIOO().subscribe(
      (res: any) => {
        this.globalFioos = res;
        this.filteredFIOO = [...this.globalFioos];
      },
      (error: any) => {
        console.error('Erreur lors de la récupération des plaques globales', error);
      }
    );
  }

  // Récupération des plaques en retard
  getPlaqueRetard(): void {
    this.fibreData.getPlaqueRetard().subscribe(
      (res: any) => {
        this.plaqueRetards = res;
        this.filteredRetard = [...this.plaqueRetards];
      },
      (error: any) => {
        console.error('Erreur lors de la récupération des plaques en retard', error);
      }
    );
  }

  // Récupération des plaques non déployées
  getPlaqueNonDeployee(): void {
    this.fibreData.getPlaqueNonDeployees().subscribe(
      (res: any) => {
        this.plaqueNonDeployees = res;
        this.filteredNonDeployee = [...this.plaqueNonDeployees];
      },
      (error: any) => {
        console.error('Erreur lors de la récupération des plaques non déployées', error);
      }
    );
  }

  // Récupération des plaques ouvertes
  getPlaqueOuvertes(): void {
    this.fibreData.getPlaqueOuvertes().subscribe(
      (res: any) => {
        this.plaqueOuvertes = res;
        this.filteredOuvertes = [...this.plaqueOuvertes];
      },
      (error: any) => {
        console.error('Erreur lors de la récupération des plaques ouvertes', error);
      }
    );
  }

  getPlaqueDensifiees(): void {
    this.fibreData.getPlaqueDensifiees().subscribe(
      (res: any) => {
        this.plaqueDensifiees = res;
        this.filteredDensifiees = [...this.plaqueDensifiees];
      },
      (error: any) => {
        console.error('Erreur lors de la récupération des plaques ouvertes', error);
      }
    );
  }

  getPlaqueEnTravauxDensifs(): void {
    this.fibreData.getPlaqueEnTravauxDensifs().subscribe(
      (res: any) => {
        this.plaqueEnTravauxDensifs = res;
        this.filteredTravauxDensif = [...this.plaqueEnTravauxDensifs];
      },
      (error: any) => {
        console.error('Erreur lors de la récupération des plaques ouvertes', error);
      }
    );
  }

  getPlaqueEnDesignDensifs(): void {
    this.fibreData.getPlaqueEnDesignDensifs().subscribe(
      (res: any) => {
        this.plaqueEnDesignDensifs = res;
        this.filteredDesignDensif = [...this.plaqueEnDesignDensifs];
      },
      (error: any) => {
        console.error('Erreur lors de la récupération des plaques ouvertes', error);
      }
    );
  }

  getPlaqueSaturee(): void {
    this.fibreData.getPlaqueSaturee().subscribe(
      (res: any) => {
        this.plaqueSaturee = res;
       // console.log('Données de plaqueSaturee récupérées :', this.plaqueSaturee);
        this.filteredPlaqueSaturee = [...this.plaqueSaturee];
      },
      (error: any) => {
        console.error('Erreur lors de la récupération des plaques ouvertes', error);
      }
    );
  }

  getDemandeFibre(): void {
    this.fibreData.getDemandeFibres().subscribe(
      (res: any) => {
        this.demandes = res;
       // console.log('Données de plaqueSaturee récupérées :', this.plaqueSaturee);
        this.filteredDemandes = [...this.demandes];
      },
      (error: any) => {
        console.error('Erreur lors de la récupération des demandes', error);
      }
    );
  }



 
  get paginatedFIOO(): GlobalFioo[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredFIOO.slice(start, start + this.itemsPerPage);
  }

  get paginatedRetard(): PlaqueRetard[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredRetard.slice(start, start + this.itemsPerPage);
  }

  get paginatedNonDeployee(): PlaqueNonDeployee[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredNonDeployee.slice(start, start + this.itemsPerPage);
  }

  get paginatedOuvertes(): PlaqueOuvertes[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredOuvertes.slice(start, start + this.itemsPerPage);
  }

  get paginatedDensifiees(): Densification[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredDensifiees.slice(start, start + this.itemsPerPage);
  }

  get paginatedEnTravauxDensif(): Densification[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredTravauxDensif.slice(start, start + this.itemsPerPage);
  }

  get paginatedEnDesignDensif(): Densification[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredDesignDensif.slice(start, start + this.itemsPerPage);
  }

  get paginatedPlaqueSaturee(): PlaqueSaturee[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredPlaqueSaturee.slice(start, start + this.itemsPerPage);
  }

   get paginatedDemandes(): DemandeFibre[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredDemandes.slice(start, start + this.itemsPerPage);
  }

  get totalPages(): number {
    switch(this.activeTab) {
      case 'plaqueadeployee': return Math.ceil(this.filteredRetard.length / this.itemsPerPage);
      case 'plaqueNondeployee': return Math.ceil(this.filteredNonDeployee.length / this.itemsPerPage);
      case 'globalPlaquesOuvertes': return Math.ceil(this.filteredOuvertes.length / this.itemsPerPage);
      case 'globalPlaquesFIOO': return Math.ceil(this.filteredFIOO.length / this.itemsPerPage);
      case 'plaqueDensifiees': return Math.ceil(this.filteredDensifiees.length / this.itemsPerPage);
      case 'plaqueEnTravauxDensifs': return Math.ceil(this.filteredTravauxDensif.length / this.itemsPerPage);
      case 'plaqueEnDesignDensifs': return Math.ceil(this.filteredDesignDensif.length / this.itemsPerPage);
      case 'plaqueSaturee': return Math.ceil(this.filteredPlaqueSaturee.length / this.itemsPerPage);
      case 'demandesFibre': return Math.ceil(this.filteredDemandes.length / this.itemsPerPage);
      default: return 1;
    }
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  // Filtrage
  applyFilterRetard(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.filteredRetard = this.plaqueRetards.filter(item => 
      Object.values(item).some(val => 
        val?.toString().toLowerCase().includes(filterValue)
      )
    );
    this.currentPage = 1;
  }

  applyFilterNonDeployee(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.filteredNonDeployee = this.plaqueNonDeployees.filter(item => 
      Object.values(item).some(val => 
        val?.toString().toLowerCase().includes(filterValue)
      )
    );
    this.currentPage = 1;
  }

  applyFilterOuvertes(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.filteredOuvertes = this.plaqueOuvertes.filter(item => 
      Object.values(item).some(val => 
        val?.toString().toLowerCase().includes(filterValue)
      )
    );
    this.currentPage = 1;
  }

  applyFilterFIOO(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.filteredFIOO = this.globalFioos.filter(item => 
      Object.values(item).some(val => 
        val?.toString().toLowerCase().includes(filterValue)
      )
    );
    this.currentPage = 1;
  }

  applyFilterDensifiees(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.filteredDensifiees = this.plaqueDensifiees.filter(item => 
      Object.values(item).some(val => 
        val?.toString().toLowerCase().includes(filterValue)
      )
    );
    this.currentPage = 1;
  }

   applyFilterEnTravaux(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.filteredTravauxDensif = this.plaqueEnTravauxDensifs.filter(item => 
      Object.values(item).some(val => 
        val?.toString().toLowerCase().includes(filterValue)
      )
    );
    this.currentPage = 1;
  }

   applyFilterEnDesign(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.filteredDesignDensif = this.plaqueEnDesignDensifs.filter(item => 
      Object.values(item).some(val => 
        val?.toString().toLowerCase().includes(filterValue)
      )
    );
    this.currentPage = 1;
  }

    applyFilterPlaqueSaturee(event: Event) {  
      const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
      this.filteredPlaqueSaturee = this.plaqueSaturee.filter(item => 
        Object.values(item).some(val => 
          val?.toString().toLowerCase().includes(filterValue)
        )
      );
      this.currentPage = 1;
    }

    applyFilterDemandes(event: Event) {  
      const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
      this.filteredDemandes = this.demandes.filter(item => 
        Object.values(item).some(val => 
          val?.toString().toLowerCase().includes(filterValue)
        )
      );
      this.currentPage = 1;
    }
}