import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { FibreService } from 'src/app/services/services/fibre.service';
import { Saturation } from '../models/saturation';
import { catchError, map, Observable, of } from 'rxjs';
import { Extension } from '../models/extension';
import { Densifications } from '../models/densification';
import { P } from '@angular/cdk/portal-directives.d-a65be59b';
import { PlaqueSaturee } from '../models/plaqueSaturee';

@Injectable({
  providedIn: 'root'
})
export class SaturationService {

  constructor(private fibreService: FibreService, private httpClient:HttpClient) { }

  
   getClientNearby(lon: number, lat: number): Observable<Saturation[]> {
        return this.fibreService.get(`/client_proches?lon=${lon}&lat=${lat}`);
    }  

    getExtensionNearby(lon: number, lat: number): Observable<Extension[]> {
      return this.fibreService.get(`/extension_proches?lon=${lon}&lat=${lat}`);
    }  

    getDensificationNearby(lon: number, lat: number): Observable<Densifications[]> {
      return this.fibreService.get(`/densification_proches?lon=${lon}&lat=${lat}`);
    }  




    getNumeroDemandeClient(NUMERO_DE_DEMANDE: string): Observable<Saturation[]> {
      return this.fibreService.get(`/saturation/${NUMERO_DE_DEMANDE}`).pipe(
        catchError((error) => {
          console.warn('Erreur lors de la recherche par numero demande :', error);
          return of([]); 
        })
      );
    }  

    getLibelleEquipementDensification(libelleequipement: string): Observable<Densifications[]> {
      return this.fibreService.get(`/saturation/densification/${libelleequipement}`).pipe(
        catchError((error) => {
          console.warn('Erreur lors de la recherche du pbo densification :', error);
          return of([]); 
        })
      );
    }  

    getPBOSature(PBOsature: string): Observable<Extension[]> {
      return this.fibreService.get(`/saturation/extension/${PBOsature}`).pipe(
        catchError((error) => {
          console.warn('Erreur lors de la recherche du pbo extension :', error);
          return of([]); 
        })
      );
    }  


     public getTauxSaturationRegion() {
      return this.fibreService.get(`/taux_saturation_regions`)
    }

    public getClientKPI() {
      return this.fibreService.get(`/clients/kpi`)
    }

    public getPboDensifKPI() {
      return this.fibreService.get(`/pbo_densifs/kpi`)
    }

}
