import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable, tap} from 'rxjs';
import {Prediction, PredictionModel} from '../models/prediction_model';
import { environment } from 'src/environments/environment.prod';
import {DatePipe} from "@angular/common";
import { map } from 'rxjs/operators'; // Importez map depuis rxjs/operators
@Injectable({
  providedIn: 'root'
})
export class PredictService {
  private apiUrl = "/predict";

  constructor(private http: HttpClient,private datePipe: DatePipe) { }


  getPredictions(request: any): Observable<Prediction[]> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

    return this.http.post<Prediction[]>(this.apiUrl, request, { headers }).pipe(
      map((response: Prediction[]) => {
        // Transformer les dates dans la réponse si nécessaire
        return response.map(prediction => {
          // Exemple : si prediction.date est une date à transformer
          if (prediction.ds) {
            const transformedDate = this.datePipe.transform(prediction.ds, 'yyyy-MM-dd');
            prediction.ds = transformedDate ? transformedDate : ''; // Assurez-vous que la valeur est toujours une chaîne de caractères
          }
          return prediction;
        });
      }),
      tap((response) => {
      })
    );
  }

  getPredictionHoraires(request: any): Observable<Prediction[]> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

    return this.http.post<Prediction[]>(this.apiUrl, request, { headers }).pipe(
      map((response: Prediction[]) => {
        // Transformer les dates dans la réponse si nécessaire
        return response.map(prediction => {
          // Exemple : si prediction.date est une date à transformer
          if (prediction.ds) {
            const transformedDate = this.datePipe.transform(prediction.ds, 'yyyy-MM-dd HH:mm:ss');
            prediction.ds = transformedDate ? transformedDate : ''; // Assurez-vous que la valeur est toujours une chaîne de caractères
          }
          return prediction;
        });
      }),
      tap((response) => {
      })
    );
  }
  getPredictionsForLast7Days(startDate: string): Observable<PredictionModel> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = { ds: startDate };
    return this.http.post<PredictionModel>(this.apiUrl, body, { headers });
  }

}
