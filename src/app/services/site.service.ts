import { Injectable } from '@angular/core';
import { ResApiService } from './rest-api.service';
import { HttpClient } from '@angular/common/http';
import { Site } from '../_models/site';
import { Observable, catchError, map } from 'rxjs';
import { Storage } from '@ionic/storage-angular'; 
import { InfiniteScrollCustomEvent } from '@ionic/angular';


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
}