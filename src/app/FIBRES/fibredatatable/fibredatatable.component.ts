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

  dataSourceFIOO: MatTableDataSource<GlobalFioo> = new MatTableDataSource<GlobalFioo>([]);
  dataSourceRetard: MatTableDataSource<PlaqueRetard> = new MatTableDataSource<PlaqueRetard>([]);
  dataSourceNonDeployee: MatTableDataSource<PlaqueNonDeployee> = new MatTableDataSource<PlaqueNonDeployee>([]);
  dataSourceOuverts: MatTableDataSource<PlaqueOuvertes> = new MatTableDataSource<PlaqueOuvertes>([]);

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
    this.initializeDataSources();
  }

  private loadAllData(): void {
    this.getPlaqueFioo();
    this.getPlaqueRetard();
    this.getPlaqueNonDeployee();
    this.getPlaqueOuvertes();
  }

  private initializeDataSources(): void {
    setTimeout(() => {
      if (this.dataSourceFIOO && this.paginatorFIOO) {
        this.dataSourceFIOO.paginator = this.paginatorFIOO;
      }
      if (this.dataSourceFIOO && this.sortFIOO) {
        this.dataSourceFIOO.sort = this.sortFIOO;
      }

      if (this.dataSourceRetard && this.paginatorRetard) {
        this.dataSourceRetard.paginator = this.paginatorRetard;
      }
      if (this.dataSourceRetard && this.sortRetard) {
        this.dataSourceRetard.sort = this.sortRetard;
      }

      if (this.dataSourceNonDeployee && this.paginatorNonDeployee) {
        this.dataSourceNonDeployee.paginator = this.paginatorNonDeployee;
      }
      if (this.dataSourceNonDeployee && this.sortNonDeployee) {
        this.dataSourceNonDeployee.sort = this.sortNonDeployee;
      }

      if (this.dataSourceOuverts && this.paginatorOuvertes) {
        this.dataSourceOuverts.paginator = this.paginatorOuvertes;
      }
      if (this.dataSourceOuverts && this.sortOuvertes) {
        this.dataSourceOuverts.sort = this.sortOuvertes;
      }
    });
  }

  setActiveTab(tabId: string) {
    this.activeTab = tabId;
  }

  getPlaqueFioo(): void {
    this.fibreData.getGlobalFIOO().subscribe(
      (res: any) => {
        this.globalFioos = res;
        this.dataSourceFIOO = new MatTableDataSource<GlobalFioo>(this.globalFioos);
        this.initializeDataSources();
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
        this.dataSourceRetard = new MatTableDataSource<PlaqueRetard>(this.plaqueRetards);
        this.initializeDataSources();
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
        this.dataSourceNonDeployee = new MatTableDataSource<PlaqueNonDeployee>(this.plaqueNonDeployees);
        this.initializeDataSources();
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
        this.dataSourceOuverts = new MatTableDataSource<PlaqueOuvertes>(this.plaqueOuvertes);
        this.initializeDataSources();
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