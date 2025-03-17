// urgence.model.ts

import { Aps } from './aps';
import { Zone } from './zone';

export class Site {
  idSite?: number;
  nomSite: string;
  latitude: number;
  altitude?: number;
  localite?:Localite
  longitude: number;
  statut?: string;
  aps?: Aps[];
  zone?: Zone;

  constructor(
    idSite: number,
    siteName: string,
    latitude: number,
    longitude: number
  ) {
    this.idSite = idSite;
    this.nomSite = siteName;
    this.latitude = latitude;
    this.longitude = longitude;
  }
}
export interface Localite{
nom:string,
departement:string,
region:string,
commune:string


}
