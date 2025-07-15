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
  selectedOption: string = 'all_pbo'; 
    isLoading = false;

   globals: GlobalFioo[] = [];
   plaqueretards: PlaqueRetard[] = [];
   plaquenondeployes: PlaqueNonDeployee[] = [];
   plaqueouvertes: PlaqueOuvertes[] = [];
  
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
        }, (error:any) => {
        console.error('Erreur lors de la récupération des statistiques ', error);
        }
      );
  }

  getPlaquedeployee(): void {
    this.fibreService.getPlaqueRetard().subscribe(
      (res: any) => {
        this.plaqueretards = res;
        //console.log(this.statistiquenro);
        }, (error:any) => {
        console.error('Erreur lors de la récupération des statistiques ', error);
        }
      );
  }

  getPlaqueNonDeployee(): void {
    this.fibreService.getPlaqueNonDeployees().subscribe(
      (res: any) => {
        this.plaquenondeployes = res;
        //console.log(this.statistiquenro);
        }, (error:any) => {
        console.error('Erreur lors de la récupération des statistiques ', error);
        }
      );
  }

  getplaqueOuvertes(): void {
    this.fibreService.getPlaqueOuvertes().subscribe(
      (res: any) => {
        this.plaqueouvertes = res;
        //console.log(this.statistiquenro);
        }, (error:any) => {
        console.error('Erreur lors de la récupération des statistiques ', error);
        }
      );
  }

     onDownload(): void {
      this.isLoading = true;
      switch(this.selectedOption) {
        case 'all_pbo':
          this.downloadAllPbo();
          break;
        case 'pbo_vide':
          this.downloadPboVides();
          break;
        case 'all_client':
          this.downloadAllClients();
          break;
        default:
          console.warn('Option de téléchargement non reconnue');
      }
  }

  downloadPboVides(): void {
    this.fibreService.getPboVides().subscribe(
      (res: any) => {
        this.handleDownloadResponse(res, 'pbo_vides.csv');
      }, 
      (error: any) => {
        console.error('Erreur lors du téléchargement des PBO vides', error);
      }
    );
  }

  downloadAllPbo(): void {
    this.fibreService.getAllPbo().subscribe(
      (res: any) => {
        this.handleDownloadResponse(res, 'toutes_pbos.csv');
      }, 
      (error: any) => {
        console.error('Erreur lors du téléchargement de toutes les PBO', error);
      }
    );
  }

  downloadAllClients(): void {
    this.fibreService.getAllClients().subscribe(
      (res: any) => {
        this.handleDownloadResponse(res, 'tous_clients.csv');
      }, 
      (error: any) => {
        console.error('Erreur lors du téléchargement de tous les clients', error);
      }
    );
  }

  private handleDownloadResponse(data: Blob, filename: string): void {

    const url = window.URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();

    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }

}
