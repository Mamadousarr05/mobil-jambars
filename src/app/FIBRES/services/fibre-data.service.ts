import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { PlaqueRetard } from '../models/plaqueRetard';
import { map } from 'rxjs';
import { PlaqueNonDeployee } from '../models/plaqueNonDeployee';

@Injectable({
  providedIn: 'root'
})
export class FibreDataService {

  constructor(private httpClient:HttpClient) { }
    
    public getGlobalFIOO() {
      return this.httpClient.get(`${environment.apiFibre}/plaques_fioo`, {
      });
    }

    public getPlaqueRetard() {
      return this.httpClient.get<any[]>(`${environment.apiFibre}/plaques_retard`, {
      }).pipe(
        map((data: any[]) => data.map((item: any) => this.mapPlaque(item)))
      );
    }

    public getPlaqueNonDeployees() {
      return this.httpClient.get<any[]>(`${environment.apiFibre}/plaques_non-deployees`, {
      }).pipe(
        map((data: any[]) => data.map((item: any) => this.mapPlaque(item)))
      );
    }

    private mapPlaque(item: any): PlaqueRetard | PlaqueNonDeployee {
      return {
        nro_rattachement: item['NRO de rattachement'] || '',
        date_livraison: item['DATE LIVRAISON'] || '',
        nro_plaque: item['NRO_PLAQUE'] || '',
        programme: item['programme'] || '',
        fournisseur: item['FOURNISSEUR'] || '',
        status_dep: item['status_dep'] || '',
      };
    }
  
}
