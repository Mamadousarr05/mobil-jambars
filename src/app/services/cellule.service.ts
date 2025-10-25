import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ResApiService } from './rest-api.service';
import { Files } from '../_models/file';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CelluleService extends ResApiService<any> {
  constructor(http: HttpClient) {
    super(http, 'sites/cellules');
  }
  autocomplete(nom: string, params?: Record<string, string | number>) {
    this.fetching = true;

    // Ajoutez le paramètre `nom` aux paramètres de la requête
    // console.log(`${this.url}/autocomplete?nom_site=${nom}`)

    return this.http.get<any>(`${this.url}/autocomplete?nom_site=${nom}`).pipe(
      map((data) => {
        this.fetching = false;
        return data;
      })
    );
  }
  getCelluleById(id: string, params?: Record<string, string | number>) {
    this.fetching = true;

    // Ajoutez le paramètre `nom` aux paramètres de la requête
    // console.log(`${this.url}/autocomplete?nom_site=${nom}`)

    return this.http.get<any>(`ping/sites/cellule/${id}`).pipe(
      map((data) => {
        this.fetching = false;
        return data;
      })
    );
  }
  getCellules(technos:string[],date:string,page: number, size: number, params: any): Observable<any> {
    console.info('filtre'+params );

    return this.http.get(`${this.url}/technos/${technos}/date/${date}/page/${page}/size/${size}`, { params });
  }
  getCellulesDashboard(technos: string[], date: string, params: any): Observable<any> {
    const technoPath = technos.join(','); // "2G,3G,4G,5G"
    return this.http.get(`${this.url}/dashboard/technos/${technoPath}/date/${date}`, { params });
  }
  
  getCellulesRegionDashboard(technos:string[],date:string,params:any): Observable<any> {
    // console.info('filtre'+params );

    return this.http.get(`${this.url}/regions/dashboard/technos/${technos}/date/${date}`, { params });
  }
  
}
