import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { PlaqueRetard } from '../models/plaqueRetard';
import { map, Observable } from 'rxjs';
import { PlaqueNonDeployee } from '../models/plaqueNonDeployee';
import { PlaqueOuvertes } from '../models/plaqueOuvertes';
import { FibreService } from 'src/app/services/services/fibre.service';
import { PlaqueSaturee } from '../models/plaqueSaturee';

@Injectable({
  providedIn: 'root'
})
export class FibreDataService {

  constructor(private fibreService: FibreService) { }
    
    public getGlobalFIOO() {
      return this.fibreService.get("/plaques_fioo")
    }

    public getPboVides() : Observable<Blob> {
      return this.fibreService.get("/export_pbo_vides", {
      responseType: 'blob',
      headers: new HttpHeaders({
        'Accept': 'text/csv'
        })
      });
    }

    public getAllPbo() : Observable<Blob>{
      return this.fibreService.get("/export_all_pbos", {
      responseType: 'blob',
      headers: new HttpHeaders({
        'Accept': 'text/csv'
        })
      });
    }

    public getAllClients() : Observable<Blob> {
      return this.fibreService.get("/export_all_clients", {
      responseType: 'blob',
      headers: new HttpHeaders({
        'Accept': 'text/csv'
        })
      });
    }

    public getPlaqueRetard() {
      return this.fibreService.get("/plaques_retard").pipe(
        map((data: any[]) => data.map((item: any) => this.mapPlaque(item)))
      );
    }

    public getPlaqueNonDeployees() {
      return this.fibreService.get("/plaques_non-deployees").pipe(
        map((data: any[]) => data.map((item: any) => this.mapPlaque(item)))
      );
    }

    public getPlaqueOuvertes() {
      return this.fibreService.get("/plaques_ouvertes").pipe(
        map((data: any[]) => data.map((item: any) => this.mapPlaqueOuverte(item)))
      );
    }

    public getPlaqueDensifiees() {
      return this.fibreService.get("/plaques_densifiees")
    }

    public getPlaqueEnTravauxDensifs() {
      return this.fibreService.get("/plaques_en_travaux_densifs")
    }

    public getPlaqueEnDesignDensifs() {
      return this.fibreService.get("/plaques_en_design_densifs")
    }

    public getDemandeFibres() {
      return this.fibreService.get("/demandes_fibres")
    }


    private mapPlaque(item: any): PlaqueRetard | PlaqueNonDeployee {
      return {
        nro_rattachement: item['NRO de rattachement'] || '',
        date_livraison: item['DATE LIVRAISON'] || '',
        nro_plaque: item['NRO_PLAQUE'] || '',
        programme: item['programme'] || '',
        fournisseur: item['FOURNISSEUR'] || '',
        status_dep: item['status_dep'] || '',
      };
    }

    private mapPlaqueOuverte(item: any): PlaqueOuvertes {
    return {
        nro_rattachement: item['NRO de rattachement'] || '',
        date_livraison: item['DATE LIVRAISON'] || '',
        nro_plaque: item['NRO_PLAQUE'] || '',
        programme: item['programme'] || '',
        brin_total: item['brin_total'] !== undefined ? Number(item['brin_total']) : 0,
        brin_occupe: item['brin_occupe'] !== undefined ? Number(item['brin_occupe']) : 0,
        taux: item['taux'] !== undefined ? Number(item['taux']) : 0,
        status_dep: item['status_dep'] || ''
    };
}


      public getPlaqueSaturee() {
        return this.fibreService.get(`/plaques_saturees`).pipe(
                map((data: any[]) => data.map((item: any) => this.mapPlaqueSaturee(item)))
        );
      }


      private mapPlaqueSaturee(item: any): PlaqueSaturee {
        return {
            nro_plaque: item['NRO_PLAQUE'] || '',
            taux_pbo_saturee: item['Taux de PBO saturé'] || ''
        };
      }

  
}
