import { Injectable } from '@angular/core';
import { Process } from '../_models/process';
import { ApiResponse, ResApiService } from './rest-api.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ProcessService extends ResApiService<Process> {
  constructor(http: HttpClient) {
    super(http, 'oto/process');
  }

  private listProcess: Process[] = [];

  demarrerProcess(
    id: number,
    data: Partial<Process>,
    params?: Record<string, string | number>
  ) {
    this.updating = true;

    return this.http
      .post<ApiResponse<Process>>(`${this.url}/demarrer/${id}`, data, {
        params,
      })
      .pipe(
        map((data) => {
          this.updating = false;
          return data;
        }),
        catchError(this.handleError)
      );
  }
  
  // loadProcessDashboard( email: string,params?:any) {
  //   // Email temporairement statique en attendant la solution côté backend
  //   email = 'cheikhaldiey.sow@orange-sonatel.com';
  //   return this.http.get<ApiResponse<any[]>>(`${this.url}/dashboard/user/${email}`, {params}).pipe(
  //     map((data) => {
  //       this.fetching = false;
  //       return data;
  //     }),
  //     catchError(this.handleError)
  //   );
  // }
  abandonner(id: number, data: any): Observable<Process> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
    };

    return this.http.post<Process>(
      `${this.url}/abandonner/${id}`,
      data,
      httpOptions
    );
  }

  geler(id: number, data: any): Observable<Process> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
    };

    return this.http.post<Process>(
      `${this.url}/geler/${id}`,
      data,
      httpOptions
    );
  }

  degeler(id: number, data: any): Observable<Process> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
    };

    return this.http.post<Process>(
      `${this.url}/degeler/${id}`,
      data,
      httpOptions
    );
  }

  getListProcess() {
    this.getAll().subscribe({
      next: (apiResponse: any) => {
        this.listProcess = apiResponse.data;
      },
      error: (err) => {
        console.log(err);
      },
    });
  }
  getListProcessByType(idType: number) {
    this.getAll().subscribe({
      next: (apiResponse: any) => {
        this.listProcess = apiResponse.data;
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  commenter(id: number, data: any): Observable<Process> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
    };

    return this.http.post<Process>(
      `${this.url}/commenter/${id}`,
      data,
      httpOptions
    );
  }
  getAllBySite(
    id: string | null,
    params?: Record<string, string | number>
  ) {
    this.fetching = true;

    return this.http.get<any>(`${this.url}/site/${id}`).pipe(
      map((data) => {
        this.fetching = false;
        return data;
      }),
      catchError(this.handleError)
    );
  }

  public getTypeOperation() {
    return this.http.get(`${environment.API_MP}/oto/process/types/domaine/radio`, {
    });
  }

  public getEquipe() {
    return this.http.get(`${environment.API_MP}/utilisateurs/equipes`, {
    });
  }

  public getProcessByEmail(email: string, page: number, size: number) {
    const encodedEmail = encodeURIComponent(email); 
    return this.http.get(
      `${environment.API_MP}/oto/process/user/${encodedEmail}/page/${page}/size/${size}`
    );
  }

  public getOneProcess(idprocess: string) {
    return this.http.get(
      `${environment.API_MP}/oto/process/${idprocess}`
    );
  }


   public deleteressource(idprocess: number){
    return this.http.delete(`${environment.API_MP}/oto/process/` + idprocess );
    }

    public postProcess(url: string, payload: any){ 
      return this.http.post(url, payload, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    autocomplete(nom: string, params?: Record<string, string | number>) {
    this.fetching = true;
    return this.http.get<any>(`${environment.API_MP}/utilisateurs/autocomplete?query=${nom}`).pipe(
      map((data) => {
        this.fetching = false;
        return data;
      })
    );
  }

  public cloturerTache(idTicket: number, payload: any) {
    return this.http.post(`${environment.API_MP}/oto/tickets/cloturer/` + idTicket, payload);
  }

  public rejeterTache(idTicket: number, payload: any) {
    return this.http.post(`${environment.API_MP}/oto/tickets/rejeter/` + idTicket, payload);
  }

  public cloturerProcess(idprocess: number){
    return this.http.put(`${environment.API_MP}/oto/process/cloturer/` + idprocess, null );
  }
loadProcessDashboard( email: string,type:Number,params?:any,) {
    return this.http.get<ApiResponse<any[]>>(`${this.url}/dashboard/type/${type}/user/${email}`, {params}).pipe(
      map((data) => {
        this.fetching = false;
        return data;
      }),
      catchError(this.handleError)
    );
  }
  
  loadProjet( email: string,type:Number,params?:any,) {
    return this.http.get<ApiResponse<any[]>>(`${this.url}/projet/type/${type}/user/${email}`, {params}).pipe(
      map((data) => {
        this.fetching = false;
        return data;
      }),
      catchError(this.handleError)
    );
  }
  





}
