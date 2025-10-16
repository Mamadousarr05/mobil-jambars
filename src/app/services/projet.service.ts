import { Injectable } from '@angular/core';
import { ResApiService } from './rest-api.service';
import { Site } from '../_models/site';
import { Projet } from '../_models/projet';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ProjetService extends ResApiService<Projet> {
  constructor(http: HttpClient) {
    super(http, 'projets');
  }

  autocomplete(nom: string, params?: Record<string, string | number>) {
    this.fetching = true;

    return this.http.get<any>(`${this.url}/autocomplete?nomProjet=${nom}`).pipe(
      map((data) => {
        this.fetching = false;
        return data;
      })
    );
  }
 loadProjet(page: number, size: number) {
    return this.http.get<any>(`${this.url}//page/${page}/size/${size}`).pipe(
      map((data) => {
        this.fetching = false;
        return data;
      }),
      catchError(this.handleError)
    );
  }
  // autocomplete(nom: string, params?: Record<string, string | number>) {
  //   this.fetching = true;

  //   // Ajoutez le paramètre `nom` aux paramètres de la requête
  //  // console.log(`${this.url}/autocomplete?nom_site=${nom}`)

  //   return this.http

  //     .get<any>(`${this.url}/autocomplete?nomProjet=${nom}`)
  //     .pipe(
  //       map((data) => {
  //        this.fetching = false;
  //         return data;
  //       }),
  //     );
  // }

  getProjetByName(nomProjet: string): Observable<Projet[]> {
    return this.http
      .get<any>(`${this.url}/autocomplete?nomProjet=${nomProjet}`)
      .pipe(
        map((response) =>
          response.data.map(
            (projet: any) => new Projet(projet.idProjet, projet.nomProjet)
          )
        )
      );
  }
   getProjetByDateType(date: string,typeId:number): Observable<Projet[]> {
    return this.http
      .get<any>(`${this.url}/type/${typeId}/date/${date}`)
      .pipe(
        map((response) =>
          response.data.map(
            (projet: any) => new Projet(projet.idProjet, projet.nomProjet)
          )
        )
      );
  }
}
