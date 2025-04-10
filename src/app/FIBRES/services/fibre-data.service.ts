import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { PlaqueRetard } from '../models/plaqueRetard';
import { map } from 'rxjs';
import { PlaqueNonDeployee } from '../models/plaqueNonDeployee';
import { PlaqueOuvertes } from '../models/plaqueOuvertes';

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

    public getPlaqueOuvertes() {
      return this.httpClient.get<any[]>(`${environment.apiFibre}/plaques_ouvertes`, {
      }).pipe(
        map((data: any[]) => data.map((item: any) => this.mapPlaqueOuverte(item)))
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

    private mapPlaqueOuverte(item: any): PlaqueOuvertes {
    return {
        nro_rattachement: item['NRO de rattachement'] || '',
        date_livraison: item['DATE LIVRAISON'] || '',
        nro_plaque: item['NRO_PLAQUE'] || '',
        programme: item['programme'] || '',
        brin_total: item['brin_total'] !== undefined ? Number(item['brin_total']) : 0,
        brin_occupe: item['brin_occupe'] !== undefined ? Number(item['brin_occupe']) : 0,
        taux: item['taux'] !== undefined ? Number(item['taux']) : 0,
        status_dep: item['status_dep'] || ''
    };
}

  
}
