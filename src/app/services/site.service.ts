import { Injectable } from '@angular/core';
import { ResApiService } from './rest-api.service';
import { HttpClient } from '@angular/common/http';
import { Site } from '../_models/site';
import { Observable, catchError, map, of } from 'rxjs';
import { Storage } from '@ionic/storage-angular'; 
import { InfiniteScrollCustomEvent } from '@ionic/angular';
import { FileInfo } from '../_modals/modal-inspection/modal-inspection.component';


@Injectable({
  providedIn: 'root',
})
export class SiteService extends ResApiService<Site> {
  private _storage: Storage | null = null;

  constructor(http: HttpClient, private storage: Storage) {
    super(http, 'sites');
    this.init();
  }

  async init() {
    const storage = await this.storage.create();
    this._storage = storage;
  }

  async saveSites(sites: Site[]) {
    await this._storage?.set('sites', sites);
  }
  // async loadSites() {
  //   // const loading = await this.loadingController.create({
  //   //   message: 'Loading sites...',
  //   //   spinner: 'crescent',
  //   // });
  //   // await loading.present();

  //   this.getAll().subscribe({
  //     next: (response: any) => {
  //       //  this.listSites = response.data;
  //       // console.log('Sites:', this.listSites);
  //       this.saveSites(response.data);

  //       // loading.dismiss();
  //     },
  //     error: (error) => {
  //       console.log(error);
  //       // loading.dismiss();
  //     },
  //   });
  // }
  async getLocalSites(): Promise<Site[]> {
    //  this.loadSites();
    return (await this._storage?.get('sites')) || [];
  }

  autocomplete(nom: string, params?: Record<string, string | number>) {
    this.fetching = true;
    return this.http.get<any>(`${this.url}/autocomplete?nom_site=${nom}`).pipe(
      map((data) => {
        this.fetching = false;
        return data;
      })
    );
  }

  getSiteByName(nom_site: string): Observable<Site[]> {
    return this.http
      .get<any>(`${this.url}/autocomplete?nom_site=${nom_site}`)
      .pipe(
        map((response) =>
          response.data.map(
            (site: any) =>
              new Site(site.idSite, site.nomSite, site.longitude, site.latitude)
          )
        )
      );
  }
  getSiteByNameScan(nom_site: string): Observable<Site[]> {
    return this.http
      .get<any>(`${this.url}/${nom_site}`)
      .pipe(
        map((response) =>
          response.data.map(
            (site: any) =>
              new Site(site.idSite, site.nomSite, site.longitude, site.latitude)
          )
        )
      );
  }
  loadSites(page:number,size:number){
    return this.http.get<any>(`${this.url}/page/${page}/size/${size}`)
    .pipe(map((data) => {
  this.fetching = false;
  return data;
}),
catchError(this.handleError))
  }

    getCellulesRegionDashboard(technos:string[],date:string,params:any): Observable<any> {
      // console.info('filtre'+params );
  
      return this.http.get(`${this.url}/regions/dashboard/technos/${technos}/date/${date}`, { params });
    }

  getSites(page: number, size: number, params: any): Observable<any> {
    console.info('filtre'+params );


    return this.http.get(`${this.url}/page/${page}/size/${size}`, { params });
  }
  initieAps(data: any) {
  

    return this.http.post<any>(`${this.url}/aps/init`, data).pipe(
      map((data) => {
        this.updating = false;
        return data;
      }),
      catchError(this.handleError)
    );
  }
  

 getSitesbyProximite(page: number, size: number, params: { latitude: number, longitude: number }): Observable<any> {
  const httpParams = {
    page: page.toString(),
    size: size.toString(),
    latitude: params.latitude.toString(),
    longitude: params.longitude.toString()
  };

  return this.http.get(`${this.url}/proximite`, { params: httpParams });
}
uploadApsFiles(apsId: number, files: FileInfo[]): Observable<any> {
  const formData = new FormData();

  for (let file of files) {
    const blob = this.base64ToBlob(file.data, file.type);
    formData.append('files', blob, file.name);
  }

  return this.http.post(`${this.url}/upload/aps/${apsId}`, formData);
}

private base64ToBlob(base64Data: string, contentType: string): Blob {
  const byteCharacters = atob(base64Data);
  const byteArrays = [];

  for (let offset = 0; offset < byteCharacters.length; offset += 512) {
    const slice = byteCharacters.slice(offset, offset + 512);
    const byteNumbers = new Array(slice.length);
    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = slice.charCodeAt(i);
    }
    byteArrays.push(new Uint8Array(byteNumbers));
  }

  return new Blob(byteArrays, { type: contentType });
}


  }