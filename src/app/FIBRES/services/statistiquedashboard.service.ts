import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { catchError, of } from 'rxjs';
import { FibreService } from 'src/app/services/services/fibre.service';
import { environment } from 'src/environments/environment';
import { Carte } from '../models/carte';
import { Incident } from '../models/incident';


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

    public getAllEqlByDrvPlaque() {
      return this.fibreService.get(`/drv_plaques`);
    }

    public DrvPlaque() {
      return this.fibreService.get(`/drv_plaques_zones`);
    }

    public getAllEqlByDrvRaccordes() {
      return this.fibreService.get(`/drv_raccordes`);
    }

    public getAllDrvByTaux() {
      return this.fibreService.get(`/drv_taux`);
    }
    
    public getAllKpiIncident() {
      return this.fibreService.get(`/incidents/kpi`);
    }

    public getAllCartes() {
      return this.fibreService.get(`/cartes`);
    }

    getPlaquesNearby(lon: number, lat: number): Observable<Carte[]> {
      return this.fibreService.get(`/plaques_proches?lon=${lon}&lat=${lat}`);
    }

    getPlaquesIncidents(lon: number, lat: number): Observable<Incident[]> {
      const url = `/plaques_incidents?lat=${lat}&lon=${lon}`;
      console.log('URL appelée:', url); 
      return this.fibreService.get(url);
    }

    getlibelleEquipement(libelleequipement: string): Observable<Carte[]> {
      return this.fibreService.get(`/libelle/${libelleequipement}`).pipe(
        catchError((error) => {
          console.warn('Erreur lors de la recherche par libellé :', error);
          return of([]); 
        })
      );
    }

    getSearchPboIncident(pbo: string): Observable<Incident[]> {
      return this.fibreService.get(`/pbo/${pbo}`);
    }


    getlibellePlaque(plaque: string): Observable<Carte[]> {
      return this.fibreService.get(`/plaque/${plaque}`);
    }

    getSearchND(nd: string): Observable<Carte[]> {
      return this.fibreService.get(`/nd/${nd}`);
    }

    getNDIncident(nd_: string): Observable<Incident[]> {
      return this.fibreService.get(`/ndIncident/${nd_}`);
    }

    getPlaqueIncident(plaque: string): Observable<Incident[]> {
      return this.fibreService.get(`/plaqueIncident/${plaque}`);
    }



    public getCartesByOrderType(ordertype: string) {
      const params = new HttpParams().set('ordertype', ordertype);
      return this.fibreService.get(`/cartes`, { params });
    }
}
