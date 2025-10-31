import { Component, OnInit } from '@angular/core';
import { SaturationService } from '../services/saturation.service';

@Component({
  selector: 'app-saturation',
  templateUrl: './saturation.component.html',
  styleUrls: ['./saturation.component.scss'],
})
export class SaturationComponent  implements OnInit {

  isMapReady = false;
  loading = false;
  clientKPI: { total_client: number } = { total_client: 0 };
  pboDensifKPI: { pbos_satures: number } = { pbos_satures: 0 };

  constructor(private saturationService:SaturationService) { }


    ngOnInit() {
     
        setTimeout(() => {
          this.isMapReady = true;
        }, 500);

        this.getClients();
        this.getPboDensifs();
      }


      getClients(): void {
        this.saturationService.getClientKPI().subscribe(
          (res: any) => {
            this.clientKPI = res;
          },
          (error: any) => {
            console.error('Erreur lors de la récupération du nombre de client', error);
            this.loading = false;
          }
        );
      }

    getPboDensifs(): void { 
      this.saturationService.getPboDensifKPI().subscribe(
        (res: any) => {
          this.pboDensifKPI = res;
        },
        (error: any) => {
          console.error('Erreur lors de la récupération du nombre de PBO densifié', error);
          this.loading = false;
        }
      );
    }

}
