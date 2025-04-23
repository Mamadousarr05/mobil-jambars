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
export class FibredatatableComponent implements OnInit {

  displayedColumnsFIOO: string[] = ['plaque', 'nbre_client'];
  displayedColumnsRetard: string[] = ['programme', 'fournisseur', 'nro_rattachement', 'nro_plaque', 'date_livraison', 'status_dep'];
  displayedColumnsNonDeployee: string[] = ['programme', 'fournisseur', 'nro_rattachement', 'nro_plaque', 'date_livraison', 'status_dep'];
  displayedColumnsOuvertes: string[] = ['programme', 'nro_rattachement', 'nro_plaque', 'eqls_r', 'eqls_racc', 'taux'];

  dataSourceFIOO = new MatTableDataSource<GlobalFioo>([]);
  dataSourceRetard = new MatTableDataSource<PlaqueRetard>([]);
  dataSourceNonDeployee = new MatTableDataSource<PlaqueNonDeployee>([]);
  dataSourceOuverts = new MatTableDataSource<PlaqueOuvertes>([]);

  globalFioos: GlobalFioo[] = [];
  plaqueRetards: PlaqueRetard[] = [];
  plaqueNonDeployees: PlaqueNonDeployee[] = [];
  plaqueOuvertes: PlaqueOuvertes[] = [];


  @ViewChild('paginatorFIOO') paginatorFIOO!: MatPaginator;
  @ViewChild('sortFIOO') sortFIOO!: MatSort;
  
  @ViewChild('paginatorRetard') paginatorRetard!: MatPaginator;
  @ViewChild('sortRetard') sortRetard!: MatSort;
  
  @ViewChild('paginatorNonDeployee') paginatorNonDeployee!: MatPaginator;
  @ViewChild('sortNonDeployee') sortNonDeployee!: MatSort;
  
  @ViewChild('paginatorOuvertes') paginatorOuvertes!: MatPaginator;
  @ViewChild('sortOuvertes') sortOuvertes!: MatSort;

  activeTab = 'plaqueadeployee';

  constructor(private fibreData: FibreDataService) {}

  ngOnInit() {
    this.loadAllData();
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
        this.assignPaginatorAndSort(this.dataSourceFIOO, this.paginatorFIOO, this.sortFIOO);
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
        this.assignPaginatorAndSort(this.dataSourceRetard, this.paginatorRetard, this.sortRetard);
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
        this.assignPaginatorAndSort(this.dataSourceNonDeployee, this.paginatorNonDeployee, this.sortNonDeployee);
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
        this.assignPaginatorAndSort(this.dataSourceOuverts, this.paginatorOuvertes, this.sortOuvertes);
      },
      (error: any) => {
        console.error('Erreur lors de la récupération des plaques ouvertes', error);
      }
    );
  }

  private assignPaginatorAndSort(dataSource: MatTableDataSource<any>, paginator: MatPaginator, sorter: MatSort): void {
    setTimeout(() => {
      if (paginator) {
        dataSource.paginator = paginator;
      }
      if (sorter) {
        dataSource.sort = sorter;
      }
    });
  }

  applyFilterRetard(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.dataSourceRetard.filter = filterValue;
  }

  applyFilterOuvertes(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.dataSourceOuverts.filter = filterValue;
  }
  
  applyFilterNonDeployee(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.dataSourceNonDeployee.filter = filterValue;
  }

  applyFilterFIOO(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.dataSourceFIOO.filter = filterValue;
  }
}