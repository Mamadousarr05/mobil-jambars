import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, of } from 'rxjs';
import { FibreService } from 'src/app/services/services/fibre.service';
import { Recette } from '../models/recette';

@Injectable({
  providedIn: 'root'
})
export class RecetteService {

  constructor(private fibreService: FibreService, private httpClient:HttpClient) { }
  
    
    getRecetteNearby(lon: number, lat: number): Observable<Recette[]> {
      return this.fibreService.get(`/pbo_recette_proches?lon=${lon}&lat=${lat}`);
    }  

    public getRecetteKPI() {
     return this.fibreService.get(`/recette/kpi`)
    }

    getNodename(nodename: string): Observable<Recette[]> {
      return this.fibreService.get(`/recette/${nodename}`).pipe(
        catchError((error) => {
          console.warn('Erreur lors de la recherche de nodename :', error);
          return of([]); 
        })
      );
    }  

}
