import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';


@Injectable({
  providedIn: 'root'
})
export class StatistiquedashboardService {

   constructor(private httpClient:HttpClient) { }
    
    public getAllPlaquesByRegion() {
      return this.httpClient.get(`${environment.apiFibre}/plaques_regions`, {
      });
    }
    
  
    public getAllEqlByRegion() {
      return this.httpClient.get(`${environment.apiFibre}/plaques_eqls`, {
      });
    }

    public getAllCartes() {
      return this.httpClient.get(`${environment.apiFibre}/cartes`, {
      });
    }

    public getCartesByOrderType(ordertype: string) {
      const params = new HttpParams().set('ordertype', ordertype);
      return this.httpClient.get(`${environment.apiFibre}/cartes`, { params });
    }
    
}
