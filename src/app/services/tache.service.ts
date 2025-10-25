import { Injectable } from '@angular/core';
import { ResApiService } from './rest-api.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Site } from '../_models/site'; // Importez la classe Urgence
import { Ticket } from '../_models/tache';
import { Observable } from 'rxjs';
import { catchError, map, of } from 'rxjs';

export interface ApiResponse<T> {
  data: T;
  message?: string;
  status?: string;
}

@Injectable({
  providedIn: 'root',
})
export class TacheService extends ResApiService<Ticket> {
  constructor(http: HttpClient) {
    super(http, 'oto/tickets');
  }
  abandonner(id: number, data: any): Observable<Ticket> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
    };

    return this.http.post<Ticket>(
      `${this.url}/abandonner/${id}`,
      data,
      httpOptions
    );
  }
  cloturer(id: number, data: any): Observable<Ticket> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
    };

    return this.http.post<Ticket>(
      `${this.url}/cloturer/${id}`,
      data,
      httpOptions
    );
  }
  reouvrir(id: number, data: any): Observable<Ticket> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
    };

    return this.http.post<Ticket>(
      `${this.url}/reouvrir/${id}`,
      data,
      httpOptions
    );
  }
  uploadFile(url: string, data: any, params?: Record<string, string | number>) {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      }),
    };

    return this.http.post<Ticket>(`/ping/${url}`, data, httpOptions);
  }
  acquitter(id: number, data: any): Observable<Ticket> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
    };

    return this.http.post<Ticket>(
      `${this.url}/acquitter/${id}`,
      data,
      httpOptions
    );
  }
  rejeter(id: number, data: any): Observable<Ticket> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
    };

    return this.http.post<Ticket>(
      `${this.url}/rejeter/${id}`,
      data,
      httpOptions
    );
  }

  commenter(id: number, data: any): Observable<Ticket> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
    };

    return this.http.post<Ticket>(
      `${this.url}/commenter/${id}`,
      data,
      httpOptions
    );
  }

  transferer(id: number, data: any): Observable<Ticket> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
    };

    return this.http.post<Ticket>(
      `${this.url}/transferer/${id}`,
      data,
      httpOptions
    );
  }

  getTicketSuivants(idTicket: number) {
    this.fetching = true;

    return this.http
      .get<ApiResponse<Ticket[]>>(`${this.url}/suivants/${idTicket}`)
      .pipe(
        map((data) => {
          this.fetching = false;
          return data;
        }),
        catchError(this.handleError)
      );
  }
  repondreMessage(idmessage: number, data: any, params?: Record<string, string | number>) {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
    };

    return this.http.post<Ticket>(`/ping/oto/message/repondre/${idmessage}`, data, httpOptions);
  }
  getTicketByUser(page: number, size: number, email: string) {
    //  console.log('params',params)
      return this.http.get<ApiResponse<any[]>>(`${this.url}/user/${email}/page/${page}/size/${size}`).pipe(
        map((data) => {
          this.fetching = false;
          return data;
        }),
        catchError(this.handleError)
      );
    }
  getTicketByUserEquipes(page: number, size: number, email: string,params:any) {
    
    return this.http.get<ApiResponse<any[]>>(`${this.url}/equipes/user/${email}/page/${page}/size/${size}`, { params }).pipe(
      map((data) => {
        this.fetching = false;
        return data;
      }),
      catchError(this.handleError)
    );
  }
  
   
}
