import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { FibreDataService } from '../services/fibre-data.service';
import { GlobalFioo } from '../models/globalFioo';
import { PlaqueRetard } from '../models/plaqueRetard';
import { PlaqueNonDeployee } from '../models/plaqueNonDeployee';
import { PlaqueOuvertes } from '../models/plaqueOuvertes';

@Component({
  selector: 'app-fibredatatable',
  templateUrl: './fibredatatable.component.html',
  styleUrls: ['./fibredatatable.component.scss'],
})
export class FibredatatableComponent implements OnInit, AfterViewInit {
  displayedColumnsFIOO: string[] = ['plaque', 'nbre_client'];
  displayedColumnsRetard: string[] = ['programme', 'fournisseur', 'nro_rattachement', 'nro_plaque', 'date_livraison', 'status_dep'];
  displayedColumnsNonDeployee: string[] = ['programme', 'fournisseur', 'nro_rattachement', 'nro_plaque', 'date_livraison', 'status_dep'];
  displayedColumnsOuvertes: string[] = ['programme', 'nro_rattachement', 'nro_plaque', 'eqls_r', 'eqls_racc', 'taux'];

  dataSourceFIOO = new MatTableDataSource<GlobalFioo>();
  dataSourceRetard = new MatTableDataSource<PlaqueRetard>();
  dataSourceNonDeployee = new MatTableDataSource<PlaqueNonDeployee>();
  dataSourceOuverts = new MatTableDataSource<PlaqueOuvertes>();

  globalFioos: GlobalFioo[] = [];
  plaqueRetards: PlaqueRetard[] = [];
  plaqueNonDeployees: PlaqueNonDeployee[] = [];
  plaqueOuvertes: PlaqueOuvertes[] = [];

  @ViewChild('paginatorFIOO', { static: false }) paginatorFIOO!: MatPaginator;
  @ViewChild('sortFIOO', { static: false }) sortFIOO!: MatSort;
  
  @ViewChild('paginatorRetard', { static: false }) paginatorRetard!: MatPaginator;
  @ViewChild('sortRetard', { static: false }) sortRetard!: MatSort;
  
  @ViewChild('paginatorNonDeployee', { static: false }) paginatorNonDeployee!: MatPaginator;
  @ViewChild('sortNonDeployee', { static: false }) sortNonDeployee!: MatSort;
  
  @ViewChild('paginatorOuvertes', { static: false }) paginatorOuvertes!: MatPaginator;
  @ViewChild('sortOuvertes', { static: false }) sortOuvertes!: MatSort;

  activeTab = 'plaqueadeployee';

  constructor(private fibreData: FibreDataService) {}

  ngOnInit() {
    this.loadAllData();
  }

  ngAfterViewInit() {
    this.initializePaginatorAndSort();
  }

  private initializePaginatorAndSort(): void {
    this.dataSourceFIOO.paginator = this.paginatorFIOO;
    this.dataSourceFIOO.sort = this.sortFIOO;
    
    this.dataSourceRetard.paginator = this.paginatorRetard;
    this.dataSourceRetard.sort = this.sortRetard;
    
    this.dataSourceNonDeployee.paginator = this.paginatorNonDeployee;
    this.dataSourceNonDeployee.sort = this.sortNonDeployee;
    
    this.dataSourceOuverts.paginator = this.paginatorOuvertes;
    this.dataSourceOuverts.sort = this.sortOuvertes;
  }

  private loadAllData(): void {
    this.getPlaqueFioo();
    this.getPlaqueRetard();
    this.getPlaqueNonDeployee();
    this.getPlaqueOuvertes();
  }

  setActiveTab(tabId: string) {
    this.activeTab = tabId;
  }

  getPlaqueFioo(): void {
    this.fibreData.getGlobalFIOO().subscribe(
      (res: any) => {
        this.globalFioos = res;
        this.dataSourceFIOO.data = this.globalFioos;
        this.initializePaginatorAndSort();
      },
      (error: any) => {
        console.error('Erreur lors de la récupération des plaques globales', error);
      }
    );
  }

  getPlaqueRetard(): void {
    this.fibreData.getPlaqueRetard().subscribe(
      (res: any) => {
        this.plaqueRetards = res;
        this.dataSourceRetard.data = this.plaqueRetards;
        this.initializePaginatorAndSort();
      },
      (error: any) => {
        console.error('Erreur lors de la récupération des plaques en retards', error);
      }
    );
  }

  getPlaqueNonDeployee(): void {
    this.fibreData.getPlaqueNonDeployees().subscribe(
      (res: any) => {
        this.plaqueNonDeployees = res;
        this.dataSourceNonDeployee.data = this.plaqueNonDeployees;
        this.initializePaginatorAndSort();
      },
      (error: any) => {
        console.error('Erreur lors de la récupération des plaques non deployees', error);
      }
    );
  }

  getPlaqueOuvertes(): void {
    this.fibreData.getPlaqueOuvertes().subscribe(
      (res: any) => {
        this.plaqueOuvertes = res;
        this.dataSourceOuverts.data = this.plaqueOuvertes;
        this.initializePaginatorAndSort();
      },
      (error: any) => {
        console.error('Erreur lors de la récupération des plaques ouvertes', error);
      }
    );
  }

  applyFilterRetard(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.dataSourceRetard.filter = filterValue;
    if (this.dataSourceRetard.paginator) {
      this.dataSourceRetard.paginator.firstPage();
    }
  }

  applyFilterOuvertes(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.dataSourceOuverts.filter = filterValue;
    if (this.dataSourceOuverts.paginator) {
      this.dataSourceOuverts.paginator.firstPage();
    }
  }
  
  applyFilterNonDeployee(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.dataSourceNonDeployee.filter = filterValue;
    if (this.dataSourceNonDeployee.paginator) {
      this.dataSourceNonDeployee.paginator.firstPage();
    }
  }

  applyFilterFIOO(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.dataSourceFIOO.filter = filterValue;
    if (this.dataSourceFIOO.paginator) {
      this.dataSourceFIOO.paginator.firstPage();
    }
  }
}