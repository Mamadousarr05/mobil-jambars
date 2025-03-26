import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class KpiService {

  constructor(private httpClient:HttpClient) { }
  
  public getAllStatistiqueKpi() {
    return this.httpClient.get(`${environment.apiFibre}/hitdocuments/statistiques`, {
    });
  }

  public getAllHitDocuments() {
    return this.httpClient.get(`${environment.apiFibre}/hitdocuments`, {
    });
  }

  public getNro() {
    return this.httpClient.get(`${environment.apiFibre}/hitdocuments/nro`, {
    });
  }

}
