import { Injectable } from '@angular/core';
import { Process } from '../_models/process';
import { ApiResponse, ResApiService } from './rest-api.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, forkJoin, from, map, of, switchMap, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';

interface FichierBase64 {
  nom: string;
  typeMime: string;
  contenuBase64: string;
}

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

  public getOneAction(id: string) {
    return this.http.get(
      `${environment.API_MP}/action/${id}`
    );
  }

  public getValiderAction(id: string, dateDebut?: string, dateFin?: string) {
  let requestBody = null;

  if (dateDebut && dateFin) {
    requestBody = {
      dateDebutTraitement: dateDebut + 'T00:00:00',
      dateFinTraitement: dateFin + 'T00:00:00'
    };
  }
  
  return this.http.post(
    `${environment.API_MP}/action/${id}/valider`,
    requestBody
  );
}

    getTraiterAction(id: string, commentaire?: string, fichiers?: File[]): Observable<any> {
    const requestBody: any = {};
    
    if (commentaire) {
      requestBody.commentaire = commentaire;
    }
    
    if (fichiers && fichiers.length > 0) {
      const totalSize = fichiers.reduce((total, file) => total + file.size, 0);
      const maxSize = 10 * 1024 * 1024; // 10MB
      
      if (totalSize > maxSize) {
        return throwError(() => new Error(`Taille totale des fichiers trop importante (${(totalSize / 1024 / 1024).toFixed(2)}MB). Maximum: 10MB`));
      }
      
      return from(this.traiterActionConversionFichiers(fichiers)).pipe(
        switchMap((traiterActionFichiersBase64: FichierBase64[]) => {
          requestBody.fichiers = traiterActionFichiersBase64;
          return this.http.post(
            `${environment.API_MP}/action/${id}/traiter`,
            requestBody
          );
        }),
        catchError(error => {
          console.error('Erreur conversion Base64:', error);
          return throwError(() => new Error('Erreur lors de la conversion des fichiers'));
        })
      );
    } else {
      console.log('Envoi des données sans fichiers:', requestBody);
      return this.http.post(
        `${environment.API_MP}/action/${id}/traiter`,
        requestBody
      );
    }
  }

  private traiterActionConversionFichiers(files: File[]): Promise<FichierBase64[]> {
    const conversions = files.map(file => {
      return new Promise<FichierBase64>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            const base64 = reader.result.split(',')[1];
            resolve({
              nom: file.name,
              typeMime: file.type || 'application/octet-stream',
              contenuBase64: base64
            });
          } else {
            reject(new Error('Erreur de lecture du fichier'));
          }
        };
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
      });
    });
    
    return Promise.all(conversions);
  }
  public getOneProcessAction(processId: string) {
    return this.http.get(
      `${environment.API_MP}/action/process/${processId}/action`
    );
  }

  public getAction() {
    return this.http.get(`${environment.API_MP}/action`, {
    });
  }


   public deleteressource(idprocess: number){
    return this.http.delete(`${environment.API_MP}/oto/process/` + idprocess );
    }

    public deleteAction(idAction: number){
    return this.http.delete(`${environment.API_MP}/action/` + idAction );
    }

    public postProcess(url: string, payload: any){ 
      return this.http.post(url, payload, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    public postTicket(url: string, payload: any){ 
      return this.http.post(url, payload, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }


    

    public updateProcess(id: number, payload: any) {
    return this.http.put(`${environment.API_MP}/oto/updateOperation/${id}`, payload, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  public CommenterProcessAction(url: string, payload: any) {
    return this.http.post(url, payload, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

    public postAction(url: string, payload: any){ 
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

    public cloturerTache(idTicket: number, payload: any, files?: File[]): Observable<any> {
    if (!files || files.length === 0) {
      return this.http.post(`${environment.API_MP}/oto/tickets/cloturer/` + idTicket, payload);
    }
    
    return this.convertFilesToBase64(files).pipe(
      switchMap((fileData: any[]) => {
        const payloadWithFiles = {
          ...payload,
          files: fileData
        };
        return this.http.post(`${environment.API_MP}/oto/tickets/cloturer/` + idTicket, payloadWithFiles);
      })
    );
  }

  public rejeterTache(idTicket: number, payload: any, files?: File[]): Observable<any> {
    if (!files || files.length === 0) {
      return this.http.post(`${environment.API_MP}/oto/tickets/rejeter/` + idTicket, payload);
    }
    
    return this.convertFilesToBase64(files).pipe(
      switchMap((fileData: any[]) => {
        const payloadWithFiles = {
          ...payload,
          files: fileData
        };
        return this.http.post(`${environment.API_MP}/oto/tickets/rejeter/` + idTicket, payloadWithFiles);
      })
    );
  }

  private convertFilesToBase64(files: File[]): Observable<any[]> {
    const conversionObservables = files.map(file => 
      this.fileToBase64(file).pipe(
        map(base64 => ({
          name: file.name,
          type: file.type,
          data: base64.split(',')[1]
        }))
      )
    );
    
    return forkJoin(conversionObservables);
  }

  private fileToBase64(file: File): Observable<string> {
    return new Observable(observer => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        observer.next(reader.result as string);
        observer.complete();
      };
      reader.onerror = error => observer.error(error);
    });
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
