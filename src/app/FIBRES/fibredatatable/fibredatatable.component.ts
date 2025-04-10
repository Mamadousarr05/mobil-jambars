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
  dataSourceFIOO!: MatTableDataSource<GlobalFioo>;
  globalFioos: GlobalFioo[] = [];
  displayedColumnsRetard: string[] = ['programme', 'fournisseur', 'nro_rattachement', 'nro_plaque', 'date_livraison', 'status_dep'];
  displayedColumnsNonDeployee: string[] = ['programme', 'fournisseur', 'nro_rattachement', 'nro_plaque', 'date_livraison', 'status_dep'];
  displayedColumnsOuvertes: string[] = ['programme', 'nro_rattachement', 'nro_plaque', 'eqls_r', 'eqls_racc', 'taux'];
  dataSourceRetard!: MatTableDataSource<PlaqueRetard>;
  plaqueRetards: PlaqueRetard[] = [];
  dataSourceNonDeployee!: MatTableDataSource<PlaqueNonDeployee>;
  plaqueNonDeployees: PlaqueNonDeployee[] = [];
  dataSourceOuverts!: MatTableDataSource<PlaqueOuvertes>;
  plaqueOuvertes: PlaqueOuvertes[] = [];


  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('paginatorRetard') paginatorRetard!: MatPaginator;
  @ViewChild('sortRetard') sortRetard!: MatSort;

  @ViewChild('paginatorFIOO') paginatorFIOO!: MatPaginator;
  @ViewChild('sortFIOO') sortFIOO!: MatSort;
  @ViewChild(MatSort) sort!: MatSort;

  @ViewChild('paginatorNonDeployee') paginatorNonDeployee!: MatPaginator;
  @ViewChild('sortNonDeployee') sortNonDeployee!: MatSort;

  @ViewChild('paginatorOuvertes') paginatorOuvertes!: MatPaginator;
  @ViewChild('sortOuvertes') sortOuvertes!: MatSort;
  

  activeTab = 'plaqueadeployee';

  constructor(private fibreData: FibreDataService) {}

  ngOnInit() {
    this.getPlaqueFioo();
    this.getPlaqueRetard();
    this.getPlaqueNonDeployee();
    this.getPlaqueOuvertes();
  }

  ngAfterViewInit() {
    if (this.dataSourceFIOO) {
      this.dataSourceFIOO.paginator = this.paginator;
      this.dataSourceFIOO.sort = this.sort;
    }

    if (this.dataSourceRetard) {
      this.dataSourceRetard.paginator = this.paginatorRetard;
      this.dataSourceRetard.sort = this.sortRetard;
    }

    if (this.dataSourceNonDeployee) {
      this.dataSourceNonDeployee.paginator = this.paginatorNonDeployee;
      this.dataSourceNonDeployee.sort = this.sort;
    }

    if (this.dataSourceOuverts) {
      this.dataSourceOuverts.paginator = this.paginatorOuvertes;
      this.dataSourceOuverts.sort = this.sort;
    }
  }

  setActiveTab(tabId: string) {
    this.activeTab = tabId;
  }

  getPlaqueFioo(): void {
    this.fibreData.getGlobalFIOO().subscribe(
      (res: any) => {
        this.globalFioos = res;
        this.dataSourceFIOO = new MatTableDataSource<GlobalFioo>(this.globalFioos);
        console.log(this.dataSourceFIOO)
        this.dataSourceFIOO.paginator = this.paginatorFIOO
        this.dataSourceFIOO.sort = this.sortFIOO
      },
      (error:any) => {
        console.error('Erreur lors de la récupération des plaques globales', error);
      }
    );
  }

  getPlaqueRetard(): void {
    this.fibreData.getPlaqueRetard().subscribe(
      (res: any) => {
        this.plaqueRetards = res;
        this.dataSourceRetard = new MatTableDataSource<PlaqueRetard>(this.plaqueRetards);
        this.dataSourceRetard.paginator = this.paginator
        this.dataSourceRetard.sort = this.sort
      },
      (error:any) => {
        console.error('Erreur lors de la récupération des plaques en retards', error);
      }
    );
  }

  getPlaqueNonDeployee(): void {
    this.fibreData.getPlaqueNonDeployees().subscribe(
      (res: any) => {
        this.plaqueNonDeployees = res;
        this.dataSourceNonDeployee = new MatTableDataSource<PlaqueNonDeployee>(this.plaqueNonDeployees);
        this.dataSourceNonDeployee.paginator = this.paginatorNonDeployee
        this.dataSourceNonDeployee.sort = this.sortNonDeployee
      },
      (error:any) => {
        console.error('Erreur lors de la récupération des plaques non deployees', error);
      }
    );
  }

  getPlaqueOuvertes(): void {
    this.fibreData.getPlaqueOuvertes().subscribe(
      (res: any) => {
        this.plaqueOuvertes = res;
        this.dataSourceOuverts = new MatTableDataSource<PlaqueNonDeployee>(this.plaqueOuvertes);
        this.dataSourceOuverts.paginator = this.paginatorOuvertes
        this.dataSourceOuverts.sort = this.sortOuvertes
      },
      (error:any) => {
        console.error('Erreur lors de la récupération des plaques non deployees', error);
      }
    );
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
