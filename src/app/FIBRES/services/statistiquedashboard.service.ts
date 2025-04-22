import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { FibreService } from 'src/app/services/services/fibre.service';
import { environment } from 'src/environments/environment';


@Injectable({
  providedIn: 'root'
})
export class StatistiquedashboardService {

   constructor(private fibreService: FibreService, private httpClient:HttpClient) { }
    
    public getAllPlaquesByRegion() {
      return this.fibreService.get(`/plaques_regions`);
    }
    
  
    public getAllEqlByRegion() {
      return this.fibreService.get(`/plaques_eqls`);
    }

   /*  public getAllEqlByDepartement() {
      return this.httpClient.get(`${environment.apiUrl}/taux_occupation_departements`, {
      });
    } */
    
    public getAllEqlByDepartement() {
      return this.fibreService.get(`/taux_occupation_departements`);
    }

    public getAllEqlByCommune() {
      return this.fibreService.get(`/taux_occupation_communes`);
    }

    public getAllCartes() {
      return this.fibreService.get(`/cartes`);
    }

    public getCartesByOrderType(ordertype: string) {
      const params = new HttpParams().set('ordertype', ordertype);
      return this.fibreService.get(`/cartes`, { params });
    }
}
